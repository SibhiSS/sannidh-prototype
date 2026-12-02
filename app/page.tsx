'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { APP_NAME, CALL_NUMBER, COMING_SOON, REPAIR_TYPES, SERVICES, serviceName } from '@/lib/config'
import { useStore } from '@/lib/store'
import { Art, Avatar, Icon, OrderingFor, Sheet, SimpleToggle, Tile } from '@/components/ui'

const BANNERS = [
  { title: 'Plumber or electrician at your door', sub: 'Visit charge from ₹199 · about 60 mins', photo: '/assets/photos/repairs.jpg', href: '/repairs/plumbing' },
  { title: 'Fresh vegetables by 8 AM', sub: 'Order by 9 PM tonight', photo: '/assets/photos/groceries.jpg', href: '/groceries' },
  { title: 'Book an auto for Amma', sub: 'Order for anyone in your family', photo: '/assets/photos/ride.jpg', href: '/ride' },
  { title: 'Prefer to talk?', sub: 'Call us and we book it for you', photo: '/assets/photos/call.jpg', href: `tel:${CALL_NUMBER}` },
]

function Banners() {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      const el = ref.current
      if (!el) return
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % BANNERS.length
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    }, 4000)
    return () => clearInterval(t)
  }, [])
  return (
    <section aria-label="Offers" className="mt-5">
      <div
        ref={ref}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {BANNERS.map((b) => (
          <Link key={b.title} href={b.href} className="w-full shrink-0 snap-center px-4">
            <div className="relative h-40 overflow-hidden rounded-2xl text-white">
              <Image src={b.photo} alt="" fill sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
              <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/80 via-black/35 to-transparent p-4">
                <p className="max-w-[85%] text-xl leading-tight font-bold">{b.title}</p>
                <p className="mt-1 text-sm opacity-90">{b.sub}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
        {BANNERS.map((b, n) => (
          <span key={b.title} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-brand' : 'w-1.5 bg-zinc-300'}`} />
        ))}
      </div>
    </section>
  )
}

function CallUs({ big }: { big?: boolean }) {
  return (
    <a
      href={`tel:${CALL_NUMBER}`}
      className={`flex w-full items-center justify-center gap-3 rounded-2xl bg-brand font-bold text-white ${big ? 'h-20 text-2xl' : 'h-14 text-lg'}`}
    >
      <Icon d="phone" className={big ? 'size-8' : 'size-6'} /> Call us
    </a>
  )
}

const TRUST = [
  { icon: '/assets/3d/shield.png', title: 'Known local workers', sub: 'Checked by the Sannidh team before their first visit' },
  { icon: '/assets/3d/tag.png', title: 'Clear prices', sub: 'You see the charge before you book. No surprises.' },
  { icon: '/assets/3d/wallet.png', title: 'Pay after the work', sub: 'Cash or UPI, once you are happy' },
]

export default function Home() {
  const { simple, name, targets, selected, update, orders } = useStore()
  const [repairs, setRepairs] = useState(false)

  const live = SERVICES.map((s) => (
    <Tile
      key={s.key}
      big={simple}
      icon={s.icon}
      label={s.name}
      bg={s.bg}
      badge={s.badge}
      href={s.href ?? undefined}
      onClick={s.href ? undefined : () => setRepairs(true)}
    />
  ))

  return (
    <>
      <header className="rounded-b-3xl bg-brand px-4 pt-3 pb-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold">{APP_NAME}</span>
            <span className="rounded-md bg-amber-300 px-1.5 py-0.5 text-xs font-bold text-black">DEMO</span>
          </div>
          <SimpleToggle dark />
        </div>
        {simple ? <p className="mt-2 text-xl">Vanakkam, {name}</p> : <div className="mt-2"><OrderingFor dark /></div>}
      </header>

      {simple ? (
        <main className="space-y-4 px-4 py-5">
          {live}
          <CallUs big />
        </main>
      ) : (
        <main className="pb-6">
          <Banners />

          <section className="mt-6 px-4">
            <h2 className="mb-4 text-xl font-bold">What do you need?</h2>
            <div className="grid grid-cols-3 gap-x-4 gap-y-6">{live}</div>
          </section>

          {targets.length > 1 && (
            <section className="mt-8">
              <h2 className="mb-3 px-4 text-xl font-bold">Order for family</h2>
              <div className="no-scrollbar flex gap-4 overflow-x-auto px-4 py-1.5">
                {targets.map((t) => {
                  const on = t.address.id === selected?.address.id
                  return (
                    <button
                      key={t.address.id}
                      onClick={() => update({ selectedId: t.address.id })}
                      aria-pressed={on}
                      className="flex w-20 shrink-0 flex-col items-center gap-1 text-center"
                    >
                      <span className={`rounded-full p-0.5 ${on ? 'ring-4 ring-brand' : ''}`}>
                        <Avatar name={t.name} />
                      </span>
                      <span className="w-full truncate text-sm font-medium">{t.relation ?? 'Me'}</span>
                    </button>
                  )
                })}
                <Link href="/family" className="flex w-20 shrink-0 flex-col items-center gap-1 text-center">
                  <span className="grid size-16 place-items-center rounded-full border-2 border-dashed border-zinc-300 text-3xl text-zinc-500">+</span>
                  <span className="text-sm font-medium">Add</span>
                </Link>
              </div>
            </section>
          )}

          {orders.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 px-4 text-xl font-bold">Book again</h2>
              <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
                {orders.slice(0, 4).map((o) => (
                  <Link key={o.id} href={o.href} className="w-56 shrink-0 rounded-2xl border-2 border-zinc-100 p-4">
                    {serviceName(o.service) !== o.title && <p className="text-sm text-zinc-500">{serviceName(o.service)}</p>}
                    <p className="text-lg font-bold">{o.title}</p>
                    <p className="mt-1 truncate text-sm text-zinc-600">For {o.forName} · {o.address.label}</p>
                    <p className="mt-3 font-semibold text-brand">Book again →</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-8 px-4">
            <h2 className="mb-4 text-xl font-bold">Coming soon</h2>
            <div className="grid grid-cols-4 gap-x-3 gap-y-6">
              {COMING_SOON.map((c) => (
                <Tile key={c.name} icon={c.icon} label={c.name} disabled />
              ))}
            </div>
          </section>

          <section className="mx-4 mt-8 rounded-2xl bg-brand-light/50 p-5">
            <h2 className="mb-4 text-xl font-bold">Why families trust {APP_NAME}</h2>
            <ul className="space-y-4">
              {TRUST.map((t) => (
                <li key={t.title} className="flex gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white">
                    <Art src={t.icon} size={32} />
                  </span>
                  <span>
                    <span className="block font-semibold">{t.title}</span>
                    <span className="block text-sm text-zinc-600">{t.sub}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="mx-4 mt-6 rounded-2xl border-2 border-zinc-100 p-5">
            <p className="text-lg font-bold">Prefer to talk to a person?</p>
            <p className="mb-4 text-zinc-600">Call us and we will book it for you.</p>
            <CallUs />
          </section>
        </main>
      )}

      <Sheet open={repairs} onClose={() => setRepairs(false)} title="Home repairs">
        <div className={simple ? 'space-y-4' : 'grid grid-cols-3 gap-x-4 gap-y-6'}>
          {REPAIR_TYPES.map((t) => (
            <Tile key={t.key} big={simple} icon={t.icon} label={t.name} bg="bg-sky-100" badge={`₹${t.visit} visit`} href={`/repairs/${t.key}`} />
          ))}
        </div>
      </Sheet>
    </>
  )
}
