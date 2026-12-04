'use client'
import { useState } from 'react'
import { APP_NAME } from '@/lib/config'
import { savePerson } from '@/lib/db'
import { cleanPhone } from '@/lib/format'
import { newId, useStore, useT } from '@/lib/store'
import { LanguageToggle, Wordmark, btn, input } from './ui'

export default function Welcome() {
  const { update } = useStore()
  const t = useT()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const mobile = cleanPhone(phone)
  const missing = [!name.trim() && 'your name', !mobile && 'a 10-digit mobile number', !address.trim() && 'your address', !agree && 'a tick in the box'].filter((x): x is string => Boolean(x))
  const ok = !missing.length && !busy

  const join = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ok) return
    setBusy(true)
    const person = { name: name.trim(), phone: mobile, address: address.trim() }
    const saved = await savePerson(person)
    setBusy(false)
    // Weak signal must not lock anyone out: an unsaved signup is retried in the background.
    const a = { id: newId(), label: 'Home', text: person.address }
    update({ joined: true, unsent: saved ? null : person, name: person.name, phone: person.phone, addresses: [a], selectedId: a.id })
  }

  return (
    <main className="px-4 pb-8">
      <div className="-mx-4 mb-6 rounded-b-3xl bg-black px-4 pt-[calc(28px+env(safe-area-inset-top))] pb-7">
        <Wordmark className="h-8 w-auto" />
      </div>
      <LanguageToggle />
      <h1 className="mt-6 text-display">{t('Welcome to {app}', { app: APP_NAME })}</h1>
      <p className="mt-2 text-label text-muted">{t('Tell us who you are once. Then book home services in a few taps.')}</p>
      <form onSubmit={join} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">{t('Your name')}</span>
          <input className={input} autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">{t('Mobile number')}</span>
          <input className={input} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={phone} onChange={(e) => setPhone(e.target.value)} />
          {phone.length >= 10 && !mobile && <span className="mt-1 block text-danger">{t('Enter a 10-digit mobile number.')}</span>}
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">{t('Flat number and address')}</span>
          <textarea className={input} rows={3} autoComplete="street-address" maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <label className="flex gap-3 rounded-card bg-tile p-4 text-meta">
          <input type="checkbox" className="mt-1 size-7 shrink-0 accent-primary" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            {t('This is a pilot study. I agree that the {app} team may store my name, number, address, requests and feedback, use them to arrange services and study the pilot, and contact me about them.', { app: APP_NAME })}
          </span>
        </label>
        {missing.length > 0 && (
          <p role="status" className="text-meta font-semibold text-muted">
            {t('To start, we still need:')} {missing.map((m) => t(m)).join(', ')}
          </p>
        )}
        <button type="submit" className={btn} disabled={!ok}>
          {busy ? t('Saving…') : t('Start')}
        </button>
      </form>
    </main>
  )
}
