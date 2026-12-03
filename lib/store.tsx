'use client'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Charge } from './config'
import { db, savePerson, timeout, type Person } from './db'

export type Address = { id: string; label: string; text: string }
export type Target = { name: string; address: Address }
export type Status = 'sent' | 'confirmed' | 'done' | 'cancelled'
export type Draft = { service: string; title: string; href: string; details: Record<string, string>; bill?: Charge[] }
// saved: the order has reached the database, so the team can see it.
export type Order = Draft & { id: string; forName: string; address: Address; status: Status; createdAt: string; saved: boolean }

export type Data = {
  joined: boolean
  unsent: Person | null // signup that has not reached the database yet
  name: string
  phone: string
  addresses: Address[]
  selectedId: string | null
  orders: Order[]
}
const EMPTY: Data = { joined: false, unsent: null, name: '', phone: '', addresses: [], selectedId: null, orders: [] }
const KEY = 'sannidh-pilot-v1'

type Who = { name: string; phone: string }

/** True once the order is in the database. Safe to repeat: the same id is only stored once. */
export async function saveOrder(o: Order, who: Who) {
  if (!db) return false
  try {
    const { error } = await db.from('orders').insert({
      id: o.id,
      resident_name: who.name,
      phone: who.phone,
      address_label: o.address.label,
      address_text: o.address.text,
      service: o.service,
      title: o.title,
      details: o.details,
      bill: o.bill ?? [],
    }).abortSignal(timeout())
    return !error || error.code === '23505'
  } catch {
    return false
  }
}

type Store = Data & {
  ready: boolean
  targets: Target[]
  selected: Target | null
  simple: boolean
  setSimple: (v: boolean) => void
  draft: (Draft & { id: string }) | null
  setDraft: (d: Draft | null) => void
  update: (p: Partial<Data>) => void
  addOrder: (o: Order) => void
  sync: () => Promise<void>
}
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(EMPTY)
  const [ready, setReady] = useState(false)
  const [simple, setSimple] = useState(false) // not persisted: [PROPOSED-8] is unapproved
  const [draft, setDraftState] = useState<Store['draft']>(null)
  // The id belongs to the draft, not the Confirm screen: Next keeps screens alive between visits.
  const setDraft = useCallback((d: Draft | null) => setDraftState(d && { ...d, id: newId() }), [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY)
      // Read after mount, not in useState's initializer: pages are prerendered, so that would break hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setData({ ...EMPTY, ...JSON.parse(saved) })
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

  useEffect(() => {
    const p = data.unsent
    if (!ready || !p) return
    const retry = async () => {
      if (await savePerson(p)) setData((d) => ({ ...d, unsent: null }))
    }
    const t = setInterval(retry, 30000)
    return () => clearInterval(t)
  }, [ready, data.unsent])

  const update = (p: Partial<Data>) => setData((d) => ({ ...d, ...p }))
  const addOrder = (o: Order) => setData((d) => ({ ...d, orders: [o, ...d.orders.filter((x) => x.id !== o.id)] }))

  // Re-sends orders that did not reach the database, then picks up status changes made by the team.
  const sync = async () => {
    if (!db || !data.orders.length) return
    const sent = new Set<string>()
    for (const o of data.orders) if (!o.saved && (await saveOrder(o, data))) sent.add(o.id)
    const status = new Map<string, Status>()
    try {
      const { data: rows } = await db.rpc('order_statuses', { ids: data.orders.slice(0, 100).map((o) => o.id) }).abortSignal(timeout())
      for (const r of (rows ?? []) as { id: string; status: Status }[]) status.set(r.id, r.status)
    } catch {}
    setData((d) => ({
      ...d,
      orders: d.orders.map((o) => ({ ...o, saved: o.saved || sent.has(o.id) || status.has(o.id), status: status.get(o.id) ?? o.status })),
    }))
  }

  const targets: Target[] = data.addresses.map((a) => ({ name: data.name, address: a }))
  const selected = targets.find((t) => t.address.id === data.selectedId) ?? targets[0] ?? null
  return (
    <Ctx.Provider value={{ ...data, ready, targets, selected, simple, setSimple, draft, setDraft, update, addOrder, sync }}>
      {children}
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}

// Unguessable, because knowing an order id reveals its status. Not crypto.randomUUID: it is missing on plain-http LAN testing.
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

export const orderText = (o: Order, who: Who) =>
  [
    `New request: ${o.title}`,
    `From: ${who.name}, ${who.phone}`,
    `Address: ${o.address.label}, ${o.address.text}`,
    ...Object.entries(o.details).map(([k, v]) => `${k}: ${v}`),
    ...(o.bill?.length ? [`Total: ₹${o.bill.reduce((n, c) => n + c.amount, 0)}`] : []),
    `Ref: ${o.id}`,
  ].join('\n')
