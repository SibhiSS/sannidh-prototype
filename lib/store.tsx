'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Charge } from './config'
import { demoData } from './demo'

export type Address = { id: string; label: string; text: string }
export type Member = { id: string; name: string; relation: string; address: Address }
export type Target = { name: string; relation?: string; address: Address }
export type Status = 'sent' | 'confirmed' | 'done' | 'cancelled'
export type Draft = { service: string; title: string; href: string; details: Record<string, string>; bill?: Charge[] }
export type Order = Draft & { id: string; forName: string; address: Address; status: Status; createdAt: string }

export type Data = {
  name: string
  addresses: Address[]
  selectedId: string | null
  members: Member[]
  requests: Member[]
  orders: Order[]
  family: { name: string; code: string } | null
  joinCode: string | null
}
// shortcut: browser storage stands in for Supabase so the front end works alone; data stays on this one device. Replace when the backend is built.
const KEY = 'sannidh-demo-v2'

type Store = Data & {
  ready: boolean
  targets: Target[]
  selected: Target | null
  simple: boolean
  setSimple: (v: boolean) => void
  draft: Draft | null
  setDraft: (d: Draft | null) => void
  update: (p: Partial<Data>) => void
  resetDemo: () => void
}
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(demoData)
  const [ready, setReady] = useState(false)
  const [simple, setSimple] = useState(false) // not persisted: [PROPOSED-8] is unapproved
  const [draft, setDraft] = useState<Draft | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      // Read after mount, not in useState's initializer: pages are prerendered, so that would break hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setData({ ...demoData(), ...JSON.parse(saved) })
    } catch {}
    setReady(true)
  }, [])
  // Simple mode is a set of CSS tokens keyed on <html data-simple> (app/globals.css).
  useEffect(() => {
    document.documentElement.toggleAttribute('data-simple', simple)
  }, [simple])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {}
  }, [data, ready])

  const update = (p: Partial<Data>) => setData((d) => ({ ...d, ...p }))
  // Simple mode orders only for the user's own address (plan 6.2).
  const targets: Target[] = [
    ...data.addresses.map((a) => ({ name: data.name || 'You', address: a })),
    ...(simple ? [] : data.members.map((m) => ({ name: m.name, relation: m.relation, address: m.address }))),
  ]
  const selected = targets.find((t) => t.address.id === data.selectedId) ?? targets[0] ?? null
  return (
    <Ctx.Provider
      value={{ ...data, ready, targets, selected, simple, setSimple, draft, setDraft, update, resetDemo: () => setData(demoData()) }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}

// Not crypto.randomUUID: it is missing on plain-http LAN testing from a phone.
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

export const orderText = (o: Order) =>
  [
    `New request: ${o.title}`,
    `For: ${o.forName || '-'}`,
    `Address: ${o.address.label}, ${o.address.text}`,
    ...Object.entries(o.details).map(([k, v]) => `${k}: ${v}`),
    ...(o.bill?.length ? [`Total: ₹${o.bill.reduce((n, c) => n + c.amount, 0)}`] : []),
    `Ref: ${o.id}`,
  ].join('\n')
