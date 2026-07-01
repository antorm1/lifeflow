import { InputHTMLAttributes } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & { label?: string }

export default function Input({ label, ...props }: Props) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>}
      <input {...props} className="w-full rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
    </label>
  )
}
