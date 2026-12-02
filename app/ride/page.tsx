'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { VEHICLES, money } from '@/lib/config'
import { useStore } from '@/lib/store'
import { DateTimeFields, Photo, Icon, NOW, Screen, btn, input, whenOk, whenText, type When } from '@/components/ui'

export default function Ride() {
  const { selected, targets, setDraft } = useStore()
  const router = useRouter()
  const [drop, setDrop] = useState('')
  const [vehicle, setVehicle] = useState(VEHICLES[0])
  const [when, setWhen] = useState<When>(NOW)
  const toggleLater = () => setWhen({ ...when, later: !when.later })
  const places = targets.filter((t) => t.address.id !== selected?.address.id)

  const next = () => {
    setDraft({
      service: 'ride',
      title: `${vehicle.key} ride`,
      href: '/ride',
      details: { Drop: drop.trim(), Vehicle: vehicle.key, When: whenText(when), Fare: `From ${money(vehicle.from)}, pay the driver` },
    })
    router.push('/confirm')
  }

  return (
    <Screen
      title="Book a ride"
      footer={
        <div className="flex gap-3">
          <button className={btn} disabled={!drop.trim() || !whenOk(when)} onClick={next}>
            Choose {vehicle.key}
          </button>
          <button
            aria-label="Schedule for later"
            aria-pressed={when.later}
            onClick={toggleLater}
            className={`grid size-14 shrink-0 place-items-center rounded-xl border-2 ${when.later ? 'border-brand bg-brand text-white' : 'border-zinc-300'}`}
          >
            <Icon d="calendar" />
          </button>
        </div>
      }
    >
      <div className="flex gap-3">
        <span className="mt-1.5 size-3 shrink-0 rounded-full bg-brand" />
        <div className="min-w-0">
          <p className="text-sm text-zinc-500">Pickup{selected ? ` · ${selected.name}` : ''}</p>
          <p className="truncate font-semibold">{selected ? `${selected.address.label} · ${selected.address.text}` : 'Add your address on the next screen'}</p>
        </div>
      </div>

      <div className="relative mt-4">
        <input className={`${input} h-14 pr-28! text-lg!`} placeholder="Where to?" aria-label="Where to?" value={drop} onChange={(e) => setDrop(e.target.value)} />
        <button onClick={toggleLater} className="absolute top-1/2 right-2 flex h-10 -translate-y-1/2 items-center gap-1 rounded-full bg-zinc-100 px-3 text-sm font-semibold">
          {when.later ? 'Later' : 'Now'} <Icon d="down" className="size-4" />
        </button>
      </div>
      {when.later && <DateTimeFields value={when} onChange={setWhen} />}

      {places.length > 0 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {places.map((p) => (
            <button
              key={p.address.id}
              onClick={() => setDrop(`${p.address.label}, ${p.address.text}`)}
              className="flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-zinc-200 px-4 font-medium"
            >
              <Icon d="pin" className="size-4" /> {p.address.label}
            </button>
          ))}
        </div>
      )}

      <h2 className="mt-6 mb-3 text-lg font-semibold">Choose a ride</h2>
      <div role="radiogroup" className="space-y-3">
        {VEHICLES.map((v) => (
          <button
            key={v.key}
            role="radio"
            aria-checked={vehicle.key === v.key}
            onClick={() => setVehicle(v)}
            className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left ${vehicle.key === v.key ? 'border-brand bg-brand-light/30 ring-2 ring-brand' : 'border-zinc-200'} border-2`}
          >
            <Photo src={v.photo} className="h-20 w-28 rounded-xl" sizes="112px" />
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-bold">
                {v.key} <span className="text-sm font-normal text-zinc-500">· {v.seats} seats</span>
              </span>
              <span className="block truncate text-sm text-zinc-600">{v.note}</span>
              <span className="block text-sm text-zinc-500">{v.eta}</span>
            </span>
            <span className="text-right">
              <span className="block text-xs text-zinc-500">from</span>
              <span className="block text-lg font-bold">{money(v.from)}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-zinc-600">
        <Icon d="wallet" className="size-5" /> Pay the driver by cash or UPI
      </p>
    </Screen>
  )
}
