// Generates the mock JSON data files in src/data. Run: npm run gen:data
// All catalogue content except the 5 Seeds Combo name/contents/price is ILLUSTRATIVE DEMO content.
import { writeFileSync, readFileSync, existsSync } from 'node:fs'
const IMG = existsSync(new URL('./product-images.json', import.meta.url)) ? JSON.parse(readFileSync(new URL('./product-images.json', import.meta.url), 'utf8')) : {}

const out = (n, d) => writeFileSync(new URL(`../src/data/${n}.json`, import.meta.url), JSON.stringify(d, null, 2))
const DAY = 86400000
const now = Date.now()
const iso = (t) => new Date(t).toISOString()
let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const categories = [
  { id: 'c1', slug: 'healthy-seeds', name: 'Healthy Seeds', group: 'seeds', blurb: 'Everyday superfood seeds', color: '#7a8f3a' },
  { id: 'c2', slug: 'premium-nuts', name: 'Premium Nuts', group: 'nuts', blurb: 'Crunchy, wholesome nuts', color: '#b07a3c' },
  { id: 'c3', slug: 'dry-fruits', name: 'Dry Fruits', group: 'nuts', blurb: 'Naturally sweet dried fruits', color: '#6b2f3a' },
  { id: 'c4', slug: 'herbal-powders', name: 'Herbal Powders', group: 'herbal', blurb: 'Traditional herbal powders', color: '#3f6b2c' },
  { id: 'c5', slug: 'natural-food', name: 'Natural Food Products', group: 'other', blurb: 'Honest pantry staples', color: '#a8742a' },
  { id: 'c6', slug: 'combo-packs', name: 'Combo Packs', group: 'combo', blurb: 'Curated value bundles', color: '#064E3B' },
  { id: 'c7', slug: 'healthy-snacks', name: 'Healthy Snacks', group: 'other', blurb: 'Guilt-free snacking', color: '#c27b3d' },
  { id: 'c8', slug: 'gift-hampers', name: 'Gift Hampers', group: 'combo', blurb: 'Thoughtful gifting', color: '#8a2f4b' },
]

