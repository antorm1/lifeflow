import { ReactNode } from 'react'

type Props = { children: ReactNode; onClick?: () => void; className?: string; size?: string; variant?: string }

export default function Button({ children, onClick, className = '', size, variant }: Props) {
  const sizeClass = size === 'sm' ? 'px-3 py-1.5 text-xs' : ''
  const variantClass = variant === 'secondary' ? 'bg-slate-700 text-slate-100 hover:bg-slate-600' : ''
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 ${sizeClass} ${variantClass} ${className}`}>
      {children}
    </button>
  )
}
