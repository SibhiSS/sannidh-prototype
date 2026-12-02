'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { WHATSAPP_NUMBER } from '@/lib/config'
import { orderText, useStore } from '@/lib/store'
import { Icon, btn, btn2 } from '@/components/ui'

export default function Done() {
  const { orders, setDraft } = useStore()
  const o = orders[0]
  useEffect(() => setDraft(null), [setDraft]) // so Back cannot send the same request twice

  if (!o)
    return (
      <main className="px-4 py-10">
        <Link href="/" className={btn}>Go home</Link>
      </main>
    )

  const wa = WHATSAPP_NUMBER && `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText(o))}`
  return (
    <main className="flex min-h-dvh flex-col px-4 py-10">
      <div className="flex-1">
        <span className="grid size-20 place-items-center rounded-full bg-emerald-600 text-white">
          <Icon d="check" className="size-10" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">Request saved</h1>
        <p className="mt-2 text-lg text-zinc-600">
          {o.title} for {o.forName || 'you'} at {o.address.label}.
        </p>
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