// [slug, name, category, kind, color, base price per 250g, short, tags]
const P = [
  ['pumpkin-seeds', 'Pumpkin Seeds', 'healthy-seeds', 'seed', '#6f8f2e', 165, 'Crisp green pepitas, perfect for salads and snacking.', ['vegan', 'gluten-free']],
  ['chia-seeds', 'Chia Seeds', 'healthy-seeds', 'seed', '#3a3a3a', 120, 'Tiny seeds that thicken puddings, smoothies and drinks.', ['vegan', 'gluten-free']],
  ['sunflower-seeds', 'Sunflower Seeds', 'healthy-seeds', 'seed', '#b99a3b', 85, 'Mild, nutty kernels for everyday sprinkling.', ['vegan', 'gluten-free']],
  ['flax-seeds', 'Flax Seeds', 'healthy-seeds', 'seed', '#8b5a2b', 70, 'Golden-brown flax seeds for rotis, smoothies and chutneys.', ['vegan', 'gluten-free']],
  ['white-sesame-seeds', 'White Sesame Seeds', 'healthy-seeds', 'seed', '#e8dcc0', 75, 'Fragrant hulled sesame for sweets, gravies and toppings.', ['vegan', 'gluten-free']],
  ['black-sesame-seeds', 'Black Sesame Seeds', 'healthy-seeds', 'seed', '#2b2b2b', 80, 'Deeply nutty black sesame, a traditional favourite.', ['vegan']],
  ['watermelon-seeds', 'Watermelon Seeds', 'healthy-seeds', 'seed', '#6b4b36', 140, 'Cleaned kernels with a gentle, mellow taste.', ['vegan']],
  ['almonds', 'Almonds (Badam)', 'premium-nuts', 'nut', '#b8864a', 250, 'Crunchy whole almonds, sorted and packed fresh.', ['vegan', 'high-protein']],
  ['cashew-nuts', 'Cashew Nuts', 'premium-nuts', 'nut', '#e3c88f', 280, 'Creamy whole cashews, ideal for curries and sweets.', ['vegan']],
  ['pistachios', 'Pistachios', 'premium-nuts', 'nut', '#9aae4f', 360, 'Lightly roasted pistachios in shell-free kernels.', ['vegan', 'high-protein']],
  ['walnuts', 'Walnut Kernels', 'premium-nuts', 'nut', '#a9805a', 300, 'Light-halves walnut kernels with a buttery bite.', ['vegan', 'high-protein']],
  ['mixed-nuts', 'Mixed Nuts', 'premium-nuts', 'nut', '#c49a5b', 270, 'A balanced mix of almonds, cashews, walnuts and raisins.', ['vegan']],
  ['black-raisins', 'Black Raisins', 'dry-fruits', 'fruit', '#3d1f33', 110, 'Sweet seedless black raisins, no added sugar.', ['vegan', 'no-added-sugar']],
  ['dates', 'Dates (Khajur)', 'dry-fruits', 'fruit', '#5a3220', 130, 'Soft, naturally sweet dates for any time of day.', ['vegan', 'no-added-sugar']],
  ['dried-figs', 'Dried Figs (Anjeer)', 'dry-fruits', 'fruit', '#7b5a4a', 230, 'Chewy sun-dried figs with a honeyed taste.', ['vegan', 'no-added-sugar']],
  ['moringa-powder', 'Moringa Powder', 'herbal-powders', 'powder', '#4d7a2c', 95, 'Fine drumstick-leaf powder for soups, dosa batter and smoothies.', ['vegan', 'traditional']],
  ['amla-powder', 'Amla Powder', 'herbal-powders', 'powder', '#8a8a3a', 90, 'Tangy gooseberry powder, a traditional kitchen staple.', ['vegan', 'traditional']],
  ['curry-leaf-powder', 'Curry Leaf Powder', 'herbal-powders', 'powder', '#2f5a2a', 80, 'Aromatic karuveppilai powder to mix with rice or idli.', ['vegan', 'traditional']],
  ['tulsi-powder', 'Tulsi Powder', 'herbal-powders', 'powder', '#42693a', 85, 'Dried holy basil leaf powder for herbal infusions.', ['vegan', 'traditional']],
  ['palm-jaggery', 'Palm Jaggery Powder', 'natural-food', 'powder', '#9a6a2a', 95, 'Unrefined karupatti powder, a traditional sweetener.', ['vegan', 'no-refined-sugar']],
  ['roasted-makhana', 'Roasted Makhana', 'healthy-snacks', 'snack', '#e9dfc8', 150, 'Light, airy roasted fox nuts with a hint of salt.', ['vegan', 'gluten-free']],
  ['seed-nut-trail-mix', 'Seed & Nut Trail Mix', 'healthy-snacks', 'snack', '#a67c3d', 190, 'Seeds, nuts and raisins for on-the-go energy.', ['vegan']],
]

