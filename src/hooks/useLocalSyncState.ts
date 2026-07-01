import { useState, useEffect } from 'react'

export const PrettyKey = {
  Resource: 'portfolio-manager.resources.v1',
  Transaction: 'portfolio-manager.transactions.v1',
  Holding: 'portfolio-manager.holdings.v1',
} as const

export function useLocalSyncState<T>(key: string, initializer: () => T[]) {
  const [state, setState] = useState<T[]>(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(key) : ''
      if (raw) return JSON.parse(raw)
    } catch {
      // ignore
    }
    return initializer()
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, JSON.stringify(state))
    }
  }, [key, state])

  const add = (item: T) => setState([...state, item])
  const update = (id: string, mutator: (item: T) => T) => setState(state.map(item => (item as any)?.id === id ? mutator(item) : item))
  const remove = (id: string) => setState(state.filter(item => (item as any)?.id !== id))

  return { state, add, update, remove }
}
