import { ReactNode } from 'react'

type Props = { children: ReactNode; onClick?: () => void; className?: string }

export default function Button({ children, onClick, className = '' }: Props) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 ${className}`}>
      {children}
    </button>
  )
}
