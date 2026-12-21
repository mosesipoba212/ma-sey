# MA SEY — Build Plan

Next.js (App Router) + TypeScript + Tailwind v4 · Zustand · Stripe Checkout (test) · Vercel.
The site carries `noindex` until the designer signs off. See DESIGN.md for tokens.

## Sitemap

| Route | Page | Rendering |
|---|---|---|
| `/` | Home: hero dress form (6 looks), marquee, contact-sheet lookbook, steel-ball details, "Be the first" | Static |
| `/shop` | Catalogue: 8 pieces; filter by category and colour, sort (state kept in the URL `?category=&colour=&sort=`) | Static + client filters |
| `/shop/[slug]` | Product: gallery (zoom, swipe), size + size guide, add to bag, complete the look, accordions, shipping note | SSG for all 8 |
| `/lookbook` | Full-bleed editorial, 6 looks (`#look-01` … `#look-06`), each with "Shop this look" | Static |
| `/lookbook/[look]` | Shop this look: the look's photos plus its pieces with quick size and add | SSG for all 6 |
| `/bag` | Full bag: quantity, remove, subtotal, free-shipping placeholder, checkout | Client |
| `/api/checkout` | POST: validates the bag against `data/products.ts` and creates a Stripe Checkout Session | Node route |
| `/checkout/success` | Order confirmation: reads the session server-side (`?session_id=`), shows items and address, clears the bag | Dynamic |
| `/checkout/cancelled` | "Your bag is saved", with a link back to the bag | Static |
| `/atelier` | About, with copy marked [TBC — designer] | Static |
| `/contact` | info@ma-sey.com, Instagram links, studio (TBC) | Static |
| `/size-guide` | Size table (TBC), how to measure, form measurements | Static |
| `/shipping-returns` · `/privacy` · `/terms` | Placeholder legal text marked TBC | Static |
| `not-found` | 404 in brand style (woven label, giant "404", link to shop) | Static |

Global: header (Shop · Lookbook · label logo · Atelier · Bag (n)), mobile menu (full-screen `<dialog>`), bag drawer, footer (sign-up, links, legal).
Metadata: `robots: noindex, nofollow` in the root layout and in `robots.ts` (the switch is one `LAUNCHED` flag), `sitemap.ts`, per-page titles and descriptions, and Open Graph images built from the photos plus the logo via `opengraph-image.tsx`.

## Components

```
components/
  layout/   Header, WovenLabel, MobileMenu, Footer, SkipLink
  home/     DressFormHero (client; SVG with 6 look layers), Measurements, LookSwitcher, Marquee, ContactSheet, DetailsBand, SteelBall
  shop/     ProductCard (2nd image on hover), FilterBar, SortSelect, ColourSwatch
  product/  Gallery (scroll-snap swipe + counter), ZoomDialog (pan on pointer move), SizeSelector, SizeGuideDialog, AddToBag, CompleteTheLook, Accordion
  bag/      BagDrawer (<dialog>), BagLine, QuantityStepper, BagSummary, CheckoutButton
  ui/       Button, TextLink, Dialog, Reveal (IntersectionObserver), Price (renders £— for null), Tbc, SignUpForm
lib/        store/bag.ts (Zustand + persist), stripe.ts (server-only), format.ts, site.ts (LAUNCHED flag, URLs)
data/       products.ts (typed products, looks, sizes, shipping; one source of placeholders)
```

## Data model (`data/products.ts`)

```ts
type Category = 'jackets' | 'skirts' | 'tops' | 'accessories';
type Colour   = 'ice' | 'ivory' | 'black' | 'grey-marl';
type Img      = { src: string; alt: string };            // src = /images/<look>/<file>.jpg (2000px master)

interface Product {
  slug: string; name: string; category: Category; colour: Colour;
  pricePence: number | null;        // null → shows "£—" (placeholder)
  sizes: { label: string; available: boolean }[];         // labels TBC
  images: Img[];                    // [0] main, [1] hover
  summary: string;                  // from the brief only
  details: string[];                // construction from the brief (steel ball etc.)
  composition: string;              // 'TBC'
  care: string;                     // 'TBC'
  looks: string[];                  // look ids it appears in (drives Complete the look)
  todo?: string;                    // designer questions
}
interface Look { id: string; number: string; name: string; dir: string; images: Img[]; productSlugs: string[]; formLayer: number }
```

