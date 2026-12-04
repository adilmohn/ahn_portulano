/* PORTULANO — laço de animação por quadro, pausável (bússola e faixa de perguntas).
   Respeita prefers-reduced-motion: quem reduz movimento começa com a animação pausada. */
import { useEffect, useRef } from 'react'

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useFrameLoop(paused: boolean, onFrame: (seconds: number) => void): void {
  const callback = useRef(onFrame)

  useEffect(() => {
    callback.current = onFrame
  })

  useEffect(() => {
    if (paused) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const seconds = Math.min(now - last, 64) / 1000
      last = now
      callback.current(seconds)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [paused])
}
