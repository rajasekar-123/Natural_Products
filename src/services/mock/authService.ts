import { useCustomerStore } from '@/stores/customerStore'
import { useAuthStore } from '@/stores/authStore'
import type { Customer } from '@/types'
import { sleep, uid } from '@/utils'

export const DEMO_OTP = '123456'
export const DEMO_CUSTOMER = { email: 'demo@nayam.demo', password: 'Demo@123' }
export const DEMO_ADMIN = { email: 'admin@nayam.demo', password: 'Admin@123' }
const find = (f: (c: Customer) => boolean) => useCustomerStore.getState().customers.find(f)

/** Passwords are never stored. The demo customer needs Demo@123; other registered demo users accept any 6+ char password. */
export async function loginEmail(email: string, password: string) {
  await sleep(700)
  const c = find((x) => x.email.toLowerCase() === email.toLowerCase())
  if (!c) throw new Error('No account found for this email. Register first or use the demo login.')
  if (c.email === DEMO_CUSTOMER.email && password !== DEMO_CUSTOMER.password) throw new Error('Incorrect password. Demo password: Demo@123')
  useAuthStore.getState().setCustomer(c.id); return c
}
export async function sendOtp(_target: string) { await sleep(600); return { sent: true } }
export async function verifyOtp(otp: string) { await sleep(600); if (otp !== DEMO_OTP) throw new Error('Incorrect OTP. The demo OTP is 123456.'); return true }
export async function loginMobile(mobile: string) {
  await sleep(300)
  const c = find((x) => x.mobile === mobile)
  if (!c) throw new Error('No account found for this mobile number. Register first.')
  useAuthStore.getState().setCustomer(c.id); return c
}
export async function register(d: { name: string; email: string; mobile: string }) {
  await sleep(700)
  if (find((x) => x.email.toLowerCase() === d.email.toLowerCase())) throw new Error('An account with this email already exists.')
  if (find((x) => x.mobile === d.mobile)) throw new Error('An account with this mobile number already exists.')
  const c: Customer = { id: uid('u'), ...d, joinedAt: new Date().toISOString(), segment: 'New', addresses: [], notifications: { orderUpdates: true, offers: true, newsletter: false } }
  useCustomerStore.getState().upsert(c); return c
}
export const demoLogin = () => { useAuthStore.getState().setCustomer('u1') }
export async function adminLogin(email: string, password: string) {
  await sleep(600)
  if (email !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) throw new Error('Invalid admin credentials. Use the demo admin login.')
  useAuthStore.getState().setAdmin(true)
}
export async function resetPassword(_email: string) { await sleep(700); return true }
