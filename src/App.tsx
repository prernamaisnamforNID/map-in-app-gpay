import { useState } from 'react'
import ConceptBadge from './components/ConceptBadge'
import FilterChips from './components/FilterChips'
import MapView from './components/MapView'
import PaymentSheet from './components/PaymentSheet'
import SearchBar from './components/SearchBar'
import paymentsData from './data/payments.json'
import shopsData from './data/shops.json'
import type { Payment, Shop } from './types'

const shops = shopsData as Shop[]
const payments = paymentsData as Payment[]
const shopsById = new Map(shops.map((s) => [s.id, s]))

function App() {
  // Search does not filter yet; that comes in stage 4.
  const [query, setQuery] = useState('')

  return (
    <div className="app">
      <MapView />
      <div className="top-bar">
        <SearchBar value={query} onChange={setQuery} />
        <FilterChips />
        <ConceptBadge />
      </div>
      <PaymentSheet payments={payments} shopsById={shopsById} />
    </div>
  )
}

export default App
