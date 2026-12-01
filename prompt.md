# FINAL CREATIVE DIRECTION — ART.GOTODEV.MA

Act as a world-class creative director, senior UI/UX designer, brand identity designer, and Full Stack software engineer.

Your mission is to refine the existing application into a visually exceptional, professionally engineered creative technology platform.

This instruction overrides all previous branding, logo, typography, naming, and conflicting visual design requirements.

Preserve the existing functional requirements and technical architecture.

## 1. Final product identity

Do not invent any new product name.

Use the following official identity:

- Product name: GoToDev Art
- Short name: Art
- Visual wordmark: art/
- Parent brand: GoToDev
- Official domain: https://art.gotodev.ma
- Repository name: gotodev-art
- MongoDB database: gotodev_art
- Product category: Creative Technology Studio
- Primary tagline: A Different Kind of Canvas.
- Secondary tagline: Human Imagination. Machine Intelligence.
- Brand signature: Art × Technology

Remove all references to Artify AI, NQCH, MORFA, and previously proposed product names.

The product must feel like an independent creative platform belonging to the GoToDev ecosystem.

Do not add the word AI unnecessarily to every heading, button, or branding element.

Artificial intelligence is the technology behind the experience, not the entire visual identity.

## 2. Quality expectations

The visual design should aspire to the quality of professionally designed contemporary creative agency websites, digital art exhibitions, and editorial design portfolios.

Create a distinctive, memorable visual experience.

The result must not look like:

- A generic AI-generated website.
- A conventional SaaS landing page.
- A purchased dashboard template.
- A generic AI image generator.
- A traditional Moroccan tourism website.
- A collection of disconnected Tailwind components.

Every design decision should be intentional.

Prioritize typography, composition, spacing, imagery, hierarchy, contrast, and original visual identity.

Use visual references from contemporary graphic design and independent art institutions as inspiration, without directly copying existing websites.

## 3. Creative direction

Combine the following design movements:

- Contemporary Moroccan graphic design.
- Swiss International Typographic Style.
- Editorial modernism.
- Contemporary art-gallery aesthetics.
- Experimental geometric composition.
- Restrained digital brutalism.
- Professional creative software interfaces.

Express Moroccan identity through:

- Abstract geometric patterns.
- Deconstructed zellige compositions.
- Modular graphic structures.
- Majorelle-inspired blue.
- Contemporary Arabic typography.
- Original cultural references.

Avoid stereotypical Moroccan imagery and unnecessary ornamentation.

Do not use traditional Moroccan arches everywhere.

Do not use traditional decorative motifs simply to fill empty space.

The website should look international while retaining a subtle Moroccan artistic personality.

## 4. Final color system

Implement the following semantic CSS design tokens:

    :root {
      --color-primary: #2439C9;
      --color-primary-hover: #1B2BA8;
      --color-background: #F4F2ED;
      --color-surface: #FFFFFF;
      --color-text: #171717;
      --color-text-secondary: #626262;
      --color-border: #DAD8D2;
      --color-muted: #EAE8E2;
      --color-success: #217A4B;
      --color-error: #B42318;
      --color-warning: #946200;
    }

Color usage:

- Use off-white as the dominant background.
- Use carbon black for typography and structural contrast.
- Use Majorelle blue selectively for primary actions and artistic compositions.
- Use white for workspace surfaces.
- Use neutral stone colors for subtle borders.

Avoid gradients entirely in the interface.

Generated artwork itself may contain gradients and different colors.

Maintain accessible contrast ratios.

Do not make every section use the primary blue color.

## 5. Final typography

Replace every previously specified font system.

Use:

- Clash Display for display headings and brand typography.
- General Sans for body text and user interface components.
- Alexandria for Arabic typography.
- JetBrains Mono for technical metadata and editorial numbering.

Configure the following design tokens:

    --font-display: 'Clash Display', sans-serif;
    --font-body: 'General Sans', sans-serif;
    --font-arabic: 'Alexandria', sans-serif;
    --font-mono: 'JetBrains Mono', monospace;

Use official font sources and locally hosted WOFF2 files where licensing permits.

Retain applicable font licenses.

Use variable fonts where available.

Typography should be one of the most important visual elements of the application.

Desktop typography guidelines:

- Hero display: 96–144px where layout permits.
- H1: 64–96px.
- H2: 40–64px.
- H3: 24–32px.
- Body: 15–18px.
- Interface: 13–15px.
- Technical labels: 11–12px.

Use responsive CSS clamp expressions.

Use tight but readable headline letter spacing.

Avoid applying uppercase text to every element.

Keep the Creative Studio interface compact and readable.

## 6. Custom logo design

