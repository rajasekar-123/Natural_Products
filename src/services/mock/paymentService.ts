import { sleep } from '@/utils'
export const METHODS = [
  { id: 'upi', label: 'UPI', hint: 'Pay with any UPI app (simulated)' },
  { id: 'card', label: 'Credit / Debit card', hint: 'No real card details are collected' },
  { id: 'netbanking', label: 'Net banking', hint: 'Simulated bank redirect' },
  { id: 'cod', label: 'Cash on delivery', hint: 'Pay when your order arrives' },
  { id: 'razorpay', label: 'Razorpay (simulated)', hint: 'Mock Razorpay checkout' },
] as const
export type Scenario = 'success' | 'failure'
/** Simulation only — never contacts a payment gateway. Replace with Razorpay order/verify calls in Phase 2. */
export async function pay(method: string, scenario: Scenario): Promise<{ ok: boolean; status: string; message: string }> {
  await sleep(1400)
  if (method === 'cod') return { ok: true, status: 'Pending', message: 'Cash on delivery selected.' }
  if (scenario === 'failure') return { ok: false, status: 'Failed', message: 'Demo payment failed (simulated). You can retry or pick another method.' }
  return { ok: true, status: 'Paid', message: 'Demo payment successful (simulated).' }
}
