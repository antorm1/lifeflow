import { useMemo } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import { useLocalSyncState } from '../hooks/useLocalSyncState'
import type { Resource, Transaction, Holding } from '../types'
import { uid, fmt } from '../utils'
import { Wallet, PiggyBank, TrendingUp, Landmark } from 'lucide-react'

const COLORS: Record<string, string> = {
  Cash: '#10b981',
  Bonds: '#f472b6',
  Equities: '#38bdf8',
  Alternatives: '#fbbf2c',
  Crypto: '#a78bfa',
}

const demoResources = (): Resource[] => [
  { id: uid(), name: 'Checking Account', category: 'Cash', value: 14250, liquidity: 'high', notes: 'Primary checking account.' },
  { id: uid(), name: 'Holding Account', category: 'Cash', value: 8820, liquidity: 'high', notes: 'Cash reserves.' },
  { id: uid(), name: 'Term Deposit', category: 'Bonds', value: 12000, liquidity: 'medium', notes: 'Semi-liquid fixed income.' },
  { id: uid(), name: 'Index Portfolio', category: 'Equities', value: 54120, liquidity: 'medium', notes: 'Blended ETF and dividend basket.' },
  { id: uid(), name: 'Private Credit', category: 'Alternatives', value: 18500, liquidity: 'low', notes: 'Illiquid credit.' },
  { id: uid(), name: 'Wallet', category: 'Crypto', value: 4200, liquidity: 'medium', notes: 'Stable positions.' },
]

const demoTransactions = (): Transaction[] => [
  { id: uid(), date: '2026-06-01', category: 'Salary', type: 'income', amount: 6300, note: 'Payroll deposit.' },
  { id: uid(), date: '2026-06-03', category: 'Insurance', type: 'expense', amount: 420, note: 'Renter + health insurance.' },
  { id: uid(), date: '2026-06-07', category: 'Groceries', type: 'expense', amount: 210, note: 'Groceries.' },
  { id: uid(), date: '2026-06-12', category: 'Freelance', type: 'income', amount: 1200, note: 'Project income.' },
  { id: uid(), date: '2026-06-18', category: 'Utilities', type: 'expense', amount: 165, note: 'Utilities and transit.' },
  { id: uid(), date: '2026-06-24', category: 'Dividends', type: 'income', amount: 285, note: 'Quarterly dividends.' },
  { id: uid(), date: '2026-06-29', category: 'Travel', type: 'expense', amount: 320, note: 'Weekend trip.' },
]

const demoHoldings = (): Holding[] => [
  { id: uid(), symbol: 'SPY', assetClass: 'Equities', shares: 12, buyPrice: 412, currentPrice: 462 },
  { id: uid(), symbol: 'AGG', assetClass: 'Bonds', shares: 30, buyPrice: 95, currentPrice: 101 },
  { id: uid(), symbol: 'BTC', assetClass: 'Crypto', shares: 0.18, buyPrice: 50400, currentPrice: 65850 },
  { id: uid(), symbol: 'VTC', assetClass: 'Alternatives', shares: 25, buyPrice: 78, currentPrice: 85 },
  { id: uid(), symbol: 'IJR', assetClass: 'Equities', shares: 40, buyPrice: 142, currentPrice: 158 },
]

