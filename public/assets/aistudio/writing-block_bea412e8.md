# PROJECT: Personal Software & Tools Store

## 1. Project Overview

Build a complete, modern, responsive personal e-commerce website for selling desktop software, digital applications, and useful computer tools.

This is a small independent software store, not a large marketplace. Initially, there will only be a few products.

The website must feel simple, friendly, lightweight, professional, and visually distinctive.

Use the attached desktop and mobile UI reference images as the primary visual design references.

Prioritize visual consistency with these reference images rather than creating a completely different design.

## 2. Technology Stack

Use the following technologies:

- React JS
- TypeScript
- Vite
- Tailwind CSS
- Motion for React (Framer Motion)
- Lucide React for functional UI icons
- React Router DOM
- Zustand for shopping cart state management
- LocalStorage for cart persistence

Use a clean, reusable component-based architecture.

Do not use Bootstrap, Material UI, or heavy prebuilt UI frameworks.

Do not use Three.js or WebGL. The soft 3D appearance should be achieved through optimized 3D illustration assets and CSS.

## 3. Design Style

The primary design style is:

**Minimal Soft 3D — Claymorphism**

Design characteristics:

- Minimalist layout
- Soft 3D cartoon illustrations
- Rounded corners
- Soft inner and outer shadows
- Subtle highlights
- Pastel colors
- Warm cream backgrounds
- Spacious layouts
- Minimal text
- Friendly visual appearance
- Clean typography
- Soft and natural depth

The website should look like a collection of soft clay objects arranged on a warm cream surface.

Avoid excessive decoration, complex gradients, neon effects, dark backgrounds, excessive glassmorphism, and unnecessary text.

## 4. Color Palette

Use the following design tokens consistently:

- Main Background: #FFF5E6
- Card Background: #FFFAF2
- Secondary Background: #F5E5CE
- Primary Green: #279B65
- Dark Green: #145C49
- Soft Green: #DDF2D5
- Primary Text: #263832
- Secondary Text: #8A8175
- Highlight: #FFFFFF

Use Eggshell Cream as the dominant website color.

Green should be used mainly for interactive elements, buttons, active navigation states, and prices.

Product illustrations may use pastel blue, green, red, and yellow.

Maintain sufficient text and control contrast for accessibility.

## 5. Typography

Use:

- English font: Plus Jakarta Sans or Nunito Sans
- Khmer font: Khmer OS Battambang or Noto Sans Khmer

Support both English and Khmer text rendering.

Use minimal text throughout the interface.

Typography should be rounded, friendly, and easy to read.

Avoid oversized marketing headlines, long paragraphs, and unnecessary promotional content.

## 6. Claymorphism Design System

Create reusable design components:

- ClayCard
- ClayButton
- ClayIconButton
- ClayInput
- ClayBadge
- ClayModal
- ClayNavigation
- ClayProductCard
- ClayCategoryCard

Use:

- Card border radius: 24–32px
- Button border radius: 14–18px
- Icon container border radius: 18–24px
- Navigation border radius: 32–40px

Create soft depth using multiple CSS shadows:

```css
.clay-card {
  background: #FFFAF2;
  border-radius: 28px;
  border: 1px solid rgba(255,255,255,0.85);
  box-shadow:
    8px 12px 24px rgba(166,122,70,0.13),
    inset 3px 3px 8px rgba(255,255,255,0.9),
    inset -4px -4px 10px rgba(210,176,130,0.12);
}
```

Use Tailwind CSS for layouts, spacing, typography, responsive behavior, and component styling.

Define reusable CSS utilities for clay shadows and visual effects.

## 7. Desktop Homepage

### Navigation Bar

Create a floating rounded navigation bar near the top of the page.

Include:

- Store logo
- Home icon
- Products icon
- Categories icon
- Support icon
- Search icon
- Shopping cart icon with item count
- Profile icon

Use minimal navigation text. Provide tooltips and accessible labels for icon-only controls.

Use a soft cream background, subtle white border, and warm shadow.

Highlight the active navigation item with a soft green rounded container.

### Hero Section

Create a large visual hero section without excessive marketing text.

Use a soft 3D cartoon illustration featuring:

