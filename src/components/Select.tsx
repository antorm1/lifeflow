import { SelectHTMLAttributes } from 'react'

type Option = { value: string; label: string }
type Props = SelectHTMLAttributes<HTMLSelectElement> & { options: Option[]; label?: string }

export default function Select({ label, options, ...props }: Props) {
  return (
    <label className="block">
      {label && <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-400">{label}</span>}
      <select {...props} className="w-full rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
