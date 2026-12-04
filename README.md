# KromSoft — Personal Software & Tools Store

A minimal, responsive personal e-commerce storefront for desktop applications, utilities, and computer tools, crafted in a **Minimal Soft 3D Claymorphism** aesthetic with warm eggshell cream surfaces, pastel soft-3D illustrations, and fresh green interactive accents.

## Tech Stack

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4** with reusable Claymorphism shadow and surface utilities (`src/styles/clay.css`)
- **Motion for React** (`motion/react`) with full `prefers-reduced-motion` support
- **React Router DOM** with route-based lazy loading
- **Zustand** with `LocalStorage` persistence for shopping cart state
- **Lucide React** for functional UI icons
- **Typography**: `Plus Jakarta Sans` (English) + `Noto Sans Khmer` (Khmer Unicode)

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build & Type Check

```bash
npm run lint
npm run build
```

## Project Structure

```text
src/
├── assets/
│   ├── images/          # Generated soft-3D clay illustrations
│   └── assets.ts        # Centralized image path registry
├── components/
│   ├── ui/              # ClayCard, ClayButton, ClayIconButton, ClayInput, ClayBadge, ClayModal, ClayToast
│   ├── layout/          # ClayNavigation, MobileDrawer, SearchModal, Footer, StoreLogo
│   ├── home/            # HeroSection, CategoriesSection, ProductsSection
│   ├── products/        # ClayProductCard, ClayCategoryCard, ProductAppIcon, AppScreenshotPreview
│   └── cart/            # CartItemRow
├── pages/               # Home, Products, ProductDetail, Cart, Checkout, Support, About, Login
├── layouts/             # MainLayout
├── data/                # Editable demonstration catalog (products.ts)
├── store/               # cartStore.ts (Zustand + LocalStorage), toastStore.ts
├── hooks/               # useReducedMotion.ts
├── types/               # product.ts
├── utils/               # format.ts
└── styles/              # clay.css
```

## Demonstration Data & Backend Integration Notes

The initial catalog (`KH Office Editor`, `RV PDF Downloader`, and `RV PDF View`) is stored in `src/data/products.ts` as editable demonstration data.

The following capabilities require a dedicated backend service before commercial launch (never store payment secrets or signing keys in the frontend):

1. **Authentication & Accounts (`/login`)**: Real sign-in, password hashing, session cookies/tokens, and order history.
2. **Payment Processing (`/checkout`)**: Server-side integration for **KHQR**, **ABA PayWay**, or card gateways with webhook verification. Checkout is explicitly marked as Demonstration Mode and does not simulate paid confirmations.
3. **License Management**: Backend generation, storage, and validation of per-user desktop license keys.
4. **Secure Digital Downloads**: Signed, expiring download URLs and SHA-256 checksums for Windows (`.exe`) and macOS (`.dmg`) installers.
