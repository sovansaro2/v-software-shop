# V Software

A digital software storefront and distribution platform for Desktop (**Windows, macOS, Linux**) and Mobile (**iOS, Android**) applications, featuring an interactive 3D Galaxy Orbit showcase, a 3D Perspective Crystal Glass Dock, full **Khmer (`km`) & English (`en`)** localization, **Light & Dark** themes, Firebase Authentication & Firestore persistence, and an Admin Application Studio.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), React Router DOM, Zustand, Lucide React
- **Backend**: Express (`server.ts`) with Multer file uploads, SHA-256 checksums, Firebase Admin ID token verification, protected `/api/download/:id` delivery, and KHQR / ABA PayWay HMAC signing
- **Database & Auth**: Firebase Authentication & Cloud Firestore (`firestore.rules`, `firebase-blueprint.json`)
- **Typography**: `Kantumruy Pro` (Khmer Unicode with `letter-spacing: 0` safety), `Plus Jakarta Sans`, `Syne`, and `JetBrains Mono`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables (optional for ABA PayWay / KHQR):

```bash
cp .env.example .env
```

3. Run the development server on `http://localhost:3000`:

```bash
npm run dev
```

## Scripts

```bash
npm run dev      # Start Express + Vite development server on port 3000
npm run lint     # Run TypeScript type checking (tsc --noEmit)
npm run build    # Build production frontend bundle to dist/
npm run start    # Start production Express server
```

## Project Structure

```text
├── server.ts                  # Express API server (uploads, protected downloads, KHQR/ABA PayWay)
├── firestore.rules            # Firestore security rules
├── firebase-blueprint.json    # Firestore schema blueprint
├── .env.example               # Environment variable template
└── src/
    ├── components/
    │   ├── account/           # Personal account overview, avatar cropper, 3D profile hero
    │   ├── home/              # 3D GalaxyOrbitCanvas, MacPreviewStage, 3D Glass MacDock, Inspector
    │   ├── layout/            # Navigation, CommandPalette, MobileDrawer, Starfield, Footer
    │   ├── payments/          # CheckoutModal (KHQR / ABA PayWay)
    │   ├── products/          # ProductAppIcon, AppScreenshotPreview
    │   ├── studio/            # Admin Application Studio & 3D Icon Studio
    │   └── ui/                # Shared UI controls & FirebaseErrorBoundary
    ├── context/               # AuthContext, CatalogContext
    ├── data/                  # Built-in software catalog seed data
    ├── hooks/                 # useAnimatedCounter, useReducedMotion
    ├── i18n/                  # Khmer & English translations
    ├── layouts/               # MainLayout
    ├── lib/                   # Firebase SDK init, validation, motion presets
    ├── pages/                 # Home, Mobile, Products, Studio, Manage, Account, Support, About, Login, Legal
    ├── services/              # Account, software, order, and ticket Firestore services
    ├── store/                 # Theme, language, and toast Zustand stores
    ├── styles/                # tokens.css & glass.css
    ├── types/                 # TypeScript domain models
    └── utils/                 # Formatting helpers
```
