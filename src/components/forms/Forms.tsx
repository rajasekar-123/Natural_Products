import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { Field } from '@/components/common/ui'
import { useLeadStore } from '@/stores/leadStore'
import { sleep, uid } from '@/utils'
import { toast } from '@/hooks'

export const mobileRe = /^[6-9]\d{9}$/
export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [done, setDone] = useState(false); const subscribe = useLeadStore((s) => s.subscribe)
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<{ email: string }>({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email address') })) })
  if (done) return <p className="flex items-center gap-2 text-sm" role="status"><Check size={18} /> Thanks! You're subscribed (demo — no email is sent).</p>
  return (
    <form onSubmit={handleSubmit(async (d) => { await sleep(600); subscribe(d.email); setDone(true); reset(); toast('Subscribed to newsletter (demo)') })} noValidate>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1"><input className="input" aria-label="Email address" placeholder="Your email address" type="email" {...register('email')} aria-invalid={!!errors.email} />{errors.email && <p className={dark ? 'text-red-300 text-xs mt-1' : 'err'} role="alert">{errors.email.message}</p>}</div>
        <button disabled={isSubmitting} className="btn btn-gold">{isSubmitting ? 'Subscribing…' : 'Subscribe'}</button>
      </div>
    </form>
  )
}

const contactSchema = z.object({ name: z.string().min(2, 'Please enter your name'), email: z.string().email('Enter a valid email'), message: z.string().min(10, 'Please write at least 10 characters') })
export function ContactForm({ kind = 'Contact', placeholder = 'How can we help?' }: { kind?: string; placeholder?: string }) {
  const [done, setDone] = useState(false); const add = useLeadStore((s) => s.addEnquiry)
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<z.infer<typeof contactSchema>>({ resolver: zodResolver(contactSchema) })
  if (done) return <div className="card p-6 text-center" role="status"><Check className="mx-auto text-primary" /><h3 className="font-head text-xl mt-2">Message received (demo)</h3><p className="text-sm text-muted mt-1">This is a simulated submission — it has been saved locally for the admin panel.</p><button className="btn btn-outline mt-4" onClick={() => setDone(false)}>Send another</button></div>
  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(async (d) => { await sleep(700); add({ id: uid('enq'), ...d, kind, at: new Date().toISOString() }); reset(); setDone(true) })}>
      <Field label="Full name" error={errors.name?.message} {...register('name')} />
      <Field label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Field label="Message" as="textarea" rows={5} placeholder={placeholder} error={errors.message?.message} {...register('message')} />
      <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : `Send ${kind.toLowerCase()} enquiry`}</button>
    </form>
  )
}