const aboutMade = 'Sourced, cleaned and packed in small batches. (Demo description — final copy pending client approval.)'
const products = P.map(([slug, name, category, kind, color, base, short, tags], i) => {
  const mk = (id, label, grams, f) => {
    const price = Math.round(base * f)
    const mrp = i % 3 === 0 ? Math.round((price * 1.12) / 5) * 5 : undefined
    return { id: `${slug}-${id}`, label, grams, price, ...(mrp ? { mrp } : {}), stock: Math.floor(8 + rnd() * 60), reserved: 0 }
  }
  const variants = [mk('100', '100 g', 100, 0.44), mk('250', '250 g', 250, 1), mk('500', '500 g', 500, 1.9), mk('1k', '1 kg', 1000, 3.6)]
  if (slug === 'dried-figs') variants[1].stock = 0
  if (slug === 'pistachios') variants[0].stock = 3
  const cat = categories.find((c) => c.slug === category)
  return {
    id: `p${i + 1}`, slug, name, category, group: cat.group, kind, color, short,
    description: `${short} ${aboutMade}`,
    images: [], variants, rating: +(4 + rnd() * 0.9).toFixed(1), reviewCount: Math.floor(12 + rnd() * 80),
    popularity: Math.floor(40 + rnd() * 60), createdAt: iso(now - Math.floor(rnd() * 120) * DAY),
    featured: i % 4 === 0 || slug === 'almonds', bestseller: ['almonds', 'cashew-nuts', 'chia-seeds', 'pumpkin-seeds', 'dates', 'mixed-nuts', 'moringa-powder'].includes(slug),
    isNew: i > 16, visible: true, tags,
    ingredients: `100% ${name.replace(/ \(.*\)/, '')}. No added preservatives or colours. (Demo — to be verified by client.)`,
    nutrition: 'Nutritional information per 100 g: [placeholder — to be supplied from client lab report].',
    storage: 'Store in a cool, dry place in an airtight container. Keep away from direct sunlight and moisture.',
    usage: 'Add to salads, smoothies, breakfast bowls, curries or enjoy on its own. (Demo suggestion.)',
    allergens: kind === 'nut' ? 'Contains tree nuts. May contain traces of other nuts and peanuts. [Placeholder — confirm with client]' : kind === 'seed' ? 'May contain traces of nuts and sesame. [Placeholder — confirm with client]' : 'Allergen details to be confirmed by client. [Placeholder]',
    faqs: [
      { q: 'How should I store this product?', a: 'Keep it in an airtight container in a cool, dry place.' },
      { q: 'Is this product available in bulk?', a: 'Yes — please use the Bulk Orders page or WhatsApp us for bulk enquiries (demo answer).' },
    ],
  }
})

// Confirmed featured combo
const combo = {
  id: 'p-combo', slug: '5-seeds-combo', name: '5 Seeds Combo — 1.250 KG', category: 'combo-packs', group: 'combo', kind: 'combo', color: '#064E3B',
  short: 'Pumpkin, Chia, Sunflower, Flax and White Sesame seeds — 250 g each.',
  description: 'Five everyday superfood seeds in one value pack: Pumpkin Seeds 250 g, Chia Seeds 250 g, Sunflower Seeds 250 g, Flax Seeds 250 g and White Sesame Seeds 250 g. Total 1.250 KG. Free shipping across Tamil Nadu.',
  images: [], variants: [{ id: '5-seeds-combo-1250', label: '1.250 KG (5 × 250 g)', grams: 1250, price: 529, stock: 60, reserved: 0 }],
  rating: 4.8, reviewCount: 64, popularity: 99, createdAt: iso(now - 3 * DAY), featured: true, bestseller: true, isNew: true, visible: true, freeShipTN: true,
  comboItems: ['Pumpkin Seeds — 250g', 'Chia Seeds — 250g', 'Sunflower Seeds — 250g', 'Flax Seeds — 250g', 'White Sesame Seeds — 250g'],
  tags: ['vegan', 'gluten-free', 'combo'],
  ingredients: 'Pumpkin seeds, chia seeds, sunflower seeds, flax seeds, white sesame seeds (250 g each).',
  nutrition: 'Nutritional information per 100 g: [placeholder — to be supplied from client lab report].',
  storage: 'Store in a cool, dry place in an airtight container. Keep away from direct sunlight and moisture.',
  usage: 'Mix into salads, smoothies, porridge, rotis or enjoy as a daily seed mix. (Demo suggestion.)',
  allergens: 'Contains sesame. May contain traces of nuts. [Placeholder — confirm with client]',
  faqs: [{ q: 'Is shipping free?', a: 'Yes, free shipping across Tamil Nadu for this combo.' }, { q: 'What is in the pack?', a: 'Five seeds, 250 g each: pumpkin, chia, sunflower, flax and white sesame.' }],
}
const extra = [
  { id: 'p-combo2', slug: 'nuts-trial-combo', name: 'Nuts Trial Combo — 600 g', category: 'combo-packs', group: 'combo', kind: 'combo', color: '#8a5a2b', short: 'Almonds, cashews and walnuts — 200 g each. (Demo product)', price: 649, mrp: 729 },
  { id: 'p-hamper', slug: 'festive-gift-hamper', name: 'Festive Gift Hamper', category: 'gift-hampers', group: 'combo', kind: 'hamper', color: '#8a2f4b', short: 'Dates, nuts, raisins and seeds in a gift-ready box. (Demo product)', price: 1299, mrp: 1499 },
].map((e, i) => ({
  ...combo, id: e.id, slug: e.slug, name: e.name, category: e.category, group: e.group, kind: e.kind, color: e.color, short: e.short, description: `${e.short} Contents and pricing are illustrative until verified by the client.`,
  variants: [{ id: `${e.slug}-std`, label: 'Standard pack', grams: 600, price: e.price, mrp: e.mrp, stock: 25 + i * 5, reserved: 0 }], rating: 4.6, reviewCount: 18, popularity: 70 - i * 8, freeShipTN: false,
  comboItems: undefined, bestseller: false, isNew: i === 0, featured: i === 1, createdAt: iso(now - (10 + i) * DAY),
}))
const allProducts = [combo, ...extra, ...products].map((p) => ({ ...p, images: IMG[p.slug] ?? [] }))
out('products', allProducts)
out('categories', categories)

