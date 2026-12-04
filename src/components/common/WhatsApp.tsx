import { useState } from 'react'
import { create } from 'zustand'
import { MessageCircle, ExternalLink } from 'lucide-react'
import { Modal } from './ui'
import { waLink, WA_TEMPLATES } from '@/utils'
import { useSettingsStore } from '@/stores/settingsStore'
import { cn } from '@/utils'

const useWA = create<{ open: boolean; text: string; show: (t: string) => void; hide: () => void }>((set) => ({ open: false, text: '', show: (text) => set({ open: true, text }), hide: () => set({ open: false }) }))
/** Opens the preview dialog. WhatsApp itself only opens after the user clicks "Open WhatsApp". */
export const previewWhatsApp = (text: string) => useWA.getState().show(text)

export function WhatsAppDialog() {
  const { open, text, hide } = useWA(); const [msg, setMsg] = useState(''); const wa = useSettingsStore((s) => s.settings.store.whatsapp)
  const value = msg || text
  return (
    <Modal open={open} onClose={() => { hide(); setMsg('') }} title="Preview WhatsApp message">
      <div className="p-5 space-y-3">
        <p className="text-sm text-muted">Review or edit the message. Nothing is sent until you click the button — WhatsApp will open in a new tab with this message prefilled to +91 90259 02235.</p>
        <label className="label" htmlFor="wa-msg">Message</label>
        <textarea id="wa-msg" className="input min-h-[140px]" value={value} onChange={(e) => setMsg(e.target.value)} />
        <div className="flex justify-end gap-2">
          <button className="btn btn-ghost" onClick={() => { hide(); setMsg('') }}>Cancel</button>
          <a className="btn btn-primary" href={waLink(wa, value)} target="_blank" rel="noreferrer" onClick={() => { hide(); setMsg('') }}><ExternalLink size={16} /> Open WhatsApp</a>
        </div>
      </div>
    </Modal>
  )
}

export function WhatsAppFab({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const opts = [['General enquiry', WA_TEMPLATES.general], ['Product enquiry', WA_TEMPLATES.product('your products')], ['Product availability', WA_TEMPLATES.availability('a product')], ['Bulk order enquiry', WA_TEMPLATES.bulk], ['Order assistance', WA_TEMPLATES.order]]
  return (
    <div className={cn('fixed right-4 bottom-20 lg:bottom-6 z-[70]', className)}>
      {open && (
        <div className="mb-3 w-64 card shadow-2xl p-2" role="menu" aria-label="WhatsApp shopping assistance">
          <p className="text-xs font-semibold px-2 py-1 text-muted">How can we help?</p>
          {opts.map(([l, t]) => <button key={l} role="menuitem" className="block w-full text-left text-sm px-3 py-2 rounded hover:bg-line/50" onClick={() => { setOpen(false); previewWhatsApp(t) }}>{l}</button>)}
        </div>
      )}
      <button aria-label="WhatsApp support" aria-expanded={open} onClick={() => setOpen(!open)} className="h-14 w-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition ml-auto"><MessageCircle size={26} /></button>
    </div>
  )
}
