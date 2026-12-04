'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CALL_NUMBER, VEHICLES, money } from '@/lib/config'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Photo, Icon, Screen, btn } from '@/components/ui'
import { SlotPicker, slotReady, slotText, type SlotValue } from '@/components/slots'

export default function Ride() {
  const { selected, targets, setDraft } = useStore()
  const router = useRouter()
  const t = useT()
  const [drop, setDrop] = useState('')
  const [vehicle, setVehicle] = useState(VEHICLES[0])
  const [slot, setSlot] = useState<SlotValue | null>({ kind: 'asap' })
  const places = targets.filter((t) => t.address.id !== selected?.address.id)

  useRepeat('/ride', (o) => {
    setDrop(o.details.Drop ?? '')
    setVehicle(VEHICLES.find((v) => v.key === o.details.Vehicle) ?? VEHICLES[0])
    setSlot({ kind: 'asap' })
  })

  const next = () => {
    setDraft({
      service: 'ride',
      title: `${vehicle.key} ride`,
      href: '/ride',
      details: { Drop: drop.trim(), Vehicle: vehicle.key, When: slotText(slot), Fare: `From ${money(vehicle.from)}, pay the driver` },
    })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t('Book a ride')}
      footer={
        <button className={btn} disabled={!drop.trim() || !slotReady(slot)} onClick={next}>
          {!drop.trim() ? t('Type where to go') : !slotReady(slot) ? t('Pick a time slot') : t('Choose {v}', { v: t(vehicle.key) })}
        </button>
      }
    >
      <div className="rounded-card bg-tile p-3">
        <div className="flex items-center gap-3 px-1 pb-3">
          <span className="grid size-6 shrink-0 place-items-center" aria-hidden>
            <span className="size-3 rounded-full bg-ink" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-meta text-muted">{t('Pickup')}{selected ? ` · ${selected.name}` : ''}</p>
            <p className="truncate text-card">{selected ? `${t(selected.address.label)} · ${selected.address.text}` : t('Add your address on the next screen')}</p>
          </div>
        </div>
        <label className="flex h-14 items-center gap-3 rounded-btn bg-bg px-3 shadow-hair focus-within:ring-2 focus-within:ring-ink">
          <span className="grid size-6 shrink-0 place-items-center" aria-hidden>
            <span className="size-3 bg-accent" />
          </span>
          <input
            className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
            aria-label={t('Where to?')}
            placeholder={t('Where to?')}
            maxLength={500}
            value={drop}
            onChange={(e) => setDrop(e.target.value)}
          />
        </label>
      </div>

      {places.length > 0 && (
        <ul className="mt-2">
          {places.map((p) => (
            <li key={p.address.id}>
              <button onClick={() => setDrop(`${p.address.label}, ${p.address.text}`)} className="flex min-h-14 w-full items-center gap-3 border-b-hair border-line py-2 text-left active:bg-tile">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-tile">
                  <Icon d="pin" className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-card">{t(p.address.label)}</span>
                  <span className="block truncate text-meta text-muted">{p.address.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-6 mb-2 text-section">{t('Choose a ride')}</h2>
      <div role="radiogroup" className="space-y-2">
        {VEHICLES.map((v) => {
          const on = vehicle.key === v.key
          return (
            <button
              key={v.key}
              role="radio"
              aria-checked={on}
              onClick={() => setVehicle(v)}
              className={`flex w-full items-center gap-3 rounded-card border-2 p-2 text-left ${on ? 'border-ink bg-tile' : 'border-transparent'}`}
            >
              <Photo src={v.photo} className="h-14 w-18 rounded-btn" sizes="72px" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-card">{t(v.key)}</span>
                  <span className="text-card font-extrabold whitespace-nowrap">{t('From {p}', { p: money(v.from) })}</span>
                </span>
                <span className="block text-meta text-muted">
                  {t('{n} seats', { n: v.seats })} · {t(v.note)}
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-4 flex items-center gap-2 rounded-card bg-tile p-4 text-meta text-muted">
        <Icon d="wallet" className="size-5 shrink-0" /> {t('Pay the driver by cash or UPI')}
      </p>

      <SlotPicker title={t('When do you need the ride?')} value={slot} onChange={setSlot} />
      <a href={`tel:${CALL_NUMBER}`} className="mt-3 flex min-h-12 items-center justify-center gap-2 text-center font-bold text-ink underline">
        <Icon d="phone" className="size-5 shrink-0" /> {t('Need another time? Call us')}
      </a>
    </Screen>
  )
}
