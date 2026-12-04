import clsx from 'clsx'
export const cn = clsx
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
export const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 8)}`
export const sleep = (ms = 500) => new Promise<void>((r) => setTimeout(r, ms))
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
export const pct = (price: number, mrp?: number) => (mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0)

export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`
export const WA_TEMPLATES = {
  general: 'Hi Nayam Naturals, I have a general enquiry.',
  product: (n: string) => `Hi Nayam Naturals, I would like to know more about ${n}.`,
  availability: (n: string) => `Hi Nayam Naturals, is ${n} currently available? Please confirm stock.`,
  bulk: 'Hi Nayam Naturals, I would like to enquire about bulk orders. Please share pricing.',
  order: 'Hi Nayam Naturals, I need help with my order.',
}

/** Downscale an uploaded image to a data URL so it fits in localStorage. */
export function fileToDataUrl(file: File, max = 640): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onerror = rej
    r.onload = () => {
      const img = new Image()
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = img.width * k; c.height = img.height * k
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        res(c.toDataURL('image/jpeg', 0.75))
      }
      img.onerror = rej
      img.src = r.result as string
    }
    r.readAsDataURL(file)
  })
}

export function downloadFile(name: string, content: string, type = 'text/html') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
