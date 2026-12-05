/* PORTULANO — bússola da home: a logomarca girando sobre fundo transparente.
   Gira e pausa ao interagir: o passe do ponteiro pausa, o clique alterna a pausa.
   Atrás da bússola, um fundo gira bem devagar — e congela sob prefers-reduced-motion.

   FUNDO ALTERNÁVEL (para reversão fácil): o padrão é o GLOBO COLORIDO
   (GlobeBackdrop, 340px, semitransparente, com o conjunto deslocado à
   esquerda). A versão anterior, o mapa-múndi em traço fino (WorldBackdrop,
   184px), continua
   disponível pela URL: /?fundo=linhas. Para REVERTER o padrão ao mapa de
   linhas, troque DEFAULT_BACKDROP para 'linhas' — uma linha, abaixo. */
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
/* Contêiner do globo: um quadrado de GLOBE_SIZE_PX (largura e altura pelo
   aspect-square), limitado à largura disponível (max-w-full). Assim, no celular
   (ex.: 390px) o quadrado encolhe junto com a coluna e nunca estoura a tela; e a
   bússola, centrada no mesmo contêiner, fica no centro do globo. O quadrado
   ocupa seu próprio espaço no fluxo, então nenhum texto o sobrepõe.
   Desktop (≥768px): o contêiner fica em 340px e deslocado 40px à esquerda
   (md:-translate-x-[40px]) — os dois (bússola e globo) saem juntos. */
const GLOBE_BOX_GLOBO =
  'relative mx-auto flex shrink-0 aspect-square max-w-full items-center justify-center md:mx-0 md:-translate-x-[40px]'
const GLOBE_SVG_CLASS = 'h-full w-full'
const BOX_LINHAS = 'relative flex shrink-0 items-center justify-center'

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
      className={backdropPreference === 'globo' ? GLOBE_BOX_GLOBO : BOX_LINHAS}
      style={backdropPreference === 'globo' ? { width: GLOBE_SIZE_PX } : undefined}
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
          className={
            backdropPreference === 'globo'
              ? 'flex h-full w-full items-center justify-center motion-reduce:transform-none'
              : 'flex items-center justify-center motion-reduce:transform-none'
          }
        >
          {backdropPreference === 'linhas' ? (
            <WorldBackdrop className="h-[184px] w-[184px]" />
          ) : (
            /* O globo gira sozinho, por projeção (não por transform CSS, que
               giraria também a luz e o terminador). Pausa junto com a bússola. */
            <GlobeBackdrop
              className={GLOBE_SVG_CLASS}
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
