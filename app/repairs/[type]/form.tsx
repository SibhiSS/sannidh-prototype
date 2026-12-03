'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { REPAIR_TYPES, money } from '@/lib/config'
import { useStore } from '@/lib/store'
import { Icon, Photo, Screen, btn, input } from '@/components/ui'
import { SlotPicker, slotReady, slotText, type SlotValue } from '@/components/slots'

// Home repairs keep the visit-charge model: pay the visit charge, the worker quotes the repair before starting.
export default function RepairForm({ typeKey }: { typeKey: string }) {
  const t = REPAIR_TYPES.find((x) => x.key === typeKey)!
  const { setDraft } = useStore()
  const router = useRouter()
  const [issue, setIssue] = useState('')
  const [note, setNote] = useState('')
  const [slot, setSlot] = useState<SlotValue | null>(null)

  const next = () => {
    const details: Record<string, string> = {}
    if (issue) details.Issue = issue
    if (note.trim()) details.Note = note.trim()
    details.When = slotText(slot)
    setDraft({ service: 'repairs', title: t.name, href: `/repairs/${t.key}`, details, bill: [{ label: 'Visit charge', amount: t.visit }] })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t.name}
      footer={
        <button className={btn} disabled={!slotReady(slot)} onClick={next}>
          {slotReady(slot) ? `Continue · ${money(t.visit)} visit charge` : 'Pick a time slot'}
        </button>
      }
    >
      <Photo src={t.image} className="h-40 w-full rounded-card" sizes="(max-width: 448px) 100vw, 448px" />

      <div className="mt-4 flex gap-3 rounded-card bg-primary-tint p-4">
        <Icon d="shield" className="size-5 shrink-0 text-primary" />
        <p className="text-meta text-ink">
          <span className="font-bold">Visit charge {money(t.visit)}.</span> The worker tells you the repair cost before starting. You pay only after the work is done.
        </p>
      </div>

      <h2 className="mt-6 mb-3 text-section">What is the problem?</h2>
      <div role="radiogroup" className="grid grid-cols-2 gap-3">
        {t.issues.map((x) => (
          <button
            key={x}
            role="radio"
            aria-checked={issue === x}
            onClick={() => setIssue(issue === x ? '' : x)}
            className={`min-h-14 rounded-card border px-3 py-2 text-left text-base font-semibold ${issue === x ? 'border-primary bg-primary-tint' : 'border-line'}`}
          >
            {x}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="mb-2 block text-sm font-semibold">
          Anything else? <span className="font-normal text-muted">(optional)</span>
        </span>
        <textarea rows={2} maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>

      <SlotPicker value={slot} onChange={setSlot} />
    </Screen>
  )
}
