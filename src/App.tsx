import { useMemo, useRef, useState, type CSSProperties } from 'react'
import ConceptBadge from './components/ConceptBadge'
import DateFilter from './components/DateFilter'
import FilterChips from './components/FilterChips'
import MapView from './components/MapView'
import PaymentSheet from './components/PaymentSheet'
import SearchBar from './components/SearchBar'
import paymentsData from './data/payments.json'
import shopsData from './data/shops.json'
import type { Payment, Selection, Shop } from './types'
import { filterPayments, paymentsInNeighbourhood } from './utils/filters'
import { DEFAULT_PERIOD, paymentsInPeriod, periodLabel, type PeriodId } from './utils/period'

const shops = shopsData as Shop[]
const payments = paymentsData as Payment[]
const shopsById = new Map(shops.map((s) => [s.id, s]))

// Height of the top area (search bar, chips and badge). The expanded list stops just below it.
const HEADER_HEIGHT = 152
// How much of the list shows when it is collapsed.
const PEEK_HEIGHT = 260

function App() {
  const [query, setQuery] = useState('')
  const [period, setPeriod] = useState<PeriodId>(DEFAULT_PERIOD)
  const [dateFilterOpen, setDateFilterOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>(null)
  // The neighbourhood whose ring was tapped. The list shows only its payments, and its
  // ring stays selected, even after a payment in that list is tapped.
  const [listArea, setListArea] = useState<string | null>(null)
  const tapCount = useRef(0)

  // The period and the search narrow both the list and the map.
  const visiblePayments = useMemo(
    () => filterPayments(paymentsInPeriod(payments, period), shopsById, query),
    [period, query],
  )

  // The list can be narrowed further to one neighbourhood; the map keeps every ring.
  const listPayments = useMemo(
    () => (listArea ? paymentsInNeighbourhood(visiblePayments, shopsById, listArea) : visiblePayments),
    [visiblePayments, listArea],
  )

  function clearSelection() {
    setSelection(null)
    setListArea(null)
  }

  // A new period clears the selection, because the selected shop may not be in it.
  function applyPeriod(next: PeriodId) {
    if (next !== period) {
      setPeriod(next)
      clearSelection()
    }
    setDateFilterOpen(false)
  }

  function selectArea(name: string) {
    setSelection({ kind: 'area', name })
    setListArea(name)
  }

  function selectShop(id: string, from: 'map' | 'list') {
    tapCount.current += 1
    setSelection({ kind: 'shop', id, from, nonce: tapCount.current })
    // A pin tapped on the map goes back to the full list; a payment tapped in the list keeps it.
    if (from === 'map') setListArea(null)
  }

  const layout = {
    '--header-height': `${HEADER_HEIGHT}px`,
    '--sheet-peek': `${PEEK_HEIGHT}px`,
  } as CSSProperties

  return (
    <div className="app" style={layout}>
      <MapView
        shops={shops}
        payments={visiblePayments}
        topInset={HEADER_HEIGHT}
        bottomInset={PEEK_HEIGHT}
        selection={selection}
        selectedArea={listArea}
        onSelectArea={selectArea}
        onSelectShop={(id) => selectShop(id, 'map')}
        onClearSelection={clearSelection}
      />
      <div className="top-bar">
        <SearchBar value={query} onChange={setQuery} />
        <FilterChips dateLabel={periodLabel(period)} onOpenDate={() => setDateFilterOpen(true)} />
        <ConceptBadge />
      </div>
      <PaymentSheet
        payments={listPayments}
        areaName={listArea}
        shopsById={shopsById}
        peekHeight={PEEK_HEIGHT}
        selection={selection}
        onSelectPayment={(id) => selectShop(id, 'list')}
      />
      {dateFilterOpen && (
        <DateFilter
          period={period}
          onApply={applyPeriod}
          onClose={() => setDateFilterOpen(false)}
        />
      )}
    </div>
  )
}

export default App
