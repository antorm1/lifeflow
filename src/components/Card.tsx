import type { ReactNode } from 'react'

type Props = { title?: string; children: ReactNode; className?: string; actions?: ReactNode }

export default function Card({ title, children, className = '', actions }: Props) {
  return (
    <div className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-5 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        {title ? <h3 className="text-sm font-semibold text-slate-300">{title}</h3> : null}
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}