const names = ['Priya Raman', 'Karthik Subramanian', 'Meena Lakshmi', 'Arun Kumar', 'Divya Bharathi', 'Suresh Babu']
const cities = ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli']
const pins = ['600028', '641002', '625001', '620001', '636001', '627001']
const customers = names.map((n, i) => ({
  id: `u${i + 1}`, name: n, email: `${n.split(' ')[0].toLowerCase()}@example.com`, mobile: `98400${10000 + i * 1111}`,
  joinedAt: iso(now - (60 - i * 8) * DAY), segment: ['VIP', 'Regular', 'New', 'Regular', 'At risk', 'New'][i],
  addresses: [{ id: `a${i}`, type: 'Home', house: `${12 + i}`, street: 'Gandhi Street', landmark: 'Near temple', city: cities[i], state: 'Tamil Nadu', pincode: pins[i], isDefault: true }],
  notifications: { orderUpdates: true, offers: i % 2 === 0, newsletter: true },
}))
customers[0].email = 'demo@nayam.demo'
customers[0].name = 'Demo Customer'
out('customers', customers)

const STATUS = ['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered']
const pay = ['UPI', 'Card', 'Cash on Delivery', 'Razorpay (Simulated)', 'Net Banking']
const orders = []
for (let i = 0; i < 14; i++) {
  const cust = customers[i % customers.length]
  const n = 1 + Math.floor(rnd() * 3)
  const items = []
  for (let k = 0; k < n; k++) {
    const p = allProducts[Math.floor(rnd() * allProducts.length)]
    const v = p.variants[Math.min(p.variants.length - 1, Math.floor(rnd() * 3))]
    if (!items.find((x) => x.variantId === v.id)) items.push({ productId: p.id, variantId: v.id, name: p.name, label: v.label, price: v.price, qty: 1 + Math.floor(rnd() * 2) })
  }
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0)
  const shipping = subtotal >= 499 ? 0 : 60
  const created = now - (i * 2 + 1) * DAY - Math.floor(rnd() * 5) * 3600000
  const si = i < 2 ? i + 1 : Math.min(5, 5 - (i % 4 === 0 ? 3 : 0))
  const status = i === 7 ? 'Cancelled' : STATUS[si]
  const hist = (status === 'Cancelled' ? ['Order Placed', 'Cancelled'] : STATUS.slice(0, si + 1)).map((s, j) => ({ status: s, at: iso(created + j * 6 * 3600000) }))
  const addr = cust.addresses[0]
  orders.push({
    id: `NN-${240100 + i}`, customerId: cust.id, customerName: cust.name, email: cust.email, mobile: cust.mobile, items, subtotal, discount: 0, coupon: null, shipping, total: subtotal + shipping,
    address: addr, delivery: 'Standard', payment: { method: pay[i % pay.length], status: status === 'Cancelled' ? 'Refunded' : pay[i % pay.length] === 'Cash on Delivery' && status !== 'Delivered' ? 'Pending' : 'Paid' },
    status, statusHistory: hist, tracking: `DEMO${900000 + i * 137}`, createdAt: iso(created), estimatedDelivery: iso(created + 4 * DAY), demo: true,
  })
}
out('orders', orders)