- Laptop computer
- Software package
- Download icon
- Settings gear
- Small decorative plant
- Rounded cream platform

The illustration should have soft studio lighting, rounded edges, pastel materials, and realistic soft shadows.

Use a cream background that blends naturally into the main website background.

Do not add large headlines or long descriptions over the illustration.

Include three small carousel indicators only when multiple real hero slides exist.

### Categories Section

Display three category cards in a horizontal row:

1. Software
2. Utilities
3. Tools

Each category card should contain one large soft 3D illustration and one short label.

Use spacious cards with rounded corners and subtle shadows.

Do not add long descriptions.

### Products Section

Create a responsive product grid.

Each product card should include:

- Soft 3D product icon or software cover
- Product name
- Platform information
- Price
- Add to Cart icon button
- Product Details link

Keep the card layout compact and clean.

Display only available products.

Do not fill the website with unnecessary dummy products.

Use the following sample products during development:

- KH Office Editor
- RV PDF Downloader
- RV PDF View

Treat these as editable demonstration data. Do not assume they are commercially released or assign real prices without confirmation.

### Footer

Create a small, simple footer containing:

- Store logo
- Copyright
- Contact
- Privacy Policy
- Terms

Avoid a large multi-column footer.

## 8. Mobile Responsive Design

The mobile website must follow the attached mobile UI reference.

Do not simply shrink the desktop layout.

Create a dedicated responsive layout for mobile devices.

### Mobile Header

Include:

- Small logo
- Store name
- Shopping cart icon
- Hamburger menu

Keep the header compact and uncluttered.

### Mobile Hero

Display the same soft 3D illustration in a compact responsive layout.

Use approximately 200–260px of height on standard mobile screens, adjusting naturally for smaller devices.

### Mobile Categories

Display three equal-width category cards in one row.

Use large 3D icons and short labels.

### Mobile Products

Display products as horizontal list cards.

Each card should include:

- Product icon on the left
- Product name and platform in the middle
- Price
- Add to Cart button on the right

Maintain adequate spacing and touch targets of at least 44px.

Avoid horizontal overflow.

### Mobile Menu

Use an animated slide-in menu with a soft cream background and rounded elements.

Include Home, Products, Tools, Cart, and Support.

Support keyboard navigation, focus management, and closing the menu with Escape.

## 9. Responsive Breakpoints

Support:

- Small mobile: 320px–479px
- Mobile: 480px–639px
- Tablet: 640px–1023px
- Desktop: 1024px–1439px
- Large desktop: 1440px and above

Use a maximum desktop content width of approximately 1440px.

Maintain consistent visual spacing across devices.

## 10. Motion and Animation System

Use Motion for React.

All animations must feel soft, natural, subtle, and premium.

### Page Entrance

Use a fade-up entrance:

```jsx
initial={{ opacity: 0, y: 16 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.45, ease: "easeOut" }}
```

### Card Hover

Lift the card slightly on hover:

```jsx
whileHover={{
  y: -5,
  scale: 1.02
}}
transition={{
  type: "spring",
  stiffness: 260,
  damping: 22
}}
```

### Button Press

Create a soft physical press effect:

```jsx
whileTap={{ scale: 0.95 }}
```

### Hero Floating Animation

Apply a subtle floating effect to one or two decorative hero objects only:

```jsx
animate={{ y: [0, -8, 0] }}
transition={{
  duration: 3.5,
  repeat: Infinity,
  ease: "easeInOut"
}}
```

Do not animate every object.

### Product Grid Reveal

Use staggered fade-up animations.

- Animation duration: 450ms
- Stagger delay: 70ms
- Trigger once when entering the viewport

### Shopping Cart Animation

When a product is added:

- Animate the cart icon with a small spring scale
- Update the item count
- Display a minimal confirmation toast

### Mobile Menu Animation

Use a smooth slide-in transition.

Duration: approximately 300ms.

### Page Transitions

Use subtle opacity transitions between pages.

Avoid dramatic page transitions.

### Reduced Motion

Respect the prefers-reduced-motion system setting.

Disable continuous floating animations and unnecessary movement when reduced motion is enabled.

Avoid:

- Excessive bouncing
- Large zoom effects
- Scroll hijacking
- Strong parallax
- Constant rotation
- Cursor trails
- Heavy animation libraries
- Unnecessary loading animations

