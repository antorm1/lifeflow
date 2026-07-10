import { useState, useEffect, useMemo } from 'react'
import { MapPin, Clock } from 'lucide-react'

type LifeflowEvent = { id: string; title: string; date: string; time: string; location: string; reminder: boolean; category: string }

const sampleEvents: LifeflowEvent[] = [
  { id: '1', title: 'Morning Tea with Neighbors', date: '2026-07-03', time: '08:00', location: 'Community Hall', reminder: true, category: 'social' },
  { id: '2', title: 'Gardening Club Meetup', date: '2026-07-03', time: '10:30', location: 'Town Garden', reminder: true, category: 'social' },
  { id: '3', title: 'Clinic Visit — Follow Up', date: '2026-07-04', time: '09:00', location: 'Juga Health Center', reminder: true, category: 'health' },
  { id: '4', title: 'Sunday Choir Practice', date: '2026-07-05', time: '14:00', location: 'Church Hall', reminder: false, category: 'social' },
  { id: '5', title: 'Mobile Money Training', date: '2026-07-06', time: '11:00', location: 'Library', reminder: true, category: 'learning' },
  { id: '6', title: 'Market Day Reminder', date: '2026-07-08', time: '06:00', location: 'Juga Market', reminder: true, category: 'reminder' },
  { id: '7', title: 'Granddaughter Visit', date: '2026-07-10', time: '16:00', location: 'Home', reminder: true, category: 'family' },
  { id: '8', title: 'Community Clean-Up', date: '2026-07-12', time: '07:30', location: 'Main Street', reminder: false, category: 'community' },
  { id: '9', title: 'Doctor Appointment — Eye Check', date: '2026-07-14', time: '09:30', location: 'Vision Clinic', reminder: true, category: 'health' },
  { id: '10', title: 'Bible Study Group', date: '2026-07-15', time: '18:00', location: 'Church Hall', reminder: true, category: 'social' },
  { id: '11', title: 'Farmer Training — Season Planning', date: '2026-07-16', time: '10:00', location: 'Co-op Office', reminder: true, category: 'learning' },
  { id: '12', title: 'Chama Meeting', date: '2026-07-17', time: '15:00', location: 'Kiosk #4', reminder: true, category: 'community' },
  { id: '13', title: 'Seedling Pickup', date: '2026-07-18', time: '08:30', location: 'Agri Shop', reminder: true, category: 'reminder' },
  { id: '14', title: 'Nephew Birthday Celebration', date: '2026-07-20', time: '12:00', location: 'Family Home', reminder: true, category: 'family' },
  { id: '15', title: 'Water Bill Due', date: '2026-07-21', time: '00:00', location: 'Paybill #123', reminder: true, category: 'reminder' },
]

type Filter = 'upcoming' | 'today' | 'reminders' | string

export default function App() {
  const [events, setEvents] = useState<LifeflowEvent[]>(() => {
    try {
      const data = localStorage.getItem('lifeflow_events')
      return data ? JSON.parse(data) : sampleEvents
    } catch {
      return sampleEvents
    }
  })

  const [filter, setFilter] = useState<Filter>('upcoming')
  const [search, setSearch] = useState('')

  useEffect(() => {
    localStorage.setItem('lifeflow_events', JSON.stringify(events))
  }, [events])

  const filtered = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return events
      .filter((event) => {
        if (filter === 'upcoming') return event.date >= today
        if (filter === 'today') return event.date === today
        if (filter === 'reminders') return event.reminder
        if (filter.startsWith('#')) return event.category === filter.replace('#', '')
        return true
      })
      .filter((event) => !search || event.title.toLowerCase().includes(search.toLowerCase()) || event.location.toLowerCase().includes(search.toLowerCase()))
  }, [events, filter, search])

  const categories = useMemo(() => Array.from(new Set(events.map((event) => event.category))), [events])
  const todayCount = events.filter((event) => event.date === new Date().toISOString().slice(0, 10)).length

  const addEvent = () => {
    const title = prompt('Event title')
    if (!title) return
    const date = prompt('Date YYYY-MM-DD') || new Date().toISOString().slice(0, 10)
    const time = prompt('Time HH:MM') || '09:00'
    const location = prompt('Location') || ''
    const category = prompt('Category: social, health, family, reminder, learning, community') || 'social'
    const reminder = confirm('Set reminder?')
    const newEvent: LifeflowEvent = { id: crypto.randomUUID(), title, date, time, location, reminder, category }
    setEvents([newEvent, ...events])
  }

  return (
    <div className="min-h-screen bg-sky-50 text-slate-900">
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-sky-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">LF</div>
              <h1 className="text-2xl font-bold text-slate-900">LifeFlow</h1>
            </div>
            <p className="text-sm text-slate-500 mt-1 ml-10">{events.length} events • {todayCount} today</p>
          </div>
          <button onClick={addEvent} className="rounded-lg bg-sky-700 text-white px-4 py-2 text-sm font-medium hover:bg-sky-800 transition">New event</button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6 space-y-4">
        <section className="bg-white rounded-2xl border p-5">
          <h2 className="text-lg font-semibold mb-2">Event list</h2>
          <p className="text-xs text-slate-500">Add what’s coming, not what’s trending.</p>
        </section>
        <section className="bg-white rounded-2xl border p-4">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex-1 flex gap-2 overflow-auto">
              <FilterButton label="Upcoming" active={filter === 'upcoming'} onClick={() => setFilter('upcoming')} />
              <FilterButton label="Today" active={filter === 'today'} onClick={() => setFilter('today')} />
              <FilterButton label="Reminders" active={filter === 'reminders'} onClick={() => setFilter('reminders')} />
              {categories.map((category) => (
                <FilterButton key={category} label={category} active={filter === `#${category}`} onClick={() => setFilter(`#${category}`)} />
              ))}
            </div>
            <div className="flex-1">
              <input
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-50"
                placeholder="Find an event, place…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-3 max-h-[60vh] overflow-auto">
            {filtered.length === 0 && <p className="text-sm text-slate-500 text-center py-10">No events match your filters.</p>}
            {filtered.map((event) => (
              <article key={event.id} className="flex gap-4 border rounded-xl px-4 py-3 hover:border-sky-200 transition">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10px] uppercase tracking-wide text-slate-400">{event.date}</span>
                  <span className="text-2xl font-semibold text-slate-900">{String(event.time).split(':')[0] || '—'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{event.title}</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" /> {event.location}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-600">{event.category}</span>
                    {event.reminder && <span className="inline-flex items-center gap-1 text-xs text-amber-600"><Clock className="w-3 h-3" /> Reminder on</span>}
                  </div>
                </div>
                <button
                  onClick={() => setEvents(events.filter((e) => e.id !== event.id))}
                  aria-label="Remove event"
                  className="self-start text-slate-400 hover:text-red-600 transition text-lg leading-none px-1"
                >
                  ×
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

type FilterButtonProps = { label: string; active: boolean; onClick: () => void }

function FilterButton({ label, active, onClick }: FilterButtonProps) {
  return (
    <button
      onClick={onClick}
      className={'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ' + (active ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-sky-100 hover:text-sky-800')}
    >
      {label}
    </button>
  )
}
