# Nayam Naturals — Phase 1 Client Approval Prototype

Frontend-only prototype with two storefront designs, a full mock shopping flow and an admin portal.
No backend, payment, SMS or shipping is ever contacted. Everything persists in `localStorage` (keys prefixed `nayam:`).

## Install & run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build
npm run preview    # serve the build
npm run gen:data   # regenerate src/data/*.json from scripts/generate-data.mjs
```
Stack: React 18 + Vite + TypeScript, Tailwind CSS 3, Framer Motion, Lucide, React Router, Zustand, React Hook Form + Zod, Recharts.

## Routes
| Route | Purpose |
|---|---|
| `/` | Design preview: device previews, compare, select, feedback |
| `/royal`, `/organic` | Design A (Royal Naturals) / Design B (Modern Organic) |
| `/:design/shop, product/:slug, cart, checkout, login, register, forgot-password, account/*, wishlist, track, about, contact, faq, blog, blog/:slug, bulk-orders, policy/:type` | Customer pages (inherit the design) |
| `/admin` | Admin portal (`/admin/login`) |

## Demo access
- Customer: **demo@nayam.demo / Demo@123** (or the “Use demo customer” button). Demo OTP everywhere: **123456**.
- Admin: **admin@nayam.demo / Admin@123** (or “Demo admin login”).
- Coupons: `WELCOME10` (10%), `NAYAM50` (₹50 off ≥ ₹299), `SEEDS5` (5%); `EXPIRED20` is disabled (error demo).
- Pincodes: `600028` (Tamil Nadu), `400001` (other state), `900001` (unserviceable).
- Track order IDs: `NN-240100` … `NN-240113`, plus any order you place.

## Brand assets
Place the original logo at `public/logo.png`; the `Logo` component uses it automatically and falls back to a drawn mark.
Product pictures are locally generated illustrative artwork (never broken); real photography replaces them in production, and admin uploads override them per product.

## Confirmed vs. demo content
Only the **5 Seeds Combo (1.250 KG, ₹529, free shipping across Tamil Nadu)** is confirmed. All other products, prices, reviews, testimonials, inventory, policies and blog copy are labelled demo. No certifications, FSSAI numbers, health claims or customer counts are stated. The site is `noindex` and `robots.txt` disallows all.

## Resetting demo data
Admin → Settings → **Reset demo data** (confirmation dialog), or clear `nayam:*` keys in browser storage.

## Architecture & Phase 2 guide
```
src/data/*.json        mock data (products, categories, customers, orders, coupons, reviews, blogs, banners, settings, content)
src/stores/            zustand + persist (auth, cart, wishlist, product, order, inventory, coupon, settings, design, content, customer, lead)
src/services/mock/     business logic + simulated latency (auth, product, order, payment, shipping, inventory, cart)
src/designs/{royal,organic}/  distinct headers, footers, homepages; tokens in index.css via [data-design]
src/pages/{preview,customer,admin}/
```
Pages call services/stores, never raw data. To integrate a backend: replace each `services/mock/*` function with an API call returning the same shapes
(`placeOrder` → `POST /orders`, `pay` → Razorpay order + signature verify, `checkPincode` → courier serviceability, `adminLogin`/`loginEmail` → real auth/JWT with hashed passwords),
then swap store initial data for fetched data (React Query suggested). `calcTotals` should move server-side, with the client keeping it only for display.
Stock model: placing an order *reserves* units; *Delivered* deducts on-hand stock; *Cancelled* releases the reservation.

## Feature testing checklist
- [ ] `/` previews load; device toggle works; select design persists after refresh; feedback saved
- [ ] Browse, search autocomplete, filters (category/price/weight/availability/rating), sort, pagination, clear filters, empty state
- [ ] Product: gallery/zoom, weight changes price, qty capped by stock, wishlist, share, WhatsApp preview, pincode check
- [ ] Cart drawer + page: qty, remove, coupon valid/invalid, shipping rules, combo free shipping in TN, persists on refresh
- [ ] Guest checkout and demo-login checkout: 5 steps, payment success and failure, confirmation, order in history
- [ ] Account: edit profile, addresses CRUD/default, cancel, return, reorder, invoice, review (Delivered orders)
- [ ] Track order by ID; status changes in `/admin/orders` appear in customer order/track pages
- [ ] Admin: product add/edit/delete/upload, price/stock change reflected on storefront, inventory adjust (no negatives), coupons, content, settings, reset
- [ ] Layouts at desktop / tablet / mobile; no horizontal scroll on mobile; keyboard navigation; reduced motion

## Notes / known limits
- UI primitives (Modal, Confirm, Toaster…) are hand-written accessible components rather than generated shadcn/ui files.
- Invoices are downloadable/printable HTML with a DEMO watermark (no PDF library).
- WhatsApp opens only after clicking “Open WhatsApp” in the preview dialog.
