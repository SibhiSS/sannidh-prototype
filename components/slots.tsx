'use client'
import { useEffect, useState } from 'react'
import { useT } from '@/lib/store'

// When the team should arrive: "as soon as possible" or one of the next three days with a 2-hour slot.
// Dates are worked out after mount, because the page is prerendered on a server in another time zone.
export type SlotValue = { kind: 'asap' } | { kind: 'slot'; day: string; slot: string }

const SLOTS = [
  { label: '8–10 AM', start: 8 },
  { label: '10 AM–12 PM', start: 10 },
  { label: '12–2 PM', start: 12 },
  { label: '2–4 PM', start: 14 },
  { label: '4–6 PM', start: 16 },
]
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

type Day = { text: string; week: string; date: string; slots: string[] }

function nextDays(now: Date): Day[] {
  const days: Day[] = []
  for (let i = 0; days.length < 3 && i < 5; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    // Today only offers slots that start at least an hour from now.
    const slots = SLOTS.filter((s) => i > 0 || s.start >= now.getHours() + 1).map((s) => s.label)
    if (!slots.length) continue
    const text = `${WEEK[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`
    days.push({ text, week: i === 0 ? 'Today' : days.length === 0 || i === 1 ? 'Tomorrow' : WEEK[d.getDay()], date: String(d.getDate()), slots })
  }
  return days
}

export const slotText = (v: SlotValue | null) => (!v ? '' : v.kind === 'asap' ? 'As soon as possible' : `${v.day}, ${v.slot}`)

export function SlotPicker({ value, onChange, title }: { value: SlotValue | null; onChange: (v: SlotValue | null) => void; title?: string }) {
  const t = useT()
  const [days, setDays] = useState<Day[] | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(nextDays(new Date()))
  }, [])
  const chosenDay = value?.kind === 'slot' ? value.day : days?.[0]?.text
  const day = days?.find((d) => d.text === chosenDay)

  return (
    <section className="mt-6">
      <h2 className="mb-3 text-section">{title ?? t('When should we come?')}</h2>
      <button
        role="radio"
        aria-checked={value?.kind === 'asap'}
        onClick={() => onChange({ kind: 'asap' })}
        className={`flex min-h-14 w-full items-center justify-between rounded-card border px-4 text-left text-base font-bold ${value?.kind === 'asap' ? 'border-primary bg-primary-tint' : 'border-line'}`}
      >
        {t('As soon as possible')}
        <span className={`grid size-5 place-items-center rounded-full border-2 ${value?.kind === 'asap' ? 'border-primary' : 'border-line'}`}>
          {value?.kind === 'asap' && <span className="size-2.5 rounded-full bg-primary" />}
        </span>
      </button>

      <p className="mt-4 mb-2 text-meta font-semibold text-muted">{t('Or pick a slot')}</p>
      {!days ? (
        <div className="h-24 rounded-card bg-tile" aria-hidden />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {days.map((d) => {
              const on = d.text === chosenDay && value?.kind === 'slot'
              return (
                <button
                  key={d.text}
                  aria-pressed={on}
                  onClick={() => onChange({ kind: 'slot', day: d.text, slot: '' })}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-card border text-center ${on ? 'border-primary bg-primary text-white' : 'border-line'}`}
                >
                  <span className="text-meta font-semibold opacity-80">{t(d.week)}</span>
                  <span className="text-card">
                    {d.date} {t(d.text.split(' ')[2])}
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {day?.slots.map((label) => {
              const on = value?.kind === 'slot' && value.day === day.text && value.slot === label
              return (
                <button
                  key={label}
                  aria-pressed={on}
                  onClick={() => onChange({ kind: 'slot', day: day.text, slot: label })}
                  className={`min-h-12 rounded-card border px-2 text-base font-semibold ${on ? 'border-primary bg-primary-tint text-primary' : 'border-line'}`}
                >
                  {t(label)}
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}

// A day is picked but no slot yet counts as "not chosen".
export const slotReady = (v: SlotValue | null) => v?.kind === 'asap' || (v?.kind === 'slot' && Boolean(v.slot))
