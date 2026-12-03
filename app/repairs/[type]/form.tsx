'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { REPAIR_TYPES, money } from '@/lib/config'
import { useStore } from '@/lib/store'
import { Icon, NOW, Screen, WhenPicker, btn, input, whenOk, whenText, type When } from '@/components/ui'

export default function RepairForm({ typeKey }: { typeKey: string }) {
  const t = REPAIR_TYPES.find((x) => x.key === typeKey)!
  const { setDraft } = useStore()
  const router = useRouter()
  const [issue, setIssue] = useState('')
  const [problem, setProblem] = useState('')
  const [when, setWhen] = useState<When>(NOW)

  const next = () => {
    const details: Record<string, string> = {}
    if (issue) details.Issue = issue
    if (problem.trim()) details.Note = problem.trim()
    details.When = whenText(when)
    setDraft({ service: 'repairs', title: t.name, href: `/repairs/${t.key}`, details, bill: [{ label: 'Visit charge', amount: t.visit }] })
    router.push('/confirm')
  }

  return (
    <Screen
      title={t.name}
      footer={
        <button className={btn} disabled={!whenOk(when)} onClick={next}>
          Continue · {money(t.visit)} visit
        </button>
      }
    >
      <div className="flex gap-3 rounded-2xl bg-brand-light/50 p-4">
        <Icon d="shield" className="size-6 shrink-0 text-brand" />
        <p className="text-sm">
          <span className="font-semibold">Visit charge {money(t.visit)}.</span> The worker tells you the repair cost before starting. You pay only after the work is done.
        </p>
      </div>

      <h2 className="mt-6 mb-3 text-lg font-semibold">What is the problem?</h2>
      <div className="grid grid-cols-2 gap-3">
        {t.issues.map((x) => (
          <button
            key={x}
            aria-pressed={issue === x}
            onClick={() => setIssue(issue === x ? '' : x)}
            className={`min-h-14 rounded-xl border-2 px-3 py-2 text-left font-medium ${issue === x ? 'border-brand bg-brand-light/40' : 'border-zinc-200'}`}
          >
            {x}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="mb-2 block font-medium">
          Anything else? <span className="font-normal text-zinc-500">(optional)</span>
        </span>
        <textarea rows={2} maxLength={500} className={input} value={problem} onChange={(e) => setProblem(e.target.value)} />
      </label>

      <WhenPicker title="When should they arrive?" value={when} onChange={setWhen} />
    </Screen>
  )
}
