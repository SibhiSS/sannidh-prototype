'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { CALL_NUMBER, serviceImage, serviceName } from '@/lib/config'
import { useStore, useT, type Order, type Status } from '@/lib/store'
import { Icon, Sheet, TabHeader, btn, btn2, card } from '@/components/ui'

const STATUS: Record<Status, string> = { sent: 'Request sent', confirmed: 'Confirmed', done: 'Done', cancelled: 'Cancelled' }
const STATUS_CLS: Record<Status, string> = {
  sent: 'bg-tile text-ink',
  confirmed: 'bg-primary-tint text-primary',
  done: 'bg-primary text-white',
  cancelled: 'bg-tile text-muted line-through',
}

export default function Orders() {
  const { orders, ready, lang, cancel, setRepeat } = useStore()
  const t = useT()
  // The id, not the order: the open sheet must follow status changes.
  const [openId, setOpenId] = useState<string | null>(null)
  const [step, setStep] = useState<'view' | 'ask' | 'busy' | 'failed'>('view')
  const open = orders.find((o) => o.id === openId)
  const date = (iso: string) => new Date(iso).toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  const label = (o: Order) => (!o.saved ? t('Not sent yet') : t(STATUS[o.status]))
  const show = (id: string | null) => {
    setOpenId(id)
    setStep('view')
  }
  // Still on its way (or not sent yet) first; finished and cancelled ones below.
  const active = orders.filter((o) => !o.saved || o.status === 'sent' || o.status === 'confirmed')
  const past = orders.filter((o) => !active.includes(o))
  const row = (o: Order) => (
    <li key={o.id}>
      <button onClick={() => show(o.id)} className="flex w-full items-center gap-3 py-3 text-left active:bg-tile">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-tile">
          <Image src={serviceImage(o.service)} alt="" fill sizes="56px" className="object-contain p-1" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-card">{t(o.title)}</span>
          <span className="block text-meta text-muted">
            {/* dates only after mount: server and phone time zones can differ */}
            {ready && `${date(o.createdAt)} · `}{t(o.address.label)}
          </span>
          <span className={`mt-1 inline-block rounded-full px-3 py-1 text-chip font-bold ${o.saved ? STATUS_CLS[o.status] : 'bg-tile text-danger'}`}>{label(o)}</span>
        </span>
        <Icon d="right" className="size-5 shrink-0 text-muted" />
      </button>
    </li>
  )
  const doCancel = async (o: Order) => {
    setStep('busy')
    setStep((await cancel(o)) ? 'view' : 'failed')
  }

  return (
    <>
      <TabHeader title={t('My orders')} />
      <main className="px-4 pb-6">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center rounded-card bg-tile px-6 py-10 text-center">
            <Icon d="list" className="size-10 text-muted" />
            <p className="mt-3 mb-5 text-label text-muted">{t('No orders yet.')}</p>
            <Link href="/" className={btn}>
              {t('Book a service')}
            </Link>
          </div>
        ) : (
          <>
            {active.length > 0 && (
              <section>
                <h2 className="mt-2 text-section">{t('Active')}</h2>
                <ul className="divide-y divide-line">{active.map(row)}</ul>
              </section>
            )}
            {past.length > 0 && (
              <section className="mt-6">
                <h2 className="text-section">{t('Earlier')}</h2>
                <ul className="divide-y divide-line">{past.map(row)}</ul>
              </section>
            )}
          </>
        )}
      </main>

      {open && (
        <Sheet open onClose={() => show(null)} title={label(open)}>
          <p className="-mt-3 mb-4 text-meta text-muted">
            {serviceName(open.service) === open.title ? t(open.title) : `${t(serviceName(open.service))} · ${t(open.title)}`}
          </p>
          <dl className={`divide-y divide-line ${card}`}>
            {[['Address', `${t(open.address.label)}, ${open.address.text}`], ...Object.entries(open.details), ['Placed', date(open.createdAt)]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 p-4">
                <dt className="shrink-0 text-muted">{t(k)}</dt>
                {/* what the resident typed is shown as typed */}
                <dd className="text-right font-semibold">{['Address', 'Note', 'Drop', 'Placed'].includes(k) ? v : t(v)}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={open.href}
            onClick={() => {
              setRepeat(open)
              show(null)
            }}
            className={`${btn} mt-4`}
          >
            {t('Book again')}
          </Link>
          {(open.status === 'sent' || open.status === 'confirmed') &&
            (step === 'view' ? (
              <button onClick={() => setStep('ask')} className={`${btn2} mt-3 text-danger!`}>
                {t('Cancel request')}
              </button>
            ) : (
              <div className="mt-3 rounded-card border-2 border-danger p-3">
                <p className="mb-3 font-bold">{t('Cancel this request?')}</p>
                <button disabled={step === 'busy'} onClick={() => doCancel(open)} className={`${btn2} text-danger!`}>
                  {step === 'busy' ? t('Cancelling…') : t('Yes, cancel it')}
                </button>
                <button disabled={step === 'busy'} onClick={() => setStep('view')} className={`${btn2} mt-3`}>
                  {t('Keep it')}
                </button>
                {step === 'failed' && <p role="alert" className="mt-3 text-danger">{t('Could not cancel. Check your internet, or call us.')}</p>}
              </div>
            ))}
          {CALL_NUMBER && (
            <a href={`tel:${CALL_NUMBER}`} className={`${btn2} mt-3 gap-2`}>
              <Icon d="phone" /> {t('Call us')}
            </a>
          )}
        </Sheet>
      )}
    </>
  )
}
