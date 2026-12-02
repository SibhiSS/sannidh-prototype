import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { BOOKABLE } from '@/lib/config'
import BookForm from './form'

export function generateStaticParams() {
  return BOOKABLE.map((s) => ({ service: s.key }))
}

export default function Page({ params }: PageProps<'/book/[service]'>) {
  return (
    <Suspense>
      <Book params={params} />
    </Suspense>
  )
}

async function Book({ params }: { params: PageProps<'/book/[service]'>['params'] }) {
  const { service } = await params
  const s = BOOKABLE.find((x) => x.key === service)
  if (!s) notFound()
  return <BookForm serviceKey={s.key} />
}
