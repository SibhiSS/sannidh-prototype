'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, type ReactNode } from 'react'
import { APP_NAME, BOOKABLE, CALL_NUMBER, COMING_SOON, GROCERY_ITEMS, REPAIR_TYPES, SERVICES, money, serviceImage, serviceName, startingPrice } from '@/lib/config'
import { useStore, useT, type Order } from '@/lib/store'
import Feedback from '@/components/feedback'
import { Icon, OrderingFor, Sheet, SimpleToggle, Tile, addBtn, type IconName } from '@/components/ui'

// Extra words people might type for each bookable service.
const EXTRA_WORDS: Record<string, string> = {
  cleaning: 'clean maid sweep mop deep',
  laundry: 'wash iron clothes dhobi',
  ac: 'air conditioner cooling technician',
  pest: 'cockroach insects mosquito termite rat',
  health: 'doctor nurse physio physiotherapy bp sugar blood test vitals checkup medicine pharmacy',
}

// What the search box can open. Plain keyword match, no backend.
const SHORTCUTS = [
  ...REPAIR_TYPES.map((r) => ({ label: r.name, sub: 'Home repairs · {p} visit', price: money(r.visit), href: `/repairs/${r.key}`, words: `${r.name} ${r.key} repair ${r.issues.join(' ')} plumber electrician carpenter` })),
  { label: 'Groceries & vegetables', sub: 'Delivered by 8 AM', price: '', href: '/groceries', words: `groceries vegetables grocery ${GROCERY_ITEMS.map((i) => i.name).join(' ')}` },
  { label: 'Book a ride', sub: 'Auto, Mini, Sedan, SUV', price: '', href: '/ride', words: 'ride auto cab taxi car sedan suv mini' },
  ...BOOKABLE.map((b) => ({ label: b.name, sub: 'From {p}', price: money(startingPrice(b)), href: `/book/${b.key}`, words: `${b.name} ${b.options.map((o) => o.name + ' ' + o.packs.map((p) => p.name).join(' ')).join(' ')} ${EXTRA_WORDS[b.key] ?? ''}` })),
  ...COMING_SOON.flatMap((g) => g.items.map((i) => ({ label: i.name, sub: 'Coming soon', price: '', href: '', words: i.name }))),
]

