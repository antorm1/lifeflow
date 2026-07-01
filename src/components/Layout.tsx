import { ReactNode } from 'react'
import { Home, TrendingUp, Wallet, BarChart3 } from 'lucide-react'

const tabs = [
  { key: 'dashboard', label: 'Dashboard', Icon: Home },
  { key: 'resources', label: 'Resources', Icon: TrendingUp },
  { key: 'finances', label: 'Finances', Icon: Wallet },
  { key: 'investments', label: 'Investments', Icon: BarChart3 },
  { key: 'growth', label: 'Growth', Icon: TrendingUp },
]

type Props = { tab: string; onChange: (tab: string) => void; children?: ReactNode }

export default function Layout({ tab, onChange, children }: Props) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="main-layout">
        <div className="brand">Portfolio Manager</div>
        <div className="nav">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => onChange(t.key)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === t.key ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <t.Icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>
      </div>
      {children && <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">{children}</main>}
    </div>
  )
}