## 11. Required Pages

Build the following pages:

1. Home
2. All Products
3. Product Details
4. Shopping Cart
5. Checkout
6. Support
7. About
8. Login

Keep the same Claymorphism design system across all pages.

## 12. Product Details Page

Include:

- Large product icon
- Product name
- Short description
- Version number
- Supported operating systems
- System requirements
- Application screenshots
- Price or availability
- Download or Buy button
- Changelog

Support Windows and macOS products.

Use tabs or collapsible sections to avoid displaying too much text at once.

## 13. Shopping Cart

Implement functional shopping cart features:

- Add product
- Remove product
- Prevent accidental duplicate purchases
- Calculate total
- Persist cart using LocalStorage
- Display empty cart illustration
- Navigate to checkout

Digital software licenses should normally use a quantity of one unless multiple licenses are explicitly supported.

## 14. Checkout and Payment Preparation

Create a clean checkout interface prepared for future payment integration.

Possible future payment methods:

- KHQR
- ABA PayWay
- Other supported payment providers

Do not simulate successful payments or generate fake payment confirmations.

Until a real payment backend is configured, clearly mark checkout as demonstration mode.

Keep payment secrets and credentials on the server, never inside the React frontend.

## 15. Product Data Structure

Create a reusable TypeScript product model:

```ts
interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: "software" | "utilities" | "tools";
  price: number | null;
  currency: "USD";
  version: string;
  platforms: ("Windows" | "macOS" | "Linux")[];
  icon: string;
  screenshots: string[];
  requirements: string[];
  isFree: boolean;
  isFeatured: boolean;
  status: "available" | "coming-soon" | "draft";
}
```

Store initial demonstration products in a separate data file.

Make it easy to connect a real backend later.

## 16. Project Structure

Organize the project approximately as follows:

```text
src/
├── assets/
│   ├── illustrations/
│   ├── products/
│   └── icons/
├── components/
│   ├── ui/
│   ├── layout/
│   ├── home/
│   ├── products/
│   └── cart/
├── pages/
├── layouts/
├── data/
│   └── products.ts
├── store/
│   └── cartStore.ts
├── hooks/
├── types/
├── utils/
├── styles/
├── App.tsx
└── main.tsx
```

Separate visual components from business logic.

Avoid placing the entire website inside a single App.tsx file.

## 17. Image Assets

Use high-quality soft 3D illustrations.

Illustration style:

- Clay render
- Matte material
- Rounded geometry
- Pastel colors
- Soft studio lighting
- Warm ambient shadows
- Consistent viewing angle
- Transparent backgrounds when appropriate

Use optimized WebP or AVIF images.

Do not use emojis as replacements for the main 3D illustrations.

Do not use random stock photographs.

If final illustrations are unavailable, create clearly identified temporary assets that can easily be replaced.

## 18. Performance and Accessibility

The website must be lightweight and fast.

Implement:

- Lazy loading for below-the-fold images
- Responsive image sizes
- Route-based code splitting where useful
- Semantic HTML
- Accessible icon buttons
- Keyboard navigation
- Visible focus indicators
- Sufficient color contrast
- Reduced motion support
- Optimized image assets
- Minimal JavaScript dependencies

Avoid unnecessary 3D rendering and expensive animation effects.

## 19. Final Requirements

Generate a complete, functional React project.

Do not provide only a static mockup or incomplete example.

Ensure that:

- All navigation works.
- All product pages work.
- Shopping cart functions correctly.
- Responsive layouts work on desktop and mobile.
- All animations are smooth.
- No broken images exist.
- No horizontal overflow exists.
- No TypeScript errors exist.
- No missing imports exist.
- The production build completes successfully.

Clearly identify features that require a real backend, including authentication, payment processing, license management, and secure digital downloads.

Include a README with installation and development instructions.

The project should run using:

```bash
npm install
npm run dev
```

Also verify:

```bash
npm run build
```

Most importantly, preserve the visual identity of the attached reference images: warm eggshell cream backgrounds, soft 3D clay illustrations, rounded cards, green accents, minimal text, and simple responsive layouts.

Do not overdesign the website.