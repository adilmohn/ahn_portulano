/* PORTULANO — fundo da bússola na home: um globo terrestre colorido
   (alternativa ao mapa em traço fino do WorldBackdrop). O globo é uma esfera
   ortográfica com oceano azul e continentes verdes/creme, evocando uma foto
   de satélite: o centro é mais claro (a luz vem da frente) e a borda escurece
   num leve terminador. Fica SEMITRANSPARENTE (GLOBE_OPACITY, abaixo) e MAIOR
   que a bússola (o tamanho, GLOBE_SIZE_PX, vem de BussolaInterativa) — a
   moldura da marca continua intocada, por cima.

   GIRO: a projeção ortográfica gira de verdade — a longitude central (lon0)
   avança devagar (GIRAR_GRAUS_POR_SEGUNDO, vindo de BussolaInterativa) e os
   continentes são reprojetados a cada quadro, direto no atributo d dos
   <path> (refs, sem re-render do React). O oceano, a luz e o terminador são
   estáticos: girar é da geografia, não da iluminação. A pausa (hover/clique)
   e o prefers-reduced-motion chegam pela prop "girando".
   Componente puramente decorativo: aria-hidden e sem interação.

   CORES: as paletas do oceano e dos continentes são tokens de tema em
   src/main.css (--globe-ocean-*, --globe-land-*, --globe-shade-ink) — o tema
   escuro usa tons mais claros para o globo não se apagar no fundo.

   CALIBRAGEM: o único valor de opacidade do globo é GLOBE_OPACITY, aqui. */
import type { CSSProperties } from 'react'
import { useEffect, useRef } from 'react'
import { CONTINENTS } from '@/components/portulano/WorldBackdrop'
import { useFrameLoop } from '@/lib/portulano/useFrameLoop'

interface GlobeBackdropProps {
  className?: string
  /** Tamanho do globo (width/height, via BussolaInterativa). */
  style?: CSSProperties
  /** false enquanto o globo gira; true pausa (hover/clique/reduced-motion). */
  girando?: boolean
  /** Velocidade do giro, em graus de longitude por segundo. */
  grausPorSegundo?: number
}

/** Opacidade do globo de fundo — presente nos dois temas sem competir com a
    bússola (v0.0.36: subiu de 0,17 para deixar oceano e continentes legíveis
    no tema escuro). ÚNICO lugar onde a opacidade é calibrada. */
const GLOBE_OPACITY = 0.3

/* Projeção ortográfica de um ponto (longitude, latitude) para o plano. O
   hemisfério visível é o centrado em (lon0, lat0); pontos no hemisfério
   oculto (cosc < 0) não são projetados. Coordenadas no viewBox 0…100,
   centro (50, 50), raio 50 — o globo preenche o viewBox inteiro. */
const GLOBE_RADIUS = 50

const projectOrthographic = (
  lon: number,
  lat: number,
  lon0: number,
  lat0: number,
): [number, number] | null => {
  const lambda = ((lon - lon0) * Math.PI) / 180
  const phi = (lat * Math.PI) / 180
  const phi0 = (lat0 * Math.PI) / 180
  const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lambda)
  if (cosC < 0) return null
  const x = GLOBE_RADIUS * Math.cos(phi) * Math.sin(lambda)
  const y =
    GLOBE_RADIUS *
    (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lambda))
  return [50 + x, 50 - y]
}

/* Fecha um contorno ortográfico. Quando a costa cruza o limbo (a borda da
   esfera), os pontos projetados pulam de um lado para o outro; segmentos que
   atravessam mais da metade do diâmetro são fechados ao longo da borda com um
   arco, em vez de um corte reto pelo meio do continente. */
const toOrthoPath = (contour: [number, number][], lon0: number, lat0: number): string => {
  const points: [number, number][] = []
  for (const [lon, lat] of contour) {
    const point = projectOrthographic(lon, lat, lon0, lat0)
    if (point) points.push(point)
  }
  if (points.length < 2) return ''
  const segments: [number, number][][] = [[points[0]]]
  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1]
    const current = points[i]
    const jump = Math.hypot(current[0] - previous[0], current[1] - previous[1])
    if (jump > GLOBE_RADIUS) {
      segments.push([current])
    } else {
      segments[segments.length - 1].push(current)
    }
  }
  const last = segments[segments.length - 1]
  if (segments.length > 1 && segments[0][0] && last[0]) {
    const first = segments[0][0]
    const lastStart = last[0]
    if (Math.hypot(first[0] - lastStart[0], first[1] - lastStart[1]) <= GLOBE_RADIUS) {
      last.push(...segments.shift()!)
    }
  }
  let d = ''
  for (const segment of segments) {
    if (segment.length < 2) continue
    d += `M ${segment[0][0].toFixed(1)} ${segment[0][1].toFixed(1)}`
    for (let i = 1; i < segment.length; i += 1) {
      d += ` L ${segment[i][0].toFixed(1)} ${segment[i][1].toFixed(1)}`
    }
    d += ' Z '
  }
  return d.trim()
}

