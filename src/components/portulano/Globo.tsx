/* PORTULANO — globo ortográfico em SVG puro (sem three.js, sem d3). Projeção
   ortográfica própria; o globo gira sozinho devagar, pausa quando o usuário
   arrasta e retoma após 3 s. Marcadores no hemisfério de trás ficam ocultos;
   os da frente são clicáveis e falam com a seleção da carta. Ativos ficam
   foscos (apagados) enquanto nenhum anel está selecionado e se acendem
   (marcação em ocre) quando a praça/jurisdição correspondente é selecionada.
   Cinco anéis concêntricos girando representam as cinco dimensões do custo:
   custódia, administração, spread, retenção e complexidade. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TEXTS } from '@/lib/portulano/constants'

/* Mesma fonte de geometria do mapa plano: Natural Earth 110m, domínio público. */
const GEO_URL =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson'

const DEG = Math.PI / 180
const RESUME_MS = 3000

interface CountryOutline {
  code: string
  /** anéis como sequência "lon,lat lon,lat …", afinados para renderizar */
  path: string
  center: [number, number]
}

interface GeoFeature {
  properties: {
    ISO_A2?: string
    ADM0_A3?: string
    LABEL_X?: number
    LABEL_Y?: number
  }
  geometry: { type: string; coordinates: unknown }
}

/* O arquivo 110m deixa ISO_A2 = -99 em alguns países. */
const ISO_OVERRIDE: Record<string, string> = {
  NOR: 'NO',
  FRA: 'FR',
  CYN: 'CY',
  SOL: 'SO',
  KOS: 'XK',
}

const thin = (ring: number[][]): number[][] => {
  if (ring.length <= 40) return ring
  const step = Math.ceil(ring.length / 40)
  const out = ring.filter((_, index) => index % step === 0)
  const tail = out[out.length - 1]
  const last = ring[ring.length - 1]
  if (!tail || tail[0] !== last[0] || tail[1] !== last[1]) out.push(last)
  return out
}

const parseOutlines = (features: GeoFeature[]): CountryOutline[] =>
  features
    .map((feature) => {
      const props = feature.properties
      const raw =
        props.ISO_A2 && props.ISO_A2 !== '-99'
          ? props.ISO_A2
          : ISO_OVERRIDE[props.ADM0_A3 || ''] || ''
      if (!raw) return null
      const coords = feature.geometry.coordinates as unknown
      const ringsRaw =
        feature.geometry.type === 'Polygon'
          ? [(coords as number[][][])[0]]
          : feature.geometry.type === 'MultiPolygon'
            ? (coords as number[][][][]).map((polygon) => polygon[0])
            : []
      const path = ringsRaw
        .filter((ring) => ring.length >= 4)
        .map(thin)
        .map((ring) => ring.map(([lon, lat]) => `${lon.toFixed(1)},${lat.toFixed(1)}`).join(' '))
        .join('|')
      if (!path) return null
      return {
        code: raw.toUpperCase(),
        path,
        center: [props.LABEL_X ?? 0, props.LABEL_Y ?? 0] as [number, number],
      }
    })
    .filter((item): item is CountryOutline => item !== null)

export interface GlobeCountry {
  code: string
  name: string
  state: string
  value: string | null
}

export interface GlobePlace {
  id: string
  label: string
  code: string
  value: string | null
}

interface GloboProps {
  countries: GlobeCountry[]
  places: GlobePlace[]
  selectedCountry: string | null
  selectedCityId: string | null
  onSelect: (countryCode: string, cityId: string | null) => void
  /** True quando algum anel/nível da carta está selecionado — acende os ativos. */
  hasSelection?: boolean
}

const VIEW = 320
const C = VIEW / 2
const R = 112

/* Projeção ortográfica centrada em (lon0, lat0), em graus. z = cosseno do
   ângulo até o centro da vista: z > 0 é hemisfério da frente; z ≤ 0 fica
   oculto (escondido, não esmaecido). */
const project = (
  lon: number,
  lat: number,
  lon0: number,
  lat0: number,
): [number, number, number] => {
  const phi = lat * DEG
  const lambda = (lon - lon0) * DEG
  const phi0 = lat0 * DEG
  const cosPhi = Math.cos(phi)
  const x = cosPhi * Math.sin(lambda)
  const y = Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * cosPhi * Math.cos(lambda)
  const z = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * cosPhi * Math.cos(lambda)
  return [C + R * x, C - R * y, z]
}

