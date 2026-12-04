/* PORTULANO — globo ortográfico em SVG puro (sem three.js, sem d3). Projeção
   ortográfica própria; o globo gira sozinho devagar, pausa quando o usuário
   arrasta e retoma após 3 s. Marcadores no hemisfério de trás ficam ocultos;
   os da frente são clicáveis e falam com a seleção da carta. Ativos ficam
   foscos (apagados) enquanto nenhuma camada está selecionada e se acendem
   (marcação em ocre) quando a praça/jurisdição correspondente é selecionada.
   Cinco camadas concêntricas girando representam as cinco dimensões do custo:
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
  /** anéis de geometria reamostrados: sequência plana lon,lat,lon,lat … (lon contínuo) */
  rings: number[][]
  center: [number, number]
  /** vetor unitário médio do país — teste barato de hemisfério por frame */
  cx: number
  cy: number
  cz: number
  /** seno do raio angular do país em torno do centro médio */
  sinRad: number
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

/* Distância (graus) de arco máximo entre dois pontos na esfera. */
const greatCircleDeg = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const p1 = lat1 * DEG
  const p2 = lat2 * DEG
  const dl = (lon2 - lon1) * DEG
  const cosD = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl)
  return Math.acos(Math.max(-1, Math.min(1, cosD))) / DEG
}

/* Reamostragem dos anéis de geometria: em vez de ligar vértices com cordas retas no espaço
   projetado (que cortam o disco e viram manchas escuras — Rússia, Canadá e
   Fiji cruzam o antimeridiano), cada segmento é subdividido em passos de no
   máximo SAMPLE_STEP graus de arco, com a longitude mantida contínua (sem
   salto de 360° no antimeridiano). A interpolação linear em lon/lat permanece
   na superfície da esfera, então cada ponto amostrado tem z válido. */
const SAMPLE_STEP = 4

const resampleRing = (ring: number[][]): number[] => {
  const out: number[] = []
  let prevLon = ring[0][0]
  let prevLat = ring[0][1]
  out.push(prevLon, prevLat)
  for (let i = 1; i < ring.length; i += 1) {
    let lon = ring[i][0]
    const lat = ring[i][1]
    while (lon - prevLon > 180) lon -= 360
    while (lon - prevLon < -180) lon += 360
    const total = greatCircleDeg(prevLat, prevLon, lat, lon)
    const steps = Math.max(1, Math.ceil(total / SAMPLE_STEP))
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps
      out.push(prevLon + (lon - prevLon) * t, prevLat + (lat - prevLat) * t)
    }
    prevLon = lon
    prevLat = lat
  }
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
      const rings = ringsRaw.filter((ring) => ring.length >= 4).map(resampleRing)
      if (rings.length === 0) return null
      /* Vetor médio dos pontos e raio angular: permite pular no render os
         países inteiramente no hemisfério de trás sem projetar nada. */
      let sx = 0
      let sy = 0
      let sz = 0
      let count = 0
      rings.forEach((ring) => {
        for (let i = 0; i < ring.length; i += 2) {
          const phi = ring[i + 1] * DEG
          const lambda = ring[i] * DEG
          const cosPhi = Math.cos(phi)
          sx += cosPhi * Math.cos(lambda)
          sy += cosPhi * Math.sin(lambda)
          sz += Math.sin(phi)
          count += 1
        }
      })
      const length = Math.hypot(sx, sy, sz) || 1
      const cx = sx / length
      const cy = sy / length
      const cz = sz / length
      let minDot = 1
      rings.forEach((ring) => {
        for (let i = 0; i < ring.length; i += 2) {
          const phi = ring[i + 1] * DEG
          const lambda = ring[i] * DEG
          const cosPhi = Math.cos(phi)
          const dot =
            cosPhi * Math.cos(lambda) * cx + cosPhi * Math.sin(lambda) * cy + Math.sin(phi) * cz
          if (dot < minDot) minDot = dot
        }
      })
      return {
        code: raw.toUpperCase(),
        rings,
        center: [props.LABEL_X ?? 0, props.LABEL_Y ?? 0] as [number, number],
        cx,
        cy,
        cz,
        sinRad: Math.sqrt(Math.max(0, 1 - minDot * minDot)),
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
  /** True quando alguma camada/nível da carta está selecionado — acende os ativos. */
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

/* Raio e inclinação fixos de cada anel da rosa dos ventos girante; velocidades
   diferentes entre si dão profundidade. */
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

  /* Os anéis da rosa dos ventos giram mesmo quando o globo está pausado — fase própria. */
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

  /* Continentes: anéis de geometria reamostrados (passos de ≤ 4° de arco) são
     desenhados como segmentos de polilinha com todos os vértices no hemisfério
     da frente; o clipPath circular fecha o contorno no limbo. O preenchimento
     só vale para anéis INTEIRAMENTE no hemisfério da frente — testado por PONTO
     AMOSTRADO, não só pelos vértices originais: com cordas longas, um anel de
     geometria cujos vértices passam no teste z > 0 ainda podia cruzar o limbo
     e virar mancha escura (a "textura riscada" do print, que piorava ao
     arrastar). Anéis cortados ficam só com o contorno, recortado pelo clipPath. */
  const landPaths = useMemo(() => {
    if (!outlines) return []
    const sinLat0 = Math.sin(lat0 * DEG)
    const cosLat0 = Math.cos(lat0 * DEG)
    return outlines
      .map((outline) => {
        /* Hemisfério de trás inteiro: nada é projetado nem desenhado. O teste
           compara o vetor unitário médio do país (cartesiano) com a direção do
           centro da vista; cos(90° + raio) = −sen(raio) dá o limiar exato. */
        const phi0 = lat0 * DEG
        const lambda0 = lon0 * DEG
        const dot =
          outline.cx * (Math.cos(phi0) * Math.cos(lambda0)) +
          outline.cy * (Math.cos(phi0) * Math.sin(lambda0)) +
          outline.cz * Math.sin(phi0)
        if (dot < -(outline.sinRad + 0.02)) return null
        let d = ''
        let dFill = ''
        outline.rings.forEach((ring) => {
          let current = ''
          let pen = false
          let allVisible = true
          for (let i = 0; i < ring.length; i += 2) {
            const phi = ring[i + 1] * DEG
            const lambda = (ring[i] - lon0) * DEG
            const cosPhi = Math.cos(phi)
            const sinPhi = Math.sin(phi)
            const z = sinLat0 * sinPhi + cosLat0 * cosPhi * Math.cos(lambda)
            if (z > 0) {
              const x = C + R * cosPhi * Math.sin(lambda)
              const y = C - R * (cosLat0 * sinPhi - sinLat0 * cosPhi * Math.cos(lambda))
              current += `${pen ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
              pen = true
            } else {
              pen = false
              allVisible = false
            }
          }
          if (!current) return
          d += `${d ? ' ' : ''}${current}`
          if (allVisible) dFill += `${dFill ? ' ' : ''}${current} Z`
        })
        return d ? { code: outline.code, d, dFill } : null
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
  }, [outlines, lon0, lat0])

  /* Fase dos anéis da rosa dos ventos: avança com o tick do rAF; reduzida quando
     o movimento é dispensável (prefers-reduced-motion) — ficam estáticos, e a
     legenda continua valendo. */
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

          {/* anéis da rosa dos ventos, metade de trás (atrás da esfera) */}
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

          {/* anéis da rosa dos ventos, metade da frente, com acento em ocre */}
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

      {/* legenda fixa e acessível das cinco camadas de custo */}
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
