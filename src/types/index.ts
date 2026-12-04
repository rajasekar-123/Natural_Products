export type Design = 'royal' | 'organic'
export interface Variant { id: string; label: string; grams: number; price: number; mrp?: number; stock: number; reserved: number }
export interface Product {
  id: string; slug: string; name: string; category: string; group: string; kind: string; color: string; short: string; description: string
  images: string[]; variants: Variant[]; rating: number; reviewCount: number; popularity: number; createdAt: string
  featured: boolean; bestseller: boolean; isNew: boolean; visible: boolean; tags: string[]; freeShipTN?: boolean; comboItems?: string[]
  ingredients: string; nutrition: string; storage: string; usage: string; allergens: string; faqs: { q: string; a: string }[]
}
export interface Category { id: string; slug: string; name: string; group: string; blurb: string; color: string }
export interface Address { id: string; type: string; house: string; street: string; landmark?: string; city: string; state: string; pincode: string; isDefault?: boolean }
export interface Customer {
  id: string; name: string; email: string; mobile: string; joinedAt: string; segment: string; addresses: Address[]
  notifications: { orderUpdates: boolean; offers: boolean; newsletter: boolean }
}
export const ORDER_STATUSES = ['Order Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number] | 'Cancelled'
export interface OrderItem { productId: string; variantId: string; name: string; label: string; price: number; qty: number }
export interface Order {
  id: string; customerId: string | null; customerName: string; email: string; mobile: string; items: OrderItem[]
  subtotal: number; discount: number; coupon: string | null; shipping: number; total: number; address: Address
  delivery: string; payment: { method: string; status: string }; status: OrderStatus
  statusHistory: { status: OrderStatus; at: string }[]; tracking: string; createdAt: string; estimatedDelivery: string
  demo?: boolean; returnRequest?: { at: string; reason: string; status: string }; reviewed?: string[]
}
export interface Coupon { code: string; type: 'percent' | 'flat'; value: number; minOrder: number; active: boolean; description: string }
export interface Review { id: string; productId: string; author: string; rating: number; text: string; createdAt: string; demo?: boolean }
export interface Blog { id: string; slug: string; title: string; excerpt: string; category: string; author: string; date: string; color: string; body: string[] }
export interface Banner { id: string; title: string; subtitle: string; cta: string; link: string; active: boolean }
export interface Settings {
  store: { name: string; tagline: string; email: string; phone: string; whatsapp: string; address: string }
  shipping: { freeAbove: number; flatRate: number; expressSurcharge: number; outsideTNRate: number; freeComboTN: boolean; standardDays: number[]; expressDays: number[] }
  payments: { upi: boolean; card: boolean; netbanking: boolean; cod: boolean; razorpay: boolean }
  tax: { enabled: boolean; gstPercent: number; note: string }
  preferences: { lowStockThreshold: number; announcement: boolean }
}
export interface Content {
  announcements: string[]
  faqs: { id: string; q: string; a: string }[]
  testimonials: { id: string; name: string; place: string; text: string }[]
  policies: Record<string, { title: string; body: string }>
  home: { story: string }
}
export interface StockEvent { id: string; productId: string; variantId: string; label: string; delta: number; reason: string; at: string; after: number }
export interface CartLine { productId: string; variantId: string; qty: number }