Create an original professional vector identity for art.gotodev.ma.

The primary wordmark should be:

art/

The slash represents a transition between reality and artistic interpretation, as well as a subtle reference to software engineering.

Include a smaller GOTODEV signature where appropriate.

Create an original abstract emblem inspired by geometric transformation, modular composition, and Moroccan visual heritage.

The emblem must:

- Work at favicon size.
- Remain recognizable in monochrome.
- Use intentional negative space.
- Be geometrically balanced.
- Have a distinctive silhouette.
- Avoid unnecessary detail.

Do not use:

- AI sparkle symbols.
- Robot icons.
- Brain icons.
- Paintbrush icons.
- Generic eight-point star outlines.
- Generic lettermark templates.
- Gradients.
- Registered trademark symbols.

Create optimized SVG assets:

    logo-horizontal.svg
    logo-stacked.svg
    logo-symbol.svg
    logo-black.svg
    logo-white.svg
    logo-blue.svg
    favicon.svg

Create a reusable React Logo component with appropriate variants.

Do not use a Lucide icon as the official brand logo.

## 7. Design system and layout

Implement a complete reusable design system.

Use a 12-column editorial layout on desktop.

Use responsive grids on tablets and mobile devices.

Desktop content container:

- Maximum width: approximately 1440–1600px.
- Generous horizontal margins.
- Consistent alignment.

Use an intentional spacing scale:

    4, 8, 12, 16, 24, 32, 48, 64, 96, 128

Border radius:

- Buttons: 0–4px.
- Inputs: 4px.
- Image containers: 0–4px.
- Cards: 0–8px.
- Modals: up to 8px.

Do not use a large border radius on every component.

Use thin structural borders to establish visual hierarchy.

Use shadows only where necessary for floating UI elements such as dropdowns and dialogs.

Create a consistent icon system using Lucide React.

Prefer simple rectangular compositions, large image areas, clear typography, and strong alignment.

## 8. Landing page

Create an exceptional editorial landing page with a distinctive visual narrative.

### Navigation

Left:

- Custom art/ GoToDev logo.

Center:

- Studio
- Gallery
- Character Lab
- About

Right:

- Language selector.
- Enter Studio button.

Use a clean navigation bar with a thin bottom border.

Do not use a floating glassmorphism navigation bar.

### Hero section

Editorial label:

INDEPENDENT CREATIVE TECHNOLOGY — MOROCCO

Main headline:

A DIFFERENT
KIND OF
CANVAS.

Use Clash Display with an oversized editorial treatment.

Highlight CANVAS using Majorelle blue.

Supporting paragraph:

Transform human portraits into original artistic characters. Explore new visual identities through imagination, artificial intelligence, and multimedia creation.

Primary CTA:

Enter Studio

Secondary CTA:

Explore Gallery

Use a large before-and-after artwork composition.

Display:

- Original human portrait.
- Transformed digital character.
- Editorial image labels.
- Artwork index.
- Selected artistic style.

The hero should establish the identity of the product immediately.

Do not place every element inside a card.

Use intentional asymmetric composition and large visual areas.

### Artistic styles section

Section heading:

IMAGINATION HAS NO FORM.

Present selected artistic styles through large artwork previews.

Avoid repetitive small feature cards.

Create an editorial exhibition layout with different image sizes.

Include:

- 3D character.
- Anime.
- Graphic novel.
- Clay animation.
- Digital illustration.
- Watercolor.
- Moroccan Heritage.

### Before and after section

Section heading:

FROM HUMAN TO ARTWORK.

Implement an accessible interactive image comparison slider.

Include meaningful descriptions and visual metadata.

Use actual generated examples where available.

Do not label unrelated images as a genuine transformation pair.

### Moroccan Heritage section

Section heading:

CULTURE, REINTERPRETED.

Create a distinctive visual composition inspired by contemporary Moroccan art.

Present artistic interpretations of:

- Zellige geometry.
- Marrakech visual culture.
- Andalusian architecture.
- Atlas landscapes.
- Sahara color compositions.
- Contemporary Moroccan posters.

Use original abstract SVG patterns to complement the artwork.

Avoid turning this section into a tourism advertisement.

### Workflow section

Present the creation process with oversized editorial numbering.

01 — Upload
02 — Reimagine
03 — Create
04 — Export

Use an open layout with typography, thin dividers, and concise explanations.

Avoid four identical rounded cards.

### Gallery section

Section heading:

SELECTED WORKS.

Create an exhibition-inspired image gallery.

Use artwork titles, style information, and image numbering.

The artwork should remain the primary visual focus.

### Final CTA

Use a bold typographic composition with a solid Majorelle blue or carbon black background.

