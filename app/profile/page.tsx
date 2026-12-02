'use client'
import { useState } from 'react'
import { newId, useStore } from '@/lib/store'
import { TabHeader, btn, input } from '@/components/ui'

export default function Profile() {
  const { name, addresses, selectedId, update, resetDemo } = useStore()
  const [label, setLabel] = useState('')
  const [text, setText] = useState('')

  const add = () => {
    const a = { id: newId(), label: label.trim(), text: text.trim() }
    update({ addresses: [...addresses, a], selectedId: selectedId ?? a.id })
    setLabel('')
    setText('')
  }
  const remove = (id: string) =>
    update({ addresses: addresses.filter((a) => a.id !== id), selectedId: selectedId === id ? null : selectedId })

  return (
    <>
      <TabHeader title="Profile" />
      <main className="space-y-6 px-4 pb-6">
        <label className="block">
          <span className="mb-2 block text-lg font-semibold">Your name</span>
          <input className={input} value={name} onChange={(e) => update({ name: e.target.value })} />
        </label>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Addresses</h2>
          {addresses.length === 0 && <p className="mb-3 rounded-2xl bg-zinc-50 p-4 text-center text-zinc-600">No addresses yet.</p>}
          <ul className="space-y-2">
            {addresses.map((a) => (
              <li key={a.id} className="flex items-start gap-3 rounded-2xl border-2 border-zinc-100 p-4">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{a.label}</span>
                  <span className="block text-zinc-600">{a.text}</span>
                </span>
                <button onClick={() => remove(a.id)} className="h-12 rounded-xl px-3 font-semibold text-red-700" aria-label={`Remove ${a.label}`}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border-2 border-zinc-100 p-5">
          <h2 className="mb-3 text-lg font-semibold">Add an address</h2>
          <input className={input} aria-label="Address name" placeholder="Name, like Home" value={label} onChange={(e) => setLabel(e.target.value)} />
          <textarea className={`${input} mt-3`} rows={3} aria-label="Full address" placeholder="Full address" value={text} onChange={(e) => setText(e.target.value)} />
          <button className={`${btn} mt-3`} disabled={!label.trim() || !text.trim()} onClick={add}>
            Save address
          </button>
        </section>
        <button
          onClick={() => confirm('Reset all demo data on this phone?') && resetDemo()}
          className="flex h-12 w-full items-center justify-center rounded-xl text-zinc-600 underline"
        >
          Reset demo data
        </button>
      </main>
    </>
  )
}
