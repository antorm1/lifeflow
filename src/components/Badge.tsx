import { ReactNode } from 'react'

type Props = { children: ReactNode; tone?: 'default' | 'success' | 'warning' | 'danger' | 'info' }

export default function Badge({ children, tone = 'default' }: Props) {
  const styles: Record<string, string> = {
    default: 'bg-slate-800 text-slate-300',
    success: 'bg-emerald-500/15 text-emerald-300',
    warning: 'bg-amber-500/15 text-amber-300',
    danger: 'bg-rose-500/15 text-rose-300',
    info: 'bg-sky-500/15 text-sky-300',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${styles[tone]}`}>
      {children}
    </span>
  )
}
