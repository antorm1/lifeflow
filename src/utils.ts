export function fmt(n: number) {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n) } catch { return String(n) }
}

export function uid() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
}

export function uniq<T>(items: T[], key: keyof T) {
  return items.filter((item, idx, arr) => arr.findIndex(i => i[key] === item[key]) === idx)
}

export function pctChange(current: number, previous: number) {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}
