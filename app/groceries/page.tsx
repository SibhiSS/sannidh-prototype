'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { GROCERY_CUTOFF, GROCERY_ITEMS, money } from '@/lib/config'
import { repeatQty } from '@/lib/format'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Icon, Photo, Screen, Stepper } from '@/components/ui'

const CATEGORIES = [...new Set(GROCERY_ITEMS.map((i) => i.category))]
const anchor = (c: string) => c.toLowerCase().replace(/W+/g, '-')

export default function Groceries() {
  const { setDraft } = useStore()
  const router = useRouter()
  const t = useT()
  const [qty, setQty] = useState<Record<string, number>>({})
  const set = (id: string, n: number) => setQty({ ...qty, [id]: Math.max(0, n) })
  const chosen = GROCERY_ITEMS.filter((i) => (qty[i.id] ?? 0) > 0)
  const count = chosen.reduce((n, i) => n + qty[i.id], 0)
  const subtotal = chosen.reduce((n, i) => n + i.price * qty[i.id], 0)

  useRepeat('/groceries', (o) => setQty(repeatQty(o.bill, GROCERY_ITEMS)))

  const next = () => {
    const details = Object.fromEntries(chosen.map((i) => [`${i.name} (${i.unit})`, `× ${qty[i.id]}`]))
    details.Delivery = 'Tomorrow by 8 AM'
    const bill = chosen.map((i) => ({ label: `${i.name} × ${qty[i.id]}`, amount: i.price * qty[i.id] }))
    setDraft({ service: 'groceries', title: 'Groceries & vegetables', href: '/groceries', details, bill })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t('Groceries & vegetables')}
      bar={
        <nav className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-1 pb-3">
          {CATEGORIES.map((c) => (
            // A button, not a #link: links add history entries, so Back would only scroll up.
            <button
              key={c}
              onClick={() => document.getElementById(anchor(c))?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="flex h-10 shrink-0 items-center rounded-full bg-tile px-4 text-meta font-semibold whitespace-nowrap active:bg-line"
            >
              {t(c)}
            </button>
          ))}
        </nav>
      }
    >
      <p className="flex items-center gap-3 rounded-card bg-primary-tint p-3 text-label font-semibold text-ink">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-black">
          <Icon d="sunrise" className="size-5" />
        </span>
        {t(GROCERY_CUTOFF)}
      </p>
      <div className="pb-28">
        {CATEGORIES.map((c) => (
          <section key={c} id={anchor(c)} className="mt-6 scroll-mt-40">
            <h2 className="mb-3 text-section">{t(c)}</h2>
            <ul className="grid grid-cols-3 gap-2 simple:grid-cols-2">
              {GROCERY_ITEMS.filter((i) => i.category === c).map((i) => {
                const n = qty[i.id] ?? 0
                return (
                  <li key={i.id} className={`flex flex-col rounded-card border-2 p-1.5 ${n ? 'border-primary' : 'border-line'}`}>
                    <Photo src={i.photo} className="aspect-square w-full rounded-btn simple:aspect-[4/3]" sizes="(max-width: 448px) 45vw, 200px" />
                    <p className="mt-2 line-clamp-2 min-h-[2lh] px-1 text-label font-bold">{t(i.name)}</p>
                    <p className="px-1 text-meta text-muted">{t(i.unit)}</p>
                    <p className="mt-1 px-1 text-card font-extrabold">{money(i.price)}</p>
                    <Stepper n={n} name={t(i.name)} onChange={(v) => set(i.id, v)} className="mt-2 w-full!" />
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      {count > 0 && (
        <button
          onClick={next}
          className="fixed inset-x-0 bottom-[calc(16px+env(safe-area-inset-bottom))] z-20 mx-auto flex min-h-14 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] items-center justify-between gap-3 rounded-card bg-primary px-5 py-2 text-white shadow-lg"
        >
          <span className="shrink-0 text-left">
            <span className="block text-meta whitespace-nowrap opacity-90">{t(count === 1 ? '{n} item' : '{n} items', { n: count })}</span>
            <span className="block text-card">{money(subtotal)}</span>
          </span>
          <span className="flex min-w-0 items-center gap-1 text-right text-card">
            {t('Review order')} <Icon d="right" className="size-5" />
          </span>
        </button>
      )}
    </Screen>
  )
}
