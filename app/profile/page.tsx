'use client'
import { useState } from 'react'
import { cleanPhone } from '@/lib/format'
import { newId, useStore } from '@/lib/store'
import Feedback from '@/components/feedback'
import { TabHeader, btn, input } from '@/components/ui'

export default function Profile() {
  const { name, phone, addresses, selectedId, update } = useStore()
  // null until edited, so the saved values show once they load.
  const [edit, setEdit] = useState<{ name: string; phone: string } | null>(null)
  const me = edit ?? { name, phone }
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
        <section className="space-y-3">
          <label className="block">
            <span className="mb-2 block text-lg font-semibold">Your name</span>
            <input className={input} maxLength={80} value={me.name} onChange={(e) => setEdit({ ...me, name: e.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-lg font-semibold">Mobile number</span>
            <input className={input} type="tel" inputMode="tel" maxLength={16} value={me.phone} onChange={(e) => setEdit({ ...me, phone: e.target.value })} />
          </label>
          {edit && (
            <button
              className={btn}
              disabled={!edit.name.trim() || !cleanPhone(edit.phone)}
              onClick={() => {
                update({ name: edit.name.trim(), phone: cleanPhone(edit.phone) })
                setEdit(null)
              }}
            >
              Save changes
            </button>
          )}
        </section>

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
          <input className={input} maxLength={60} aria-label="Address name" placeholder="Name, like Home" value={label} onChange={(e) => setLabel(e.target.value)} />
          <textarea className={`${input} mt-3`} rows={3} maxLength={500} aria-label="Full address" placeholder="Full address" value={text} onChange={(e) => setText(e.target.value)} />
          <button className={`${btn} mt-3`} disabled={!label.trim() || !text.trim()} onClick={add}>
            Save address
          </button>
        </section>
        <Feedback />
      </main>
    </>
  )
}
