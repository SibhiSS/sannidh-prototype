'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { CALL_NUMBER, VEHICLES, money } from '@/lib/config'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Photo, Icon, Screen, btn, input } from '@/components/ui'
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
      <div className="flex gap-3">
        <span className="mt-1.5 size-3 shrink-0 rounded-full bg-primary" />
        <div className="min-w-0">
          <p className="text-sm text-muted">{t('Pickup')}{selected ? ` · ${selected.name}` : ''}</p>
          <p className="truncate font-semibold">{selected ? `${t(selected.address.label)} · ${selected.address.text}` : t('Add your address on the next screen')}</p>
        </div>
      </div>

      <label className="mt-4 block">
        <span className="mb-1 block font-semibold">{t('Where to?')}</span>
        <input className={`${input} h-14`} maxLength={500} value={drop} onChange={(e) => setDrop(e.target.value)} />
      </label>

      {places.length > 0 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {places.map((p) => (
            <button
              key={p.address.id}
              onClick={() => setDrop(`${p.address.label}, ${p.address.text}`)}
              className="flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-line px-4 font-medium"
            >
              <Icon d="pin" className="size-4" /> {t(p.address.label)}
            </button>
          ))}
        </div>
      )}

      <h2 className="mt-6 mb-3 text-lg font-semibold">{t('Choose a ride')}</h2>
      <div role="radiogroup" className="space-y-3">
        {VEHICLES.map((v) => (
          <button
            key={v.key}
            role="radio"
            aria-checked={vehicle.key === v.key}
            onClick={() => setVehicle(v)}
            className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${vehicle.key === v.key ? 'border-primary bg-primary-tint ring-2 ring-primary' : 'border-line'} border-2`}
          >
            <Photo src={v.photo} className="h-20 w-24 rounded-xl" sizes="96px" />
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-bold">
                {t(v.key)} <span className="text-sm font-normal text-muted">· {t('{n} seats', { n: v.seats })}</span>
              </span>
              <span className="block text-sm text-muted">{t(v.note)}</span>
              <span className="block text-lg font-bold">{t('From {p}', { p: money(v.from) })}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-muted">
        <Icon d="wallet" className="size-5 shrink-0" /> {t('Pay the driver by cash or UPI')}
      </p>

      <SlotPicker title={t('When do you need the ride?')} value={slot} onChange={setSlot} />
      <a href={`tel:${CALL_NUMBER}`} className="mt-3 flex min-h-12 items-center justify-center gap-2 text-center font-bold text-primary underline">
        <Icon d="phone" className="size-5 shrink-0" /> {t('Need another time? Call us')}
      </a>
    </Screen>
  )
}
