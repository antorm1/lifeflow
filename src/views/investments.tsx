import { useMemo } from 'react'
import Card from '../components/Card'
import { useLocalSyncState, PrettyKey } from '../hooks/useLocalSyncState'
import type { Holding } from '../types'
import { fmt } from '../utils'
import { TrendingUp, Flame } from 'lucide-react'

const demoHoldings: Holding[] = [
  { id: 'h1', symbol: 'SPY', assetClass: 'Equities', shares: 12, buyPrice: 412, currentPrice: 462 },
  { id: 'h2', symbol: 'AGG', assetClass: 'Fixed Income', shares: 30, buyPrice: 95, currentPrice: 101 },
  { id: 'h3', symbol: 'BTC', assetClass: 'Crypto', shares: 0.18, buyPrice: 50400, currentPrice: 65850 },
  { id: 'h4', symbol: 'VTC', assetClass: 'Alternatives', shares: 25, buyPrice: 78, currentPrice: 85 },
  { id: 'h5', symbol: 'IJR', assetClass: 'Equities', shares: 40, buyPrice: 142, currentPrice: 158 },
]

export default function Investments() {
  const { state: holdings } = useLocalSyncState<Holding>(PrettyKey.Holding, () => demoHoldings)
  const mapped = useMemo(
    () =>
      holdings.map(h => ({
        ...h,
        marketValue: h.shares * h.currentPrice,
        gainLossPct: h.buyPrice > 0 ? ((h.currentPrice - h.buyPrice) / h.buyPrice) * 100 : 0,
      })),
    [holdings]
  )
  const totalValue = mapped.reduce((sum, h) => sum + h.marketValue, 0)
  const totalGain = mapped.reduce((sum, h) => sum + (h.shares * h.currentPrice - h.shares * h.buyPrice), 0)
  const sorted = [...mapped].sort((a, b) => b.gainLossPct - a.gainLossPct)
  const best = sorted[0]
  const worst = sorted[sorted.length - 1]

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-3">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Market Value</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{fmt(totalValue)}</div>
          </div>
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Total Gain</div>
            <div className={`mt-2 text-2xl font-semibold ${totalGain >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{totalGain >= 0 ? '+' : ''}{fmt(totalGain)}</div>
          </div>
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Holdings</div>
            <div className="mt-2 text-2xl font-semibold text-slate-100">{holdings.length}</div>
          </div>
        </div>

        <Card title="Holdings">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-5 py-2 font-medium">Symbol</th>
                  <th className="px-5 py-2 font-medium">Asset Class</th>
                  <th className="px-5 py-2 font-medium text-right">Shares</th>
                  <th className="px-5 py-2 font-medium text-right">Buy Price</th>
                  <th className="px-5 py-2 font-medium text-right">Current Price</th>
                  <th className="px-5 py-2 font-medium text-right">Value</th>
                  <th className="px-5 py-2 font-medium text-right">Gain / Loss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {mapped.map(h => {
                  const gainLoss = h.shares * h.currentPrice - h.shares * h.buyPrice
                  return (
                    <tr key={h.id} className="hover:bg-slate-800/30">
                      <td className="px-5 py-3 font-medium text-slate-100">{h.symbol}</td>
                      <td className="px-5 py-3 text-slate-300">{h.assetClass}</td>
                      <td className="px-5 py-3 text-right text-slate-300">{h.shares}</td>
                      <td className="px-5 py-3 text-right text-slate-300">{fmt(h.buyPrice)}</td>
                      <td className="px-5 py-3 text-right text-slate-300">{fmt(h.currentPrice)}</td>
                      <td className="px-5 py-3 text-right font-medium text-slate-100">{fmt(h.marketValue)}</td>
                      <td className={`px-5 py-3 text-right ${gainLoss >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {gainLoss >= 0 ? '+' : ''}{fmt(gainLoss)} ({h.gainLossPct.toFixed(1)}%)
                      </td>
                    </tr>
                  )
                })}
                {mapped.length === 0 && (
                  <tr>
                    <td className="px-5 py-8 text-center text-slate-500" colSpan={7}>
                      No holdings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Best Holding">
            {best ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-400"><TrendingUp className="h-4 w-4" /><span className="text-sm font-medium">Top Performer</span></div>
                <div className="text-2xl font-semibold text-slate-100">{best.symbol}</div>
                <div className="text-sm text-slate-300">{best.assetClass}</div>
                <div className="text-sm text-emerald-300">+{best.gainLossPct.toFixed(1)}% gain</div>
              </div>
            ) : (
              <div className="text-sm text-slate-400">No data.</div>
            )}
          </Card>
          <Card title="Worst Holding">
            {worst ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-rose-400"><Flame className="h-4 w-4" /><span className="text-sm font-medium">Lowest Performer</span></div>
                <div className="text-2xl font-semibold text-slate-100">{worst.symbol}</div>
                <div className="text-sm text-slate-300">{worst.assetClass}</div>
                <div className="text-sm text-rose-300">{worst.gainLossPct.toFixed(1)}% performance</div>
              </div>
            ) : (
              <div className="text-sm text-slate-400">No data.</div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
