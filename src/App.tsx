import { useState, type CSSProperties } from 'react'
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

// Height of the top area (search bar, chips and badge). The expanded list stops just below it.
const HEADER_HEIGHT = 152
// How much of the list shows when it is collapsed.
const PEEK_HEIGHT = 260

function App() {
  // Search does not filter yet; that comes in stage 4.
  const [query, setQuery] = useState('')

  const layout = {
    '--header-height': `${HEADER_HEIGHT}px`,
    '--sheet-peek': `${PEEK_HEIGHT}px`,
  } as CSSProperties

  return (
    <div className="app" style={layout}>
      <MapView
        shops={shops}
        payments={payments}
        topInset={HEADER_HEIGHT}
        bottomInset={PEEK_HEIGHT}
      />
      <div className="top-bar">
        <SearchBar value={query} onChange={setQuery} />
        <FilterChips />
        <ConceptBadge />
      </div>
      <PaymentSheet payments={payments} shopsById={shopsById} peekHeight={PEEK_HEIGHT} />
    </div>
  )
}

export default App
