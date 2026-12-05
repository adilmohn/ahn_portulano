/* PORTULANO — fundo da bússola na home: um globo terrestre colorido
   (alternativa ao mapa em traço fino do WorldBackdrop). O globo é uma esfera
   ortográfica com oceano azul e continentes verdes/creme, evocando uma foto
   de satélite: o centro é mais claro (a luz vem da frente) e a borda escurece
   num leve terminador. Fica SEMITRANSPARENTE (opacidade 0,17) e MAIOR que a
   bússola — a moldura da marca continua intocada, por cima — e gira devagar
   no mesmo laço da bússola. Sob prefers-reduced-motion, o giro para.
   Componente puramente decorativo: aria-hidden e sem interação. */
import { CONTINENTS } from '@/components/portulano/WorldBackdrop'

interface GlobeBackdropProps {
  className?: string
}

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

/* Um globo por vez: 1 → Atlântico (Américas + Europa/África), 2 → Pacífico/
   Índico (Ásia, Austrália e oceano). Girando, o hemisfério alterna sozinho. */
const GLOBE_VIEWS: [lon0: number, lat0: number][] = [
  [-30, 10],
  [100, 10],
]

export default function GlobeBackdrop({ className }: GlobeBackdropProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ opacity: 0.17 }}
    >
      <defs>
        {/* Oceano: radial do centro (claro, iluminado) para a borda (terminador) */}
        <radialGradient id="globe-ocean" cx="38%" cy="34%" r="75%">
          <stop offset="0%" stopColor="#4d9bd8" />
          <stop offset="55%" stopColor="#2f7ec2" />
          <stop offset="100%" stopColor="#0e4d84" />
        </radialGradient>
        {/* Sombra esférica: escurece só a borda, por cima de tudo */}
        <radialGradient id="globe-shade" cx="50%" cy="50%" r="50%">
          <stop offset="72%" stopColor="rgba(10, 30, 55, 0)" />
          <stop offset="94%" stopColor="rgba(10, 30, 55, 0.35)" />
          <stop offset="100%" stopColor="rgba(10, 30, 55, 0.55)" />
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

      {/* Continentes: preenchidos com verdes e creme variados, agrupados por
          vista ortográfica — só o hemisfério visível de cada uma é desenhado */}
      <g clipPath="url(#globe-clip)">
        {GLOBE_VIEWS.map(([lon0, lat0], viewIndex) => (
          <g key={viewIndex}>
            {CONTINENTS.map((contour, contourIndex) => {
              const d = toOrthoPath(contour, lon0, lat0)
              if (!d) return null
              const palette = LAND_TONES[contourIndex % LAND_TONES.length]
              return <path key={contourIndex} d={d} fill={palette} />
            })}
          </g>
        ))}
      </g>

      {/* Luz e terminador, por cima dos continentes */}
      <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} fill="url(#globe-glint)" />
      <circle cx="50" cy="50" r={GLOBE_RADIUS - 0.2} fill="url(#globe-shade)" />
    </svg>
  )
}

/* Paleta dos continentes: verdes e creme/ocre alternados, como na referência
   fotorrealista (vegetação e deserto). As duas primeiras linhas são os tons
   dominantes; as demais variam para não ficar chapado. */
const LAND_TONES = [
  '#7ca85c', // verde vegetação
  '#c9b282', // creme/deserto
  '#5f8f4a', // verde escuro
  '#b89a63', // ocre claro
]