function SearchBar() {
  const router = useRouter()
  const t = useT()
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    // English words and the on-screen (possibly Tamil) name both match.
    return SHORTCUTS.filter((s) => words.every((w) => `${s.words} ${t(s.label)}`.toLowerCase().includes(w)))
  }, [q, t])

  return (
    <div className="sticky top-0 z-20 bg-bg px-4 pt-2 pb-3 simple:hidden">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          if (results[0]) router.push(results[0].href)
        }}
        className="flex h-14 items-center gap-2 rounded-card border-2 border-field bg-bg px-3"
      >
        <Icon d="search" className="size-5 shrink-0 text-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('Search, like plumber')}
          aria-label={t('Search services')}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
        />
      </form>
      {q.trim() && (
        <ul className="absolute inset-x-4 top-full z-20 -mt-1 overflow-hidden rounded-card border-hair border-line bg-bg shadow-hair">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-meta text-muted">{t('No match. Try plumber, milk or auto.')}</li>
          ) : (
            results.map((r) => (
              <li key={r.label}>
                {r.href ? (
                  <Link href={r.href} className="flex min-h-12 flex-col justify-center border-b-hair border-line px-4 py-2 last:border-b-0">
                    <span className="text-card">{t(r.label)}</span>
                    <span className="text-meta text-muted">{t(r.sub, { p: r.price })}</span>
                  </Link>
                ) : (
                  <div className="flex min-h-12 flex-col justify-center border-b-hair border-line px-4 py-2 last:border-b-0">
                    <span className="text-card text-muted">{t(r.label)}</span>
                    <span className="text-meta text-muted">{t(r.sub)}</span>
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  )
}

// One line from real data: the most recent order that is still on its way.
function ActiveOrder() {
  const { orders } = useStore()
  const t = useT()
  const o = orders.find((x) => x.status === 'sent' || x.status === 'confirmed')
  if (!o) return null
  return (
    <Link href="/orders" className="mt-3 flex min-h-12 items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-meta font-semibold text-white">
      <span className="line-clamp-2 min-w-0 flex-1">
        {t(o.title)} · {t(!o.saved ? 'Not sent yet' : o.status === 'sent' ? 'Request sent' : 'Confirmed')}
      </span>
      <Icon d="right" className="size-4 shrink-0" />
    </Link>
  )
}

function Header() {
  const t = useT()
  return (
    <header className="bg-linear-to-b from-primary from-[90%] to-bg px-4 pt-[calc(8px+env(safe-area-inset-top))] pb-9 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-card font-extrabold tracking-tight">{APP_NAME}</span>
        <div className="flex items-center">
          <SimpleToggle dark />
          <a href={`tel:${CALL_NUMBER}`} aria-label={t('Call us')} className="grid size-12 place-items-center rounded-full active:bg-white/10">
            <Icon d="phone" className="size-6" />
          </a>
        </div>
      </div>
      <div className="mt-1">
        <OrderingFor header />
      </div>
      <ActiveOrder />
    </header>
  )
}

function Section({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`mt-6 ${className}`}>
      <h2 className="mb-3 px-4 text-section">{title}</h2>
      {children}
    </section>
  )
}

// Second line of a Book again card. Groceries show an item count; package services show the first
// package ("Kitchen deep clean +1 more"); repairs show the problem. It never repeats the service name.
const cardTitle = (o: Order, t: ReturnType<typeof useT>) => {
  if (o.service === 'groceries') return t('{n} items', { n: Object.keys(o.details).filter((k) => k !== 'Delivery').length })
  if (o.service !== 'repairs' && o.details.Request) return o.details.Request
  if (BOOKABLE.some((b) => b.key === o.service) && o.bill?.length) {
    const first = o.bill[0].label.replace(/ × \d+$/, '')
    return o.bill.length > 1 ? `${t(first)} +${o.bill.length - 1}` : t(first)
  }
  return t(o.title)
}

const SOON_ICON: Record<string, IconName> = {
  scissors: 'scissors', massage: 'massage', walk: 'walk', cooking: 'cooking', paw: 'paw', plant: 'plant', car: 'car', file: 'file', printer: 'printer',
  music: 'music', fire: 'fire', book: 'book', flower: 'flower', confetti: 'confetti', heartbeat: 'heartbeat', steth: 'steth', drop: 'drop', pill: 'pill',
}


export default function Home() {
  const { orders, setRepeat } = useStore()
  const t = useT()
  const [repairs, setRepairs] = useState(false)

  return (
    <>
      <Header />
      <SearchBar />

      <main className="pb-6">
        {/* Above the tiles, so it is on the first screen without scrolling. */}
        <div className="mb-4 hidden px-4 pt-2 simple:block">
          <a href={`tel:${CALL_NUMBER}`} className="flex h-16 w-full items-center justify-center gap-3 rounded-card bg-primary text-xl font-extrabold text-white">
            <Icon d="phone" className="size-7" /> {t('Call us to book')}
          </a>
        </div>

        <section className="px-4 pt-1">
          <h2 className="sr-only">{t('Services')}</h2>
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-4 simple:grid-cols-2 simple:gap-4">
            {SERVICES.map((s) => (
              <Tile
                key={s.key}
                image={s.image}
                label={t(s.name)}
                chip={'eta' in s ? t(s.eta) : undefined}
                href={s.href ?? undefined}
                onClick={s.href ? undefined : () => setRepairs(true)}
              />
            ))}
          </div>
        </section>

        <Link
          href="/repairs/plumbing"
          className="mx-4 mt-4 flex items-center gap-3 rounded-card bg-primary-tint p-4 simple:hidden"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg text-primary">
            <Icon d="pipe" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-card text-ink">{t('Plumber or electrician at your door')}</span>
            <span className="block text-meta font-semibold text-primary">{t('Visit from {p}', { p: money(199) })}</span>
          </span>
          <Icon d="right" className="size-5 text-primary" />
        </Link>

        {orders.length > 0 && (
          <Section title={t('Book again')} className="simple:hidden">
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
              {orders.slice(0, 6).map((o) => (
                <div key={o.id} className="flex w-[164px] shrink-0 flex-col">
                  <Link href={o.href} onClick={() => setRepeat(o)} className="relative block aspect-[4/3] overflow-hidden rounded-card bg-tile">
                    <Image src={serviceImage(o.service)} alt="" fill sizes="164px" className="object-contain p-2" />
                  </Link>
                  <p className="mt-2 truncate text-meta text-muted">{t(serviceName(o.service))}</p>
                  {/* line-clamp wraps at word boundaries, so text is never cut mid-word */}
                  <p className="line-clamp-2 min-h-[2lh] text-card">{cardTitle(o, t)}</p>
                  <p className="mt-0.5 line-clamp-2 text-meta text-muted">{t(o.address.label)}</p>
                  <div className="mt-auto flex justify-end pt-2">
                    <Link href={o.href} onClick={() => setRepeat(o)} className={`${addBtn} h-12`}>
                      {t('Book')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        )}

        <div className="mt-6 px-4">
          <Feedback />
        </div>

        <section className="mt-8 px-4 simple:hidden">
          <h2 className="text-section">{t('Coming soon')}</h2>
          <p className="mt-1 mb-4 text-meta text-muted">{t('More services are on the way. These cannot be booked yet.')}</p>
          <div className="space-y-4">
            {COMING_SOON.map((g) => (
              <div key={g.group}>
                <h3 className="mb-2 text-meta font-bold tracking-wide text-muted uppercase">{t(g.group)}</h3>
                <ul className="flex flex-wrap gap-2">
                  {g.items.map((i) => (
                    <li key={i.name} className="flex min-h-9 items-center gap-1.5 rounded-full bg-tile px-3 py-1.5 text-label font-semibold text-ink">
                      <Icon d={SOON_ICON[i.icon]} className="size-4 shrink-0 text-muted" />
                      {t(i.name)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Sheet open={repairs} onClose={() => setRepairs(false)} title={t('Home repairs')}>
        <div className="grid grid-cols-3 gap-3 simple:grid-cols-2">
          {REPAIR_TYPES.map((r) => (
            <Tile key={r.key} cover image={r.image} label={t(r.name)} chip={t('{p} visit', { p: money(r.visit) })} href={`/repairs/${r.key}`} />
          ))}
        </div>
      </Sheet>
    </>
  )
}
