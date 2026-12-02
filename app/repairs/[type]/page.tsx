import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { REPAIR_TYPES } from '@/lib/config'
import RepairForm from './form'

export function generateStaticParams() {
  return REPAIR_TYPES.map((t) => ({ type: t.key }))
}

export default function Page({ params }: PageProps<'/repairs/[type]'>) {
  return (
    <Suspense>
      <Repair params={params} />
    </Suspense>
  )
}

async function Repair({ params }: { params: PageProps<'/repairs/[type]'>['params'] }) {
  const { type } = await params
  const t = REPAIR_TYPES.find((x) => x.key === type)
  if (!t) notFound()
  return <RepairForm typeKey={t.key} />
}
