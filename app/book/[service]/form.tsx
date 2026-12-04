'use client'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { BOOKABLE, money } from '@/lib/config'
import { repeatQty } from '@/lib/format'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Icon, Photo, Screen, Stepper, btn, card, input } from '@/components/ui'
import { SlotPicker, slotReady, slotText, type SlotValue } from '@/components/slots'

// Booking for cleaning, laundry, AC, pest control and health, one decision per screen:
// 1 pick a category, 2 add packages (?step=packs&opt=…), 3 pick a time (?step=when), then /confirm.
// Steps live in the URL (pushState), so the phone's Back button goes back one step.
// The draft's `service` is the service key, so Book again and My orders show the right photo.
export default function BookForm({ serviceKey }: { serviceKey: string }) {
  const s = BOOKABLE.find((x) => x.key === serviceKey)!
  const { setDraft } = useStore()
  const router = useRouter()
  const t = useT()
  const [qty, setQty] = useState<Record<string, number>>({})
  const [slot, setSlot] = useState<SlotValue | null>(null)
  const [note, setNote] = useState('')

  const all = s.options.flatMap((o) => o.packs)
  const chosen = all.filter((p) => (qty[p.id] ?? 0) > 0)
  const count = chosen.reduce((n, p) => n + qty[p.id], 0)
  const total = chosen.reduce((n, p) => n + p.price * qty[p.id], 0)
  const set = (id: string, n: number) => setQty((q) => ({ ...q, [id]: Math.max(0, n) }))
  const ready = count > 0 && slotReady(slot)

  const params = useSearchParams()
  const opt = params.get('step') === 'packs' ? s.options.find((o) => o.key === params.get('opt')) : undefined
  // A step the resident cannot be on (opened directly, or nothing added yet) falls back to the first one.
  const step = opt ? 'packs' : params.get('step') === 'when' && count > 0 ? 'when' : 'pick'
  const go = (query: string) => {
    window.history.pushState(null, '', query || window.location.pathname)
    window.scrollTo(0, 0)
  }
  const summary = count > 0 && (
    <p className="mb-2 flex justify-between text-meta text-muted">
      <span>{t(count === 1 ? '{n} item added' : '{n} items added', { n: count })}</span>
      <span className="font-bold text-ink">{money(total)}</span>
    </p>
  )

  // The old time has passed, so the resident picks a new one.
  useRepeat(`/book/${s.key}`, (o) => {
    const past = repeatQty(o.bill, all)
    setQty(past)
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
      title={t(opt ? opt.name : s.name)}
      bar={
        <div className="flex gap-1.5 px-4 pb-2" aria-hidden>
          {['pick', 'packs', 'when'].map((x, i) => (
            <span key={x} className={`h-1 flex-1 rounded-full ${i <= ['pick', 'packs', 'when'].indexOf(step) ? 'bg-ink' : 'bg-line'}`} />
          ))}
        </div>
      }
      footer={
        step === 'pick' ? (
          count > 0 && (
            <>
              {summary}
              <button className={btn} onClick={() => go('?step=when')}>
                {t('Continue · {p}', { p: money(total) })}
              </button>
            </>
          )
        ) : step === 'packs' ? (
          <>
            {summary}
            <button className={btn} disabled={count === 0} onClick={() => go('?step=when')}>
              {count === 0 ? t('Add a service to continue') : t('Continue · {p}', { p: money(total) })}
            </button>
          </>
        ) : (
          <>
            {summary}
            <button className={btn} disabled={!ready} onClick={next}>
              {!slotReady(slot) ? t('Pick a time slot') : t('Continue · {p}', { p: money(total) })}
            </button>
          </>
        )
      }
    >
      {step === 'pick' && (
        <>
          <div className="relative -mx-4 -mt-4 aspect-[16/9] bg-tile">
            <Image src={s.options[0].image} alt="" fill preload sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
          </div>
          <p className="relative z-[1] -mt-6 flex gap-3 rounded-card bg-bg p-4 text-meta text-ink shadow-md">
            <Icon d="shield" className="size-5 shrink-0" />
            {t(s.intro)}
          </p>
          <h2 className="mt-6 mb-3 text-section">{t('Select a service')}</h2>
          <ul className="space-y-3">
            {s.options.map((o) => (
              <li key={o.key}>
                <button onClick={() => go(`?step=packs&opt=${o.key}`)} className={`flex w-full items-center gap-3 p-2.5 text-left active:bg-tile ${card}`}>
                  <Photo src={o.image} className="size-18 rounded-btn" sizes="72px" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-card">{t(o.name)}</span>
                    <span className="block text-meta text-muted">{t('From {p}', { p: money(Math.min(...o.packs.map((p) => p.price))) })}</span>
                  </span>
                  <Icon d="right" className="size-5 shrink-0 text-muted" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {opt && (
        <ul className="space-y-3">
          {opt.packs.map((p) => {
            const n = qty[p.id] ?? 0
            return (
              <li key={p.id} className={`rounded-card border-2 p-4 ${n ? 'border-ink' : 'border-line'}`}>
                <p className="text-card">{t(p.name)}</p>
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
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-card font-extrabold">{money(p.price)}</span>
                  <Stepper n={n} name={t(p.name)} onChange={(v) => set(p.id, v)} />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {step === 'when' && (
        <>
          <ul className={`${card} divide-y divide-line px-4`}>
            {chosen.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 py-3 text-meta">
                <span>
                  {t(p.name)} × {qty[p.id]}
                </span>
                <span className="shrink-0 font-bold">{money(p.price * qty[p.id])}</span>
              </li>
            ))}
          </ul>
          <SlotPicker value={slot} onChange={setSlot} />
          {s.health ? (
            <p className="mt-6 rounded-card bg-tile p-4 text-meta text-muted">{t('Please do not type medical details here. The team will call you to ask what they need to know.')}</p>
          ) : (
            <label className="mt-6 block">
              <span className="mb-2 block text-label font-semibold">
                {t('Anything we should know?')} <span className="font-normal text-muted">{t('(optional)')}</span>
              </span>
              <textarea rows={2} maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
          )}
        </>
      )}
    </Screen>
  )
}