/* O giro é só de longitude (a Terra girando sobre o eixo); a inclinação
   (lat0) fica fixa, mostrando o hemisfério norte levemente de cima. */
const LAT0 = 10
const LONGITUDE_INICIAL = -30 // começa no Atlântico (Américas + Europa/África)

export default function GlobeBackdrop({
  className,
  style,
  girando = true,
  grausPorSegundo = 1.2,
}: GlobeBackdropProps) {
  const longitude = useRef(LONGITUDE_INICIAL)
  const paths = useRef<(SVGPathElement | null)[]>([])

  /* useFrameLoop pausa quando o primeiro argumento é true: girando=false ⇒ pausa */
  useFrameLoop(!girando, (seconds) => {
    longitude.current = (longitude.current + grausPorSegundo * seconds) % 360
    const lon0 = longitude.current
    CONTINENTS.forEach((contour, index) => {
      const element = paths.current[index]
      if (element) element.setAttribute('d', toOrthoPath(contour, lon0, LAT0))
    })
  })

  /* O laço não roda quando pausado: se o globo nasce pausado (reduced-motion),
     garante os caminhos da longitude inicial — sem efeito, é idempotente. */
  useEffect(() => {
    if (girando) return
    CONTINENTS.forEach((contour, index) => {
      const element = paths.current[index]
      if (element) element.setAttribute('d', toOrthoPath(contour, longitude.current, LAT0))
    })
  }, [girando])

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ ...style, opacity: GLOBE_OPACITY }}
    >
      <defs>
        {/* Oceano: radial do centro (claro, iluminado) para a borda (terminador).
            As cores vêm de tokens de tema (main.css): o tema escuro usa tons
            mais claros para o globo não se confundir com o fundo. */}
        <radialGradient id="globe-ocean" cx="38%" cy="34%" r="75%">
          <stop offset="0%" className="fill-globe-ocean-light" />
          <stop offset="55%" className="fill-globe-ocean" />
          <stop offset="100%" className="fill-globe-ocean-deep" />
        </radialGradient>
        {/* Sombra esférica: escurece só a borda, por cima de tudo (token de
            tema --globe-shade-ink, main.css) */}
        <radialGradient id="globe-shade" cx="50%" cy="50%" r="50%">
          <stop offset="72%" className="fill-globe-shade-0" />
          <stop offset="94%" className="fill-globe-shade-35" />
          <stop offset="100%" className="fill-globe-shade-55" />
        </radialGradient>
        {/* Brilho especular sutil, deslocado para cima/esquerda */}
        <radialGradient id="globe-glint" cx="34%" cy="28%" r="40%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.4)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
        </radialGradient>
        {/* Nunca passar do círculo do globo */}
        <clipPath id="globe-clip">
          <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} />
        </clipPath>
      </defs>

      {/* Oceano: a esfera inteira */}
      <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} fill="url(#globe-ocean)" />

      {/* Continentes: preenchidos com verdes e creme variados; um <path> fixo
          por contorno, cujo "d" é reprojetado a cada quadro pelo laço */}
      <g clipPath="url(#globe-clip)">
        {CONTINENTS.map((contour, contourIndex) => (
          <path
            key={contourIndex}
            ref={(element) => {
              paths.current[contourIndex] = element
            }}
            d={toOrthoPath(contour, LONGITUDE_INICIAL, LAT0)}
            fill={LAND_TONES[contourIndex % LAND_TONES.length]}
          />
        ))}
      </g>

      {/* Luz e terminador, por cima dos continentes */}
      <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} fill="url(#globe-glint)" />
      <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} fill="url(#globe-shade)" />
    </svg>
  )
}

/* Paleta dos continentes: classes que resolvem para os tokens de tema de
   main.css (--globe-land-1…4) — verdes e creme/ocre no claro, versões mais
   claras no escuro. */
const LAND_TONES = [
  'fill-globe-land-1', // verde vegetação
  'fill-globe-land-2', // creme/deserto
  'fill-globe-land-3', // verde escuro
  'fill-globe-land-4', // ocre claro
]
