'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { PRICES, money, serviceImage, serviceName } from '@/lib/config'
import { saveOrder, useStore, useT, type Order } from '@/lib/store'
import { Icon, OrderingFor, Screen, btn, card } from '@/components/ui'

export default function Confirm() {
  const { draft, selected, name, phone, addOrder } = useStore()
  const router = useRouter()
  const t = useT()
  const [busy, setBusy] = useState(false)

  if (!draft)
    return (
      <Screen title={t('Confirm request')}>
        <div className="flex flex-col items-center rounded-card bg-tile px-6 py-10 text-center">
          <Icon d="list" className="size-10 text-muted" />
          <p className="mt-3 text-label text-muted">{t('Nothing to confirm yet.')}</p>
        </div>
        <Link href="/" className={`${btn} mt-4`}>{t('Go home')}</Link>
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
      title={t('Confirm request')}
      footer={
        <>
          <div className="mb-3">
            <OrderingFor />
          </div>
          <button className={btn} disabled={!selected || busy} onClick={send}>
            {busy ? t('Sending…') : <>{t('Send request')}{total > 0 && ` · ${money(total)}`}</>}
          </button>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <span className="relative size-16 shrink-0 overflow-hidden rounded-card bg-tile">
          <Image src={serviceImage(draft.service)} alt="" fill sizes="64px" className="object-contain p-1.5" />
        </span>
        <span className="min-w-0">
          {serviceName(draft.service) !== draft.title && <span className="block text-meta text-muted">{t(serviceName(draft.service))}</span>}
          <span className="block text-display">{t(draft.title)}</span>
        </span>
      </div>

      <dl className={`mt-5 divide-y divide-line ${card}`}>
        {Object.entries(draft.details).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 p-4">
            <dt className="shrink-0 text-muted">{t(k)}</dt>
            <dd className="text-right font-semibold">{k === 'Note' || k === 'Drop' ? v : t(v)}</dd>
          </div>
        ))}
      </dl>

      {bill.length > 0 && (
        <section className={`mt-4 p-4 ${card}`}>
          <h3 className="mb-2 text-card">{t('Bill details')}</h3>
          {bill.map((c) => (
            <div key={c.label} className="flex justify-between gap-4 py-1">
              <span className="text-muted">{t(c.label)}</span>
              <span>{money(c.amount)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t-2 border-dashed border-line pt-3 text-card font-extrabold">
            <span>{t('To pay')}</span>
            <span>{money(total)}</span>
          </div>
        </section>
      )}

      <p className="mt-4 flex items-center gap-2 rounded-card bg-tile p-4 text-meta text-muted">
        <Icon d="wallet" className="size-5 shrink-0" /> {t('Pay after the service, by cash or UPI')}
      </p>
    </Screen>
  )
}
