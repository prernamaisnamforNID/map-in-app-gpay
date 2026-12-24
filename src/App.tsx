import { useMemo, useRef, useState, type CSSProperties } from 'react'
import CategoryFilter from './components/CategoryFilter'
import ConceptBadge from './components/ConceptBadge'
import DateFilter from './components/DateFilter'
import FilterChips from './components/FilterChips'
import MapView, { type Camera, type MapApi, type MemoryReveal } from './components/MapView'
import PaymentDetails from './components/PaymentDetails'
import PaymentSheet from './components/PaymentSheet'
import Scrapbook from './components/Scrapbook'
import SearchBar from './components/SearchBar'
import SearchScreen from './components/SearchScreen'
import paymentsData from './data/payments.json'
import shopsData from './data/shops.json'
import { CATEGORIES, CATEGORY_IDS, type CategoryId, type Payment, type Selection, type Shop } from './types'
import { formatDay } from './utils/dates'
import { paymentsInCategories, paymentsInNeighbourhood } from './utils/filters'
import { emptyMemory, hasContent, loadMemories, storeMemories, type Memory } from './utils/memories'
import { DEFAULT_PERIOD, paymentsInPeriod, periodLabel, type PeriodId } from './utils/period'

const shops = shopsData as Shop[]
const payments = paymentsData as Payment[]
const shopsById = new Map(shops.map((s) => [s.id, s]))
const paymentsById = new Map(payments.map((p) => [p.id, p]))

// Height of the top area (search bar, chips and badge). The expanded list stops just below it.
const HEADER_HEIGHT = 152
// How long a just-saved memory takes to rise above its pin: up to four pieces, 80ms apart, 250ms each.
const MEMORY_RISE_MS = 600
// How much of the list shows when it is collapsed.
const PEEK_HEIGHT = 260
// How much of the sheet shows when payment details open (the sheet starts 276px from the top).
const DETAILS_HEIGHT = 568

type OpenPopup = 'date' | 'category' | null

// What the back arrow on the first payment's details goes back to.
interface ReturnTo {
  listArea: string | null
  listShop: string | null
  selection: Selection
  sheetExpanded: boolean
  camera: Camera
}

interface Details {
  history: string[] // payment ids; the last one is showing, back goes to the one before
  returnTo: ReturnTo
}

// Payments made at the same shop before this one, newest first, from any date.
function pastPaymentsFor(payment: Payment): Payment[] {
  const key = (p: Payment) => `${p.date} ${p.time}`
  return payments
    .filter((p) => p.shopId === payment.shopId && key(p) < key(payment))
    .sort((a, b) => key(b).localeCompare(key(a)))
}

