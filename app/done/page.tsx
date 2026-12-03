'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { WHATSAPP_NUMBER } from '@/lib/config'
import { orderText, useStore } from '@/lib/store'
import { Icon, btn, btn2 } from '@/components/ui'

export default function Done() {
  const { orders, setDraft, name, phone, sync } = useStore()
  const o = orders[0]
  useEffect(() => setDraft(null), [setDraft]) // so Back cannot send the same request twice

  if (!o)
    return (
      <main className="px-4 py-10">
        <Link href="/" className={btn}>Go home</Link>
      </main>
    )

  const wa = WHATSAPP_NUMBER && `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText(o, { name, phone }))}`
  return (
    <main className="flex min-h-dvh flex-col px-4 py-10">
      <div className="flex-1">
        <span className={`grid size-20 place-items-center rounded-full text-white ${o.saved ? 'bg-emerald-600' : 'bg-amber-600'}`}>
          <Icon d={o.saved ? 'check' : 'phone'} className="size-10" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">{o.saved ? 'Request received' : 'Not sent yet'}</h1>
        <p className="mt-2 text-lg text-zinc-600">
          {o.title} at {o.address.label}.
        </p>
        <p role="status" className="mt-2 text-lg">
          {o.saved ? 'Our team will call you to confirm.' : 'It did not reach us. Send it on WhatsApp, try again, or call us.'}
        </p>
        {!o.saved && (
          <button onClick={sync} className={`${btn2} mt-4`}>Try again</button>
        )}
      </div>
      {wa ? (
        <a href={wa} className={`${btn} bg-emerald-700!`}>Send on WhatsApp</a>
      ) : (
        <p className="rounded-xl bg-zinc-50 p-4 text-center text-zinc-600">WhatsApp number not set yet.</p>
      )}
      <Link href="/orders" className={`${btn2} mt-3`}>See my orders</Link>
      <Link href="/" className="mt-3 flex h-12 items-center justify-center font-semibold underline">Back to home</Link>
    </main>
  )
}
