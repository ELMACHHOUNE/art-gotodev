"""Image validation, deterministic artistic processing and composition.

The local studio provider is a real image-to-image pipeline built with Pillow,
OpenCV and NumPy. It does not pretend to perform semantic edits (new clothing,
new poses) — those are handled by the Gemini provider. The local pipeline is
used for development, offline demos and as a graceful fallback when no Gemini
API key is configured.
"""

from __future__ import annotations

import hashlib
import io
from dataclasses import dataclass
from typing import Iterable

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_PIXELS = 40_000_000

ASPECT_SIZES: dict[str, tuple[int, int]] = {
    "1:1": (1400, 1400),
    "4:5": (1120, 1400),
    "3:4": (1050, 1400),
    "16:9": (1400, 788),
    "9:16": (788, 1400),
}

PALETTES: dict[str, list[str]] = {
    "heritage": ["#F4F2ED", "#171717", "#2439C9", "#1B2BA8", "#C2452D", "#D8C7A8", "#946200", "#3E7C8A"],
    "earth": ["#F4F2ED", "#171717", "#B06A3B", "#D8C7A8", "#946200", "#626262", "#EAE8E2"],
    "cool": ["#F4F2ED", "#171717", "#2439C9", "#3E7C8A", "#1B2BA8", "#626262", "#DAD8D2"],
}


class ImageValidationError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class ImageMetadata:
    width: int
    height: int
    format: str
    size_bytes: int


def _hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def _cv(image: Image.Image) -> np.ndarray:
    return np.array(image.convert("RGB"))[:, :, ::-1].copy()


def _pil(array: np.ndarray) -> Image.Image:
    return Image.fromarray(array[:, :, ::-1])


def load_image(data: bytes, max_bytes: int) -> tuple[Image.Image, str]:
    if not data:
        raise ImageValidationError("The uploaded file is empty.")
    if len(data) > max_bytes:
        raise ImageValidationError(
            f"Image exceeds the {max_bytes // (1024 * 1024)} MB limit.", status_code=413
        )
    try:
        with Image.open(io.BytesIO(data)) as opened:
            opened.load()
            image_format = (opened.format or "PNG").upper()
            if image_format not in ALLOWED_FORMATS:
                raise ImageValidationError("Use a JPEG, PNG or WebP image.")
            image = ImageOps.exif_transpose(opened)
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
    except ImageValidationError:
        raise
    except Exception as exc:
        raise ImageValidationError("The file could not be read as an image.") from exc

    if image.width < 64 or image.height < 64:
        raise ImageValidationError("Images must be at least 64 × 64 pixels.")
    if image.width * image.height > MAX_PIXELS:
        raise ImageValidationError("Image resolution is too large.")
    return image, image_format


def sanitize_for_storage(image: Image.Image, source_format: str) -> tuple[bytes, str]:
    """Re-encode to strip EXIF/metadata before storing user uploads."""
    buffer = io.BytesIO()
    if image.mode == "RGBA":
        image.save(buffer, format="PNG", optimize=True)
        return buffer.getvalue(), "PNG"
    image.convert("RGB").save(buffer, format="JPEG", quality=92, optimize=True, progressive=True)
    return buffer.getvalue(), "JPEG"


def encode_png(image: Image.Image) -> bytes:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG", optimize=True)
    return buffer.getvalue()


def encode_image(image: Image.Image, image_format: str = "PNG") -> bytes:
    if image_format.upper() == "JPEG":
        buffer = io.BytesIO()
        image.convert("RGB").save(buffer, format="JPEG", quality=92, optimize=True, progressive=True)
        return buffer.getvalue()
    return encode_png(image)


def metadata_for(data: bytes, image: Image.Image | None = None, image_format: str = "PNG") -> ImageMetadata:
    if image is None:
        with Image.open(io.BytesIO(data)) as opened:
            image_format = (opened.format or image_format).upper()
            return ImageMetadata(opened.width, opened.height, image_format, len(data))
    return ImageMetadata(image.width, image.height, image_format, len(data))


def target_size(aspect_ratio: str) -> tuple[int, int]:
    return ASPECT_SIZES.get(aspect_ratio, ASPECT_SIZES["4:5"])


