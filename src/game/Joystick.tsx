import { useRef, useState } from 'react'
import { input } from './input'

/** On-screen stick for touch devices. */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const R = 44
  const move = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect()
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy)
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R }
    setKnob({ x: dx, y: dy })
    input.stick.x = dx / R; input.stick.y = dy / R
  }
  const end = () => { setKnob({ x: 0, y: 0 }); input.stick.x = 0; input.stick.y = 0 }
  return (
    <div ref={base} role="presentation" className="bg-card/70 relative size-32 touch-none rounded-full border-2 backdrop-blur"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') move(e) }} onPointerUp={end} onPointerCancel={end}>
      <div className="bg-primary absolute top-1/2 left-1/2 size-14 rounded-full shadow-lg" style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }} />
    </div>
  )
}
