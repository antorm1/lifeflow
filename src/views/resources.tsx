import { useState } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Select from '../components/Select'
import EmptyState from '../components/EmptyState'
import { useLocalSyncState, PrettyKey } from '../hooks/useLocalSyncState'
import type { Resource } from '../types'
import { uid } from '../utils'
import { Pencil, Trash2 } from 'lucide-react'

const categories = ['Cash', 'Equities', 'Fixed Income', 'Alternatives', 'Crypto']

const demo: Resource[] = [
  { id: uid(), name: 'Checking Account', category: 'Cash', value: 14250, liquidity: 'high', notes: 'Primary checking account.' },
  { id: uid(), name: 'Emergency Fund', category: 'Fixed Income', value: 22500, liquidity: 'high', notes: 'Treasury fund.' },
  { id: uid(), name: 'Brokerage', category: 'Equities', value: 54800, liquidity: 'medium', notes: 'Blended ETFs and dividend shares.' },
  { id: uid(), name: 'Crypto Wallet', category: 'Crypto', value: 5250, liquidity: 'medium', notes: 'BTC/ETH positions.' },
  { id: uid(), name: 'Rental Cabin', category: 'Alternatives', value: 18000, liquidity: 'low', notes: 'Vacation rental property.' },
]

export default function Resources() {
  const { state: resources, add, update, remove } = useLocalSyncState<Resource>(PrettyKey.Resource, () => demo)
  const [name, setName] = useState(demo[0].name)
  const [category, setCategory] = useState(demo[0].category)
  const [valueText, setValueText] = useState(String(demo[0].value))
  const [liquidity, setLiquidity] = useState<Resource['liquidity']>(demo[0].liquidity)
  const [notes, setNotes] = useState(demo[0].notes)
  const [editingId, setEditingId] = useState<string | null>(null)

  const submit = () => {
    const parsed = Number(valueText)
    if (!name.trim()) return
    if (editingId) {
      update(editingId, r => ({ ...r, name: name.trim(), category, value: Number.isFinite(parsed) ? parsed : 0, liquidity, notes }))
      setEditingId(null)
    } else {
      add({ id: uid(), name: name.trim(), category, value: Number.isFinite(parsed) ? parsed : 0, liquidity, notes })
    }
    setName(demo[0].name)
    setCategory(demo[0].category)
    setValueText(String(demo[0].value))
    setLiquidity(demo[0].liquidity)
    setNotes(demo[0].notes)
  }

  const startEdit = (r: Resource) => {
    setEditingId(r.id)
    setName(r.name)
    setCategory(r.category)
    setValueText(String(r.value))
    setLiquidity(r.liquidity)
    setNotes(r.notes)
  }

  const cancel = () => {
    setEditingId(null)
    setName(demo[0].name)
    setCategory(demo[0].category)
    setValueText(String(demo[0].value))
    setLiquidity(demo[0].liquidity)
    setNotes(demo[0].notes)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-400">Total resource value</div>
            <div className="text-2xl font-bold">${resources.reduce((sum, r) => sum + r.value, 0).toLocaleString()}</div>
          </div>
          {editingId && <Button onClick={cancel} variant="secondary">Cancel</Button>}
        </div>
        {resources.length === 0 && <EmptyState />}
        <div className="mt-4 space-y-3">
          {resources.map(item => (
            <div key={item.id} className="rounded-2xl border border-slate-900 bg-slate-900/60 px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-100">{item.name}</div>
                  <div className="mt-1 text-xs text-slate-400">{item.category} • {item.liquidity} liquidity</div>
                  <div className="mt-2 text-xs text-slate-400">{item.notes}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-100">${item.value.toLocaleString()}</div>
                  <div className="mt-2 flex items-center justify-end gap-2">
                    <button onClick={() => startEdit(item)} className="rounded-full p-2 text-slate-400 hover:text-emerald-300"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => remove(item.id)} className="rounded-full p-2 text-slate-400 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Card title={editingId ? 'Update resource' : 'Add resource'}>
        <div className="space-y-3">
          <Input label="Name" value={name} onChange={e => setName(e.target.value)} />
          <Select label="Category" value={category} onChange={e => setCategory(e.target.value)} options={categories.map(c => ({ value: c, label: c }))} />
          <Input label="Value" value={valueText} onChange={e => setValueText(e.target.value)} />
          <Select label="Liquidity" value={liquidity} onChange={e => setLiquidity(e.target.value as Resource['liquidity'])} options={[
            { value: 'high', label: 'High liquidity' },
            { value: 'medium', label: 'Medium liquidity' },
            { value: 'low', label: 'Low liquidity' },
          ]} />
          <Input label="Notes" value={notes} onChange={e => setNotes(e.target.value)} />
          <Button onClick={submit}>{editingId ? 'Save changes' : 'Add resource'}</Button>
        </div>
      </Card>
    </div>
  )
}