out('coupons', [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, active: true, description: '10% off your order' },
  { code: 'NAYAM50', type: 'flat', value: 50, minOrder: 299, active: true, description: '₹50 off orders above ₹299' },
  { code: 'SEEDS5', type: 'percent', value: 5, minOrder: 0, active: true, description: '5% off on seeds & combos' },
  { code: 'EXPIRED20', type: 'percent', value: 20, minOrder: 0, active: false, description: 'Disabled demo coupon (for testing errors)' },
])

const rv = [['Great quality and fresh.', 5], ['Nicely packed, will order again.', 5], ['Good taste, slightly pricey.', 4], ['Delivery was quick.', 4], ['Crunchy and tasty.', 5], ['Value for money.', 4]]
const reviews = []
allProducts.forEach((p, i) => {
  for (let k = 0; k < 2; k++) {
    const r = rv[(i + k * 2) % rv.length]
    reviews.push({ id: `r${i}-${k}`, productId: p.id, author: names[(i + k) % names.length].split(' ')[0] + ' (demo)', rating: r[1], text: r[0], createdAt: iso(now - (i + k * 9 + 3) * DAY), demo: true })
  }
})
out('reviews', reviews)

const body = (t) => [`${t} This is demo editorial content for the client approval prototype.`, 'Small habits add up: a spoonful of mixed seeds on your breakfast, a handful of nuts at tea time, and a pinch of herbal powder in your batter.', 'Final blog copy, nutritional statements and images will be supplied and verified by the client before launch.']
out('blogs', [
  { id: 'b1', slug: 'five-ways-to-use-mixed-seeds', title: 'Five easy ways to use mixed seeds every day', excerpt: 'From smoothies to rotis — simple ideas for your 5 Seeds Combo.', category: 'Recipes', author: 'Nayam Naturals Team', date: iso(now - 6 * DAY), color: '#064E3B', body: body('Seeds are versatile pantry heroes.') },
  { id: 'b2', slug: 'overnight-chia-pudding', title: 'Overnight chia pudding with dates', excerpt: 'A make-ahead breakfast with just three ingredients.', category: 'Recipes', author: 'Nayam Naturals Team', date: iso(now - 14 * DAY), color: '#3a3a3a', body: body('Chia pudding is as easy as stirring and waiting.') },
  { id: 'b3', slug: 'how-to-store-nuts-and-seeds', title: 'How to store nuts and seeds so they stay fresh', excerpt: 'Airtight containers, cool corners and a few simple rules.', category: 'Guides', author: 'Nayam Naturals Team', date: iso(now - 22 * DAY), color: '#b07a3c', body: body('Good storage keeps flavour and crunch intact.') },
  { id: 'b4', slug: 'moringa-in-everyday-cooking', title: 'Moringa powder in everyday South Indian cooking', excerpt: 'Dosa, idli podi and soups — easy ways to add a green boost.', category: 'Traditions', author: 'Nayam Naturals Team', date: iso(now - 30 * DAY), color: '#4d7a2c', body: body('Moringa has long been part of Tamil kitchens.') },
])