Headline:

MAKE SOMETHING
THAT DIDN'T EXIST.

Button:

Enter the Studio

### Footer

Include:

- art/ GoToDev logo.
- Studio navigation.
- Gallery navigation.
- Academic project information.
- Privacy information.
- Link to https://gotodev.ma.
- Copyright information.
- Language selector.

Do not invent social media profiles, testimonials, awards, or user statistics.

## 9. Creative Studio interface

The Creative Studio should look like a genuine professional multimedia creation application.

Do not simply reuse landing page components inside the studio.

Create a functional three-panel workspace.

### Top toolbar

Include:

- Logo.
- Workspace name.
- Project or character name.
- Undo and redo where supported.
- Zoom controls.
- Comparison mode.
- Fullscreen mode.
- Export action.

Only expose controls that have working functionality.

### Left sidebar

Include:

- Source image upload.
- Image preview.
- Replace image.
- Remove image.
- Artistic style categories.
- Style thumbnails.
- Selected style indicator.
- Moroccan Heritage collection.

Use compact layouts and clear selection states.

### Central canvas

Use a large neutral workspace.

Implement:

- Original image.
- Generated image.
- Side-by-side comparison.
- Before/after slider.
- Zoom.
- Fullscreen preview.
- Fit-to-canvas.
- Loading state.
- Empty state.
- Error state.
- Transparent image background pattern.

Avoid distracting decorative patterns behind the artwork.

### Right sidebar

Include:

- Character settings.
- Custom prompt.
- Clothing preferences.
- Expression.
- Background.
- Color preferences.
- Composition.
- Artistic detail.
- Aspect ratio.
- Preserve facial characteristics.
- Background removal.
- Generate button.

Use grouped settings with clear labels.

Use minimal separators instead of placing each setting inside a rounded card.

### Bottom status bar

Use JetBrains Mono.

Display real information:

- Image resolution.
- Image format.
- AI model.
- Processing duration.
- Generation state.

Do not invent technical information.

### Mobile behavior

Use responsive tabs or drawers for settings.

Maintain a large artwork preview.

Keep the main generation action accessible.

Prevent horizontal scrolling and overlapping controls.

## 10. Gallery design

Create an independent art exhibition aesthetic.

Use:

- Editorial image grids.
- Large visual previews.
- Thin dividers.
- Artwork numbering.
- Minimal metadata.
- Style filtering.
- Search.
- Favorites.
- Download actions.
- Fullscreen artwork viewing.

Avoid overly rounded cards.

Do not display multiple nested containers around every artwork.

When users have not generated artwork, show an intentional empty state with a clear path to the Creative Studio.

## 11. Character Lab

Maintain the same professional creative workspace design.

Allow users to generate:

- Character views.
- Facial expressions.
- Different poses.
- Full-body interpretations.
- Character contact sheets.

Display generated assets on a clear neutral canvas.

Use consistent image framing and technical metadata.

Do not promise perfect character consistency.

Clearly communicate experimental AI limitations.

## 12. Original visual assets

Create original reusable SVG artwork and geometric compositions for the brand.

Use abstract geometry inspired by:

- Zellige tessellation.
- Modular forms.
- Transformation.
- Repetition.
- Negative space.
- Visual abstraction.

Maintain a consistent design language.

Do not use random external images that may disappear.

Store appropriate image assets locally.

Use properly licensed demo artwork.

If actual generated artwork is unavailable, clearly distinguish demo placeholders from genuine AI results.

Never fabricate a before-and-after transformation.

## 13. Motion design

Use subtle, professionally executed motion.

Implement:

- Staggered hero text reveals.
- Artwork reveal animations.
- Smooth image transitions.
- Subtle hover interactions.
- Animated comparison interactions.
- Geometric generation loading animation.
- Responsive navigation transitions.

Use Framer Motion where appropriate.

Animation duration should generally remain between 150ms and 500ms.

Avoid:

- Excessive parallax.
- Continuous floating elements.
- Animated gradient backgrounds.
- Overly dramatic page transitions.
- Scroll hijacking.
- Animations that delay interaction.

Respect prefers-reduced-motion.

## 14. Strict anti-AI-template rules

Do not use any of the following:

- Purple gradients.
- Gradient typography.
- Glassmorphism.
- Glowing cards.
- Neon borders.
- Floating blurred circles.
- Excessive rounded containers.
- Generic sparkle icons.
- Repetitive feature card grids.
- Fake dashboard statistics.
- Fake testimonials.
- Fake customer logos.
- Excessive badges.
- Unnecessary emojis.
- Generic marketing copy.
- Excessive shadows.
- Every section being centered.
- Identical spacing and composition across all sections.

