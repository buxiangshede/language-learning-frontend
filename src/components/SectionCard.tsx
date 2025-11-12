import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  description: string
  accent?: ReactNode
  children: ReactNode
}

export function SectionCard({
  title,
  description,
  accent,
  children,
}: SectionCardProps) {
  return (
    <section className="card-surface rounded-3xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <p className="text-sm text-slate-400">{description}</p>
        </div>
        {accent}
      </div>
      {children}
    </section>
  )
}
