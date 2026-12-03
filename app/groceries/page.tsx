'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { GROCERY_CUTOFF, GROCERY_ITEMS, money } from '@/lib/config'
import { repeatQty } from '@/lib/format'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Icon, Photo, Screen, addBtn } from '@/components/ui'

const CATEGORIES = [...new Set(GROCERY_ITEMS.map((i) => i.category))]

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
    <Screen title={t('Groceries & vegetables')}>
      <p className="flex items-center gap-3 rounded-card bg-primary-tint p-4 text-card text-ink">
        <Icon d="sunrise" className="size-7 shrink-0 text-primary" /> {t(GROCERY_CUTOFF)}
      </p>
      <div className="pb-28">
        {CATEGORIES.map((c) => (
          <section key={c} className="mt-6">
            <h2 className="text-lg font-bold">{t(c)}</h2>
            <ul className="divide-y divide-line">
              {GROCERY_ITEMS.filter((i) => i.category === c).map((i) => {
                const n = qty[i.id] ?? 0
                return (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Photo src={i.photo} className="size-16 rounded-2xl" sizes="64px" />
                    <div className="min-w-28 flex-1">
                      <p className="font-semibold">{t(i.name)}</p>
                      <p className="text-sm text-muted">{t(i.unit)}</p>
                      <p className="font-semibold">{money(i.price)}</p>
                    </div>
                    {n === 0 ? (
                      <button onClick={() => set(i.id, 1)} className={`${addBtn} ml-auto h-12 w-32`}>
                        {t('ADD')}
                      </button>
                    ) : (
                      <div className="ml-auto flex h-12 w-32 items-center justify-between rounded-btn bg-primary font-bold text-white">
                        <button aria-label={t('Less {name}', { name: t(i.name) })} onClick={() => set(i.id, n - 1)} className="size-12 text-2xl">−</button>
                        <span className="font-semibold" aria-live="polite">{n}</span>
                        <button aria-label={t('More {name}', { name: t(i.name) })} onClick={() => set(i.id, n + 1)} className="size-12 text-2xl">+</button>
                      </div>
                    )}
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
          className="fixed inset-x-0 bottom-[calc(24px+env(safe-area-inset-bottom))] z-20 mx-auto flex h-16 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] items-center justify-between rounded-2xl bg-primary px-5 text-white shadow-hair"
        >
          <span className="text-left">
            <span className="block text-sm opacity-90">{t(count === 1 ? '{n} item' : '{n} items', { n: count })}</span>
            <span className="block text-lg font-bold">{money(subtotal)}</span>
          </span>
          <span className="text-lg font-bold">{t('View cart')} →</span>
        </button>
      )}
    </Screen>
  )
}
