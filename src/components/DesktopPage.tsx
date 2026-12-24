// Desktop page (1024px and wider): a side panel about the prototype, and the real app in a phone.
// The phone holds an iframe of this same page; at 390px wide it shows only the app, so the filter
// pop-ups, overlay and search screen all stay inside the phone.
import { useEffect, useRef, useState } from 'react'
import clusterPreview from '../assets/map-style-cluster-small.svg'
import heatmapPreview from '../assets/map-style-heatmap-small.svg'
import panelIcon from '../assets/panel-icon.svg'

const BASE = import.meta.env.BASE_URL

// The app's size inside the phone, and the phone's black edge around it.
const SCREEN_WIDTH = 390
const SCREEN_HEIGHT = 844
const BEZEL = 12
const PHONE_WIDTH = SCREEN_WIDTH + BEZEL * 2
const PHONE_HEIGHT = SCREEN_HEIGHT + BEZEL * 2
// Space kept above and below the phone when the window is too short for it.
const PHONE_MARGIN = 42

function phoneScale() {
  return Math.min(1, (window.innerHeight - PHONE_MARGIN * 2) / PHONE_HEIGHT)
}

export default function DesktopPage() {
  const [scale, setScale] = useState(phoneScale)
  const [panelOpen, setPanelOpen] = useState(true)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openRef = useRef<HTMLButtonElement>(null)
  // Skips moving focus when the page first loads.
  const toggled = useRef(false)

  useEffect(() => {
    const onResize = () => setScale(phoneScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // The button that was pressed disappears, so keyboard focus moves to the one that replaces it.
  useEffect(() => {
    if (!toggled.current) return
    ;(panelOpen ? closeRef : openRef).current?.focus()
  }, [panelOpen])

  function togglePanel(open: boolean) {
    toggled.current = true
    setPanelOpen(open)
  }

  return (
    <div className="desktop">
      {panelOpen ? (
        <aside className="side-panel" aria-label="About this prototype">
          <div className="side-panel__top">
            <img className="side-panel__logo" src={`${BASE}gpay-logo.png`} alt="Google Pay" />
            <button
              ref={closeRef}
              type="button"
              className="panel-button panel-button--close"
              aria-label="Close panel"
              onClick={() => togglePanel(false)}
            >
              <img src={panelIcon} width="24" height="24" alt="" />
            </button>
          </div>

          <div className="side-panel__title">
            <h1 className="side-panel__name">Map in App : Google Pay</h1>
            <p className="side-panel__concept">A concept for Google Pay</p>
          </div>

          <section className="side-panel__section" aria-labelledby="about-title">
            <h2 id="about-title" className="side-panel__heading">
              About
            </h2>
            <p className="side-panel__text">
              Google Pay lists past payments by date, so it can be hard to remember where one was made. This
              prototype adds a map to the transaction history, to help people recall the places they’ve paid at.
            </p>
            <p className="side-panel__note">All shops and payments shown are made up.</p>
          </section>

          {/* Only Cluster works for now. Heatmap is shown but does nothing. */}
          <section className="side-panel__section" aria-labelledby="map-style-title">
            <h2 id="map-style-title" className="side-panel__heading">
              Map style
            </h2>
            <ul className="map-style">
              <li className="map-style__option map-style__option--selected" aria-current="true">
                <span className="map-style__preview">
                  <img src={clusterPreview} width="40.32" height="40.32" alt="" />
                </span>
                <span className="map-style__text">
                  <span className="map-style__name">Cluster</span>
                  <span className="map-style__description">Total spent in each area</span>
                </span>
              </li>
              <li className="map-style__option" aria-disabled="true">
                <span className="map-style__preview">
                  <img src={heatmapPreview} width="40.32" height="40.32" alt="" />
                </span>
                <span className="map-style__text">
                  <span className="map-style__name">Heatmap</span>
                  <span className="map-style__description">Darker where more was spent</span>
                </span>
              </li>
            </ul>
          </section>
        </aside>
      ) : (
        <button
          ref={openRef}
          type="button"
          className="panel-button panel-button--open"
          aria-label="Open panel"
          onClick={() => togglePanel(true)}
        >
          <img src={panelIcon} width="24" height="24" alt="" />
        </button>
      )}

      {/* The phone is centred in the window and never depends on the panel, so opening or
          closing the panel does not move it or reload the app. */}
      <div className="phone-slot" style={{ width: PHONE_WIDTH * scale, height: PHONE_HEIGHT * scale }}>
        <div className="phone" style={{ transform: `scale(${scale})` }}>
          <iframe
            className="phone__screen"
            src={BASE}
            title="Map in App prototype"
            width={SCREEN_WIDTH}
            height={SCREEN_HEIGHT}
          />
        </div>
      </div>
    </div>
  )
}