Pieces → looks:
| Look | Pieces |
|---|---|
| 01 Ice collarless suit | collarless-v-neck-jacket-ice, pencil-skirt-ice |
| 02 Ice funnel, belted | funnel-collar-jacket-ice, steel-ball-belt, pencil-skirt-ice |
| 03 Marl knit, ice skirt | marl-knit-top, pencil-skirt-ice, steel-ball-belt |
| 04 Marl knit, black skirt | marl-knit-top, pencil-skirt-black |
| 05 Black leather suit | collarless-jacket-black, pencil-skirt-black |
| 06 Ivory jacket, gathered skirt | collarless-v-neck-jacket-ice (**TODO: confirm with the designer whether this is the same jacket or an ivory variant**), gathered-skirt-ivory |

Images: every product draws from the existing look and detail photos (e.g. the belt uses `details/belt`, `details/skirt-and-belt-on-form`, `look-02/02`; the black skirt leads with `look-04/03` for the back gather). `next/image` serves AVIF/WebP at responsive widths from the 2000px masters; the `-sm` files are kept as-is and used for OG images.

## Bag and checkout flow

1. Add to bag (size required, with an inline message if none is chosen) → the drawer opens with focus on its heading, and the header count updates (announced via `aria-live`).
2. The Zustand store keeps `{slug, size, qty}` only, never prices. It persists to `localStorage` (key `ma-sey-bag-v1`) with a hydration guard, so there is no SSR mismatch.
3. Checkout → `POST /api/checkout` with the lines → the server looks up each slug and size in `products.ts`, rejects unknown or unavailable items, builds `line_items` with `price_data` (GBP), sets `shipping_address_collection` (GB plus a TBC list) and a placeholder shipping rate, then redirects to Stripe.
4. Success → `/checkout/success?session_id=…` → the server retrieves the session (expanding `line_items`) and renders the order number, items, total and shipping address. The client clears the bag.
5. Cancel → `/checkout/cancelled`, with the bag intact.
6. Safety: `STRIPE_SECRET_KEY` must start with `sk_test_`, otherwise the route returns 503. Keys come from `.env.local` only; `.env.example` is committed.

## Decisions

1. **Test-mode amount.** Prices are `£—` (null) until the designer sets them. Stripe needs an amount, so the checkout route charges `TEST_PLACEHOLDER_PRICE_PENCE` (£1.00) per item in test mode only, labelled "(test price)" on Stripe. The site keeps showing `£—`. Live keys are refused.
2. **Project.** The Next app lives in this folder with its own git history; the original homepage concept is kept unchanged in `concept/index.html`.
3. **3D hero.** The home hero runs a React Three Fiber scene over the SVG form, which stays as the fallback. The canvas is transparent so the page wall shows through; for that reason depth of field (which needs an opaque frame) is replaced by the softly blurred brick behind the canvas, and only film grain remains as a post effect. Rotation is applied to the form on its pole (drag with damping), not an orbiting camera, so the studio lights stay fixed.

## Stages

1. Scaffold, tokens, fonts, layout (header, label, footer, menu), noindex, metadata
2. Home (6-look dress form, measurements, contact sheet, details, sign-up)
3. Catalogue (filters, sort, hover image)
4. Product (gallery, zoom, swipe, size guide, accordions, complete the look)
5. Bag (drawer, page, persistence)
6. Checkout (Stripe route, success, cancel), then a test purchase with 4242 4242 4242 4242
7. Lookbook, Atelier, Contact, Size guide, legal pages, 404, OG images
8. Lint, type-check, production build, Lighthouse pass, then the summary
