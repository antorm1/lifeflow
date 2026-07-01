export type Resource = {
  id: string
  name: string
  category: string
  value: number
  liquidity: 'high' | 'medium' | 'low'
  notes: string
}

export type Transaction = {
  id: string
  date: string
  category: string
  type: 'income' | 'expense'
  amount: number
  note: string
}

export type Holding = {
  id: string
  symbol: string
  assetClass: string
  shares: number
  buyPrice: number
  currentPrice: number
}

export type Allocation = {
  key: string
  value: number
  label: string
  color: string
}

export type RiskProfile = 'Conservative' | 'Balanced' | 'Growth'
