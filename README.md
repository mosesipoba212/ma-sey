# MA SEY

Website and shop for MA SEY, London womenswear. Collection 01.
Preview build: not indexed by search engines until launch.

## Run locally

```bash
npm install
cp .env.example .env.local   # then add your Stripe TEST secret key
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npm start`.

## Where things live

| What | Where |
|---|---|
| Products, looks, sizes, shipping, all placeholders (`£—`, `TBC`) | `data/products.ts` |
| Design tokens (colour, type, spacing, motion) | `app/globals.css` (documented in `DESIGN.md`) |
| Sitemap, components, data model | `PLAN.md` |
| Launch switch (search indexing) | `lib/site.ts` → `LAUNCHED` |
| Stripe checkout (test mode only) | `app/api/checkout/route.ts` |
| Original homepage concept | `concept/index.html` |
| 3D hero (form, garments, lights, transitions) | `components/home/three/` |
| Designer-supplied 3D garments | `public/models/<look-id>.glb` (see below) |

## Checkout

Stripe Checkout runs in **test mode only**: the route refuses any key that does not start with `sk_test_`.
While prices are `£—`, each item is charged £1.00 in test mode and labelled "(test price)".
Test card: `4242 4242 4242 4242`, any future date, any CVC, any postcode.

## 3D hero

The home page loads a 3D dress form after first paint (three.js through React Three Fiber, home page only).
Without WebGL, on a software renderer, or with reduced motion, it shows the SVG form instead.

Each look can be replaced by a real garment model: export it as `public/models/look-01.glb` (… `look-06.glb`),
in metres, origin at the bottom of the torso, +Y up, facing +Z, sized to the form (bust 84 / waist 64 / hip 90 cm).
The build picks up whichever files exist; the procedural garment is used for the rest.
Steel-ball close-ups exist only on the procedural garments for now.

## Before launch

- Fill every `TBC` and `£—` in `data/products.ts` with the designer (prices, sizes, composition, care, shipping).
- Confirm whether the look 06 jacket is the ice collarless V-neck jacket or a separate ivory piece (`TODO(designer)` in `data/products.ts`).
- Write the Atelier copy and the legal pages (Privacy, Terms, Shipping & returns).
- Connect the "Be the first" sign-up to an email provider (`components/ui/SignUpForm.tsx`).
- Switch Stripe to live keys and remove the test-only guard in `lib/stripe.ts`.
- Set `LAUNCHED = true` in `lib/site.ts` and `NEXT_PUBLIC_SITE_URL` to the real domain.

## Hosting

Deploy to Vercel (import the repo; add `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` as environment variables).
GitHub Pages cannot run the checkout server route, so it is not suitable.
