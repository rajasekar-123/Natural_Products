import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Field, Crumbs } from '@/components/common/ui'
import { mobileRe } from '@/components/forms/Forms'
import * as auth from '@/services/mock/authService'
import { useTo, useSeo, toast } from '@/hooks'
import { cn } from '@/utils'

type Mode = 'login' | 'register' | 'forgot'
export default function AuthPage({ mode: initial }: { mode: Mode }) {
  const [sp] = useSearchParams(); const nav = useNavigate(); const to = useTo(); const next = sp.get('next') ?? '/account'
  const [mode, setMode] = useState<Mode>(initial); const [tab, setTab] = useState<'email' | 'mobile'>('email'); const [otpFor, setOtpFor] = useState<null | { kind: 'login' | 'register' | 'reset'; value: string; after: () => Promise<void> | void }>(null)
  const [err, setErr] = useState(''); const [resetStep, setResetStep] = useState(false)
  useSeo(mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Forgot password')
  const finish = () => { toast('Signed in'); nav(to(next)) }
  return (
    <div className="container-x pb-16"><Crumbs items={[{ label: mode === 'login' ? 'Sign in' : mode === 'register' ? 'Register' : 'Forgot password' }]} />
      <div className="max-w-md mx-auto card p-6 md:p-8">
        <h1 className="text-3xl text-center">{mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset password'}</h1>
        <div className="mt-4 text-xs bg-accent/20 border border-accent/40 rounded p-3 space-y-1" role="note"><b>Demo mode.</b> Demo customer: <code>demo@nayam.demo</code> / <code>Demo@123</code>. OTP for every screen: <code>123456</code>. No real OTP, SMS or passwords are used.</div>
        {err && <p className="err mt-3 text-sm" role="alert">{err}</p>}
        {otpFor ? <Otp target={otpFor.value} onBack={() => setOtpFor(null)} onOk={async () => { try { await otpFor.after(); setOtpFor(null) } catch (e: any) { setErr(e.message); setOtpFor(null) } }} />
          : mode === 'login' ? (<>
            <div className="grid grid-cols-2 mt-5 border border-line rounded-theme overflow-hidden text-sm">{(['email', 'mobile'] as const).map((t) => <button key={t} className={cn('py-2.5 font-semibold capitalize', tab === t ? 'bg-primary text-onprimary' : '')} onClick={() => { setTab(t); setErr('') }}>{t} login</button>)}</div>
            {tab === 'email' ? <EmailLogin onDone={finish} setErr={setErr} /> : <MobileLogin setErr={setErr} onOtp={(m) => setOtpFor({ kind: 'login', value: m, after: async () => { await auth.loginMobile(m); finish() } })} />}
            <button className="btn btn-gold w-full mt-4" onClick={() => { auth.demoLogin(); finish() }}>Use demo customer (1 click)</button>
            <p className="text-sm text-center mt-5"><button className="text-primary font-semibold" onClick={() => setMode('forgot')}>Forgot password?</button> · <button className="text-primary font-semibold" onClick={() => setMode('register')}>Register</button></p>
            <p className="text-sm text-center mt-2 text-muted">Prefer not to sign in? <Link className="text-primary font-semibold" to={to('/checkout')}>Guest checkout</Link></p></>)
          : mode === 'register' ? <Register setErr={setErr} onOtp={(d) => setOtpFor({ kind: 'register', value: d.mobile, after: async () => { const c = await auth.register(d); const { useAuthStore } = await import('@/stores/authStore'); useAuthStore.getState().setCustomer(c.id); finish() } })} onLogin={() => setMode('login')} />
          : <Forgot step={resetStep} setStep={setResetStep} setErr={setErr} onOtp={(email) => setOtpFor({ kind: 'reset', value: email, after: () => setResetStep(true) })} onDone={() => { setMode('login'); setResetStep(false); toast('Password reset (demo). You can sign in now.') }} />}
      </div></div>
  )
}

function Otp({ target, onOk, onBack }: { target: string; onOk: () => void; onBack: () => void }) {
  const [v, setV] = useState(''); const [e, setE] = useState(''); const [busy, setBusy] = useState(false)
  return (
    <form className="mt-5 space-y-4" onSubmit={async (ev) => { ev.preventDefault(); setBusy(true); try { await auth.verifyOtp(v); await onOk() } catch (x: any) { setE(x.message) } finally { setBusy(false) } }}>
      <p className="text-sm">Enter the OTP “sent” to <b>{target}</b>. <span className="text-muted">(Demo OTP: <b>123456</b>)</span></p>
      <Field label="One-time password" inputMode="numeric" maxLength={6} value={v} onChange={(x: any) => setV(x.target.value.replace(/\D/g, ''))} error={e} />
      <button className="btn btn-primary w-full" disabled={busy || v.length !== 6}>{busy ? 'Verifying…' : 'Verify OTP'}</button><button type="button" className="btn btn-ghost w-full" onClick={onBack}>Back</button></form>
  )
}
function EmailLogin({ onDone, setErr }: { onDone: () => void; setErr: (s: string) => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; password: string }>({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email'), password: z.string().min(6, 'At least 6 characters') })) })
  return <form className="mt-4 space-y-4" noValidate onSubmit={handleSubmit(async (d) => { setErr(''); try { await auth.loginEmail(d.email, d.password); onDone() } catch (e: any) { setErr(e.message) } })}><Field label="Email" type="email" error={errors.email?.message} {...register('email')} /><Field label="Password" type="password" error={errors.password?.message} {...register('password')} /><button className="btn btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Signing in…' : 'Sign in'}</button></form>
}
function MobileLogin({ onOtp, setErr }: { onOtp: (m: string) => void; setErr: (s: string) => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ mobile: string }>({ resolver: zodResolver(z.object({ mobile: z.string().regex(mobileRe, 'Enter a valid 10-digit mobile number') })) })
  return <form className="mt-4 space-y-4" noValidate onSubmit={handleSubmit(async (d) => { setErr(''); await auth.sendOtp(d.mobile); onOtp(d.mobile) })}><Field label="Mobile number" inputMode="numeric" maxLength={10} error={errors.mobile?.message} {...register('mobile')} /><button className="btn btn-primary w-full" disabled={isSubmitting}>Send OTP</button></form>
}
function Register({ onOtp, onLogin, setErr }: { onOtp: (d: { name: string; email: string; mobile: string }) => void; onLogin: () => void; setErr: (s: string) => void }) {
  const s = z.object({ name: z.string().min(2, 'Enter your name'), email: z.string().email('Enter a valid email'), mobile: z.string().regex(mobileRe, 'Enter a valid 10-digit mobile number'), password: z.string().min(6, 'At least 6 characters'), terms: z.literal(true, { error: 'Please accept the terms' }) })
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof s>>({ resolver: zodResolver(s) })
  return <form className="mt-5 space-y-4" noValidate onSubmit={handleSubmit(async (d) => { setErr(''); await auth.sendOtp(d.mobile); onOtp({ name: d.name, email: d.email, mobile: d.mobile }) })}>
    <Field label="Full name" error={errors.name?.message} {...register('name')} /><Field label="Email" type="email" error={errors.email?.message} {...register('email')} /><Field label="Mobile number" inputMode="numeric" maxLength={10} error={errors.mobile?.message} {...register('mobile')} /><Field label="Password (not stored in demo)" type="password" error={errors.password?.message} {...register('password')} />
    <label className="flex gap-2 text-sm"><input type="checkbox" {...register('terms')} /> I accept the (draft) terms</label>{errors.terms && <p className="err">{errors.terms.message}</p>}
    <button className="btn btn-primary w-full" disabled={isSubmitting}>Continue — verify OTP</button><p className="text-sm text-center">Have an account? <button type="button" className="text-primary font-semibold" onClick={onLogin}>Sign in</button></p></form>
}
function Forgot({ step, setStep, onOtp, onDone, setErr }: { step: boolean; setStep: (b: boolean) => void; onOtp: (e: string) => void; onDone: () => void; setErr: (s: string) => void }) {
  const a = useForm<{ email: string }>({ resolver: zodResolver(z.object({ email: z.string().email('Enter a valid email') })) })
  const b = useForm<{ p1: string; p2: string }>({ resolver: zodResolver(z.object({ p1: z.string().min(6, 'At least 6 characters'), p2: z.string() }).refine((d) => d.p1 === d.p2, { message: 'Passwords do not match', path: ['p2'] })) })
  void setStep
  return step ? <form className="mt-5 space-y-4" noValidate onSubmit={b.handleSubmit(async () => { await auth.resetPassword(''); onDone() })}><Field label="New password" type="password" error={b.formState.errors.p1?.message} {...b.register('p1')} /><Field label="Confirm password" type="password" error={b.formState.errors.p2?.message} {...b.register('p2')} /><button className="btn btn-primary w-full">Reset password</button></form>
    : <form className="mt-5 space-y-4" noValidate onSubmit={a.handleSubmit(async (d) => { setErr(''); await auth.sendOtp(d.email); onOtp(d.email) })}><Field label="Account email" type="email" error={a.formState.errors.email?.message} {...a.register('email')} /><button className="btn btn-primary w-full">Send reset OTP</button></form>
}
