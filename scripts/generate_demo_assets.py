"""Generate original demo artwork for GoToDev Art.

Everything in this script is drawn from scratch (no external images). The
"after" images are produced by the same local image pipeline used by the
backend, so the before/after demonstration is genuine and reproducible.

Run from the repository root:
    python scripts/generate_demo_assets.py
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.services import image_processing as pipeline  # noqa: E402

PUBLIC = ROOT / "frontend" / "public"
DEMO = PUBLIC / "demo"
OG = PUBLIC / "og"
DEMO.mkdir(parents=True, exist_ok=True)
OG.mkdir(parents=True, exist_ok=True)

W, H = 1400, 1750
S = 2

OFFWHITE = (244, 242, 237, 255)
CARBON = (23, 23, 23, 255)
BLUE = (36, 57, 201, 255)
BLUE_DARK = (27, 43, 168, 255)
TERRACOTTA = (194, 69, 45, 255)
SAND = (216, 199, 168, 255)
STONE = (218, 216, 210, 255)
SKIN = (201, 143, 108, 255)
SKIN_SHADOW = (176, 118, 88, 255)
SKIN_LIGHT = (222, 170, 134, 255)
HAIR = (27, 26, 25, 255)
HAIR_SOFT = (43, 41, 39, 255)
GOLD = (176, 128, 62, 255)

VARIANTS = {
    "paper": {
        "bg": OFFWHITE,
        "block": BLUE,
        "accent": TERRACOTTA,
        "line": CARBON,
        "line_alt": BLUE,
        "jacket": BLUE,
        "jacket_dark": BLUE_DARK,
        "inner": CARBON,
        "hair": HAIR,
    },
    "ink": {
        "bg": CARBON,
        "block": BLUE,
        "accent": TERRACOTTA,
        "line": OFFWHITE,
        "line_alt": BLUE,
        "jacket": BLUE,
        "jacket_dark": BLUE_DARK,
        "inner": (10, 10, 10, 255),
        "hair": HAIR_SOFT,
    },
    "terracotta": {
        "bg": TERRACOTTA,
        "block": CARBON,
        "accent": OFFWHITE,
        "line": OFFWHITE,
        "line_alt": CARBON,
        "jacket": BLUE,
        "jacket_dark": BLUE_DARK,
        "inner": CARBON,
        "hair": HAIR,
    },
    "sand": {
        "bg": SAND,
        "block": BLUE,
        "accent": CARBON,
        "line": CARBON,
        "line_alt": BLUE,
        "jacket": BLUE_DARK,
        "jacket_dark": (19, 30, 120, 255),
        "inner": CARBON,
        "hair": HAIR,
    },
    "blue": {
        "bg": BLUE,
        "block": CARBON,
        "accent": OFFWHITE,
        "line": OFFWHITE,
        "line_alt": OFFWHITE,
        "jacket": CARBON,
        "jacket_dark": (12, 12, 12, 255),
        "inner": CARBON,
        "hair": HAIR,
    },
    "stone": {
        "bg": STONE,
        "block": BLUE,
        "accent": TERRACOTTA,
        "line": CARBON,
        "line_alt": BLUE,
        "jacket": BLUE_DARK,
        "jacket_dark": (19, 30, 120, 255),
        "inner": CARBON,
        "hair": HAIR,
    },
}


def draw_portrait(variant: str = "paper") -> Image.Image:
    palette = VARIANTS[variant]
    bg = palette["bg"]
    block = palette["block"]
    accent = palette["accent"]
    line_color = palette["line"]
    line_alt = palette["line_alt"]
    jacket = palette["jacket"]
    jacket_dark = palette["jacket_dark"]
    inner = palette["inner"]
    hair = palette["hair"]

    canvas = Image.new("RGB", (W * S, H * S), (244, 242, 237))
    draw = ImageDraw.Draw(canvas, "RGBA")

    def box(x0, y0, x1, y1):
        return [x0 * W * S, y0 * H * S, x1 * W * S, y1 * H * S]

    def ellipse(x0, y0, x1, y1, fill):
        draw.ellipse(box(x0, y0, x1, y1), fill=fill)

    def rect(x0, y0, x1, y1, fill):
        draw.rectangle(box(x0, y0, x1, y1), fill=fill)

    def polygon(points, fill):
        draw.polygon([(x * W * S, y * H * S) for x, y in points], fill=fill)

    def line(points, fill, width=2):
        draw.line(
            [(x * W * S, y * H * S) for x, y in points],
            fill=fill,
            width=max(1, int(width * S)),
        )

    # Background geometry
    rect(0, 0, 1, 1, bg)
    rect(0.685, 0, 1, 0.585, block)
    rect(0.685, 0.585, 1, 0.60, line_color)
    ellipse(0.09, 0.12, 0.335, 0.335, accent)
    rect(0.075, 0.715, 0.155, 0.752, line_color)
    rect(0.845, 0.655, 0.905, 0.705, bg)
    rect(0.845, 0.655, 0.905, 0.668, line_color)
    line([(0.055, 0.865), (0.945, 0.865)], line_color, 2)
    line([(0.055, 0.89), (0.58, 0.89)], line_alt, 3)
    line([(0.73, 0.10), (0.73, 0.54)], line_color, 2)
    line([(0.79, 0.10), (0.79, 0.54)], line_color, 2)
    ellipse(0.815, 0.745, 0.845, 0.775, line_alt)

    # Hair volume
    ellipse(0.268, 0.08, 0.732, 0.505, hair)
    polygon([(0.29, 0.30), (0.325, 0.545), (0.365, 0.535), (0.335, 0.28)], hair)
    polygon([(0.665, 0.28), (0.635, 0.535), (0.675, 0.545), (0.71, 0.30)], hair)

    # Neck and shoulders
    rect(0.44, 0.55, 0.56, 0.675, SKIN_SHADOW)
    rect(0.455, 0.55, 0.545, 0.64, SKIN)
    polygon([(0.15, 1.0), (0.295, 0.665), (0.705, 0.665), (0.85, 1.0)], jacket)
    polygon([(0.295, 0.665), (0.50, 0.79), (0.705, 0.665), (0.64, 0.86), (0.36, 0.86)], jacket_dark)

    # Inner shirt / neckline
    polygon([(0.405, 0.665), (0.50, 0.79), (0.595, 0.665), (0.56, 0.645), (0.44, 0.645)], inner)
    polygon([(0.295, 0.665), (0.405, 0.665), (0.445, 0.79), (0.365, 0.805)], jacket_dark)
    polygon([(0.705, 0.665), (0.595, 0.665), (0.555, 0.79), (0.635, 0.805)], jacket_dark)
    line([(0.405, 0.665), (0.445, 0.79)], (255, 255, 255, 70), 2)
    line([(0.595, 0.665), (0.555, 0.79)], (255, 255, 255, 70), 2)

    # Face
    ellipse(0.315, 0.14, 0.685, 0.645, SKIN)
    ellipse(0.287, 0.365, 0.34, 0.455, SKIN_SHADOW)
    ellipse(0.66, 0.365, 0.713, 0.455, SKIN_SHADOW)

    # Face shadow and light
    polygon(
        [(0.60, 0.205), (0.685, 0.315), (0.678, 0.54), (0.60, 0.638), (0.566, 0.49), (0.57, 0.28)],
        (120, 75, 55, 52),
    )
    ellipse(0.35, 0.305, 0.435, 0.44, (255, 220, 190, 30))
    ellipse(0.455, 0.585, 0.545, 0.625, (255, 220, 190, 36))

    # Hairline / fringe
    polygon(
        [
            (0.318, 0.25),
            (0.35, 0.185),
            (0.42, 0.16),
            (0.50, 0.155),
            (0.58, 0.16),
            (0.65, 0.185),
            (0.682, 0.25),
            (0.64, 0.235),
            (0.575, 0.21),
            (0.50, 0.203),
            (0.425, 0.21),
            (0.36, 0.235),
        ],
        hair,
    )
    polygon([(0.318, 0.25), (0.332, 0.415), (0.358, 0.41), (0.348, 0.245)], hair)
    polygon([(0.682, 0.25), (0.668, 0.415), (0.642, 0.41), (0.652, 0.245)], hair)

    # Brows
    polygon([(0.368, 0.333), (0.458, 0.323), (0.462, 0.338), (0.375, 0.348)], hair)
    polygon([(0.542, 0.323), (0.632, 0.333), (0.625, 0.348), (0.538, 0.338)], hair)

    # Eyes
    ellipse(0.378, 0.364, 0.462, 0.401, (248, 244, 236, 255))
    ellipse(0.538, 0.364, 0.622, 0.401, (248, 244, 236, 255))
    ellipse(0.408, 0.369, 0.432, 0.396, (86, 58, 42, 255))
    ellipse(0.568, 0.369, 0.592, 0.396, (86, 58, 42, 255))
    ellipse(0.414, 0.376, 0.426, 0.389, CARBON)
    ellipse(0.574, 0.376, 0.586, 0.389, CARBON)
    ellipse(0.418, 0.378, 0.423, 0.383, (255, 255, 255, 235))
    ellipse(0.578, 0.378, 0.583, 0.383, (255, 255, 255, 235))
    line([(0.375, 0.368), (0.42, 0.358), (0.465, 0.368)], CARBON, 2.5)
    line([(0.535, 0.368), (0.58, 0.358), (0.625, 0.368)], CARBON, 2.5)

    # Nose
    line([(0.500, 0.400), (0.493, 0.467), (0.512, 0.477)], (126, 76, 56, 185), 2.5)
    ellipse(0.482, 0.480, 0.491, 0.488, (126, 76, 56, 185))
    ellipse(0.511, 0.480, 0.520, 0.488, (126, 76, 56, 185))

    # Lips
    polygon(
        [(0.462, 0.527), (0.487, 0.518), (0.500, 0.523), (0.513, 0.518), (0.538, 0.527), (0.500, 0.537)],
        (150, 70, 58, 255),
    )
    ellipse(0.468, 0.529, 0.532, 0.548, (181, 92, 76, 255))
    line([(0.468, 0.533), (0.532, 0.533)], (120, 55, 48, 170), 1.8)
    ellipse(0.486, 0.539, 0.514, 0.545, (214, 130, 110, 110))

    # Chin and cheek detail
    line([(0.472, 0.573), (0.500, 0.581), (0.528, 0.573)], (150, 95, 72, 80), 1.8)
    ellipse(0.418, 0.455, 0.448, 0.476, (210, 130, 100, 24))

    # Earring and necklace
    ellipse(0.298, 0.438, 0.324, 0.464, GOLD)
    ellipse(0.304, 0.444, 0.318, 0.458, BLUE)
    line([(0.443, 0.637), (0.500, 0.683), (0.557, 0.637)], GOLD, 2)
    polygon([(0.493, 0.681), (0.500, 0.671), (0.507, 0.681), (0.500, 0.693)], GOLD)

    # Jacket details
    line([(0.335, 0.79), (0.335, 0.98)], (15, 24, 95, 210), 2.5)
    line([(0.665, 0.79), (0.665, 0.98)], (15, 24, 95, 210), 2.5)
    rect(0.49, 0.81, 0.51, 0.83, GOLD)
    rect(0.335, 0.70, 0.37, 0.715, GOLD)

    # Subtle paper texture and grain
    array = np.asarray(canvas).astype(np.float32)
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 3.2, array.shape[:2])[..., None]
    low = Image.fromarray(np.uint8(np.clip(128 + rng.normal(0, 20, array.shape[:2]), 0, 255)))
    low = low.filter(ImageFilter.GaussianBlur(40)).resize((canvas.width, canvas.height))
    low_array = np.asarray(low).astype(np.float32)[..., None] - 128
    array = array + grain + low_array * 0.3
    canvas = Image.fromarray(np.clip(array, 0, 255).astype(np.uint8))

    return canvas.resize((W, H), Image.Resampling.LANCZOS)


def save_jpeg(image: Image.Image, path: Path, size: tuple[int, int] | None = None, quality: int = 90) -> None:
    if size:
        image = ImageOps.fit(image, size, Image.Resampling.LANCZOS)
    image.convert("RGB").save(path, format="JPEG", quality=quality, optimize=True, progressive=True)


def build_og_image(portrait: Image.Image) -> None:
    width, height = 1200, 630
    canvas = Image.new("RGB", (width, height), (244, 242, 237))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([760, 0, width, height], fill=(36, 57, 201))
    draw.rectangle([760, 0, 772, height], fill=(23, 23, 23))
    draw.rectangle([80, 74, 116, 110], fill=(23, 23, 23))
    draw.polygon([(80, 110), (116, 74), (116, 110)], fill=(36, 57, 201))
    try:
        mono = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 16)
        display = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 66)
        body = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 22)
    except Exception:
        mono = display = body = ImageFont.load_default()
    draw.text((132, 82), "GOTODEV ART", fill=(98, 98, 98), font=mono)
    draw.text((80, 190), "A DIFFERENT", fill=(23, 23, 23), font=display)
    draw.text((80, 265), "KIND OF", fill=(23, 23, 23), font=display)
    draw.text((80, 340), "CANVAS.", fill=(36, 57, 201), font=display)
    draw.text((80, 462), "Human imagination. Machine intelligence.", fill=(98, 98, 98), font=body)
    draw.text((80, 540), "art.gotodev.ma", fill=(23, 23, 23), font=mono)

    portrait_crop = ImageOps.fit(portrait.convert("RGB"), (330, 412), Image.Resampling.LANCZOS, centering=(0.5, 0.32))
    canvas.paste(portrait_crop, (830, 109))
    draw.rectangle([830, 109, 1160, 521], outline=(244, 242, 237), width=3)
    draw.text((830, 548), "PORTRAIT STUDY / 001", fill=(244, 242, 237), font=mono)
    canvas.save(OG / "og-image.jpg", format="JPEG", quality=90, optimize=True, progressive=True)


def main() -> None:
    portrait = draw_portrait("paper")
    save_jpeg(portrait, DEMO / "portrait-source.jpg", (1200, 1500), 92)

    style_settings = {
        "three-dimensional": {"colors": "cool blue", "detail": "rich", "variant": "ink", "prompt": "sculpted studio character study"},
        "anime": {"colors": "warm", "detail": "balanced", "variant": "blue", "prompt": "anime key visual"},
        "graphic-novel": {"colors": "monochrome", "detail": "rich", "variant": "stone", "prompt": "graphic novel portrait"},
        "clay": {"colors": "earth", "detail": "balanced", "variant": "terracotta", "prompt": "clay character study"},
        "illustration": {"colors": "majorelle blue", "detail": "balanced", "variant": "paper", "prompt": "editorial illustration"},
        "watercolor": {"colors": "sage", "detail": "subtle", "variant": "sand", "prompt": "watercolor portrait"},
        "moroccan-heritage": {"colors": "majorelle blue", "detail": "rich", "variant": "paper", "prompt": "Moroccan heritage character"},
    }

    for style_id, options in style_settings.items():
        source = draw_portrait(options["variant"])
        styled = pipeline.apply_style(
            source,
            style_id,
            colors=options["colors"],
            prompt=options["prompt"],
            background="studio neutral",
            detail=options["detail"],
            preserve_face=True,
        )
        styled = pipeline.normalize_result(styled, "4:5", False)
        save_jpeg(styled, DEMO / f"style-{style_id}.jpg", (900, 1125), 88)

    hero_after = pipeline.apply_style(
        portrait,
        "moroccan-heritage",
        colors="majorelle blue",
        prompt="Moroccan heritage character, editorial poster",
        background="studio neutral",
        detail="rich",
        preserve_face=True,
    )
    hero_after = pipeline.normalize_result(hero_after, "4:5", False)
    save_jpeg(hero_after, DEMO / "portrait-character.jpg", (1200, 1500), 92)

    works = [
        ("work-01.jpg", "moroccan-heritage", "majorelle blue", "paper", "Threshold Study I"),
        ("work-02.jpg", "graphic-novel", "monochrome", "ink", "Nocturne Study"),
        ("work-03.jpg", "watercolor", "warm terracotta", "sand", "Atlas Light"),
        ("work-04.jpg", "anime", "cool blue", "blue", "Signal Portrait"),
        ("work-05.jpg", "clay", "earth", "terracotta", "Clay Study"),
        ("work-06.jpg", "illustration", "majorelle blue", "stone", "Majorelle Figure"),
    ]
    for filename, style_id, colors, variant, title in works:
        source = draw_portrait(variant)
        styled = pipeline.apply_style(
            source,
            style_id,
            colors=colors,
            prompt=title,
            background="studio neutral",
            detail="rich",
            preserve_face=True,
        )
        styled = pipeline.normalize_result(styled, "4:5", False)
        save_jpeg(styled, DEMO / filename, (1000, 1250), 90)

    sheet_source = draw_portrait("ink")
    sheet_items = []
    for view, label in [
        ("front", "Front"),
        ("three-quarter", "Three-quarter"),
        ("profile", "Profile"),
        ("full-body", "Full body"),
    ]:
        styled = pipeline.apply_style(
            sheet_source,
            "three-dimensional",
            colors="majorelle blue",
            prompt="character turnaround",
            background="studio neutral",
            detail="balanced",
            preserve_face=True,
            view=view,
        )
        styled = pipeline.normalize_result(styled, "4:5", False)
        sheet_items.append((styled, label))
    sheet = pipeline.compose_contact_sheet(sheet_items)
    save_jpeg(sheet, DEMO / "character-sheet.jpg", None, 90)

    build_og_image(portrait)
    print("Demo assets written to", DEMO)
    print("Open Graph image written to", OG)


if __name__ == "__main__":
    main()
