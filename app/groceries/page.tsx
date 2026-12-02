'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { GROCERY_CUTOFF, GROCERY_ITEMS, money } from '@/lib/config'
import { useStore } from '@/lib/store'
import { Art, Screen } from '@/components/ui'

const CATEGORIES = [...new Set(GROCERY_ITEMS.map((i) => i.category))]

export default function Groceries() {
  const { setDraft } = useStore()
  const router = useRouter()
  const [qty, setQty] = useState<Record<string, number>>({})
  const set = (id: string, n: number) => setQty({ ...qty, [id]: Math.max(0, n) })
  const chosen = GROCERY_ITEMS.filter((i) => (qty[i.id] ?? 0) > 0)
  const count = chosen.reduce((n, i) => n + qty[i.id], 0)
  const subtotal = chosen.reduce((n, i) => n + i.price * qty[i.id], 0)

  const next = () => {
    const details = Object.fromEntries(chosen.map((i) => [`${i.name} (${i.unit})`, `× ${qty[i.id]}`]))
    details.Delivery = 'Tomorrow by 8 AM'
    const bill = chosen.map((i) => ({ label: `${i.name} × ${qty[i.id]}`, amount: i.price * qty[i.id] }))
    setDraft({ service: 'groceries', title: 'Groceries & vegetables', href: '/groceries', details, bill })
    router.push('/confirm')
  }

  return (
    <Screen title="Groceries & vegetables">
      <p className="flex items-center gap-3 rounded-2xl bg-lime-100 p-4 font-semibold">
        <Art src="/assets/3d/sunrise.png" size={36} /> {GROCERY_CUTOFF}
      </p>
      <div className="pb-28">
        {CATEGORIES.map((c) => (
          <section key={c} className="mt-6">
            <h2 className="text-lg font-bold">{c}</h2>
            <ul className="divide-y divide-zinc-100">
              {GROCERY_ITEMS.filter((i) => i.category === c).map((i) => {
                const n = qty[i.id] ?? 0
                return (
                  <li key={i.id} className="flex items-center gap-3 py-3">
                    <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-zinc-50">
                      <Art src={i.icon} size={44} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{i.name}</p>
                      <p className="text-sm text-zinc-500">{i.unit}</p>
                      <p className="font-semibold">{money(i.price)}</p>
                    </div>
                    {n === 0 ? (
                      <button onClick={() => set(i.id, 1)} className="h-12 w-28 rounded-xl border-2 border-brand font-bold text-brand">
                        ADD
                      </button>
                    ) : (
                      <div className="flex h-12 w-28 items-center justify-between rounded-xl bg-brand text-white">
                        <button aria-label={`Less ${i.name}`} onClick={() => set(i.id, n - 1)} className="h-12 w-10 text-2xl">−</button>
                        <span className="font-semibold" aria-live="polite">{n}</span>
                        <button aria-label={`More ${i.name}`} onClick={() => set(i.id, n + 1)} className="h-12 w-10 text-2xl">+</button>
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
          className="fixed inset-x-0 bottom-6 z-20 mx-auto flex h-16 w-[calc(100%-2rem)] max-w-[calc(28rem-2rem)] items-center justify-between rounded-2xl bg-brand px-5 text-white shadow-xl"
        >
          <span className="text-left">
            <span className="block text-sm opacity-90">{count} {count === 1 ? 'item' : 'items'}</span>
            <span className="block text-lg font-bold">{money(subtotal)}</span>
          </span>
          <span className="text-lg font-bold">View cart →</span>
        </button>
      )}
    </Screen>
  )
}
