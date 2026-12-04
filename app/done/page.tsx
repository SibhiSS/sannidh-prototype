'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect } from 'react'
import { WHATSAPP_NUMBER, serviceImage } from '@/lib/config'
import { orderText, useStore, useT } from '@/lib/store'
import { Icon, btn, btn2, card } from '@/components/ui'

export default function Done() {
  const { orders, setDraft, name, phone, sync } = useStore()
  const o = orders[0]
  const t = useT()
  useEffect(() => setDraft(null), [setDraft]) // so Back cannot send the same request twice

  if (!o)
    return (
      <main className="px-4 pt-[calc(40px+env(safe-area-inset-top))]">
        <Link href="/" className={btn}>{t('Go home')}</Link>
      </main>
    )

  const wa = WHATSAPP_NUMBER && `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText(o, { name, phone }))}`
  return (
    <main className="flex min-h-dvh flex-col px-4 pt-[calc(40px+env(safe-area-inset-top))] pb-[calc(24px+env(safe-area-inset-bottom))]">
      <div className="flex-1">
        <span className={`grid size-20 place-items-center rounded-full ${o.saved ? 'bg-accent text-black' : 'bg-danger text-white'}`}>
          <Icon d={o.saved ? 'check' : 'phone'} className="size-10" />
        </span>
        <h1 className="mt-6 text-display">{o.saved ? t('Request received') : t('Not sent yet')}</h1>
        <p role="status" className="mt-2 text-label">
          {o.saved ? t('Our team will call you to confirm.') : t('It did not reach us. Send it on WhatsApp, try again, or call us.')}
        </p>
        <div className={`mt-6 flex items-center gap-3 p-3 ${card}`}>
          <span className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-tile">
            <Image src={serviceImage(o.service)} alt="" fill sizes="56px" className="object-contain p-1" />
          </span>
          <span className="min-w-0">
            <span className="block text-card">{t(o.title)}</span>
            <span className="block text-meta text-muted">{t(o.address.label)}</span>
            {o.details.When && <span className="block text-meta text-muted">{t(o.details.When)}</span>}
          </span>
        </div>
        {!o.saved && (
          <button onClick={sync} className={`${btn2} mt-4`}>{t('Try again')}</button>
        )}
      </div>
      {/* Only for a failed send: after a saved one, this button read as "you still have to send it". */}
      {!o.saved && wa && <a href={wa} className={`${btn} mb-3`}>{t('Send on WhatsApp')}</a>}
      <Link href="/orders" className={o.saved ? btn : btn2}>{t('See my orders')}</Link>
      <Link href="/" className="mt-3 flex h-12 items-center justify-center font-semibold text-primary underline">{t('Back to home')}</Link>
    </main>
  )
}
