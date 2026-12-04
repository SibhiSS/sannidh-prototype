'use client'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { REPAIR_TYPES, money } from '@/lib/config'
import { useRepeat, useStore, useT } from '@/lib/store'
import { Icon, Screen, btn, input, option } from '@/components/ui'
import { SlotPicker, slotReady, slotText, type SlotValue } from '@/components/slots'

// Home repairs keep the visit-charge model: pay the visit charge, the worker quotes the repair before starting.
export default function RepairForm({ typeKey }: { typeKey: string }) {
  const kind = REPAIR_TYPES.find((x) => x.key === typeKey)!
  const t = useT()
  const { setDraft } = useStore()
  const router = useRouter()
  const [issue, setIssue] = useState('')
  const [note, setNote] = useState('')
  const [slot, setSlot] = useState<SlotValue | null>(null)

  useRepeat(`/repairs/${kind.key}`, (o) => {
    setIssue(o.details.Issue ?? '')
    setNote(o.details.Note ?? '')
    setSlot(null)
  })

  const next = () => {
    const details: Record<string, string> = {}
    if (issue) details.Issue = issue
    if (note.trim()) details.Note = note.trim()
    details.When = slotText(slot)
    setDraft({ service: 'repairs', title: kind.name, href: `/repairs/${kind.key}`, details, bill: [{ label: 'Visit charge', amount: kind.visit }] })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t(kind.name)}
      footer={
        <button className={btn} disabled={!slotReady(slot)} onClick={next}>
          {slotReady(slot) ? t('Continue · {p} visit charge', { p: money(kind.visit) }) : t('Pick a time slot')}
        </button>
      }
    >
      <div className="relative -mx-4 -mt-4 aspect-[16/9] bg-tile">
        <Image src={kind.image} alt="" fill preload sizes="(max-width: 448px) 100vw, 448px" className="object-cover" />
      </div>

      <div className="relative z-[1] -mt-6 flex gap-3 rounded-card bg-bg p-4 shadow-md">
        <Icon d="shield" className="size-5 shrink-0" />
        <p className="text-meta text-ink">
          <span className="font-bold">{t('Visit charge {p}.', { p: money(kind.visit) })}</span> {t('The worker tells you the repair cost before starting. You pay only after the work is done.')}
        </p>
      </div>

      <h2 className="mt-6 mb-3 text-section">{t('What is the problem?')}</h2>
      <div role="radiogroup" className="grid grid-cols-2 gap-3">
        {kind.issues.map((x) => (
          <button
            key={x}
            role="radio"
            aria-checked={issue === x}
            onClick={() => setIssue(issue === x ? '' : x)}
            className={`min-h-12 px-3 py-2 text-label font-semibold ${option(issue === x)}`}
          >
            {t(x)}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="mb-2 block text-label font-semibold">
          {t('Anything else?')} <span className="font-normal text-muted">{t('(optional)')}</span>
        </span>
        <textarea rows={2} maxLength={500} className={input} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>

      <SlotPicker value={slot} onChange={setSlot} />
    </Screen>
  )
}
