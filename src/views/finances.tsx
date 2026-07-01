import { useState } from 'react'
import Card from '../components/Card'
import Input from '../components/Input'
import Select from '../components/Select'
import { useLocalSyncState, PrettyKey } from '../hooks/useLocalSyncState'
import type { Transaction } from '../types'
import { uid, fmt } from '../utils'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'

const demoTransactions: Transaction[] = [
  { id: uid(), date: '2026-06-01', category: 'Salary', type: 'income', amount: 6300, note: 'Payroll deposit.' },
  { id: uid(), date: '2026-06-03', category: 'Insurance', type: 'expense', amount: 420, note: 'Renter + health insurance.' },
  { id: uid(), date: '2026-06-07', category: 'Groceries', type: 'expense', amount: 210, note: 'Groceries.' },
  { id: uid(), date: '2026-06-12', category: 'Freelance', type: 'income', amount: 1200, note: 'Project income.' },
  { id: uid(), date: '2026-06-18', category: 'Utilities', type: 'expense', amount: 165, note: 'Utilities and transit.' },
  { id: uid(), date: '2026-06-24', category: 'Dividends', type: 'income', amount: 285, note: 'Quarterly dividends.' },
]

export default function Finances() {
  const { state: transactions, add, remove } = useLocalSyncState<Transaction>(PrettyKey.Transaction, () => demoTransactions)
  const [date, setDate] = useState('')
  const [category, setCategory] = useState('Groceries')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')

  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const net = income - expenses

  const submit = () => {
    const amount = Number.parseFloat(amountText)
    if (!date.trim() || !Number.isFinite(amount) || amount <= 0) return
    const cleanNote = note.trim()
    add({ id: uid(), date: date.trim(), category: category.trim() || 'General', type, amount, note: cleanNote })
    setDate('')
    setCategory('Groceries')
    setType('expense')
    setAmountText('')
    setNote('')
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-3">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Income</div>
            <div className="mt-2 flex items-center gap-2 text-2xl font-semibold text-slate-100">{fmt(income)}
              <ArrowUpRight className="h-4 w-4 text-emerald-300" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Expenses</div>
            <div className="mt-2 flex items-center gap-2 text-2xl font-semibold text-slate-100">{fmt(expenses)}
              <ArrowDownRight className="h-4 w-4 text-rose-300" />
            </div>
          </div>
          <div className="rounded-2xl border border-slate-900 bg-slate-900/70 p-5">
            <div className="text-xs uppercase tracking-wide text-slate-400">Net Cash</div>
            <div className={`mt-2 text-2xl font-semibold ${net >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>{fmt(net)}</div>
          </div>
        </div>

        <Card title="Transactions" actions={<ActionActions />}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="px-5 py-2 font-medium">Date</th>
                  <th className="px-5 py-2 font-medium">Category</th>
                  <th className="px-5 py-2 font-medium">Type</th>
                  <th className="px-5 py-2 font-medium">Amount</th>
                  <th className="px-5 py-2 font-medium">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {transactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3 text-slate-300">{t.date}</td>
                    <td className="px-5 py-3 text-slate-200">{t.category}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          t.type === 'income' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className={`px-5 py-3 ${t.type === 'income' ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                    </td>
                    <td className="px-5 py-3 text-slate-300">{t.note}</td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td className="px-5 py-8 text-center text-slate-500" colSpan={5}>
                      No transactions yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {transactions.length === 0 ? null : (
            <button onClick={() => transactions.forEach(t => remove(t.id))} className="mt-4 text-xs text-rose-300 hover:text-rose-200">Clear demo transactions</button>
          )}
        </Card>
      </div>

      <div className="gap-4 flex flex-col">
        <Card title="Add Transaction">
          <div className="space-y-3">
            <Input label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} />
            <Input label="Category" value={category} onChange={e => setCategory(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Type" value={type} onChange={e => setType(e.target.value as 'income' | 'expense')} options={[
                { value: 'income', label: 'Income' },
                { value: 'expense', label: 'Expense' },
              ]} />
              <Input label="Amount" placeholder="0.00" value={amountText} onChange={e => setAmountText(e.target.value)} />
            </div>
            <Input label="Note" placeholder="Notes" value={note} onChange={e => setNote(e.target.value)} />
            <button onClick={submit} className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500">
              <Plus className="mr-1 h-4 w-4" /> Add transaction
            </button>
          </div>
        </Card>
        <Card title="Budget Tips">
          <div className="space-y-2 text-sm text-slate-300">
            <div>• Keep recurring expenses under 50%.</div>
            <div>• Add an emergency transfer each month.</div>
            <div>• Review subscriptions quarterly.</div>
          </div>
        </Card>
      </div>
    </div>
  )
}

function ActionActions() {
  return (
    <button className="inline-flex items-center justify-center rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50">
      Download CSV
    </button>
  )
}
