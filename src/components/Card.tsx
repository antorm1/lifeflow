import type { ReactNode } from 'react'

type Props = { title?: string; children: ReactNode; className?: string }

export default function Card({ title, children, className = '' }: Props) {
  return (
    <div className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-5 ${className}`}>
      {title ? <h3 className="text-sm font-semibold text-slate-300">{title}</h3> : null}
      <div className="mt-4">{children}</div>
    </div>
  )
}
