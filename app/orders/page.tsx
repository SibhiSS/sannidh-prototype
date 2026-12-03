'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CALL_NUMBER, serviceName } from '@/lib/config'
import { useStore, type Order, type Status } from '@/lib/store'
import { Icon, Sheet, TabHeader, btn2 } from '@/components/ui'

const STATUS: Record<Status, string> = { sent: 'Request sent', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' }
const STATUS_CLS: Record<Status, string> = {
  sent: 'bg-amber-100 text-amber-900',
  confirmed: 'bg-sky-100 text-sky-900',
  done: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-zinc-100 text-zinc-700',
}
const date = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function Orders() {
  const { orders, ready, sync } = useStore()
  const [open, setOpen] = useState<Order | null>(null)
  const latest = useRef(sync)
  useEffect(() => {
    latest.current = sync
  })
  // On every visit, and every 30 s while the screen is open.
  useEffect(() => {
    if (!ready) return // saved orders are not loaded yet
    latest.current()
    const t = setInterval(() => latest.current(), 30000)
    return () => clearInterval(t)
  }, [ready])

  return (
    <>
      <TabHeader title="My orders" />
      <main className="px-4 pb-6">
        {orders.length === 0 ? (
          <p className="rounded-2xl bg-zinc-50 p-6 text-center text-zinc-600">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {orders.map((o) => (
              <li key={o.id}>
                <button onClick={() => setOpen(o)} className="flex w-full items-center gap-3 py-4 text-left">
                  <span className="flex-1">
                    <span className="block font-semibold">{o.title}</span>
                    <span className="block text-sm text-zinc-500">
                      {/* dates only after mount: server and phone time zones can differ */}
                      {ready && `${date(o.createdAt)} · `}{o.address.label}
                    </span>
                  </span>
                  <span className={`rounded-full px-3 py-1 text-sm font-semibold ${o.saved ? STATUS_CLS[o.status] : 'bg-red-100 text-red-900'}`}>{o.saved ? STATUS[o.status] : 'Not sent'}</span>
                  <Icon d="right" className="size-5 text-zinc-400" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {open && (
        <Sheet open onClose={() => setOpen(null)} title={open.saved ? STATUS[open.status] : 'Not sent yet'}>
          <p className="-mt-3 mb-4 text-zinc-500">
            {serviceName(open.service)} · {open.title}
          </p>
          <dl className="divide-y divide-zinc-100 rounded-2xl border-2 border-zinc-100">
            {[['Address', `${open.address.label}, ${open.address.text}`], ...Object.entries(open.details), ['Placed', date(open.createdAt)]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 p-4">
                <dt className="text-zinc-600">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <Link href={open.href} className="mt-4 flex h-14 items-center gap-3 border-b border-zinc-100 font-semibold">
            <span className="flex-1">Book again</span>
            <Icon d="right" />
          </Link>
          {CALL_NUMBER && (
            <a href={`tel:${CALL_NUMBER}`} className={`${btn2} mt-4 gap-2`}>
              <Icon d="phone" /> Call us
            </a>
          )}
        </Sheet>
      )}
    </>
  )
}