export default function Dashboard() {
  const { state: resources } = useLocalSyncState<Resource>('portfolio-manager.resources.v1', demoResources)
  const { state: transactions } = useLocalSyncState<Transaction>('portfolio-manager.transactions.v1', demoTransactions)
  const { state: holdings } = useLocalSyncState<Holding>('portfolio-manager.holdings.v1', demoHoldings)

  const netWorth = resources.reduce((sum, r) => sum + r.value, 0)
  const invested = holdings.reduce((sum, h) => sum + h.shares * h.currentPrice, 0)
  const liabilities = 0
  const cashBalance = resources.filter(r => r.category === 'Cash').reduce((sum, r) => sum + r.value, 0)

  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const net = income - expenses
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0

  const chartSeries = useMemo(() => {
    const months = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
    return months.map((month, idx) => ({
      month,
      value: 1800 + idx * 320 + Math.round(Math.sin(idx) * 280),
    }))
  }, [])

  const allocationData = useMemo(() => {
    const map = new Map<string, number>()
    resources.forEach(r => map.set(r.category, (map.get(r.category) || 0) + r.value))
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [resources])

  const allocationTotal = allocationData.reduce((sum, item) => sum + item.value, 0) || 1
  const maxValue = Math.max(...chartSeries.map(d => d.value), 1)

  const points = chartSeries.map((d, idx) => {
    const x = chartSeries.length > 1 ? (idx / (chartSeries.length - 1)) * 100 : 0
    const y = maxValue > 0 ? 100 - ((d.value / maxValue) * 100) : 50
    return { x, y, value: d.value }
  })

  const pathD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${String(p.x)} ${String(p.y)}`).join(' ')
  const areaD = pathD ? `${pathD} L 100 100 L 0 100 Z` : ''
  const last = points.at(-1)
  if (!last) return null
  const prev = points.at(-2)
  const trendLabel = prev && last.value > prev.value ? 'Rising' : prev && last.value < prev.value ? 'Falling' : 'Flat'
  const trendColor = last.value >= (prev?.value ?? last.value) ? '#10b981' : '#f87171'

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-4">
        <StatCard title="Net Worth" value={fmt(netWorth)} sub={`${netWorth > 0 ? '+' : ''}5.2% from last month`} icon={<Wallet className="h-4 w-4" />} />
        <StatCard title="Total Invested" value={fmt(invested)} sub={`${holdings.length} holdings`} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard title="Total Liabilities" value={fmt(liabilities)} sub="No liabilities listed" icon={<Landmark className="h-4 w-4" />} />
        <StatCard title="Cash Balance" value={fmt(cashBalance)} sub={`${savingsRate.toFixed(1)}% savings rate`} icon={<PiggyBank className="h-4 w-4" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Monthly Cash Flow">
          <CashFlowSVG points={points} areaD={areaD} pathD={pathD} last={last} trendColor={trendColor} trendLabel={trendLabel} months={chartSeries.map(d => d.month)} />
        </Card>
        <Card title="Allocation">
          <div className="space-y-3">
            {allocationData.map(item => {
              const percent = allocationTotal > 0 ? (item.value / allocationTotal) * 100 : 0
              const color = COLORS[item.name] || '#34d399'
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">{item.name}</span>
                    <span className="text-slate-100">{fmt(item.value)}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-slate-800">
                    <div className="h-2 rounded-full" style={{ width: `${Math.min(percent, 100)}%`, background: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Resources" actions={<Button size="sm" variant="secondary">View all</Button>}>
          <div className="space-y-2">
            {resources.slice(0, 4).map(r => (
              <div key={r.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm">
                <div>
                  <div className="font-medium text-slate-100">{r.name}</div>
                  <div className="text-xs text-slate-400">{r.category}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-slate-100">{fmt(r.value)}</div>
                  <div className={`text-xs ${r.liquidity === 'high' ? 'text-sky-300' : r.liquidity === 'medium' ? 'text-amber-300' : 'text-rose-300'}`}>{r.liquidity} liquidity</div>
                </div>
              </div>
            ))}
            {resources.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <div className="text-lg font-semibold text-slate-200">No resources yet</div>
                <div className="max-w-sm text-sm text-slate-400">Add your first resource in Resources.</div>
              </div>
            )}
          </div>
        </Card>
        <Card title="Transactions" actions={<Button size="sm" variant="secondary">View all</Button>}>
          <div className="space-y-2">
            {transactions.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm">
                <div>
                  <div className="font-medium text-slate-100">{t.note}</div>
                  <div className="text-xs text-slate-400">{t.date}</div>
                </div>
                <div className={`${t.type === 'income' ? 'text-emerald-300' : 'text-rose-300'}`}>{t.type === 'income' ? '+' : '-'}{fmt(t.amount)}</div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <div className="text-lg font-semibold text-slate-200">No transactions yet</div>
                <div className="max-w-sm text-sm text-slate-400">Track income and expenses in Finances.</div>
              </div>
            )}
          </div>
        </Card>
        <Card title="Holdings" actions={<Button size="sm" variant="secondary">View all</Button>}>
          <div className="space-y-2">
            {holdings.slice(0, 4).map(h => {
              const marketValue = h.shares * h.currentPrice
              const gainLoss = marketValue - h.shares * h.buyPrice
              const gainLossPercent = h.buyPrice > 0 ? ((h.currentPrice - h.buyPrice) / h.buyPrice) * 100 : 0
              return (
                <div key={h.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm">
                  <div>
                    <div className="font-medium text-slate-100">{h.symbol}</div>
                    <div className="text-xs text-slate-400">{h.assetClass}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium text-slate-100">{fmt(marketValue)}</div>
                    <div className={`text-xs ${gainLoss >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{gainLoss >= 0 ? '+' : ''}{fmt(gainLoss)} ({gainLossPercent.toFixed(1)}%)</div>
                  </div>
                </div>
              )
            })}
            {holdings.length === 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <div className="text-lg font-semibold text-slate-200">No holdings yet</div>
                <div className="max-w-sm text-sm text-slate-400">Add assets in Investments.</div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ title, value, sub, icon }: { title: string; value: string; sub: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-400">{title}</div>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-100">{value}</div>
      <div className="mt-1 text-xs text-slate-400">{sub}</div>
    </div>
  )
}