/* Raio e inclinação fixos por anel; velocidades diferentes dão profundidade. */
const RINGS = [
  { radius: R + 10, tilt: 0.42, speed: 0.9 },
  { radius: R + 16, tilt: -0.3, speed: -0.7 },
  { radius: R + 22, tilt: 0.72, speed: 1.15 },
  { radius: R + 28, tilt: -0.55, speed: -0.5 },
  { radius: R + 34, tilt: 0.18, speed: 0.65 },
]

const ringPath = (radius: number, tilt: number, phase: number): string => {
  const points: string[] = []
  for (let i = 0; i <= 96; i += 1) {
    const angle = (i / 96) * Math.PI * 2 + phase
    const px = Math.cos(angle) * radius
    const py = Math.sin(angle) * radius
    const y1 = py * Math.cos(tilt)
    const z1 = py * Math.sin(tilt)
    const y2 = y1 * Math.cos(0.18) - z1 * Math.sin(0.18)
    points.push(`${(C + px).toFixed(1)},${(C - y2).toFixed(1)}`)
  }
  return points.join(' ')
}

/* Mesma legenda monocromática da prancha: o estado é reforçado em texto no
   painel, nunca só por cor (§6.3). */
const STATE_FILL: Record<string, string> = {
  favorable: 'hsl(var(--ink))',
  attention: 'hsl(var(--ink) / 0.6)',
  unfavorable: 'hsl(var(--ink) / 0.35)',
  missing: 'hsl(var(--slate))',
}

