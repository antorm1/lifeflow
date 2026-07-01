import { useState } from 'react'
import { Zap } from 'lucide-react'
import Card from '../components/Card'
import Input from '../components/Input'
import { useLocalSyncState, PrettyKey } from '../hooks/useLocalSyncState'
import type { RiskProfile } from '../types'

type RiskProfileOption = { key: RiskProfile; label: string }

const profiles: RiskProfileOption[] = [
  { key: 'Conservative', label: 'Conservative' },
  { key: 'Balanced', label: 'Balanced' },
  { key: 'Growth', label: 'Growth' },
]

export default function Growth() {
  const { state: holdings } = useLocalSyncState<{ id: string; symbol: string; assetClass: string; shares: number; buyPrice: number; currentPrice: number }>(PrettyKey.Holding, () => [
    { id: 'h1', symbol: 'SPY', assetClass: 'Equities', shares: 12, buyPrice: 412, currentPrice: 462 },
    { id: 'h2', symbol: 'AGG', assetClass: 'Fixed Income', shares: 30, buyPrice: 95, currentPrice: 101 },
    { id: 'h3', symbol: 'BTC', assetClass: 'Crypto', shares: 0.18, buyPrice: 50400, currentPrice: 65850 },
  ])
  const [profile, setProfile] = useState<RiskProfile>('Balanced')
  const [capital, setCapital] = useState('10000')
  const [minInvestment, setMinInvestment] = useState('1000')
  const [recommendations, setRecommendations] = useState<string[]>([])

  const liquidityThreshold = 20000
  const totalMarketValue = holdings.reduce((sum, h) => sum + h.shares * h.currentPrice, 0)

  const infer = () => {
    const amount = Math.max(Number(capital) || 0, 0)
    const min = Math.max(Number(minInvestment) || 0, 100)
    const recs: string[] = []
    if (profile === 'Conservative') {
      recs.push(`High-grade bonds allocation: $${(amount * 0.55).toLocaleString()}`)
      recs.push(`Money-market / short-duration fund: $${(amount * 0.35).toLocaleString()}`)
      if (totalMarketValue > liquidityThreshold) recs.push(`Stablecoin buffer only if cash > 10%.`)
      else recs.push('No higher-risk crypto allocation recommended for Conservative.')
    }
    if (profile === 'Balanced') {
      recs.push(`Broad market index fund / ETFs: $${(amount * 0.45).toLocaleString()}`)
      recs.push(`Scheduled DCA split over six months: $${(amount * 0.45).toLocaleString()}`)
      recs.push(`Short-duration bonds: $${(amount * 0.1).toLocaleString()}`)
    }
    if (profile === 'Growth') {
      recs.push(`Growth ETF core: $${(amount * 0.5).toLocaleString()}`)
      if (profile === 'Growth' && liquidityThreshold > 10000) recs.push(`Moderate crypto exposure: $${(amount * 0.2).toLocaleString()}`)
      else recs.push('No crypto exposure for Growth until liquidity threshold is met.')
      recs.push(`Thematic innovation basket: $${(amount * 0.3).toLocaleString()}`)
    }
    if (amount < min) recs.push(`Capital is below minimum investment threshold: $${min.toLocaleString()}`)
    return recs
  }

  const simulate = () => {
    setRecommendations(infer())
  }

  const toneByName: Record<string, string> = {
    Conservative: 'bg-amber-500/15 text-amber-300',
    Balanced: 'bg-emerald-500/15 text-emerald-300',
    Growth: 'bg-sky-500/15 text-sky-300',
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-3">
        <Card title="Growth Overview">
          <div className="grid gap-4 md:grid-cols-3">
            <Stat label="Risk Profile" value={profile} tone={profile === 'Growth' ? 'info' : profile === 'Balanced' ? 'success' : 'warning'} />
            <Stat label="Capital" value={`$${Number(capital).toLocaleString()}`} tone="default" />
            <Stat label="Holdings" value={String(holdings.length)} tone="default" />
          </div>
        </Card>
      </div>
      <Card title="Advisor">
        <div className="space-y-3">
          <select value={profile} onChange={e => setProfile(e.target.value as RiskProfile)} className="w-full rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
            {profiles.map(p => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>
          <Input label="Capital" type="number" value={capital} onChange={e => setCapital(e.target.value)} />
          <Input label="Min Investment" type="number" value={minInvestment} onChange={e => setMinInvestment(e.target.value)} />
          <button onClick={simulate} className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"><Zap className="mr-1 h-4 w-4" /> Simulate Move</button>
          {recommendations.length > 0 && (
            <div className="space-y-2">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200">{rec}</div>
              ))}
            </div>
          )}
        </div>
      </Card>
      <Card className="lg:col-span-2" title="Projected Reallocation">
        {recommendations.length === 0 ? (
          <EmptyInline title="No recommendations yet" description="Adjust the advisor inputs and simulate a move." />
        ) : (
          <div className="space-y-2">
            {recommendations.map((rec, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-3 text-sm text-slate-200">
                <div>{rec}</div>
                <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${toneByName[profile]}`}>{profile}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function Stat({ label, value, tone }: { label: string; value: string; tone: 'default' | 'success' | 'warning' | 'info' }) {
  const tones: Record<string, string> = {
    default: 'text-slate-100', success: 'text-emerald-300', warning: 'text-amber-300', info: 'text-sky-300'
  }
  return (
    <div className="rounded-xl border border-slate-900 bg-slate-900/60 p-4">
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className={`mt-2 text-2xl font-semibold ${tones[tone]}`}>{value}</div>
    </div>
  )
}

function EmptyInline({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
      <div className="text-lg font-semibold text-slate-200">{title}</div>
      <div className="max-w-sm text-sm text-slate-400">{description}</div>
    </div>
  )
}
