'use client'
import { useState } from 'react'
import { APP_NAME } from '@/lib/config'
import { savePerson } from '@/lib/db'
import { cleanPhone } from '@/lib/format'
import { newId, useStore } from '@/lib/store'
import { btn, input } from './ui'

export default function Welcome() {
  const { update } = useStore()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const mobile = cleanPhone(phone)
  const ok = name.trim() && mobile && address.trim() && agree && !busy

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
    <main className="px-4 py-8">
      <h1 className="text-3xl font-bold">Welcome to {APP_NAME}</h1>
      <p className="mt-2 text-lg text-zinc-600">Tell us who you are once. Then book home services in a few taps.</p>
      <form onSubmit={join} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">Your name</span>
          <input className={input} autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">Mobile number</span>
          <input className={input} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} value={phone} onChange={(e) => setPhone(e.target.value)} />
          {phone.length >= 10 && !mobile && <span className="mt-1 block text-red-700">Enter a 10-digit mobile number.</span>}
        </label>
        <label className="block">
          <span className="mb-1 block font-semibold">Flat number and address</span>
          <textarea className={input} rows={3} autoComplete="street-address" maxLength={500} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <label className="flex gap-3 rounded-2xl bg-zinc-50 p-4">
          <input type="checkbox" className="mt-1 size-6 shrink-0 accent-brand" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            This is a pilot study. I agree that the {APP_NAME} team may store my name, number, address, requests and feedback, use them to
            arrange services and study the pilot, and contact me about them.
          </span>
        </label>
        <button type="submit" className={btn} disabled={!ok}>
          {busy ? 'Saving…' : 'Start'}
        </button>
      </form>
    </main>
  )
}
