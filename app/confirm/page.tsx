'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { PRICES, money, serviceName } from '@/lib/config'
import { saveOrder, useStore, type Order } from '@/lib/store'
import { Icon, OrderingFor, Screen, btn } from '@/components/ui'

export default function Confirm() {
  const { draft, selected, name, phone, addOrder } = useStore()
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  if (!draft)
    return (
      <Screen title="Confirm request">
        <p className="text-zinc-600">Nothing to confirm yet.</p>
        <Link href="/" className={`${btn} mt-4`}>Go home</Link>
      </Screen>
    )

  const bill = [...(draft.bill ?? []), ...(PRICES[draft.service] ?? [])]
  const total = bill.reduce((n, c) => n + c.amount, 0)

  const send = async () => {
    if (!selected || busy) return
    setBusy(true)
    // Same draft and address give the same id, so a retry cannot create a second order.
    const id = `${draft.id}-${selected.address.id.slice(0, 8)}`
    const order: Order = { ...draft, bill, id, forName: selected.name, address: selected.address, status: 'sent', createdAt: new Date().toISOString(), saved: false }
    const saved = await saveOrder(order, { name, phone })
    addOrder({ ...order, saved }) // kept on the phone either way; the next screen says which happened
    setBusy(false)
    router.replace('/done')
  }

  return (
    <Screen
      title="Confirm request"
      footer={
        <>
          <div className="mb-3">
            <OrderingFor />
          </div>
          <button className={btn} disabled={!selected || busy} onClick={send}>
            {busy ? 'Sending…' : <>Send request{total > 0 && ` · ${money(total)}`}</>}
          </button>
        </>
      }
    >
      <p className="text-zinc-500">{serviceName(draft.service)}</p>
      <h2 className="text-2xl font-bold">{draft.title}</h2>

      <dl className="mt-4 divide-y divide-zinc-100 rounded-2xl border-2 border-zinc-100">
        {Object.entries(draft.details).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 p-4">
            <dt className="text-zinc-600">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      {bill.length > 0 && (
        <section className="mt-6 rounded-2xl border-2 border-zinc-100 p-4">
          <h3 className="mb-2 text-lg font-bold">Bill details</h3>
          {bill.map((c) => (
            <div key={c.label} className="flex justify-between py-1">
              <span className="text-zinc-700">{c.label}</span>
              <span>{money(c.amount)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-zinc-200 pt-3 text-lg font-bold">
            <span>To pay</span>
            <span>{money(total)}</span>
          </div>
        </section>
      )}

      <p className="mt-4 flex items-center gap-2 rounded-xl bg-zinc-50 p-4 text-zinc-700">
        <Icon d="wallet" className="size-5 shrink-0" /> Pay after the service, by cash or UPI
      </p>
    </Screen>
  )
}
