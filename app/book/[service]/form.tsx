'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BOOKABLE, money } from '@/lib/config'
import { repeatQty } from '@/lib/format'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Icon, Photo, Screen, btn, input } from '@/components/ui'
import { SlotPicker, slotReady, slotText, type SlotValue } from '@/components/slots'

// Booking screen for cleaning, laundry, AC service and pest control:
// pick a category, add packages, pick a slot, then on to /confirm.
// The draft's `service` is the service key, so Book again and My orders show the right photo.
export default function BookForm({ serviceKey }: { serviceKey: string }) {
  const s = BOOKABLE.find((x) => x.key === serviceKey)!
  const { setDraft } = useStore()
  const router = useRouter()
  const t = useT()
  const [optKey, setOptKey] = useState(s.options[0].key)
  const [qty, setQty] = useState<Record<string, number>>({})
  const [slot, setSlot] = useState<SlotValue | null>(null)
  const [note, setNote] = useState('')

  const opt = s.options.find((o) => o.key === optKey)!
  const all = s.options.flatMap((o) => o.packs)
  const chosen = all.filter((p) => (qty[p.id] ?? 0) > 0)
  const count = chosen.reduce((n, p) => n + qty[p.id], 0)
  const total = chosen.reduce((n, p) => n + p.price * qty[p.id], 0)
  const set = (id: string, n: number) => setQty((q) => ({ ...q, [id]: Math.max(0, n) }))
  const ready = count > 0 && slotReady(slot)

  // The old time has passed, so the resident picks a new one.
  useRepeat(`/book/${s.key}`, (o) => {
    const past = repeatQty(o.bill, all)
    setQty(past)
    setOptKey((s.options.find((x) => x.packs.some((p) => past[p.id])) ?? s.options[0]).key)
    setNote(o.details.Note ?? '')
    setSlot(null)
  })

  const next = () => {
    const details: Record<string, string> = Object.fromEntries(chosen.map((p) => [p.name, `× ${qty[p.id]}`]))
    if (!s.health && note.trim()) details.Note = note.trim()
    details.When = slotText(slot)
    setDraft({
      service: s.key,
      title: s.name,
      href: `/book/${s.key}`,
      details,
      bill: chosen.map((p) => ({ label: `${p.name} × ${qty[p.id]}`, amount: p.price * qty[p.id] })),
    })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t(s.name)}
      footer={
        <>
          {count > 0 && (
            <p className="mb-2 flex justify-between text-meta text-muted">
              <span>
                {t(count === 1 ? '{n} item added' : '{n} items added', { n: count })}
              </span>
              <span className="font-bold text-ink">{money(total)}</span>
            </p>
          )}
          <button className={btn} disabled={!ready} onClick={next}>
            {count === 0 ? t('Add a service to continue') : !slotReady(slot) ? t('Pick a time slot') : t('Continue · {p}', { p: money(total) })}
          </button>
        </>
      }
    >
      <p className="flex gap-3 rounded-card bg-primary-tint p-4 text-meta text-ink">
        <Icon d="shield" className="size-5 shrink-0 text-primary" />
        {t(s.intro)}
      </p>

      <h2 className="mt-6 mb-3 text-section">{t('Select a service')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {s.options.map((o) => {
          const on = o.key === optKey
          const added = o.packs.reduce((n, p) => n + (qty[p.id] ?? 0), 0)
          return (
            <button key={o.key} aria-pressed={on} onClick={() => setOptKey(o.key)} className="text-left">
              <span className={`relative block rounded-card p-0.5 ${on ? 'ring-2 ring-primary' : ''}`}>
                <Photo src={o.image} className="aspect-[4/3] w-full rounded-card" sizes="(max-width: 448px) 45vw, 200px" />
                {added > 0 && (
                  <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-primary text-chip font-extrabold text-white">{added}</span>
                )}
              </span>
              <span className={`mt-2 block text-label ${on ? 'font-bold text-primary' : 'font-semibold'}`}>{t(o.name)}</span>
              <span className="block text-meta text-muted">{t('From {p}', { p: money(Math.min(...o.packs.map((p) => p.price))) })}</span>
            </button>
          )
        })}
      </div>

      <h2 className="mt-6 text-section">{t(opt.name)}</h2>
      <ul>
        {opt.packs.map((p) => {
          const n = qty[p.id] ?? 0
          return (
            <li key={p.id} className="flex flex-wrap gap-3 border-b-hair border-line py-4 last:border-b-0">
              {/* on a narrow phone the photo and Add button drop below the text */}
              <div className="min-w-40 flex-1">
                <p className="text-card">{t(p.name)}</p>
                <p className="mt-1 text-card font-extrabold">{money(p.price)}</p>
                <p className="mt-0.5 flex items-center gap-1 text-meta text-muted">
                  <Icon d="clock" className="size-4 shrink-0" /> {t(p.time)}
                </p>
                <ul className="mt-2 space-y-1">
                  {p.includes.map((line) => (
                    <li key={line} className="flex gap-2 text-meta text-muted">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted" aria-hidden />
                      {t(line)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="ml-auto flex w-32 shrink-0 flex-col items-center">
                <Photo src={opt.image} className="h-24 w-32 rounded-card" sizes="128px" />
                {n === 0 ? (
                  <button
                    onClick={() => set(p.id, 1)}
                    className="relative z-[1] -mt-5 flex h-12 w-32 items-center justify-center rounded-btn border-2 border-primary bg-bg text-meta font-extrabold tracking-wide text-primary uppercase"
                  >
                    {t('Add')}
                  </button>
                ) : (
                  <div className="relative z-[1] -mt-5 flex h-12 w-32 items-center justify-between rounded-btn bg-primary text-white">
                    <button aria-label={t('Less {name}', { name: t(p.name) })} onClick={() => set(p.id, n - 1)} className="grid size-12 place-items-center">
                      <Icon d="minus" className="size-5" />
                    </button>
                    <span className="text-card" aria-live="polite">
                      {n}
                    </span>
                    <button aria-label={t('More {name}', { name: t(p.name) })} onClick={() => set(p.id, n + 1)} className="grid size-12 place-items-center">
                      <Icon d="plus" className="size-5" />
                    </button>
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <SlotPicker value={slot} onChange={setSlot} />

      {s.health ? (
        <p className="mt-6 rounded-card bg-tile p-4 text-meta text-muted">{t('Please do not type medical details here. The team will call you to ask what they need to know.')}</p>
      ) : (
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-semibold">
            {t('Anything we should know?')} <span className="font-normal text-muted">{t('(optional)')}</span>
          </span>
          <textarea rows={2} maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
      )}
    </Screen>
  )
}
