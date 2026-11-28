# C.P. Jewellers â€” jewellery store website (Supela, Bhilai)

Vite + React (JSX) + Tailwind CSS v4, animated with GSAP (ScrollTrigger, SplitText, Flip), Lenis smooth scroll, and Framer Motion.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build â†’ dist/
npm run preview   # serve the build
```

## Structure

| Path | Purpose |
| --- | --- |
| `src/sections/` | Home page sections: Hero, EditorialGallery, DesignedWithIntention, ExtraordinaryCollections, FeaturedProducts, InstagramGallery, BrandStory |
| `src/pages/` | Home, Collection (`/jewellery`, `/collections/:slug`), ProductDetails, About, Editorial, Contact, Account, Checkout, NotFound |
| `src/components/` | Navbar, Footer, Preloader, MagneticButton, SmoothScroll, ImageReveal, ProductCard, CartDrawer, SearchOverlay, Toast, BackToTop, Newsletter |
| `src/animations/` | GSAP plugin setup, reusable scroll reveals, route/drawer transition variants |
| `src/store/cartStore.js` | Zustand cart (persisted to `localStorage` as `cpjewellers-cart`) + UI state |
| `src/data/` | Products, collections and the generated image manifest |

## Images

Photography is from Unsplash (Unsplash License), stored locally as WebP at 800w and 1600w in `public/images/`.
To replace an image, change its photo ID in `scripts/fetch-images.mjs` and run `npm run images`, or drop your own `<key>-800.webp` / `<key>-1600.webp` files in place and update `src/data/imageManifest.json` with their dimensions.

## Notes

- Checkout, account sign-in, the contact form and newsletter sign-up are front-end demos. No data leaves the browser and no payment is taken.
- When `prefers-reduced-motion` is set, smooth scrolling and scroll animations are turned off.
- Keyboard shortcuts: `/` or `Ctrl/âŒ˜ + K` opens search, and `Esc` closes overlays.

## Store details

The built-in defaults live in `src/data/store.js`, `src/data/products.js`, `src/data/collections.js` and `src/data/site.js`. Anything published from the admin overrides them (see below).
The default products use stock photos and placeholder â‚¹ prices. Replace them with the store's real pieces in Admin â†’ Products.

## Admin panel (`/admin`) and TV screen (`/screen`)

The admin manages the whole site. Edit anything, then press **Publish** to make it live for every visitor and the shop TV.

| Admin page | What you can change |
| --- | --- |
| Store info | Name, Hindi name, address, phone, Google rating, plus code (used everywhere, including Maps links) |
| Home page | Hero script line, tagline, intro, hero photos (add, reorder, focus), page texts |
| Products | Add, edit, duplicate, delete, reorder, feature on home, hide, prices and up to 6 photos each |
| Collections | Add, rename and reorder collections, with photos and intros |
| Gold rates | Today's rates for the TV board, the info strip and an optional chip on the website |
| Screen ads | TV slides: custom ad, product spotlight, gold rate board, visit-us QR. Schedule them, reorder them and set transitions |
| Settings | Change password, download or restore a backup, check the database status |

**TV screen (`/screen`):** a full-screen loop that picks up published changes within 30 seconds and keeps playing offline from its last copy. Click to go full screen. Use â† â†’ to change slides, Space to pause and F for full screen.

### Backend (Turso)

- The API lives in `server/` (`handler.js`, `db.js`, `auth.js`). It runs inside `vite dev`/`vite preview` locally and as the Vercel function `api/index.js` in production.
- **Without Turso settings**, it uses a local SQLite file at `data/local.db`, which is good for testing.
- **To go live:** create a Turso database, then set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (see `.env.example`) in `.env` locally or in Vercel's environment variables. The token stays on the server and is never sent to the browser.
- **Admin login:** create the password on first visit to `/admin`. It is stored as a scrypt hash, and sessions use a signed httpOnly cookie that lasts 7 days. Repeated wrong passwords are slowed down and briefly blocked.
- **Photos uploaded in the admin** are resized to 1920px WebP in the browser and stored in the database.
- **If two admins edit the same section at once**, publishing detects the conflict and asks you to reload instead of overwriting.
