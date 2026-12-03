/* PORTULANO — world map. Countries drawn from the Natural Earth 110m public-domain
   geometry, projected to a simple equirectangular view with pan and zoom.
   Clicking a country or a marker selects it; the page reacts to the selection. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export interface WorldSelection {
  /** ISO 3166-1 alpha-2 code of the selected country, upper case. */
  countryCode: string | null
  /** City name when a place marker was clicked. */
  cityName: string | null
}

interface CountryFeature {
  code: string
  name: string
  continent: string
  center: [number, number]
  rings: number[][][]
}

interface GeoProperties {
  ISO_A2?: string
  ISO_A2_EH?: string
  ADM0_A3?: string
  NAME?: string
  NAME_PT?: string
  CONTINENT?: string
  LABEL_X?: number
  LABEL_Y?: number
}

interface GeoGeometry {
  type: string
  coordinates: unknown
}

interface GeoFeature {
  properties: GeoProperties
  geometry: GeoGeometry
}

/* Natural Earth, public domain. Served from a CDN so the bundle stays small. */
const GEO_URL =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson'

/* The 110m file leaves ISO_A2 as -99 for a few countries. */
const ISO_OVERRIDE: Record<string, string> = {
  NOR: 'NO',
  FRA: 'FR',
  CYN: 'CY',
  SOL: 'SO',
  KOS: 'XK',
}

const CONTINENT_PT: Record<string, string> = {
  'North America': 'América do Norte',
  'South America': 'América do Sul',
  Europe: 'Europa',
  Africa: 'África',
  Asia: 'Ásia',
  Oceania: 'Oceania',
  Antarctica: 'Antártida',
}

const ringsOf = (geometry: GeoGeometry): number[][][] => {
  const coords = geometry.coordinates as unknown
  if (geometry.type === 'Polygon') return [(coords as number[][][])[0]]
  if (geometry.type === 'MultiPolygon') {
    return (coords as number[][][][]).map((polygon) => polygon[0])
  }
  return []
}

/** Keep the shape readable at map scale: drop every other vertex on dense rings. */
const thin = (ring: number[][]): number[][] => {
  if (ring.length <= 90) return ring
  const step = Math.ceil(ring.length / 90)
  const out = ring.filter((_, index) => index % step === 0)
  const last = ring[ring.length - 1]
  const tail = out[out.length - 1]
  if (!tail || tail[0] !== last[0] || tail[1] !== last[1]) out.push(last)
  return out
}

const parseCountries = (features: GeoFeature[]): CountryFeature[] =>
  features
    .map((feature) => {
      const props = feature.properties
      const raw =
        props.ISO_A2 && props.ISO_A2 !== '-99'
          ? props.ISO_A2
          : ISO_OVERRIDE[props.ADM0_A3 || ''] || ''
      if (!raw) return null
      const rings = ringsOf(feature.geometry)
        .filter((ring) => ring.length >= 4)
        .map(thin)
      if (rings.length === 0) return null
      return {
        code: raw.toUpperCase(),
        name: props.NAME_PT || props.NAME || raw,
        continent: CONTINENT_PT[props.CONTINENT || ''] || props.CONTINENT || '',
        center: [props.LABEL_X ?? 0, props.LABEL_Y ?? 0] as [number, number],
        rings,
      }
    })
    .filter((item): item is CountryFeature => item !== null)

/* Equirectangular projection into a 1000 x 500 viewbox. */
const VIEW_W = 1000
const VIEW_H = 500
const project = (lon: number, lat: number): [number, number] => [
  ((lon + 180) / 360) * VIEW_W,
  ((90 - lat) / 180) * VIEW_H,
]