function CashFlowSVG({ points, areaD, pathD, last, trendColor, trendLabel, months }: {
  points: { x: number; y: number; value: number }[]
  areaD: string
  pathD: string
  last: { x: number; y: number; value: number }
  trendColor: string
  trendLabel: string
  months: string[]
}) {
  const width = 320
  const height = 180
  const Badge = ({ children, tone = 'default' }: { children: React.ReactNode; tone?: string }) => (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${tone === 'success' ? 'bg-emerald-500/15 text-emerald-300' : tone === 'info' ? 'bg-sky-500/15 text-sky-300' : 'bg-slate-800 text-slate-300'}`}>
      {children}
    </span>
  )

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-400">Cash Flow</div>
          <div className="text-xl font-semibold text-slate-100">{fmt(last.value)}</div>
          <div className="text-xs text-slate-400">Jun 2026</div>
        </div>
        <div className="rounded-full border border-slate-800 bg-slate-900/50 px-3 py-1 text-xs text-emerald-300">{trendLabel}</div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 h-44 w-full overflow-visible">
        <defs>
          <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <g opacity="0.35">
          <line x1="0" y1="25%" x2={String(width)} y2="25%" stroke="#e2e8f0" strokeDasharray="4" strokeWidth="0.5" />
          <line x1="0" y1="50%" x2={String(width)} y2="50%" stroke="#e2e8f0" strokeDasharray="4" strokeWidth="0.5" />
          <line x1="0" y1="75%" x2={String(width)} y2="75%" stroke="#e2e8f0" strokeDasharray="4" strokeWidth="0.5" />
        </g>
        <path d={areaD} fill="url(#cashGrad)" />
        <path d={pathD} fill="none" stroke={trendColor} strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((d, idx) => {
          const x = (d.x / 100) * width
          const y = (d.y / 100) * height
          return (
            <g key={idx}>
              <circle cx={String(x)} cy={String(y)} r="4" fill="#0f172a" stroke={trendColor} strokeWidth="2" />
              <text x={String(x)} y={String(height - 8)} textAnchor="middle" fill="#cbd5e1" className="text-[10px]">{months[idx]}</text>
            </g>
          )
        })}
        <circle cx={String((last.x / 100) * width)} cy={String((last.y / 100) * height)} r="6" fill={trendColor} />
        <rect x={String(((last.x / 100) * width) + 10)} y={Math.min(Math.max(((last.y / 100) * height) - 12, 0), height - 32)} width="82" height="32" rx="8" fill="#0f172a" opacity="0.95" />
        <text x={String(((last.x / 100) * width) + 21)} y={Math.min(Math.max(((last.y / 100) * height) + 4, 22), height - 10)} fill="#e2e8f0" className="text-[10px]">{fmt(last.value)}</text>
        <text x={String(((last.x / 100) * width) + 21)} y={Math.min(Math.max(((last.y / 100) * height) + 16, 34), height)} fill="#94a3b8" className="text-[10px]">{trendLabel}</text>
      </svg>
      <div className="mt-3 flex items-center gap-2">
        <Badge tone="default">Net flow</Badge>
        <Badge tone="success">+12.4%</Badge>
        <Badge tone="info">Updated Jun 2026</Badge>
      </div>
    </div>
  )
}