out('banners', [
  { id: 'bn1', title: '5 Seeds Combo — ₹529', subtitle: 'Free shipping across Tamil Nadu', cta: 'Shop the combo', link: '/product/5-seeds-combo', active: true },
  { id: 'bn2', title: 'Welcome offer', subtitle: 'Use WELCOME10 for 10% off your first order', cta: 'Shop now', link: '/shop', active: true },
  { id: 'bn3', title: 'Bulk & gifting', subtitle: 'Planning an event? Ask for bulk pricing', cta: 'Bulk orders', link: '/bulk-orders', active: true },
])

out('settings', {
  store: { name: 'Nayam Naturals', tagline: 'Natural • Pure • Herbal', email: 'hello@example.com (demo)', phone: '+91 90259 02235', whatsapp: '919025902235', address: 'Tamil Nadu, India (address pending client)' },
  shipping: { freeAbove: 499, flatRate: 60, expressSurcharge: 80, outsideTNRate: 99, freeComboTN: true, standardDays: [3, 5], expressDays: [1, 2] },
  payments: { upi: true, card: true, netbanking: true, cod: true, razorpay: true },
  tax: { enabled: false, gstPercent: 5, note: 'Tax settings are placeholders pending client/accountant confirmation.' },
  preferences: { lowStockThreshold: 10, announcement: true },
})

out('content', {
  announcements: ['Free shipping across Tamil Nadu on the 5 Seeds Combo', 'Use code WELCOME10 for 10% off', 'Order on WhatsApp: +91 90259 02235'],
  faqs: [
    { id: 'f1', q: 'Do you deliver across Tamil Nadu?', a: 'Yes. The 5 Seeds Combo ships free across Tamil Nadu. Other shipping rules shown here are demo settings.' },
    { id: 'f2', q: 'Can I order on WhatsApp?', a: 'Yes. Use the WhatsApp button to send us your cart or an enquiry on +91 90259 02235.' },
    { id: 'f3', q: 'What payment methods are accepted?', a: 'This prototype simulates UPI, card, net banking, COD and Razorpay. No real payment is taken.' },
    { id: 'f4', q: 'Are your products certified organic?', a: 'Certification details have not been supplied. No certification claims are made in this prototype.' },
    { id: 'f5', q: 'How do I track my order?', a: 'Open Track Order and enter your order ID, or view it from your account.' },
  ],
  testimonials: [
    { id: 't1', name: 'Demo Customer A', place: 'Chennai', text: 'Fresh seeds and neat packing. (Demo testimonial)' },
    { id: 't2', name: 'Demo Customer B', place: 'Coimbatore', text: 'The combo is a convenient way to try everything. (Demo testimonial)' },
    { id: 't3', name: 'Demo Customer C', place: 'Madurai', text: 'Easy ordering over WhatsApp. (Demo testimonial)' },
  ],
  policies: {
    shipping: { title: 'Shipping Policy', body: 'DRAFT — pending client approval.\n\nFree shipping across Tamil Nadu on the 5 Seeds Combo. Other orders: demo flat rate unless the cart exceeds the free-shipping threshold. Standard delivery 3–5 days in Tamil Nadu; other states 5–8 days (illustrative).' },
    returns: { title: 'Return and Refund Policy', body: 'DRAFT — pending client approval.\n\nDue to the nature of food products, returns are accepted only for damaged or incorrect items reported within 48 hours of delivery (illustrative).' },
    privacy: { title: 'Privacy Policy', body: 'DRAFT — pending client approval.\n\nWe collect only the information needed to process orders and respond to enquiries. This prototype stores demo data only in your browser.' },
    terms: { title: 'Terms and Conditions', body: 'DRAFT — pending client approval.\n\nProducts, prices and offers shown in this prototype are illustrative unless stated. Final terms will be supplied by the client.' },
  },
  home: { story: 'Nayam Naturals brings simple, wholesome seeds, nuts and herbal essentials to everyday Tamil kitchens. (Draft brand story — pending client approval.)' },
})
console.log('Data generated.')