def prepare_canvas(image: Image.Image, aspect_ratio: str) -> Image.Image:
    width, height = target_size(aspect_ratio)
    return ImageOps.fit(
        image.convert("RGB"),
        (width, height),
        method=Image.Resampling.LANCZOS,
        centering=(0.5, 0.38),
    )


def _channel_balance(image: Image.Image, multipliers: tuple[float, float, float]) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    array[..., 0] *= multipliers[0]
    array[..., 1] *= multipliers[1]
    array[..., 2] *= multipliers[2]
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _apply_color_preference(image: Image.Image, colors: str, prompt: str = "") -> Image.Image:
    text = f"{colors} {prompt}".lower()
    if any(word in text for word in ("monochrome", "noir", "black and white")):
        return ImageOps.grayscale(image).convert("RGB")
    if any(word in text for word in ("blue", "majorelle", "cool", "indigo")):
        return _channel_balance(image, (0.95, 1.0, 1.09))
    if any(word in text for word in ("warm", "terracotta", "amber", "gold", "earth")):
        return _channel_balance(image, (1.08, 1.0, 0.9))
    if any(word in text for word in ("green", "sage", "emerald")):
        return _channel_balance(image, (0.95, 1.06, 0.98))
    return image


def _vignette(image: Image.Image, strength: float = 0.18) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    height, width = array.shape[:2]
    x = np.linspace(-1, 1, width, dtype=np.float32)
    y = np.linspace(-1, 1, height, dtype=np.float32)
    xx, yy = np.meshgrid(x, y)
    radius = np.sqrt(xx**2 + yy**2)
    mask = 1.0 - strength * np.clip((radius - 0.35) / 0.95, 0, 1) ** 1.4
    array *= mask[..., None]
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _grain(image: Image.Image, rng: np.random.Generator, strength: float = 2.4) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    noise = rng.normal(0, strength, array.shape[:2])[..., None]
    array += noise
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _paper_texture(image: Image.Image, rng: np.random.Generator, strength: float = 3.2) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    height, width = array.shape[:2]
    fine = rng.normal(0, strength, (height, width, 1)).astype(np.float32)
    low = cv2.GaussianBlur(fine, (0, 0), 42)
    if low.ndim == 2:
        low = low[..., None]
    array += fine * 0.55 + low * 0.75
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _edge_mask(image: Image.Image, block: int = 9, constant: int = 9) -> np.ndarray:
    gray = cv2.cvtColor(_cv(image), cv2.COLOR_BGR2GRAY)
    edges = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, block, constant
    )
    edges = cv2.GaussianBlur(edges, (0, 0), 0.6)
    return edges.astype(np.float32) / 255.0


