from app.schemas import StyleInfo, StylesResponse

STYLE_CATALOG: list[StyleInfo] = [
    StyleInfo(
        id="three-dimensional",
        name="3D Character",
        category="Character",
        description="Sculpted forms, soft studio light and a tactile digital presence.",
        prompt=(
            "Reinterpret the subject as a contemporary 3D character study. Sculpted volumes, "
            "soft diffused studio lighting, subtle subsurface scattering, matte materials, "
            "clean neutral backdrop, cinematic depth of field, high-end character art direction."
        ),
        accent="#2439C9",
        preview="/demo/style-three-dimensional.jpg",
        tags=["volume", "studio light", "sculpture"],
    ),
    StyleInfo(
        id="anime",
        name="Anime",
        category="Character",
        description="Graphic linework, luminous colour and expressive animation language.",
        prompt=(
            "Reinterpret the subject in a contemporary anime character key visual. Confident "
            "ink linework, cel-shaded planes, luminous eyes, restrained colour palette, "
            "editorial composition, clean negative space, animation studio quality."
        ),
        accent="#C2452D",
        preview="/demo/style-anime.jpg",
        tags=["linework", "cel shading", "key visual"],
    ),
    StyleInfo(
        id="graphic-novel",
        name="Graphic Novel",
        category="Character",
        description="High-contrast ink, halftone texture and cinematic panel framing.",
        prompt=(
            "Reinterpret the subject as a graphic novel character portrait. Bold black ink, "
            "dramatic chiaroscuro, fine cross-hatching, halftone texture, limited duotone "
            "palette, strong silhouette, cinematic panel composition."
        ),
        accent="#171717",
        preview="/demo/style-graphic-novel.jpg",
        tags=["ink", "halftone", "contrast"],
    ),
    StyleInfo(
        id="clay",
        name="Clay Animation",
        category="Character",
        description="Hand-shaped surfaces, warm light and the charm of stop-motion.",
        prompt=(
            "Reinterpret the subject as a stop-motion clay character. Hand-shaped plasticine "
            "surfaces, visible fingerprints, miniature set lighting, warm practical lights, "
            "shallow depth of field, tactile craft, contemporary animation still."
        ),
        accent="#B06A3B",
        preview="/demo/style-clay.jpg",
        tags=["tactile", "stop-motion", "craft"],
    ),
    StyleInfo(
        id="illustration",
        name="Digital Illustration",
        category="Illustration",
        description="Editorial colour fields, graphic shapes and deliberate imperfection.",
        prompt=(
            "Reinterpret the subject as an editorial digital illustration. Flat graphic colour "
            "fields, simplified geometry, textured brush edges, sophisticated limited palette, "
            "contemporary magazine art direction, generous negative space."
        ),
        accent="#2439C9",
        preview="/demo/style-illustration.jpg",
        tags=["editorial", "graphic", "colour field"],
    ),
    StyleInfo(
        id="watercolor",
        name="Watercolour",
        category="Illustration",
        description="Pigment bleed, paper grain and translucent washes of colour.",
        prompt=(
            "Reinterpret the subject as a contemporary watercolour portrait. Translucent "
            "pigment washes, visible paper grain, soft bleeding edges, restrained palette, "
            "delicate layered detail, gallery-quality works on paper."
        ),
        accent="#3E7C8A",
        preview="/demo/style-watercolor.jpg",
        tags=["wash", "paper", "pigment"],
    ),
    StyleInfo(
        id="moroccan-heritage",
        name="Moroccan Heritage",
        category="Heritage",
        description="Zellige geometry, Majorelle blue and a modern Moroccan sensibility.",
        prompt=(
            "Reinterpret the subject through contemporary Moroccan visual heritage. Majorelle "
            "blue, terracotta and warm stone palette, abstract zellige geometry, modular "
            "tessellation, Andalusian architectural rhythm, modern editorial poster design, "
            "no tourism clichés."
        ),
        accent="#2439C9",
        preview="/demo/style-moroccan-heritage.jpg",
        tags=["zellige", "Majorelle", "tessellation"],
    ),
]

STYLES_BY_ID = {style.id: style for style in STYLE_CATALOG}
CATEGORIES = ["All", "Character", "Illustration", "Heritage"]


def get_styles_response() -> StylesResponse:
    return StylesResponse(styles=STYLE_CATALOG, categories=CATEGORIES)


def get_style(style_id: str) -> StyleInfo | None:
    return STYLES_BY_ID.get(style_id)
