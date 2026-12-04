/* PORTULANO — bússola da home: a logomarca girando sobre fundo transparente.
   Gira e pausa ao interagir: o passe do ponteiro pausa, o clique alterna a pausa. */
import { useRef, useState } from 'react'
import PortulanoMark from '@/components/portulano/PortulanoMark'
import { TEXTS } from '@/lib/portulano/constants'
import { prefersReducedMotion, useFrameLoop } from '@/lib/portulano/useFrameLoop'

const DEGREES_PER_SECOND = 14

export default function BussolaInterativa() {
  const [pressed, setPressed] = useState<boolean>(prefersReducedMotion)
  const [hovered, setHovered] = useState(false)
  const angle = useRef(0)
  const spinner = useRef<HTMLSpanElement>(null)
  const paused = pressed || hovered

  useFrameLoop(paused, (seconds) => {
    angle.current = (angle.current + DEGREES_PER_SECOND * seconds) % 360
    if (spinner.current) spinner.current.style.transform = `rotate(${angle.current}deg)`
  })

  return (
    <button
      type="button"
      onClick={() => setPressed((value) => !value)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      aria-label={pressed ? TEXTS.home.compassPlay : TEXTS.home.compassPause}
      className="flex shrink-0 items-center justify-center rounded-full bg-transparent p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass"
    >
      <span ref={spinner} className="block will-change-transform">
        <PortulanoMark size={168} variant="light" />
      </span>
    </button>
  )
}
