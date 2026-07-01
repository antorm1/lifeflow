import { useState } from 'react'
import Layout from './components/Layout'
import Dashboard from './views/dashboard'
import Resources from './views/resources'
import Finances from './views/finances'
import Investments from './views/investments'
import Growth from './views/growth'

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const render = () => {
    switch (tab) {
      case 'resources':
        return <Resources />
      case 'finances':
        return <Finances />
      case 'investments':
        return <Investments />
      case 'growth':
        return <Growth />
      default:
        return <Dashboard />
    }
  }
  return <Layout tab={tab} onChange={setTab}>{render()}</Layout>
}