def _overlay_edges(image: Image.Image, color: tuple[int, int, int], alpha: float = 0.45) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    mask = _edge_mask(image)[..., None]
    ink = np.array(color, dtype=np.float32)
    array = array * (1 - mask * alpha) + ink * (mask * alpha)
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _high_frequency_detail(original: Image.Image, styled: Image.Image, amount: float = 0.28) -> Image.Image:
    """Re-introduce original luminance detail to preserve facial structure."""
    original_gray = np.asarray(ImageOps.grayscale(original)).astype(np.float32)
    detail = original_gray - cv2.GaussianBlur(original_gray, (0, 0), 3.2)
    styled_array = np.asarray(styled.convert("RGB")).astype(np.float32)
    styled_gray = cv2.cvtColor(styled_array.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    target = np.clip(styled_gray + detail * amount, 0, 255)
    ratio = np.clip(target / np.maximum(styled_gray, 1.0), 0.72, 1.35)[..., None]
    styled_array *= ratio
    return Image.fromarray(np.clip(styled_array, 0, 255).astype(np.uint8))


def _posterize(image: Image.Image, colors: int = 10) -> Image.Image:
    return image.convert("RGB").quantize(
        colors=max(2, min(64, colors)),
        method=Image.Quantize.MEDIANCUT,
        dither=Image.Dither.FLOYDSTEINBERG,
    ).convert("RGB")


def _palette_quantize(image: Image.Image, palette: Iterable[str], dither: bool = True) -> Image.Image:
    colors = [_hex_to_rgb(value) for value in palette]
    palette_image = Image.new("P", (1, 1))
    flat: list[int] = []
    for color in colors:
        flat.extend(color)
    flat.extend([0, 0, 0] * (256 - len(colors)))
    palette_image.putpalette(flat)
    quantized = image.convert("RGB").quantize(
        palette=palette_image,
        dither=Image.Dither.FLOYDSTEINBERG if dither else Image.Dither.NONE,
    )
    return quantized.convert("RGB")


def _soft_light(image: Image.Image, color: tuple[int, int, int], alpha: float = 0.08) -> Image.Image:
    overlay = Image.new("RGB", image.size, color)
    return Image.blend(image.convert("RGB"), overlay, alpha)


def _radial_light(image: Image.Image, color: tuple[int, int, int] = (255, 250, 240), strength: float = 0.1) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    height, width = array.shape[:2]
    x = np.linspace(0, 1, width, dtype=np.float32)
    y = np.linspace(0, 1, height, dtype=np.float32)
    xx, yy = np.meshgrid(x, y)
    distance = np.sqrt((xx - 0.28) ** 2 + (yy - 0.18) ** 2)
    mask = np.clip(1 - distance / 0.95, 0, 1) ** 2
    light = np.array(color, dtype=np.float32)
    array = array + mask[..., None] * light * strength
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _halftone(image: Image.Image, spacing: int = 7, radius: int = 2, alpha: float = 0.16) -> Image.Image:
    array = np.asarray(image.convert("RGB")).astype(np.float32)
    height, width = array.shape[:2]
    tile = np.zeros((spacing, spacing), dtype=np.uint8)
    cv2.circle(tile, (spacing // 2, spacing // 2), radius, 255, -1)
    tiled = np.tile(tile, (height // spacing + 1, width // spacing + 1))[:height, :width]
    gray = cv2.cvtColor(array.astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32)
    midtone = np.clip(1 - np.abs(gray - 120) / 120, 0, 1) * (tiled.astype(np.float32) / 255)
    array = array * (1 - midtone[..., None] * alpha) + 18 * (midtone[..., None] * alpha)
    return Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))


def _zellige_overlay(image: Image.Image, accent: str = "#2439C9", opacity: float = 0.14) -> Image.Image:
    width, height = image.size
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    color = _hex_to_rgb(accent) + (int(255 * opacity),)
    cell = max(64, width // 9)
    for row in range(-1, height // cell + 2):
        for column in range(-1, width // cell + 2):
            x = column * cell + (cell // 2 if row % 2 else 0)
            y = row * cell
            draw.polygon(
                [(x, y), (x + cell // 2, y + cell // 2), (x, y + cell), (x - cell // 2, y + cell // 2)],
                outline=color,
                width=max(1, width // 700),
            )
            draw.line(
                [(x - cell // 2, y + cell // 2), (x + cell // 2, y + cell // 2)],
                fill=color,
                width=max(1, width // 900),
            )
    return Image.alpha_composite(image.convert("RGBA"), overlay).convert("RGB")


def _background_treatment(image: Image.Image, background: str) -> Image.Image:
    text = (background or "").lower()
    if any(word in text for word in ("majorelle", "blue")):
        return _soft_light(image, (36, 57, 201), 0.12)
    if "black" in text or "noir" in text:
        return _soft_light(image, (17, 17, 17), 0.14)
    if "paper" in text or "off-white" in text or "neutral" in text:
        return _soft_light(image, (244, 242, 237), 0.06)
    if "terracotta" in text or "warm" in text:
        return _soft_light(image, (176, 106, 59), 0.1)
    return image


def _apply_view_framing(image: Image.Image, view: str) -> Image.Image:
    """Crop variations used by the offline character preview."""
    width, height = image.size
    if view == "front":
        return image
    if view == "three-quarter":
        left = int(width * 0.08)
        return image.crop((left, 0, width, height)).resize((width, height), Image.Resampling.LANCZOS)
    if view == "profile":
        left = int(width * 0.14)
        return image.crop((0, 0, width - left, height)).resize((width, height), Image.Resampling.LANCZOS)
    if view == "full-body":
        canvas = Image.new("RGB", (width, height), (234, 232, 226))
        inner = image.resize((int(width * 0.72), int(height * 0.86)), Image.Resampling.LANCZOS)
        canvas.paste(inner, ((width - inner.width) // 2, int(height * 0.1)))
        return canvas
    return image


def apply_style(
    image: Image.Image,
    style_id: str,
    *,
    colors: str = "",
    prompt: str = "",
    background: str = "studio neutral",
    detail: str = "balanced",
    preserve_face: bool = True,
    view: str | None = None,
) -> Image.Image:
    seed_source = f"{style_id}|{colors}|{prompt}|{detail}".encode("utf-8")
    seed = int.from_bytes(hashlib.sha256(seed_source).digest()[:4], "big")
    rng = np.random.default_rng(seed)
    base = image.convert("RGB")
    if view:
        base = _apply_view_framing(base, view)

    if style_id == "three-dimensional":
        array = _cv(base)
        array = cv2.bilateralFilter(array, 9, 70, 70)
        array = cv2.detailEnhance(array, sigma_s=8, sigma_r=0.12)
        lab = cv2.cvtColor(array, cv2.COLOR_BGR2LAB)
        l_channel, a_channel, b_channel = cv2.split(lab)
        l_channel = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8)).apply(l_channel)
        array = cv2.cvtColor(cv2.merge((l_channel, a_channel, b_channel)), cv2.COLOR_LAB2BGR)
        result = _pil(array)
        result = _channel_balance(result, (1.03, 1.0, 0.96))
        result = _radial_light(result, (255, 248, 235), 0.12)
    elif style_id == "anime":
        array = _cv(base)
        height, width = array.shape[:2]
        scale = min(1.0, 820 / max(width, height))
        if scale < 1.0:
            small = cv2.resize(array, (int(width * scale), int(height * scale)), interpolation=cv2.INTER_AREA)
            small = cv2.pyrMeanShiftFiltering(small, sp=11, sr=22)
            array = cv2.resize(small, (width, height), interpolation=cv2.INTER_CUBIC)
        else:
            array = cv2.pyrMeanShiftFiltering(array, sp=11, sr=22)
        result = _posterize(_pil(array), 14)
        result = ImageEnhance.Color(result).enhance(1.2)
        result = _overlay_edges(result, (28, 26, 30), 0.5)
        result = _radial_light(result, (255, 255, 255), 0.07)
    elif style_id == "graphic-novel":
        result = ImageOps.grayscale(base).convert("RGB")
        result = ImageEnhance.Contrast(result).enhance(1.25)
        result = _posterize(result, 4)
        duotone = Image.new("RGB", result.size)
        duotone.paste(Image.new("RGB", result.size, _hex_to_rgb("#F4F2ED")), (0, 0))
        result = Image.blend(result, duotone, 0.18)
        result = _overlay_edges(result, (17, 17, 17), 0.8)
        result = _halftone(result, spacing=6, radius=2, alpha=0.2)
        result = _soft_light(result, _hex_to_rgb("#2439C9"), 0.06)
    elif style_id == "clay":
        array = _cv(base)
        array = cv2.bilateralFilter(array, 11, 90, 90)
        array = cv2.medianBlur(array, 5)
        smooth = _pil(array)
        smooth = smooth.filter(ImageFilter.GaussianBlur(0.4))
        result = ImageEnhance.Color(smooth).enhance(1.1)
        result = _channel_balance(result, (1.06, 1.0, 0.92))
        result = _radial_light(result, (255, 224, 189), 0.14)
        result = _grain(result, rng, 3.4)
    elif style_id == "illustration":
        array = _cv(base)
        array = cv2.bilateralFilter(array, 9, 80, 80)
        result = _posterize(_pil(array), 11)
        result = ImageEnhance.Color(result).enhance(1.16)
        result = _overlay_edges(result, (35, 32, 36), 0.22)
        result = _paper_texture(result, rng, 2.6)
    elif style_id == "watercolor":
        array = _cv(base)
        stylized = cv2.stylization(array, sigma_s=60, sigma_r=0.075)
        preserved = cv2.edgePreservingFilter(array, flags=1, sigma_s=60, sigma_r=0.28)
        blended = cv2.addWeighted(stylized, 0.72, preserved, 0.28, 0)
        result = _pil(blended)
        result = ImageEnhance.Color(result).enhance(0.88)
        result = _soft_light(result, (244, 242, 237), 0.1)
        result = _paper_texture(result, rng, 4.4)
        result = _radial_light(result, (255, 255, 255), 0.06)
    elif style_id == "moroccan-heritage":
        result = _palette_quantize(base, PALETTES["heritage"], dither=True)
        result = ImageEnhance.Contrast(result).enhance(1.12)
        result = _zellige_overlay(result, "#2439C9", 0.18)
        result = _paper_texture(result, rng, 2.8)
        result = _soft_light(result, (244, 242, 237), 0.04)
    else:
        result = _posterize(base, 12)

    if preserve_face:
        amount = {"subtle": 0.16, "balanced": 0.28, "rich": 0.4}.get(detail, 0.28)
        result = _high_frequency_detail(base, result, amount)
    elif detail == "rich":
        result = result.filter(ImageFilter.UnsharpMask(radius=1.2, percent=90, threshold=3))

    result = _apply_color_preference(result, colors, prompt)
    result = _background_treatment(result, background)
    result = _vignette(result, 0.14)
    result = _grain(result, rng, 1.8)
    return result.convert("RGB")


def _grabcut_background(image: Image.Image) -> Image.Image:
    array = _cv(image)
    height, width = array.shape[:2]
    mask = np.zeros((height, width), np.uint8)
    rect = (max(2, int(width * 0.04)), max(2, int(height * 0.04)), int(width * 0.92), int(height * 0.92))
    background_model = np.zeros((1, 65), np.float64)
    foreground_model = np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(array, mask, rect, background_model, foreground_model, 5, cv2.GC_INIT_WITH_RECT)
    except Exception:
        return image.convert("RGBA")
    alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    alpha = cv2.GaussianBlur(alpha, (0, 0), max(1.0, width / 400))
    result = image.convert("RGBA")
    result.putalpha(Image.fromarray(alpha))
    return result


def remove_background(image: Image.Image) -> Image.Image:
    try:
        from rembg import remove  # type: ignore

        return remove(image.convert("RGBA"))
    except Exception:
        return _grabcut_background(image)


def normalize_result(image: Image.Image, aspect_ratio: str, remove_bg: bool = False) -> Image.Image:
    width, height = target_size(aspect_ratio)
    if remove_bg:
        image = remove_background(image)
        return image.resize((width, height), Image.Resampling.LANCZOS)
    return ImageOps.fit(
        image.convert("RGB"),
        (width, height),
        method=Image.Resampling.LANCZOS,
        centering=(0.5, 0.4),
    )


def _load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "C:/Windows/Fonts/consola.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size=size)
        except Exception:
            continue
    return ImageFont.load_default()


def compose_contact_sheet(items: list[tuple[Image.Image, str]]) -> Image.Image:
    columns, rows = 2, 2
    margin = 48
    gap = 20
    header = 92
    cell_width, cell_height = 740, 860
    width = margin * 2 + cell_width * columns + gap * (columns - 1)
    height = margin * 2 + header + cell_height * rows + gap * (rows - 1)
    sheet = Image.new("RGB", (width, height), _hex_to_rgb("#F4F2ED"))
    draw = ImageDraw.Draw(sheet)
    draw.text((margin, 34), "GOTODEV ART / CHARACTER STUDY", fill=_hex_to_rgb("#171717"), font=_load_font(26))
    draw.text(
        (width - margin - 280, 38),
        "CONTACT SHEET",
        fill=_hex_to_rgb("#626262"),
        font=_load_font(20),
    )
    draw.line([(margin, header), (width - margin, header)], fill=_hex_to_rgb("#DAD8D2"), width=2)

    for index, (image, label) in enumerate(items[:4]):
        column = index % columns
        row = index // columns
        x = margin + column * (cell_width + gap)
        y = margin + header + gap + row * (cell_height + gap)
        fitted = ImageOps.fit(image.convert("RGB"), (cell_width, cell_height), Image.Resampling.LANCZOS)
        sheet.paste(fitted, (x, y))
        draw.rectangle([x, y, x + cell_width, y + cell_height], outline=_hex_to_rgb("#DAD8D2"), width=2)
        draw.rectangle([x, y + cell_height - 34, x + cell_width, y + cell_height], fill=_hex_to_rgb("#F4F2ED"))
        draw.text((x + 14, y + cell_height - 29), label.upper(), fill=_hex_to_rgb("#171717"), font=_load_font(18))
        draw.text(
            (x + cell_width - 70, y + cell_height - 29),
            f"{index + 1:02d}",
            fill=_hex_to_rgb("#626262"),
            font=_load_font(18),
        )
    return sheet
