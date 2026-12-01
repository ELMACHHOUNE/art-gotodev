from app.schemas import CharacterOptions, GenerationSettings, StyleInfo

VIEW_DIRECTIONS = {
    "front": "Front-facing character view, shoulders square to camera, neutral confident expression.",
    "three-quarter": "Three-quarter character view, subtle turn of the head and shoulders, natural expression.",
    "profile": "Clean side profile character view, clear silhouette, calm expression.",
    "full-body": "Full-body character interpretation from head to toe, complete outfit, grounded stance.",
    "expressions": "Character expression study with four clearly separated facial expressions in a 2 × 2 grid.",
}

NEGATIVE_DIRECTIONS = (
    "Do not add text, letters, captions, watermarks, logos, borders, frames, user interface elements, "
    "collages of multiple unrelated people, duplicated faces, deformed hands, or extra limbs. "
    "Keep the result appropriate, non-explicit and respectful. One coherent artwork only."
)


def build_prompt(
    style: StyleInfo,
    settings: GenerationSettings,
    character: CharacterOptions,
    custom_prompt: str,
    *,
    mode: str = "portrait",
    view: str | None = None,
) -> str:
    identity = (
        "Preserve the person's recognisable facial characteristics, proportions and natural identity."
        if settings.preserve_face
        else "Allow a bold artistic reinterpretation of the subject's features."
    )
    parts = [
        f"Create an original artistic character artwork from the supplied portrait. {style.prompt}",
        identity,
        f"Composition: {settings.composition}.",
        f"Background direction: {settings.background}.",
    ]
    if settings.clothing:
        parts.append(f"Clothing direction: {settings.clothing}.")
    if settings.expression:
        parts.append(f"Facial expression: {settings.expression}.")
    if settings.colors:
        parts.append(f"Colour direction: {settings.colors}.")
    parts.append(
        {
            "subtle": "Artistic detail: restrained, elegant and minimal.",
            "balanced": "Artistic detail: balanced finish with clear focal hierarchy.",
            "rich": "Artistic detail: richly rendered, intricate and exhibition quality.",
        }[settings.detail]
    )
    if settings.remove_background:
        parts.append("Render the subject on a fully transparent background with clean, feathered edges.")
    if mode == "character":
        parts.append(f"Character sheet direction: {VIEW_DIRECTIONS.get(view or character.view, VIEW_DIRECTIONS['front'])}")
        if character.pose:
            parts.append(f"Pose direction: {character.pose}.")
        parts.append(
            "Keep the character's face, hairstyle, outfit language and colour identity consistent within this single artwork."
        )
    if custom_prompt:
        parts.append(f"Additional creative direction from the artist: {custom_prompt}")
    parts.append(NEGATIVE_DIRECTIONS)
    return "\n\n".join(parts)
