# Nayam Naturals — Phase 1 Client Approval Prototype

Frontend-only prototype: the **Modern Organic** storefront (selected design), a full mock shopping flow and an admin portal.
No backend, payment, SMS or shipping is ever contacted. Everything persists in `localStorage` (keys prefixed `nayam:v2:`).

## Install & run
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
npm run preview
npm run gen:data     # regenerate src/data/*.json (uses scripts/product-images.json for photos)
node scripts/fetch-images.mjs   # re-download the product photos from Wikimedia Commons
```
Stack: React 18 + Vite + TypeScript, Tailwind CSS 3, Framer Motion, React Router, Zustand, React Hook Form + Zod, Recharts.

## Routes
`/` home · `/shop` · `/product/:slug` · `/cart` · `/checkout` · `/login` `/register` `/forgot-password` · `/account/*` · `/wishlist` · `/track` · `/about` `/contact` `/faq` `/blog` `/blog/:slug` `/bulk-orders` `/policy/:type` · `/admin` (login at `/admin/login`).

## Demo access
- Customer: **demo@nayam.demo / Demo@123** (or “Use demo customer”). Demo OTP everywhere: **123456**.
- Admin: **admin@nayam.demo / Admin@123** (or “Demo admin login”).
- Coupons: `WELCOME10`, `NAYAM50` (₹50 off ≥ ₹299), `SEEDS5`; `EXPIRED20` is disabled (error demo).
- Pincodes: `600028` (Tamil Nadu), `400001` (other state), `900001` (unserviceable). Orders to track: `NN-240100`…`NN-240113` and any you place.

## Product photos
Product images are real photographs from **Wikimedia Commons** (CC0 / CC BY / CC BY-SA / public domain), stored in `public/products/`. Authors and licences are listed in `public/products/CREDITS.md` — CC BY / BY-SA photos require that attribution to stay with the site. They are prototype imagery only; replace with the client's own photography before launch (admin can upload per-product images). Put the original logo at `public/logo.png`.

## Confirmed vs. demo content
Only the **5 Seeds Combo (1.250 KG, ₹529, free shipping across Tamil Nadu)** is confirmed. Everything else (other products/prices, reviews, testimonials, inventory, policies, blog) is labelled demo/draft. No certifications, FSSAI numbers or health claims are stated. The site is `noindex`.

## Reset demo data
Admin → Settings → **Reset demo data**, or clear `nayam:*` keys in browser storage.

## Architecture & Phase 2 guide
```
src/data/*.json      mock data            src/stores/        zustand + persist
src/services/mock/   business logic + simulated latency (auth, product, order, payment, shipping, inventory, cart)
src/designs/organic/ header, footer, homepage    src/pages/{customer,admin}/
```
Pages call services/stores, never raw data. For a backend, replace each `services/mock/*` function with an API call returning the same shapes
(`placeOrder` → `POST /orders`, `pay` → Razorpay order + signature verification, `checkPincode` → courier serviceability, auth → real auth with hashed passwords) and swap store seed data for fetched data. Move `calcTotals` server-side.
Stock model: an order *reserves* units; *Delivered* deducts on-hand stock; *Cancelled* releases the reservation.

## Feature testing checklist
- [ ] Browse, search autocomplete, filters, sort, pagination, empty state
- [ ] Product: gallery/zoom, weight changes price, qty capped by stock, wishlist, share, WhatsApp preview, pincode check
- [ ] Cart drawer + page, coupons (valid/invalid), shipping rules, combo free shipping in TN, persistence on refresh
- [ ] Guest and demo-login checkout, payment success/failure, confirmation, order history
- [ ] Account: profile, addresses, cancel, return, reorder, invoice, review
- [ ] Track order; admin status change appears in customer order/track pages
- [ ] Admin: product add/edit/delete/upload, price & stock changes reflected on storefront, inventory (no negatives), coupons, content, settings, reset
- [ ] Desktop / tablet / mobile, keyboard navigation, reduced motion
