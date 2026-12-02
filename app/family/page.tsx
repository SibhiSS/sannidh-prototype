'use client'
import { useState } from 'react'
import { useStore, type Member } from '@/lib/store'
import { Avatar, TabHeader, btn, btn2, input } from '@/components/ui'

// shortcut: code made on this device, not checked for uniqueness; the backend will issue codes.
const makeCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')

export default function Family() {
  const { family, joinCode, name, members, requests, update } = useStore()
  const [familyName, setFamilyName] = useState('')
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(family!.code)
      setCopied(true)
    } catch {}
  }
  const accept = (r: Member) => update({ members: [...members, r], requests: requests.filter((x) => x.id !== r.id) })
  const decline = (r: Member) => update({ requests: requests.filter((x) => x.id !== r.id) })

  if (family)
    return (
      <>
        <TabHeader title="Family" />
        <main className="px-4 pb-6">
          <section className="rounded-2xl bg-brand p-5 text-white">
            <p className="text-lg font-semibold">{family.name}</p>
            <p className="mt-3 text-sm opacity-80">Family code</p>
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-3xl font-bold tracking-widest">{family.code}</p>
              <button onClick={copy} className="h-12 rounded-xl bg-white px-4 font-semibold text-brand">
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-3 text-sm opacity-90">Share this code with your family. They enter it to send a join request.</p>
          </section>

          {requests.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-lg font-semibold">Join requests</h2>
              <ul className="space-y-3">
                {requests.map((r) => (
                  <li key={r.id} className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.name} size="size-12" />
                      <div>
                        <p className="font-semibold">{r.name} wants to join</p>
                        <p className="text-sm text-zinc-600">{r.relation}</p>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <button onClick={() => decline(r)} className={`${btn2} h-12! bg-white`}>Decline</button>
                      <button onClick={() => accept(r)} className={`${btn} h-12!`}>Accept</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <h2 className="mt-6 mb-3 text-lg font-semibold">Members ({members.length + 1})</h2>
          <ul className="divide-y divide-zinc-100 rounded-2xl border-2 border-zinc-100">
            <li className="flex items-center gap-3 p-4">
              <Avatar name={name || 'You'} size="size-12" />
              <div className="flex-1">
                <p className="font-semibold">{name || 'You'} (you)</p>
                <p className="text-sm text-zinc-600">Family manager</p>
              </div>
            </li>
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3 p-4">
                <Avatar name={m.name} size="size-12" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {m.name} <span className="font-normal text-zinc-500">· {m.relation}</span>
                  </p>
                  <p className="truncate text-sm text-zinc-600">{m.address.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-zinc-600">Anyone in the family can book for anyone else. Choose who it is for on the home screen.</p>
        </main>
      </>
    )

  return (
    <>
      <TabHeader title="Family" />
      <main className="space-y-6 px-4 pb-6">
        {joinCode ? (
          <section className="rounded-2xl border-2 border-zinc-100 p-5">
            <p className="text-lg font-semibold">Join request sent</p>
            <p className="mt-1 text-zinc-600">
              Code <span className="font-mono font-bold">{joinCode}</span>. Waiting for the family manager to accept.
            </p>
            <button onClick={() => update({ joinCode: null })} className={`${btn2} mt-4`}>
              Cancel request
            </button>
          </section>
        ) : (
          <section className="rounded-2xl border-2 border-zinc-100 p-5">
            <h2 className="text-lg font-semibold">Join a family</h2>
            <p className="mb-3 text-zinc-600">Enter the code a family member shared with you.</p>
            <input
              className={`${input} font-mono text-xl! tracking-widest uppercase`}
              aria-label="Family code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            />
            <button className={`${btn} mt-3`} disabled={code.length !== 6} onClick={() => update({ joinCode: code })}>
              Send join request
            </button>
          </section>
        )}

        <section className="rounded-2xl border-2 border-zinc-100 p-5">
          <h2 className="text-lg font-semibold">Create a family</h2>
          <p className="mb-3 text-zinc-600">You become the family manager and get a code to share.</p>
          <input className={input} aria-label="Family name" placeholder="Family name" value={familyName} onChange={(e) => setFamilyName(e.target.value)} />
          <button
            className={`${btn} mt-3`}
            disabled={!familyName.trim()}
            onClick={() => update({ family: { name: familyName.trim(), code: makeCode() }, joinCode: null })}
          >
            Create family
          </button>
        </section>
      </main>
    </>
  )
}
