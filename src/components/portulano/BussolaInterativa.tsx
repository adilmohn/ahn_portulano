/* PORTULANO — bússola da home: a logomarca girando sobre fundo transparente.
   Gira e pausa ao interagir: o passe do ponteiro pausa, o clique alterna a pausa.
   Atrás da bússola, um mapa-múndi em traço fino (SVG inline) gira bem devagar,
   como uma carta náutica ao fundo — e congela sob prefers-reduced-motion. */
import { useRef, useState } from 'react'
import PortulanoMark from '@/components/portulano/PortulanoMark'
import { TEXTS } from '@/lib/portulano/constants'
import { prefersReducedMotion, useFrameLoop } from '@/lib/portulano/useFrameLoop'
import WorldBackdrop from '@/components/portulano/WorldBackdrop'

const DEGREES_PER_SECOND = 14
/** O mapa de fundo gira muito mais devagar que a bússola. */
const BACKDROP_DEGREES_PER_SECOND = 1.2

export default function BussolaInterativa() {
  const [pressed, setPressed] = useState<boolean>(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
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
    <div className="relative flex shrink-0 items-center justify-center">
      {/* Fundo: mapa-múndi em traço fino, bem suave, sem nunca sobrepor a bússola */}
      <span
        ref={backdrop}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center motion-reduce:transform-none"
      >
        <WorldBackdrop className="h-[280px] w-[280px] md:h-[340px] md:w-[340px]" />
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