Create different visual compositions for different sections.

The interface should look intentionally designed by a human creative team.

## 15. Preserve the technical architecture

Continue using:

Frontend:

- React JSX.
- Vite.
- Tailwind CSS.
- React Router DOM.
- Axios.
- Lucide React.
- Framer Motion.

Backend:

- Python.
- FastAPI.
- Pydantic.
- Asynchronous PyMongo.

Database:

- MongoDB Atlas.
- Standard mongodb:// connection string.
- Non-SRV only.

Artificial intelligence:

- Gemini Image API.
- Official Google Gen AI Python SDK.
- Configurable AI model identifier.
- Extensible AI provider architecture.

Multimedia processing:

- Pillow.
- OpenCV.
- Optional rembg.

Do not introduce TypeScript.

Do not use Next.js.

Do not reintroduce SQLite or SQLAlchemy.

Do not use mongodb+srv://.

Preserve all existing API functionality, security requirements, session ownership, image storage, privacy considerations, multilingual support, testing, and documentation.

## 16. Environment configuration

Backend:

    APP_NAME="GoToDev Art"
    APP_ENV=development

    MONGODB_URI=
    MONGODB_DATABASE=gotodev_art

    AI_PROVIDER=gemini
    GEMINI_API_KEY=
    GEMINI_IMAGE_MODEL=

    STORAGE_DIR=./storage
    MAX_UPLOAD_SIZE_MB=10
    CORS_ORIGINS=http://localhost:5173

Frontend:

    VITE_API_BASE_URL=http://localhost:8000/api/v1

Keep all database credentials and AI API keys exclusively on the backend.

Use environment variables for production URLs.

The intended production frontend domain is:

https://art.gotodev.ma

Do not assume that DNS or hosting has already been configured.

## 17. SEO and project identity

HTML title:

GoToDev Art — Creative Technology Studio

Meta description:

A different kind of canvas. Transform human portraits into original digital characters and explore new creative possibilities through artificial intelligence and multimedia engineering.

Update:

- HTML metadata.
- Open Graph metadata.
- Favicon.
- Page titles.
- Canonical URLs.
- Sitemap.
- Robots.txt.
- Translation files.
- README.
- Academic documentation.
- API documentation.

Remove outdated product names from the project.

## 18. Academic context

Project title:

GoToDev Art — AI-Powered Artistic Character Creation and Multimedia Studio

Program:

Master d'Excellence – Multimedia Engineering

Module:

AI for Arts

Preserve the academic documentation covering:

- Generative AI.
- Image-to-image transformation.
- Digital image processing.
- Prompt engineering.
- Character design.
- Multimedia engineering.
- System architecture.
- AI evaluation.
- Ethical considerations.

The public-facing application should feel like a professional creative product rather than a university assignment.

Keep the academic context in the About page and project documentation.

## 19. Implementation and visual verification

Inspect the existing project first.

Then:

1. Remove outdated branding assets.
2. Implement the final design tokens.
3. Load and configure the new fonts.
4. Create the original SVG logo system.
5. Refactor the shared UI components.
6. Redesign the landing page.
7. Refine the Creative Studio.
8. Redesign the Gallery and Character Lab.
9. Verify responsive layouts.
10. Verify accessibility and keyboard navigation.
11. Verify that existing API functionality still works.
12. Execute frontend and backend tests.
13. Verify the production build.
14. Update all documentation.

If browser automation is available, inspect the actual rendered pages and capture screenshots.

Verify at these viewport widths:

- 390px mobile.
- 768px tablet.
- 1280px laptop.
- 1440px desktop.
- 1920px large desktop.

Look for typography issues, broken layouts, inconsistent spacing, overflow, weak visual hierarchy, missing assets, and generic template patterns.

Iteratively fix visual problems.

Do not consider the design finished merely because the components render.

Do not claim to have inspected screenshots or executed tests unless those actions actually occurred.

## 20. Final delivery requirements

The final application must be:

- Visually distinctive.
- Professionally branded.
- Artistically sophisticated.
- Contemporary and Moroccan-inspired.
- Fully responsive.
- Accessible.
- Functionally complete for the core MVP.
- Connected to the real Python backend.
- Connected to MongoDB Atlas through a standard non-SRV connection.
- Ready for Gemini API configuration.
- Suitable for a Master's-level project presentation.
- Suitable for a professional GoToDev portfolio.

Prioritize quality over unnecessary features.

Do not stop at a static design mockup.

Implement the changes directly in the existing project files.

The final result should make visitors feel that they are entering a contemporary digital creative studio, not opening another generic AI tool.

Begin implementation now.