export default function Globo({
  countries,
  places,
  selectedCountry,
  selectedCityId,
  onSelect,
  hasSelection = false,
}: GloboProps) {
  const [outlines, setOutlines] = useState<CountryOutline[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [lon0, setLon0] = useState(-30)
  const [lat0, setLat0] = useState(18)
  const [dragging, setDragging] = useState(false)
  const [ringTick, setRingTick] = useState(0)
  const [panel, setPanel] = useState<{
    kind: 'country' | 'place'
    name: string
    value: string
  } | null>(null)
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const resumeRef = useRef<number | null>(null)
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  const load = useCallback(async (): Promise<void> => {
    setFailed(false)
    try {
      const response = await fetch(GEO_URL)
      if (!response.ok) throw new Error('geo')
      const data = (await response.json()) as { features: GeoFeature[] }
      setOutlines(parseOutlines(data.features))
    } catch {
      setFailed(true)
      setOutlines([])
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /* Giro automático lento (≈ 6°/s): pausado durante arrasto, retomado 3 s
     depois da última interação; respeita prefers-reduced-motion. */
  useEffect(() => {
    if (reducedMotion || dragging) return
    let last = performance.now()
    let frame: number | null = window.requestAnimationFrame(function step(now) {
      const dt = Math.min(now - last, 64)
      last = now
      if (!dragRef.current) setLon0((value) => (value + dt * 0.006) % 360)
      frame = window.requestAnimationFrame(step)
    })
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [reducedMotion, dragging])

  /* Os anéis giram mesmo quando o globo está pausado — fase própria. */
  useEffect(() => {
    if (reducedMotion) return
    let frame: number | null = window.requestAnimationFrame(function step() {
      setRingTick((value) => value + 1)
      frame = window.requestAnimationFrame(step)
    })
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [reducedMotion])

  /* A seleção vinda da página (ou do seletor de teclado) centra o globo. */
  useEffect(() => {
    if (!selectedCountry || !outlines) return
    const target = outlines.find((item) => item.code === selectedCountry)
    if (target) {
      setLon0(target.center[0])
      setLat0(Math.max(-55, Math.min(55, target.center[1])))
    }
  }, [selectedCountry, outlines])

  useEffect(
    () => () => {
      if (resumeRef.current !== null) window.clearTimeout(resumeRef.current)
    },
    [],
  )

  const pauseAndResume = useCallback(() => {
    setDragging(true)
    if (resumeRef.current !== null) window.clearTimeout(resumeRef.current)
    resumeRef.current = window.setTimeout(() => setDragging(false), RESUME_MS)
  }, [])

  const startDrag = (x: number, y: number): void => {
    dragRef.current = { x, y }
    pauseAndResume()
  }

  const moveDrag = (x: number, y: number): void => {
    const start = dragRef.current
    if (!start) return
    const dx = x - start.x
    const dy = y - start.y
    dragRef.current = { x, y }
    setLon0((value) => (value - dx * 0.4 + 720) % 360)
    setLat0((value) => Math.max(-75, Math.min(75, value + dy * 0.4)))
  }

  const endDrag = (): void => {
    dragRef.current = null
  }

  const pointerDown = (event: React.PointerEvent<SVGSVGElement>): void => {
    event.currentTarget.setPointerCapture(event.pointerId)
    startDrag(event.clientX, event.clientY)
  }

  const pointerMove = (event: React.PointerEvent<SVGSVGElement>): void => {
    if (!dragRef.current) return
    moveDrag(event.clientX, event.clientY)
  }

  const choose = useCallback(
    (
      kind: 'country' | 'place',
      code: string,
      name: string,
      value: string,
      cityId: string | null,
    ): void => {
      onSelect(code, cityId)
      setPanel({ kind, name, value })
      pauseAndResume()
    },
    [onSelect, pauseAndResume],
  )

  const markers = useMemo(() => {
    if (!outlines) return []
    const countryMarks = countries
      .map((country) => {
        const outline = outlines.find((item) => item.code === country.code)
        if (!outline) return null
        return {
          key: `country-${country.code}`,
          kind: 'country' as const,
          code: country.code,
          cityId: null as string | null,
          name: country.name,
          state: country.state,
          value: country.value ?? TEXTS.carta.globo.noValue,
          center: outline.center,
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)

    /* Praças de um mesmo país se espalham ao redor do centro do país para não
       se sobreporem. */
    const perCountry = new Map<string, number>()
    const placeMarks = places.map((place) => {
      const outline = outlines.find((item) => item.code === place.code)
      const base = outline?.center ?? [0, 0]
      const nth = perCountry.get(place.code) ?? 0
      perCountry.set(place.code, nth + 1)
      return {
        key: `place-${place.id}`,
        kind: 'place' as const,
        code: place.code,
        cityId: place.id,
        name: place.label,
        state: countries.find((item) => item.code === place.code)?.state ?? 'missing',
        value: place.value ?? TEXTS.carta.globo.noValue,
        center: [base[0] + (nth % 3) * 2.2, base[1] - Math.floor(nth / 3) * 2.4] as [
          number,
          number,
        ],
      }
    })

    return [...countryMarks, ...placeMarks]
  }, [countries, places, outlines])

  const activeByCode = useMemo(() => {
    const map = new Map<string, string>()
    countries.forEach((item) => map.set(item.code, item.state))
    return map
  }, [countries])

  /* Grade de meridianos e paralelos, recortada no hemisfério da frente. */
  const graticule = useMemo(() => {
    const paths: string[] = []
    const track = (points: Array<[number, number]>): void => {
      let current = ''
      points.forEach(([lon, lat]) => {
        const [x, y, z] = project(lon, lat, lon0, lat0)
        if (z > 0.02) current += `${current ? ' ' : ''}${x.toFixed(1)},${y.toFixed(1)}`
        else if (current) {
          paths.push(current)
          current = ''
        }
      })
      if (current) paths.push(current)
    }
    for (let lon = -180; lon < 180; lon += 30) {
      const points: Array<[number, number]> = []
      for (let lat = -90; lat <= 90; lat += 6) points.push([lon, lat])
      track(points)
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      const points: Array<[number, number]> = []
      for (let lon = -180; lon <= 180; lon += 6) points.push([lon, lat])
      track(points)
    }
    return paths
  }, [lon0, lat0])

  /* Continentes: cada anel é desenhado em trechos com vértices z > 0; o
     clipPath circular fecha o contorno no limbo. O preenchimento só vale para
     anéis INTEIRAMENTE no hemisfério da frente: fechar à força um anel cortado
     no limbo liga vértices de lados opostos do disco e vira uma mancha escura
     atravessando o hemisfério (a "textura riscada" do print). Anéis cortados
     ficam só com o contorno, recortado pelo clipPath. */
  const landPaths = useMemo(() => {
    if (!outlines) return []
    return outlines.map((outline) => {
      let d = ''
      let dFill = ''
      outline.path.split('|').forEach((ring) => {
        let current = ''
        let pen = false
        let allVisible = true
        ring.split(' ').forEach((point) => {
          const [lon, lat] = point.split(',').map(Number)
          const [x, y, z] = project(lon, lat, lon0, lat0)
          if (z > 0) {
            current += `${pen ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
            pen = true
          } else {
            pen = false
            allVisible = false
          }
        })
        if (!current) return
        d += `${d ? ' ' : ''}${current}`
        if (allVisible) dFill += `${dFill ? ' ' : ''}${current} Z`
      })
      return d ? { code: outline.code, d, dFill } : null
    })
  }, [outlines, lon0, lat0])

  /* Fase dos anéis: avança com o tick do rAF; reduzida quando o movimento é
     dispensável (prefers-reduced-motion) — anéis ficam estáticos, legenda
     continua valendo. */
  const ringPhaseBase = reducedMotion ? 0 : ringTick * 0.02

  if (!outlines) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center border border-line bg-paper-deep"
        aria-busy="true"
      >
        <span className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
          {failed ? TEXTS.carta.globo.error : TEXTS.carta.globo.loading}
        </span>
        {failed ? (
          <button
            type="button"
            onClick={() => void load()}
            className="ml-3 min-h-[44px] px-2 text-[10px] uppercase tracking-[0.12em] text-brass"
          >
            {TEXTS.carta.globo.retry}
          </button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="mx-auto w-full max-w-[420px]">
        <svg
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          className="block w-full touch-none select-none"
          role="img"
          aria-label={TEXTS.carta.globo.globeLabel}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <defs>
            <clipPath id="portulano-globo-clip">
              <circle cx={C} cy={C} r={R - 0.5} />
            </clipPath>
          </defs>

          {/* anéis, metade de trás (atrás da esfera) */}
          {RINGS.map((ring, index) => (
            <polygon
              key={`ring-back-${index}`}
              points={ringPath(ring.radius, ring.tilt, ringPhaseBase * ring.speed)}
              fill="none"
              stroke="hsl(var(--ink) / 0.12)"
              strokeWidth={0.7}
            />
          ))}

          {/* esfera: pergaminho, borda em tinta */}
          <circle
            cx={C}
            cy={C}
            r={R}
            fill="hsl(var(--paper))"
            stroke="hsl(var(--ink))"
            strokeWidth={1.4}
          />

          <g clipPath="url(#portulano-globo-clip)">
            {graticule.map((path, index) => (
              <polyline
                key={`grid-${index}`}
                points={path}
                fill="none"
                stroke="hsl(var(--ink) / 0.08)"
                strokeWidth={0.5}
                aria-hidden
              />
            ))}
            {landPaths.map((land) =>
              land === null ? null : (
                <path
                  key={`land-${land.code}`}
                  d={land.d}
                  fill={
                    land.dFill
                      ? activeByCode.has(land.code)
                        ? (STATE_FILL[activeByCode.get(land.code) ?? 'missing'] ?? 'none')
                        : 'none'
                      : 'none'
                  }
                  fillOpacity={0.3}
                  stroke="hsl(var(--ink) / 0.35)"
                  strokeWidth={0.5}
                />
              ),
            )}
          </g>

          {/* marcadores: só o hemisfério da frente (z > 0.08) */}
          {markers.map((marker) => {
            const [x, y, z] = project(marker.center[0], marker.center[1], lon0, lat0)
            if (z <= 0.08) return null
            const isSelected =
              marker.kind === 'country'
                ? selectedCountry === marker.code && !selectedCityId
                : selectedCityId === marker.cityId
            return (
              <g
                key={marker.key}
                className="cursor-pointer"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() =>
                  choose(
                    marker.kind,
                    marker.code,
                    marker.name,
                    marker.value,
                    marker.kind === 'place' ? marker.cityId : null,
                  )
                }
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 4.6 : 3.2}
                  fill={
                    isSelected
                      ? 'hsl(var(--brass))'
                      : hasSelection
                        ? 'hsl(var(--ink) / 0.14)'
                        : 'hsl(var(--ink) / 0.22)'
                  }
                  stroke="hsl(var(--paper))"
                  strokeWidth={1}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 7.5 : 5}
                  fill="none"
                  stroke={isSelected ? 'hsl(var(--brass))' : 'hsl(var(--ink) / 0.18)'}
                  strokeWidth={isSelected ? 1.4 : 0.8}
                  opacity={isSelected ? 1 : 0.55}
                  aria-hidden
                />
                <title>{`${marker.name} · ${marker.value}`}</title>
              </g>
            )
          })}

          {/* anéis, metade da frente, com acento em ocre */}
          {RINGS.map((ring, index) => (
            <polygon
              key={`ring-front-${index}`}
              points={ringPath(ring.radius, ring.tilt, ringPhaseBase * ring.speed)}
              fill="none"
              stroke="hsl(var(--ink) / 0.22)"
              strokeWidth={0.9}
            >
              <title>{TEXTS.carta.globo.ringNames[index]}</title>
            </polygon>
          ))}
          <circle
            cx={C + (R + 34) * Math.cos(ringPhaseBase * 0.65)}
            cy={C - (R + 34) * Math.sin(ringPhaseBase * 0.65) * Math.cos(0.18)}
            r={1.6}
            fill="hsl(var(--brass))"
            aria-hidden
          />
        </svg>
      </div>

      {/* legenda fixa e acessível dos cinco anéis */}
      <div className="border border-line bg-paper-deep px-3 py-2">
        <p className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
          {TEXTS.carta.globo.legend}
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-ink-soft">
          {hasSelection ? TEXTS.carta.globo.litHint : TEXTS.carta.globo.dimHint}
        </p>
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {TEXTS.carta.globo.ringNames.map((name, index) => (
            <li key={name} className="flex items-center gap-1.5 text-[10px] text-ink">
              <span
                aria-hidden
                className="inline-block h-2 w-2 rounded-full border border-ink"
                style={{ borderColor: `hsl(var(--ink) / ${0.9 - index * 0.15})` }}
              />
              {name}
            </li>
          ))}
        </ul>
      </div>

      {/* painel do marcador escolhido, embutido na carta */}
      {panel ? (
        <div className="border border-brass bg-paper-deep px-4 py-3" role="status">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ink-soft">
            {panel.kind === 'country'
              ? TEXTS.carta.globo.markerCountry
              : TEXTS.carta.globo.markerPlace}
          </p>
          <p className="font-serif text-lg text-ink">{panel.name}</p>
          <p className="text-xs text-ink-soft">
            {TEXTS.carta.globo.ctp}: <span className="font-numeric text-ink">{panel.value}</span>
          </p>
        </div>
      ) : null}

      {/* seleção por teclado: países e praças com dado */}
      <div>
        <label
          htmlFor="portulano-globo-picker"
          className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-ink-soft"
        >
          {TEXTS.carta.globo.pickerLabel}
        </label>
        <select
          id="portulano-globo-picker"
          value=""
          onChange={(event) => {
            const value = event.target.value
            if (!value) return
            const [kind, id] = value.split(':')
            if (kind === 'country') {
              const country = countries.find((item) => item.code === id)
              if (country)
                choose(
                  'country',
                  country.code,
                  country.name,
                  country.value ?? TEXTS.carta.globo.noValue,
                  null,
                )
            } else {
              const place = places.find((item) => item.id === id)
              if (place)
                choose(
                  'place',
                  place.code,
                  place.label,
                  place.value ?? TEXTS.carta.globo.noValue,
                  place.id,
                )
            }
          }}
          className="h-11 w-full border border-line bg-paper-deep px-3 text-sm text-ink"
        >
          <option value="">{TEXTS.carta.globo.pickerOption}</option>
          <optgroup label={TEXTS.carta.globo.groupCountries}>
            {countries.map((country) => (
              <option key={country.code} value={`country:${country.code}`}>
                {country.name} — {country.value ?? TEXTS.carta.globo.noValue}
              </option>
            ))}
          </optgroup>
          <optgroup label={TEXTS.carta.globo.groupPlaces}>
            {places.map((place) => (
              <option key={place.id} value={`place:${place.id}`}>
                {place.label} — {place.value ?? TEXTS.carta.globo.noValue}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      <p className="text-[10px] leading-relaxed text-ink-soft">{TEXTS.carta.globo.hint}</p>
    </div>
  )
}
