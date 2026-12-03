'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { WHATSAPP_NUMBER } from '@/lib/config'
import { orderText, useStore, useT } from '@/lib/store'
import { Icon, btn, btn2 } from '@/components/ui'

export default function Done() {
  const { orders, setDraft, name, phone, sync } = useStore()
  const o = orders[0]
  const t = useT()
  useEffect(() => setDraft(null), [setDraft]) // so Back cannot send the same request twice

  if (!o)
    return (
      <main className="px-4 py-10">
        <Link href="/" className={btn}>{t('Go home')}</Link>
      </main>
    )

  const wa = WHATSAPP_NUMBER && `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText(o, { name, phone }))}`
  return (
    <main className="flex min-h-dvh flex-col px-4 py-10">
      <div className="flex-1">
        <span className={`grid size-20 place-items-center rounded-full text-white ${o.saved ? 'bg-primary' : 'bg-danger'}`}>
          <Icon d={o.saved ? 'check' : 'phone'} className="size-10" />
        </span>
        <h1 className="mt-6 text-3xl font-bold">{o.saved ? t('Request received') : t('Not sent yet')}</h1>
        <p className="mt-2 text-lg text-muted">
          {t('{title} at {place}.', { title: t(o.title), place: t(o.address.label) })}
        </p>
        <p role="status" className="mt-2 text-lg">
          {o.saved ? t('Our team will call you to confirm.') : t('It did not reach us. Send it on WhatsApp, try again, or call us.')}
        </p>
        {!o.saved && (
          <button onClick={sync} className={`${btn2} mt-4`}>{t('Try again')}</button>
        )}
      </div>
      {/* Only for a failed send: after a saved one, this button read as "you still have to send it". */}
      {!o.saved && wa && <a href={wa} className={`${btn} mb-3`}>{t('Send on WhatsApp')}</a>}
      <Link href="/orders" className={o.saved ? btn : btn2}>{t('See my orders')}</Link>
      <Link href="/" className="mt-3 flex h-12 items-center justify-center font-semibold underline">{t('Back to home')}</Link>
    </main>
  )
}
