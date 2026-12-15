import { useEffect, useRef } from 'react'
import SHEET from '../assets/santa-space.webp'
import './Santa.css'

// Santa, passing through in December 2026 only. Outside that month nothing is
// rendered and the sprite sheet is never downloaded. (For every December, drop
// the year check.)
const inSeason = (now = new Date()) => now.getFullYear() === 2026 && now.getMonth() === 11

// The sheet: 8 frames a row, 144x128 each, shown at half size.
const COLS = 8
const ROWS = 4
const W = 72
const H = 64

const frames = (row, cols) => cols.map((col) => [row, col])
const FLY = frames(0, [0, 1, 2, 3])
const WAVE = frames(0, [4, 5, 6, 7])
const SPIN = frames(1, [0, 7, 2, 1, 5, 6, 4, 3]) // in this order his head goes round clockwise
const RIDE = frames(2, [0, 1, 2, 3, 4])
const TOSS = frames(2, [5, 6, 7])
const CARRY = frames(3, [0, 1, 0, 1])
const DROP = frames(3, [2, 6, 7, 3, 4, 5, 4, 5]) // throws the gift, then waves it goodbye

// One of these per crossing: its frames (looped), frames and pixels per second.
const TRIPS = [
  { steps: [...RIDE, ...RIDE, ...RIDE, ...TOSS], fps: 6, speed: 100 },
  { steps: [...FLY, ...FLY, ...WAVE, ...FLY, ...SPIN], fps: 7, speed: 80 },
  { steps: [...CARRY, ...CARRY, ...DROP], fps: 5, speed: 55 },
]

const rand = (min, max) => min + Math.random() * (max - min)

// Crosses the sky from left to right, behind the text, then stays away for a
// while before the next trip.
function Flight() {
  const el = useRef(null)

  useEffect(() => {
    let frame = 0
    let timer = 0
    let next = 0 // the sleigh goes first

    const depart = () => {
      const trip = TRIPS[next]
      next = (next + 1 + Math.floor(Math.random() * (TRIPS.length - 1))) % TRIPS.length // never the same twice
      const from = rand(0.12, 0.7)
      const climb = rand(-0.12, 0.12)
      let t = 0
      let last = performance.now()

      const tick = (now) => {
        // the first frame can be stamped just before `last`: never go back in time
        t += Math.max(0, Math.min(0.1, (now - last) / 1000))
        last = now
        const x = -W + t * trip.speed
        if (x > window.innerWidth) {
          el.current.style.display = 'none'
          timer = window.setTimeout(depart, rand(4000, 9000))
          return
        }
        const y = window.innerHeight * (from + climb * (x / window.innerWidth)) + Math.sin(t * 1.6) * 6
        const [row, col] = trip.steps[Math.floor(t * trip.fps) % trip.steps.length]
        Object.assign(el.current.style, {
          display: 'block',
          transform: `translate(${x}px, ${y}px)`,
          backgroundPosition: `${-col * W}px ${-row * H}px`,
        })
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    timer = window.setTimeout(depart, 800)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="santa" aria-hidden="true">
      <span
        ref={el}
        className="santa__sprite"
        style={{
          width: W,
          height: H,
          backgroundImage: `url(${SHEET})`,
          backgroundSize: `${W * COLS}px ${H * ROWS}px`,
        }}
      />
    </div>
  )
}

export default function Santa() {
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return inSeason() && !still ? <Flight /> : null
}
