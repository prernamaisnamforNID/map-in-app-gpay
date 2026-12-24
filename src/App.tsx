import { useMemo, useRef, useState, type CSSProperties } from 'react'
import CategoryFilter from './components/CategoryFilter'
import ConceptBadge from './components/ConceptBadge'
import DateFilter from './components/DateFilter'
import FilterChips from './components/FilterChips'
import MapView from './components/MapView'
import PaymentSheet from './components/PaymentSheet'
import SearchBar from './components/SearchBar'
import SearchScreen from './components/SearchScreen'
import paymentsData from './data/payments.json'
import shopsData from './data/shops.json'
import { CATEGORIES, CATEGORY_IDS, type CategoryId, type Payment, type Selection, type Shop } from './types'
import { paymentsInCategories, paymentsInNeighbourhood } from './utils/filters'
import { DEFAULT_PERIOD, paymentsInPeriod, periodLabel, type PeriodId } from './utils/period'

const shops = shopsData as Shop[]
const payments = paymentsData as Payment[]
const shopsById = new Map(shops.map((s) => [s.id, s]))

// Height of the top area (search bar, chips and badge). The expanded list stops just below it.
const HEADER_HEIGHT = 152
// How much of the list shows when it is collapsed.
const PEEK_HEIGHT = 260

type OpenPopup = 'date' | 'category' | null

function App() {
  const [period, setPeriod] = useState<PeriodId>(DEFAULT_PERIOD)
  // Ticked categories. Empty means no category filter (all categories).
  const [categories, setCategories] = useState<CategoryId[]>([])
  const [openPopup, setOpenPopup] = useState<OpenPopup>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>(null)
  // The neighbourhood whose ring was tapped (or chosen in search). The list shows only its
  // payments, and its ring stays selected, even after a payment in that list is tapped.
  const [listArea, setListArea] = useState<string | null>(null)
  // The area last chosen in search. The search bar shows it while the list still shows it.
  const [searchedArea, setSearchedArea] = useState<string | null>(null)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  const tapCount = useRef(0)

  // The period and the categories narrow both the list and the map, and the search screen.
  const visiblePayments = useMemo(
    () => paymentsInCategories(paymentsInPeriod(payments, period), shopsById, categories),
    [period, categories],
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
    setOpenPopup(null)
  }

  // All four ticked is the same as no filter. A new choice clears the selection, as the period does.
  function applyCategories(next: CategoryId[]) {
    const normalised = next.length === CATEGORY_IDS.length ? [] : next
    if (normalised.join() !== categories.join()) {
      setCategories(normalised)
      clearSelection()
    }
    setOpenPopup(null)
  }

  function selectArea(name: string) {
    setSelection({ kind: 'area', name })
    setListArea(name)
  }

  function selectShop(id: string, from: 'map' | 'list') {
    tapCount.current += 1
    setSelection({ kind: 'shop', id, from, nonce: tapCount.current })
    if (from === 'map') {
      // A pin tapped on the map goes back to the full list.
      setListArea(null)
    } else {
      // A payment tapped in a list keeps the list, and collapses it so the map can show the shop.
      setSheetExpanded(false)
    }
  }

  function chooseAreaInSearch(name: string) {
    selectArea(name)
    setSearchedArea(name)
    setSearchOpen(false)
  }

  function choosePaymentInSearch(shopId: string) {
    selectShop(shopId, 'list')
    setSearchOpen(false)
  }

  function clearSearch() {
    setSearchedArea(null)
    clearSelection()
  }

  const searchText = searchedArea !== null && searchedArea === listArea ? searchedArea : ''
  const categoryLabel =
    categories.length === 0 ? 'Category' : categories.map((c) => CATEGORIES[c].shortLabel).join(', ')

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
        legendAllowed={!sheetExpanded}
        onSelectArea={selectArea}
        onSelectShop={(id) => selectShop(id, 'map')}
        onClearSelection={clearSelection}
      />
      <div className="top-bar">
        <SearchBar mode="trigger" value={searchText} onOpen={() => setSearchOpen(true)} onClear={clearSearch} />
        <FilterChips
          dateLabel={periodLabel(period)}
          onOpenDate={() => setOpenPopup('date')}
          categoryLabel={categoryLabel}
          categorySelected={categories.length > 0}
          onOpenCategory={() => setOpenPopup('category')}
        />
        <ConceptBadge />
      </div>
      <PaymentSheet
        payments={listPayments}
        areaName={listArea}
        shopsById={shopsById}
        peekHeight={PEEK_HEIGHT}
        selection={selection}
        expanded={sheetExpanded}
        onExpandedChange={setSheetExpanded}
        onSelectPayment={(id) => selectShop(id, 'list')}
      />
      {openPopup === 'date' && (
        <DateFilter period={period} onApply={applyPeriod} onClose={() => setOpenPopup(null)} />
      )}
      {openPopup === 'category' && (
        <CategoryFilter categories={categories} onApply={applyCategories} onClose={() => setOpenPopup(null)} />
      )}
      {searchOpen && (
        <SearchScreen
          initialQuery={searchText}
          payments={visiblePayments}
          shops={shops}
          shopsById={shopsById}
          period={period}
          onSelectArea={chooseAreaInSearch}
          onSelectPayment={choosePaymentInSearch}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  )
}

export default App