interface WorldMapProps {
  /** Countries that have curated data, by ISO code. */
  activeCodes: Set<string>
  /** Traffic light per country: 'favorable' | 'attention' | 'unfavorable' | 'missing'. */
  stateByCountry: Record<string, string>
  /** Value printed next to an active country, already formatted. */
  valueByCountry: Record<string, string>
  /** Places with data, positioned by their country centre. */
  places: Array<{ id: string; label: string; code: string; state: string; value: string }>
  selected: WorldSelection
  onSelect: (selection: WorldSelection) => void
  labels: {
    title: string
    hint: string
    loading: string
    error: string
    retry: string
    zoomIn: string
    zoomOut: string
    reset: string
    mapLabel: string
    withData: string
  }
}

/* §6.3: paleta monocromática com um único acento. O estado é lido pela
   posição, pelo rótulo e pela densidade do traço — nunca por três cores. */
const STATE_FILL: Record<string, string> = {
  favorable: 'hsl(var(--ink))',
  attention: 'hsl(var(--ink) / 0.55)',
  unfavorable: 'hsl(var(--ink) / 0.28)',
  missing: 'hsl(var(--slate))',
}

export default function WorldMap({
  activeCodes,
  stateByCountry,
  valueByCountry,
  places,
  selected,
  onSelect,
  labels,
}: WorldMapProps) {
  const [countries, setCountries] = useState<CountryFeature[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [focus, setFocus] = useState<[number, number]>([0, 0])
  const [hover, setHover] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  const load = useCallback(async (): Promise<void> => {
    setFailed(false)
    try {
      const response = await fetch(GEO_URL)
      if (!response.ok) throw new Error('geo')
      const data = (await response.json()) as { features: GeoFeature[] }
      setCountries(parseCountries(data.features))
    } catch {
      setFailed(true)
      setCountries([])
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /* Selecting a country in the list beside the map centres the map on it. */
  useEffect(() => {
    if (!selected.countryCode || !countries) return
    const target = countries.find((item) => item.code === selected.countryCode)
    if (target) {
      setFocus(target.center)
      setZoom(2.2)
    }
  }, [selected.countryCode, countries])

  const active = useMemo(
    () => countries?.filter((item) => activeCodes.has(item.code)) ?? [],
    [countries, activeCodes],
  )

  const transform = useMemo(() => {
    const [lon, lat] = focus
    const [fx, fy] = project(lon, lat)
    const k = zoom
    const tx = VIEW_W / 2 - fx * k
    const ty = VIEW_H / 2 - fy * k
    return `translate(${tx} ${ty}) scale(${k})`
  }, [focus, zoom])

  const handleCountryClick = (code: string): void => {
    onSelect({ countryCode: code, cityName: null })
  }

  const zoomBy = (factor: number): void => {
    setZoom((current) => Math.min(8, Math.max(1, current * factor)))
  }

  if (failed) {
    return (
      <div className="border border-line bg-paper-deep p-6">
        <p className="text-sm text-rust">{labels.error}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-3 min-h-[44px] px-3 text-xs uppercase tracking-[0.12em] text-brass"
        >
          {labels.retry}
        </button>
      </div>
    )
  }

  if (!countries) {
    return (
      <div
        className="flex items-center justify-center border border-line bg-paper-deep"
        style={{ height: 320 }}
        aria-busy="true"
      >
        <span className="text-xs uppercase tracking-[0.14em] text-ink-soft">{labels.loading}</span>
      </div>
    )
  }

  return (
    <section className="border border-line bg-paper-deep">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.18em] text-ink-soft">{labels.title}</h2>
          <p className="mt-0.5 text-[10px] text-ink-soft">{labels.hint}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => zoomBy(1.5)}
            aria-label={labels.zoomIn}
            className="h-11 w-11 border border-line text-lg text-ink hover:border-brass"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1 / 1.5)}
            aria-label={labels.zoomOut}
            className="h-11 w-11 border border-line text-lg text-ink hover:border-brass"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1)
              setFocus([0, 0])
            }}
            aria-label={labels.reset}
            className="h-11 border border-line px-3 text-[10px] uppercase tracking-[0.12em] text-ink-soft hover:border-brass"
          >
            {labels.reset}
          </button>
        </div>
      </header>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="block w-full touch-none bg-paper"
        role="img"
        aria-label={labels.mapLabel}
        preserveAspectRatio="xMidYMid meet"
        style={{ aspectRatio: '2 / 1' }}
      >
        <g transform={transform}>
          {countries.map((country) => {
            const isActive = activeCodes.has(country.code)
            const state = stateByCountry[country.code]
            const isSelected = selected.countryCode === country.code
            const fill =
              isActive && state
                ? (STATE_FILL[state] ?? 'hsl(var(--line))')
                : 'hsl(var(--paper-deep))'
            const isHover = hover === country.code

            return (
              <g key={country.code}>
                {country.rings.map((ring, index) => (
                  <polygon
                    key={`${country.code}-${index}`}
                    points={ring.map(([lon, lat]) => project(lon, lat).join(',')).join(' ')}
                    fill={isSelected ? 'hsl(var(--brass-soft))' : fill}
                    fillOpacity={isActive ? 0.55 : 1}
                    stroke={isSelected || isHover ? 'hsl(var(--brass))' : 'hsl(var(--ink))'}
                    strokeOpacity={isActive || isSelected || isHover ? 0.9 : 0.28}
                    strokeWidth={isSelected ? 1.6 / zoom : 0.7 / zoom}
                    vectorEffect="non-scaling-stroke"
                    onClick={() => handleCountryClick(country.code)}
                    onMouseEnter={() => setHover(country.code)}
                    onMouseLeave={() =>
                      setHover((current) => (current === country.code ? null : current))
                    }
                    className="cursor-pointer transition-[fill] duration-150"
                  >
                    <title>
                      {country.name}
                      {isActive ? ` · ${valueByCountry[country.code] ?? ''}` : ''}
                    </title>
                  </polygon>
                ))}
              </g>
            )
          })}

          {/* a dot for every country with curated data, so small jurisdictions
              (Luxembourg, Singapore, Hong Kong, Cayman) stay visible */}
          {active.map((country) => {
            const [cx, cy] = project(country.center[0], country.center[1])
            const isSelected = selected.countryCode === country.code
            return (
              <circle
                key={`dot-${country.code}`}
                cx={cx}
                cy={cy}
                r={(isSelected ? 5.5 : 4) / Math.sqrt(zoom)}
                fill={STATE_FILL[stateByCountry[country.code] ?? 'missing'] ?? 'hsl(var(--slate))'}
                stroke="hsl(var(--paper))"
                strokeWidth={1.4 / zoom}
                vectorEffect="non-scaling-stroke"
                className="cursor-pointer"
                onClick={() => handleCountryClick(country.code)}
              >
                <title>{`${country.name} · ${valueByCountry[country.code] ?? ''}`}</title>
              </circle>
            )
          })}

          {/* place markers: cities of the selected country */}
          {places.map((place, index) => {
            const country = countries.find((item) => item.code === place.code)
            if (!country) return null
            const [cx, cy] = project(
              country.center[0] + (index % 3) * 1.4,
              country.center[1] - Math.floor(index / 3) * 1.6,
            )
            return (
              <g
                key={place.id}
                className="cursor-pointer"
                onClick={() => onSelect({ countryCode: place.code, cityName: place.label })}
              >
                <rect
                  x={cx - 3 / zoom}
                  y={cy - 3 / zoom}
                  width={6 / zoom}
                  height={6 / zoom}
                  fill="hsl(var(--brass))"
                  stroke="hsl(var(--paper))"
                  strokeWidth={1 / zoom}
                />
                <title>{`${place.label} · ${place.value}`}</title>
              </g>
            )
          })}
        </g>
      </svg>

      <footer className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-2 text-[10px] uppercase tracking-[0.1em] text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-ink" /> baixo atrito ≥ 60
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-ink/55" /> atrito moderado 40–59
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-ink/30" /> atrito alto ≤ 39
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="portulano-hatch h-2.5 w-2.5 rounded-full border border-slate"
          />{' '}
          sem dado
        </span>
        <span className="ml-auto">{labels.withData}</span>
      </footer>
    </section>
  )
}
