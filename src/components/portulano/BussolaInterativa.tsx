/* PORTULANO — bússola da home: a logomarca girando sobre fundo transparente.
   Gira e pausa ao interagir: o passe do ponteiro pausa, o clique alterna a pausa.
   Atrás da bússola, um fundo gira bem devagar — e congela sob prefers-reduced-motion.

   FUNDO ALTERNÁVEL (para reversão fácil): o padrão é o GLOBO COLORIDO
   (GlobeBackdrop, 340px, semitransparente, com o conjunto deslocado à
   esquerda). A versão anterior, o mapa-múndi em traço fino (WorldBackdrop,
   184px), continua
   disponível pela URL: /?fundo=linhas. Para REVERTER o padrão ao mapa de
   linhas, troque DEFAULT_BACKDROP para 'linhas' — uma linha, abaixo. */
import type { CSSProperties } from 'react'
import { useRef, useState } from 'react'
import PortulanoMark from '@/components/portulano/PortulanoMark'
import { TEXTS } from '@/lib/portulano/constants'
import { prefersReducedMotion, useFrameLoop } from '@/lib/portulano/useFrameLoop'
import WorldBackdrop from '@/components/portulano/WorldBackdrop'
import GlobeBackdrop from '@/components/portulano/GlobeBackdrop'

const DEGREES_PER_SECOND = 14
/** O fundo de linhas gira muito mais devagar que a bússola. O GLOBO COLORIDO
    gira por conta própria (projeção ortográfica em GlobeBackdrop), na mesma
    velocidade de 1,2°/s. */
const BACKDROP_DEGREES_PER_SECOND = 1.2

/** Fundo mostrado por padrão: 'globo' (colorido) ou 'linhas' (traço fino).
    REVERSÃO: mudar este valor para 'linhas' restaura a versão anterior. */
const DEFAULT_BACKDROP: 'globo' | 'linhas' = 'globo'

/** Tamanho do globo de fundo (px). Maior que a bússola de 168px, mas sem
    estourar a área da home (v0.0.38: 440 → 340, a pedido do usuário). Calibragem
    em um só lugar; a opacidade fica no GlobeBackdrop. Em telas menores que o
    globo, ele encolhe para caber (a bússola não muda). */
const GLOBE_SIZE_PX = 340
/** Deslocamento do CONJUNTO (bússola + globo) para a esquerda (px), para não
    cobrir o texto do hero. Fica no contêiner EXTERNO, que não gira: bússola e
    globo se movem juntos e continuam centrados um no outro (v0.0.41 — antes o
    deslocamento era só do globo e a bússola ficava fora de centro). */
const GLOBE_SHIFT_LEFT_PX = 40
const GLOBE_SIZE: CSSProperties = {
  width: `min(${GLOBE_SIZE_PX}px, 100vmin - 48px)`,
  height: `min(${GLOBE_SIZE_PX}px, 100vmin - 48px)`,
}
const GLOBE_SHIFT: CSSProperties = { translate: `-${GLOBE_SHIFT_LEFT_PX}px 0` }

const readBackdropPreference = (): 'globo' | 'linhas' => {
  if (typeof window === 'undefined') return DEFAULT_BACKDROP
  return new URLSearchParams(window.location.search).get('fundo') === 'linhas'
    ? 'linhas'
    : DEFAULT_BACKDROP
}

export default function BussolaInterativa() {
  const [pressed, setPressed] = useState<boolean>(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const [backdropPreference] = useState(readBackdropPreference)
  const angle = useRef(0)
  const backdropAngle = useRef(0)
  const spinner = useRef<HTMLSpanElement>(null)
  const backdrop = useRef<HTMLSpanElement>(null)
  const paused = pressed || hovered

  useFrameLoop(paused, (seconds) => {
    angle.current = (angle.current + DEGREES_PER_SECOND * seconds) % 360
    if (spinner.current) spinner.current.style.transform = `rotate(${angle.current}deg)`
    backdropAngle.current = (backdropAngle.current + BACKDROP_DEGREES_PER_SECOND * seconds) % 360
    if (backdrop.current) backdrop.current.style.transform = `rotate(${backdropAngle.current}deg)`
  })

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={backdropPreference === 'globo' ? GLOBE_SHIFT : undefined}
    >
      {/* Fundo: globo colorido semitransparente (padrão) ou mapa de linhas
          (?fundo=linhas) — sempre ATRÁS da bússola, que não é tapada. O
          deslocamento à esquerda fica neste contêiner: bússola e globo
          saem juntos, e a rosa dos ventos continua no centro do globo. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span
          ref={backdrop}
          className="flex items-center justify-center motion-reduce:transform-none"
        >
          {backdropPreference === 'linhas' ? (
            <WorldBackdrop className="h-[184px] w-[184px]" />
          ) : (
            /* O globo gira sozinho, por projeção (não por transform CSS, que
               giraria também a luz e o terminador). Pausa junto com a bússola. */
            <GlobeBackdrop
              className="shrink-0"
              style={GLOBE_SIZE}
              girando={!paused}
              grausPorSegundo={BACKDROP_DEGREES_PER_SECOND}
            />
          )}
        </span>
      </span>

      <button
        type="button"
        onClick={() => setPressed((value) => !value)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        aria-label={pressed ? TEXTS.home.compassPlay : TEXTS.home.compassPause}
        className="relative z-10 flex items-center justify-center rounded-full bg-transparent p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
      >
        <span ref={spinner} className="block will-change-transform">
          <PortulanoMark size={168} variant="light" />
        </span>
      </button>
    </div>
  )
}
