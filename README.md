# GoToDev Art

**Art × Technology**  
**Primary tagline:** A Different Kind of Canvas.  
**Secondary tagline:** Human Imagination. Machine Intelligence.

GoToDev Art is a multilingual creative technology platform for turning portrait images into original artistic characters and visual studies. It combines an editorial React interface with a FastAPI backend, session-based media ownership, optional MongoDB persistence, and multiple image-processing providers:

- **KIE.ai Seedream** image-to-image generation for anime, 3D, clay, watercolour, and the other studio styles.
- **OpenAI, OpenRouter, Meta, and Gemini** hosted providers for semantic, prompt-guided artwork.
- **A deterministic local Pillow/OpenCV pipeline** for offline stylistic previews and automatic fallback.

Official domain: **https://art.gotodev.ma**  
Repository: **[github.com/ELMACHHOUNE/art-gotodev](https://github.com/ELMACHHOUNE/art-gotodev)**  
GitHub: **[@ELMACHHOUNE](https://github.com/ELMACHHOUNE)**  
MongoDB database: **gotodev_art**  
API: **FastAPI**  
Frontend: **React 18 + Vite**

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Image Providers](#image-providers)
- [Data and Session Model](#data-and-session-model)
- [API Reference](#api-reference)
- [Frontend Pages](#frontend-pages)
- [Internationalization](#internationalization)
- [Brand and Design System](#brand-and-design-system)
- [Testing](#testing)
- [Demo Assets](#demo-assets)
- [Production Notes](#production-notes)
- [Security and Privacy](#security-and-privacy)
- [Scripts and Commands](#scripts-and-commands)
- [Copyright and Ownership](#copyright-and-ownership)
- [License and Use](#license-and-use)
- [Contributing](#contributing)
- [Attribution](#attribution)

---

## Features

### Public creative experience

- Editorial landing page with a distinctive art-gallery aesthetic
- Style showcase for 3D, anime, graphic novel, clay, illustration, watercolor, and Moroccan heritage art
- Interactive before-and-after artwork comparison
- Moroccan cultural reinterpretation section
- Four-step creation workflow
- Selected artwork gallery
- Multilingual English, French, and Arabic interface
- RTL layout support for Arabic
- Dynamic document title and social metadata
- Responsive layouts for desktop, tablet, and mobile

### Creative Studio

- Upload JPEG, PNG, or WebP portraits
- Select one of seven artistic styles
- Configure aspect ratio, detail, clothing, expression, composition, background, colors, and face preservation
- Generate portrait artwork or character interpretations
- Poll generation status from queued through completion or failure
- Compare original and generated artwork
- Maintain an in-browser session history
- Undo and redo studio settings
- Save favorites and browse the private gallery
- Download generated artwork
- Delete uploads and generations
- Keyboard shortcuts and fullscreen workspace support

### Character Lab

- Choose front, three-quarter, profile, full-body, or expression views
- Configure pose and expression
- Generate individual character views
- Generate a four-view character contact sheet
- Select character styles and generation settings

### Gallery

- Filter all artworks or favorites
- Filter by artistic style
- Search by title, prompt, or style name
- View an enlarged artwork modal
- Toggle favorites
- Download media
- Delete artworks
- Automatically refresh active queued or processing generations

---

## Technology Stack

### Frontend

| Technology            | Purpose                                     |
| --------------------- | ------------------------------------------- |
| React 18              | UI components and application state         |
| React Router 7        | Client-side routes                          |
| Vite 6                | Development server and production build     |
| JavaScript ES modules | Application source language                 |
| Tailwind CSS 3        | Utility-based styling foundation            |
| Axios                 | API communication and upload progress       |
| Framer Motion         | Interface animation                         |
| Lucide React          | UI icon system                              |
| Vitest                | Frontend unit testing                       |
| Testing Library       | Component and DOM testing                   |
| jsdom                 | Browser-like test environment               |
| @fontsource           | Alexandria and JetBrains Mono font packages |

Locally hosted custom WOFF2 assets provide Clash Display and General Sans typography.

### Backend

| Technology                  | Purpose                                    |
| --------------------------- | ------------------------------------------ |
| Python 3                    | Backend programming language               |
| FastAPI                     | REST API framework                         |
| Uvicorn                     | ASGI development server                    |
| Pydantic 2                  | Request, response, and settings validation |
| Pydantic Settings           | Environment configuration                  |
| MongoDB                     | Optional persistent repository             |
| PyMongo asynchronous client | MongoDB access                             |
| Pillow                      | Image decoding and transformations         |
| OpenCV                      | Additional deterministic image processing  |
| NumPy                       | Image arrays and pixel operations          |
| aiofiles                    | Async file storage operations              |
| Google Gen AI SDK           | Gemini image generation                    |
| HTTPX                       | HTTP integration support                   |
| python-multipart            | Multipart image uploads                    |
| python-dotenv               | Local environment loading                  |
| Pytest                      | Backend testing                            |

### Storage

- Local filesystem for source uploads and generated outputs
- Opaque UUID-based filenames
- Path traversal protection
- Private media endpoints
- Session ownership checks
- Optional public media origin configuration

### AI providers

- KIE.ai Seedream image-to-image configured as `seedream/5-flash-image-to-image` by default
- Optional OpenAI, OpenRouter, Meta, and Gemini image providers
- Automatic local fallback when a hosted provider fails or has no credits
- Local studio provider (`art-studio-local-v1`) built from Pillow and OpenCV

---

## Application Architecture

```text
Browser
  │
  ├── React / Vite application
  │     ├── Landing, Gallery, Studio, Character Lab, and About pages
  │     ├── Axios API client
  │     ├── Local language preference
  │     └── Studio draft/history stored in localStorage
  │
  ▼
FastAPI API (/api/v1)
  │
  ├── Session middleware
  │     └── HttpOnly art_session cookie
  │
  ├── Routers
  │     ├── health and metadata
  │     ├── styles
  │     ├── uploads
  │     ├── generations
  │     ├── characters
  │     └── private media
  │
  ├── Services
  │     ├── Image validation and processing
  │     ├── Prompt construction
  │     ├── Generation orchestration
  │     ├── Local or Gemini provider
  │     └── Filesystem storage
  │
  └── Repository
        ├── MongoDB when configured and reachable
        └── Ephemeral memory repository fallback
```

Generation requests are accepted asynchronously through FastAPI background tasks. The API returns immediately with `202 Accepted`, and the frontend polls the generation record until it reaches `completed` or `failed`.

---

## Project Structure

```text
gotodev-art/
├── backend/
│   ├── app/
│   │   ├── main.py                 # FastAPI initialization and middleware
│   │   ├── config.py               # Environment settings
│   │   ├── deps.py                 # Application dependency access
│   │   ├── repository.py           # MongoDB and memory repositories
│   │   ├── schemas.py              # Pydantic API models
│   │   ├── routers/
│   │   │   ├── health.py           # Health and metadata endpoints
│   │   │   ├── styles.py           # Artistic style catalog
│   │   │   ├── uploads.py          # Source image uploads
│   │   │   ├── media.py            # Private media serving
│   │   │   ├── generations.py      # Generation lifecycle
│   │   │   └── characters.py       # Character views and contact sheets
│   │   └── services/
│   │       ├── ai/                 # Provider interface, Gemini, and local provider
│   │       ├── generation_service.py
│   │       ├── image_processing.py
│   │       ├── prompts.py
│   │       ├── storage.py
│   │       └── styles.py
│   ├── storage/
│   │   ├── uploads/
│   │   └── outputs/
│   ├── tests/test_api.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   ├── brand/                  # SVG logos and favicon
│   │   ├── demo/                   # Demo artwork and heritage graphics
│   │   ├── fonts/                  # Locally hosted display and UI fonts
│   │   ├── og/                     # Social preview assets
│   │   ├── robots.txt
│   │   ├── sitemap.xml
│   │   └── site.webmanifest
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components/
│       │   ├── brand/
│       │   ├── gallery/
│       │   ├── landing/
│       │   ├── layout/
│       │   ├── studio/
│       │   └── ui/
│       ├── context/
│       ├── hooks/
│       ├── i18n/
│       ├── lib/
│       ├── pages/
│       └── test/
├── scripts/
│   └── generate_demo_assets.py
├── docs/
├── prompt.md
└── .gitignore
```

---

## Local Setup

### Prerequisites

- Python 3.11 or newer recommended
- Node.js 20 or newer recommended
- npm
- Optional: MongoDB or MongoDB Atlas
- Optional: a Gemini API key

### 1. Clone and enter the repository

```powershell
git clone https://github.com/ELMACHHOUNE/art-gotodev.git
cd art-gotodev
```

### 2. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

To deactivate the virtual environment:

```powershell
deactivate
```

### 3. Configure the frontend

```powershell
cd ..\frontend
npm install
```

Create `frontend/.env.local` only if the frontend should call a backend origin other than the Vite proxy:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

The default Vite configuration proxies `/api` to `http://localhost:8000`.

---

## Environment Variables

Configuration is loaded by `backend/app/config.py` from `backend/.env`.

| Variable                      | Default                  | Description                                                                         |
| ----------------------------- | ------------------------ | ----------------------------------------------------------------------------------- |
| `APP_NAME`                    | `GoToDev Art`            | API application name                                                                |
| `APP_ENV`                     | `development`            | Environment name; production enables secure cookies                                 |
| `MONGODB_URI`                 | empty                    | Standard MongoDB connection string                                                  |
| `MONGODB_DATABASE`            | `gotodev_art`            | MongoDB database name                                                               |
| `AI_PROVIDER`                 | `kie`                    | Provider mode: `kie`, `openai`, `openrouter`, `meta`, `gemini`, `studio`, or `local` |
| `AI_FALLBACK_LOCAL`           | `true`                   | Fall back to the local pipeline when the hosted provider fails                       |
| `KIE_API_KEY`                 | empty                    | KIE.ai API key                                                                      |
| `KIE_BASE_URL`                | `https://api.kie.ai`     | KIE task API base URL                                                               |
| `KIE_UPLOAD_URL`              | `https://kieai.redpandaai.co` | KIE temporary file-upload service                                              |
| `KIE_IMAGE_MODEL`             | `seedream/5-flash-image-to-image` | KIE image-to-image model                                                   |
| `KIE_IMAGE_SIZE`              | `2K`                     | Seedream output size: `1K`, `1.5K`, or `2K`                                          |
| `KIE_POLL_INTERVAL_SECONDS`   | `3`                      | Polling interval while a KIE task is generating                                      |
| `KIE_TIMEOUT_SECONDS`         | `360`                    | Maximum wait for a KIE task                                                         |
| `OPENAI_API_KEY`              | empty                    | OpenAI API key                                                                      |
| `OPENROUTER_API_KEY`          | empty                    | OpenRouter API key                                                                  |
| `META_API_KEY`                | empty                    | Meta Model API key                                                                  |
| `GEMINI_API_KEY`              | empty                    | Google Gemini API key                                                               |
| `GEMINI_IMAGE_MODEL`          | `gemini-2.5-flash-image` | Gemini image model                                                                  |
| `STORAGE_DIR`                 | `./storage`              | Upload/output storage directory, resolved relative to the backend working directory |
| `MAX_UPLOAD_SIZE_MB`          | `10`                     | Maximum accepted source image size                                                  |
| `CORS_ORIGINS`                | `http://localhost:5173`  | Comma-separated allowed browser origins                                             |
| `PUBLIC_MEDIA_BASE_URL`       | empty                    | Optional absolute media origin                                                      |
| `SESSION_COOKIE_NAME`         | `art_session`            | HttpOnly session cookie name                                                        |
| `SESSION_COOKIE_MAX_AGE_DAYS` | `365`                    | Session cookie lifetime                                                             |
| `API_PREFIX`                  | `/api/v1`                | REST API prefix                                                                     |
| `MEDIA_URL_PREFIX`            | `/api/v1/media`          | Private media URL prefix                                                            |

When `MONGODB_URI` is empty or cannot be reached, the backend automatically uses an in-memory repository. Memory data and sessions disappear when the process restarts.

Keep `KIE_API_KEY`, `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `META_API_KEY`, and `GEMINI_API_KEY` private. Do not commit real credentials or `backend/.env`.

---

## Running the Application

### Start the backend

From the project root:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- API root: `http://127.0.0.1:8000/`
- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`
- Health: `http://127.0.0.1:8000/api/v1/health`
- Metadata: `http://127.0.0.1:8000/api/v1/meta`

### Start the frontend

Open another terminal:

```powershell
cd frontend
npm run dev
```

Open:

- `http://localhost:5173/`

### Run a frontend build

```powershell
cd frontend
npm run build
npm run preview
```

The production bundle is written to `frontend/dist`.

---

## Image Providers

### KIE.ai provider

Set this in `backend/.env`:

```env
AI_PROVIDER=kie
KIE_API_KEY=your-api-key
KIE_IMAGE_MODEL=seedream/5-flash-image-to-image
KIE_IMAGE_SIZE=2K
```

The KIE provider uploads the source portrait to KIE's temporary file service, creates a Seedream image-to-image task, polls the task until it completes, downloads the result, and normalizes it to the requested aspect ratio. Seedream does not support `4:5` directly, so the provider generates `3:4` and the local pipeline crops the result to `4:5`.

The default model handles all seven studio styles, including Anime, 3D Character, Clay Animation, Graphic Novel, Digital Illustration, Watercolour, and Moroccan Heritage.

### Automatic local fallback

When `AI_FALLBACK_LOCAL=true`, a hosted-provider failure or credit error returns a deterministic local result instead of failing the request. The generation record still reports the local provider and includes fallback metadata.

### Gemini provider

Set this in `backend/.env`:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-api-key
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
```

The Gemini provider receives the source image and a constructed prompt containing the selected style, settings, character options, and view. It can create semantic changes such as clothing, pose, background, or character appearance.

Character consistency is experimental: multiple views are artistic interpretations and are not guaranteed to represent the exact same 3D asset.

### Local provider

Choose the local pipeline explicitly:

```env
AI_PROVIDER=studio
```

`AI_PROVIDER=local` is also accepted as an alias. The provider is selected locally with a deterministic image pipeline when Gemini is not configured or not selected.

The local provider:

- Uses Pillow and OpenCV
- Applies style-specific color and texture transformations
- Normalizes the result to the requested aspect ratio
- Optionally removes or replaces the background
- Produces a PNG output
- Clearly identifies itself as a local stylistic preview
- Cannot infer entirely new clothing or poses the way a semantic AI provider can

---

## Data and Session Model

A new browser receives an opaque, random session cookie named `art_session`. The session middleware validates and renews it for up to 365 days by default.

Every upload and generation is associated with the session that created it. Private media requests must be made by the owner session.

### MongoDB collections

With a MongoDB connection, the repository uses:

- `sessions`
- `uploads`
- `generations`

The repository creates indexes for session activity, created time, style, favorites, and media storage paths.

### In-memory fallback

Without MongoDB, uploads and generations are retained only in process memory. This mode is intended for local development and demos. It is not durable and does not synchronize across workers.

---

## API Reference

All application endpoints are rooted at `/api/v1`.

| Method   | Endpoint                                | Description                                      |
| -------- | --------------------------------------- | ------------------------------------------------ |
| `GET`    | `/health`                               | Application and provider status                  |
| `GET`    | `/meta`                                 | Provider, database, storage, and upload metadata |
| `GET`    | `/styles`                               | Seven-style catalog and style categories         |
| `POST`   | `/uploads`                              | Upload and validate a JPEG, PNG, or WebP image   |
| `DELETE` | `/uploads/{upload_id}`                  | Delete an owned upload                           |
| `GET`    | `/media/{kind}/{filename}`              | Serve private uploaded or generated media        |
| `POST`   | `/generations`                          | Queue a portrait generation                      |
| `GET`    | `/generations`                          | List owned generations with optional filters     |
| `GET`    | `/generations/{generation_id}`          | Get one generation and its status                |
| `POST`   | `/generations/{generation_id}/favorite` | Toggle favorite status                           |
| `DELETE` | `/generations/{generation_id}`          | Delete an owned generation                       |
| `GET`    | `/characters/options`                   | Get character views, poses, and expressions      |
| `POST`   | `/characters/generations`               | Queue one character generation                   |
| `POST`   | `/characters/contact-sheets`            | Queue a four-view character contact sheet        |

Interactive API documentation is available at `/docs` and `/redoc`.

### Generation status values

- `queued`
- `processing`
- `completed`
- `failed`

### Supported aspect ratios

- `1:1`
- `4:5`
- `3:4`
- `16:9`
- `9:16`

### Generation detail values

- `subtle`
- `balanced`
- `rich`

---

## Frontend Pages

| Route            | Purpose                                    |
| ---------------- | ------------------------------------------ |
| `/`              | Editorial landing page                     |
| `/studio`        | Portrait creation studio                   |
| `/character-lab` | Character view and contact-sheet generator |
| `/gallery`       | Private session gallery                    |
| `/about`         | Project and brand information              |
| `*`              | Not-found page                             |

---

## Internationalization

GoToDev Art ships with dictionaries for:

- English — LTR
- French — LTR
- Arabic — RTL

The selected language is saved to `localStorage` under `gotodev-art-language`. Arabic changes document direction and uses the Alexandria font for application text. The custom brand wordmark remains in the Clash Display identity font.

Dictionary files live in `frontend/src/i18n/`.

---

## Brand and Design System

The brand identity is based on the following official visual system:

- Product: **GoToDev Art**
- Short name: **Art**
- Wordmark: **art/**
- Parent brand: **GoToDev**
- Category: **Creative Technology Studio**
- Signature: **Art × Technology**

### Brand assets

The `frontend/public/brand` directory contains:

- `logo-horizontal.svg`
- `logo-stacked.svg`
- `logo-symbol.svg`
- `logo-black.svg`
- `logo-white.svg`
- `logo-blue.svg`
- `favicon.svg`

The `Wordmark` React component provides the reusable visual wordmark.

### Color tokens

- Primary: `#2439C9`
- Primary hover: `#1B2BA8`
- Background: `#F4F2ED`
- Surface: `#FFFFFF`
- Text: `#171717`
- Secondary text: `#626262`
- Border: `#DAD8D2`
- Muted: `#EAE8E2`
- Success: `#217A4B`
- Error: `#B42318`
- Warning: `#946200`

### Typography

- Clash Display — display headings and brand typography
- General Sans — interface and body text
- Alexandria — Arabic typography
- JetBrains Mono — technical metadata and editorial numbering

The interface uses a compact, editorial layout with thin borders, a restrained 12-column layout pattern, generous spacing, and square or small-radius surfaces.

---

## Testing

### Backend tests

Run from `backend`:

```powershell
pytest -v
```

Backend coverage includes:

- Health and metadata endpoints
- Style and character options
- Non-image upload rejection
- Local generation flow
- Generation status and media serving
- Favorites and generation listing
- Character generation
- Session-owned data behavior

### Frontend tests

Run from `frontend`:

```powershell
npm test
```

Watch mode:

```powershell
npm run test:watch
```

Frontend coverage includes i18n dictionaries and utility functions.

---

## Demo Assets

The original demo assets under `frontend/public/demo` and the Open Graph image under `frontend/public/og` can be regenerated with:

```powershell
python scripts/generate_demo_assets.py
```

The script:

- Draws original portrait and heritage-style artwork from scratch
- Uses the backend local image-processing pipeline for transformations
- Does not depend on external source images
- Produces reproducible before-and-after demonstration pairs
- Writes style previews, gallery works, heritage SVG assets, and social imagery

Run it from the repository root with Python dependencies and the backend import path available.

---

## Production Notes

- Run `npm run build` for the frontend and serve `frontend/dist` through a static host or reverse proxy.
- Run the FastAPI app with Uvicorn behind a production ASGI server or platform.
- Set `APP_ENV=production` for secure session cookies.
- Configure both frontend and backend CORS origins correctly.
- Configure `PUBLIC_MEDIA_BASE_URL` when the API is exposed from a dedicated origin.
- Configure `MONGODB_URI` and `MONGODB_DATABASE` for durable data.
- Provision persistent writable storage for uploaded and generated files.
- If multiple backend workers or replicas are used, share a common persistent filesystem or replace local storage with an external media service.
- `/api/v1/media` is private and session-gated; CDN caching must not bypass application ownership checks.
- Add TLS termination and appropriate reverse-proxy forwarding rules.
- Do not expose API keys in frontend environment variables or source code.

---

## Security and Privacy

Current protections include:

- HttpOnly session cookies
- SameSite cookie policy
- Secure cookies in production
- Origin checks for unsafe HTTP methods
- CORS allowlist
- Security headers
- Private media ownership validation
- Image format validation and sanitization
- Upload size limits
- UUID-based, opaque filenames
- Path traversal checks
- Pydantic input limits and type validation
- Session-scoped generation and upload records

The system stores portraits and generated artworks. Production deployments should add explicit retention, deletion, consent, moderation, logging, and privacy policies appropriate to the target audience.

---

## Scripts and Commands

### Backend

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
pytest -v
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
npm run build
npm run preview
npm test
npm run test:watch
```

### Demo assets

```powershell
python scripts/generate_demo_assets.py
```

---

## Copyright and Ownership

Copyright © 2026 ELMACHHOUNE. All rights reserved.

GoToDev Art and the **art/** brand identity, including its visual presentation, logo assets, original UI composition, and demo artwork, are associated with ELMACHHOUNE and the GoToDev ecosystem.

Repository: [https://github.com/ELMACHHOUNE/art-gotodev](https://github.com/ELMACHHOUNE/art-gotodev)  
Maintainer: [ELMACHHOUNE](https://github.com/ELMACHHOUNE)

## License and Use

This README is documentation for the GoToDev Art repository. Before redistributing or commercially deploying the project, add an explicit license file such as `LICENSE` or `LICENSE.md` and include the applicable copyright notice.

Unless a separate license is added, no permission is granted to copy, modify, distribute, or commercially use this project's source code or brand assets. Font files, third-party libraries, Gemini integration, generated artwork, and other included materials may be subject to their own licenses or terms.

Third-party names and trademarks remain the property of their respective owners and are used only to identify the technologies or services involved.

## Contributing

Contributions are welcome after the project license is finalized. Before submitting changes:

1. Fork the [ELMACHHOUNE/art-gotodev](https://github.com/ELMACHHOUNE/art-gotodev) repository.
2. Create a focused feature or fix branch.
3. Follow the existing React, FastAPI, Pydantic, and accessibility conventions.
4. Run the frontend and backend test suites.
5. Submit a pull request with a clear description and screenshots or API examples where relevant.

## Attribution

- **Project:** GoToDev Art
- **Copyright holder:** ELMACHHOUNE
- **Repository:** [ELMACHHOUNE/art-gotodev](https://github.com/ELMACHHOUNE/art-gotodev)
- **Official domain:** [art.gotodev.ma](https://art.gotodev.ma)

---