function App() {
  const [period, setPeriod] = useState<PeriodId>(DEFAULT_PERIOD)
  // Ticked categories. Empty means no category filter (all categories).
  const [categories, setCategories] = useState<CategoryId[]>([])
  const [openPopup, setOpenPopup] = useState<OpenPopup>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>(null)
  // The neighbourhood whose ring was tapped (or chosen in search). The list shows only its
  // payments, and its ring stays selected.
  const [listArea, setListArea] = useState<string | null>(null)
  // The shop whose pin was tapped. The list shows only its payments.
  const [listShop, setListShop] = useState<string | null>(null)
  // The area last chosen in search. The search bar shows it while the list still shows it.
  const [searchedArea, setSearchedArea] = useState<string | null>(null)
  const [sheetExpanded, setSheetExpanded] = useState(false)
  // Payment details in the sheet, and whether they are pulled up (screen 27) or down (screen 28).
  const [details, setDetails] = useState<Details | null>(null)
  const [detailsExpanded, setDetailsExpanded] = useState(true)
  const mapApi = useRef<MapApi>(null)
  // Saved memories by payment id, and the payment whose scrapbook is open.
  const [memories, setMemories] = useState<Record<string, Memory>>(loadMemories)
  const [scrapbookFor, setScrapbookFor] = useState<string | null>(null)
  const [memoryReveal, setMemoryReveal] = useState<MemoryReveal | null>(null)

  // The period and the categories narrow both the list and the map, and the search screen.
  const visiblePayments = useMemo(
    () => paymentsInCategories(paymentsInPeriod(payments, period), shopsById, categories),
    [period, categories],
  )

  // The list can be narrowed further to one shop or one neighbourhood; the map keeps everything.
  const listPayments = useMemo(() => {
    if (listShop) return visiblePayments.filter((p) => p.shopId === listShop)
    if (listArea) return paymentsInNeighbourhood(visiblePayments, shopsById, listArea)
    return visiblePayments
  }, [visiblePayments, listArea, listShop])

  // Each pin shows the newest memory among the shop's payments in the chosen period.
  const pinMemories = useMemo(() => {
    const byShop = new Map<string, Memory>()
    const newestFirst = [...visiblePayments].sort((a, b) =>
      `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`),
    )
    for (const p of newestFirst) {
      const memory = memories[p.id]
      if (memory && !byShop.has(p.shopId)) byShop.set(p.shopId, memory)
    }
    return byShop
  }, [visiblePayments, memories])

  // Saving returns to the payment's details, and keeps its pin and new photos in view.
  function saveMemory(memory: Memory) {
    const next = { ...memories, [memory.paymentId]: memory }
    setMemories(next)
    storeMemories(next)
    setScrapbookFor(null)
    const shopId = paymentsById.get(memory.paymentId)?.shopId
    if (!shopId || !details) return
    // The photos stay hidden while the map moves to the pin, then rise from behind it.
    const reveal = hasContent(memory) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reveal) setMemoryReveal({ shopId, rising: false })
    // Wait a frame so the map knows this pin now has photos.
    requestAnimationFrame(() =>
      mapApi.current?.focusShop(shopId, detailsExpanded ? DETAILS_HEIGHT : PEEK_HEIGHT, () => {
        if (!reveal) return
        setMemoryReveal({ shopId, rising: true })
        window.setTimeout(() => setMemoryReveal((r) => (r?.shopId === shopId ? null : r)), MEMORY_RISE_MS)
      }),
    )
  }

  // Back to the full list: nothing selected and no details.
  function clearSelection() {
    setSelection(null)
    setListArea(null)
    setListShop(null)
    setDetails(null)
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
    setListShop(null)
    setDetails(null)
  }

  // A pin tapped on the map: the list shows only that shop's payments.
  function selectShopPin(id: string) {
    setSelection({ kind: 'shop', id })
    setListShop(id)
    setListArea(null)
    setDetails(null)
  }

  // One tap on a payment: the map moves to its shop and the sheet shows its details.
  // From search, back goes to the main list; otherwise it goes back to the list it was tapped in.
  function openDetails(paymentId: string, from: 'list' | 'search') {
    const payment = paymentsById.get(paymentId)
    if (!payment || !mapApi.current) return
    const camera = mapApi.current.getCamera()
    const returnTo: ReturnTo =
      from === 'search'
        ? { listArea: null, listShop: null, selection: null, sheetExpanded: false, camera }
        : { listArea, listShop, selection, sheetExpanded, camera }
    setDetails({ history: [paymentId], returnTo })
    setDetailsExpanded(true)
    setSelection({ kind: 'shop', id: payment.shopId })
    mapApi.current.focusShop(payment.shopId, DETAILS_HEIGHT)
  }

  // A past payment opens in the same sheet; back returns to the payment before it.
  function openPastPayment(paymentId: string) {
    if (!details) return
    setDetails({ ...details, history: [...details.history, paymentId] })
  }

  function goBack() {
    if (!details) return
    if (details.history.length > 1) {
      setDetails({ ...details, history: details.history.slice(0, -1) })
      return
    }
    const r = details.returnTo
    setListArea(r.listArea)
    setListShop(r.listShop)
    setSelection(r.selection)
    setSheetExpanded(r.sheetExpanded)
    setDetails(null)
    mapApi.current?.restoreCamera(r.camera)
  }

  // Dragging the details sheet up or down keeps the shop's pin in view.
  function changeDetailsExpanded(expanded: boolean) {
    setDetailsExpanded(expanded)
    const shopId = details && paymentsById.get(details.history[details.history.length - 1])?.shopId
    if (shopId) mapApi.current?.focusShop(shopId, expanded ? DETAILS_HEIGHT : PEEK_HEIGHT)
  }

  function chooseAreaInSearch(name: string) {
    selectArea(name)
    setSearchedArea(name)
    setSearchOpen(false)
  }

  function choosePaymentInSearch(paymentId: string) {
    openDetails(paymentId, 'search')
    setSearchOpen(false)
  }

  function clearSearch() {
    setSearchedArea(null)
    clearSelection()
  }

  const shownPayment = details ? paymentsById.get(details.history[details.history.length - 1]) : undefined
  const shownShop = shownPayment ? shopsById.get(shownPayment.shopId) : undefined
  const detailsUp = details !== null && detailsExpanded
  const scrapbookPayment = scrapbookFor ? paymentsById.get(scrapbookFor) : undefined
  const scrapbookShop = scrapbookPayment ? shopsById.get(scrapbookPayment.shopId) : undefined

  const searchText = searchedArea !== null && searchedArea === listArea ? searchedArea : ''
  const categoryLabel =
    categories.length === 0 ? 'Category' : categories.map((c) => CATEGORIES[c].shortLabel).join(', ')
  const listName = listShop ? (shopsById.get(listShop)?.name ?? null) : listArea

  const layout = {
    '--header-height': `${HEADER_HEIGHT}px`,
    '--sheet-peek': `${PEEK_HEIGHT}px`,
    // The map credit sits just above the sheet.
    '--credit-bottom': `${detailsUp ? DETAILS_HEIGHT : PEEK_HEIGHT}px`,
  } as CSSProperties

  return (
    <div className="app" style={layout}>
      <MapView
        apiRef={mapApi}
        shops={shops}
        payments={visiblePayments}
        topInset={HEADER_HEIGHT}
        bottomInset={PEEK_HEIGHT}
        selection={selection}
        selectedArea={listArea}
        legendAllowed={details ? !detailsExpanded : !sheetExpanded}
        pinMemories={pinMemories}
        memoryReveal={memoryReveal}
        onSelectArea={selectArea}
        onSelectShop={selectShopPin}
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
        headerName={listName}
        categoryBarArea={listShop ? null : listArea}
        shopsById={shopsById}
        peekHeight={PEEK_HEIGHT}
        expandedHeight={details ? DETAILS_HEIGHT : undefined}
        expanded={details ? detailsExpanded : sheetExpanded}
        onExpandedChange={details ? changeDetailsExpanded : setSheetExpanded}
        onSelectPayment={(id) => openDetails(id, 'list')}
        details={
          shownPayment && shownShop ? (
            <PaymentDetails
              payment={shownPayment}
              shop={shownShop}
              pastPayments={pastPaymentsFor(shownPayment)}
              onSelectPast={openPastPayment}
              memory={memories[shownPayment.id]}
              onOpenMemory={() => setScrapbookFor(shownPayment.id)}
            />
          ) : null
        }
        detailsKey={shownPayment?.id}
        onBack={goBack}
      />
      {openPopup === 'date' && (
        <DateFilter period={period} onApply={applyPeriod} onClose={() => setOpenPopup(null)} />
      )}
      {openPopup === 'category' && (
        <CategoryFilter categories={categories} onApply={applyCategories} onClose={() => setOpenPopup(null)} />
      )}
      {scrapbookPayment && scrapbookShop && (
        <Scrapbook
          memory={memories[scrapbookPayment.id] ?? emptyMemory(scrapbookPayment.id)}
          title={`${scrapbookShop.name}, ${formatDay(scrapbookPayment.date)}`}
          onClose={() => setScrapbookFor(null)}
          onSave={saveMemory}
        />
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
