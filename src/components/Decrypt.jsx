import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+/<=>?@'
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Shows `text` as if it were being decrypted: scrambled characters settle into
// place from left to right. Screen readers always get the plain text.
export default function Decrypt({ text, from, run = true, duration = 900, onDone }) {
  const scramble = (source) =>
    [...text].map((ch, i) => (ch === ' ' ? ' ' : source?.[i] ?? randomGlyph())).join('')
  const animate = run && !prefersReducedMotion()
  const [shown, setShown] = useState(() => (animate ? scramble(from) : text))

  useEffect(() => {
    if (!animate) {
      setShown(text)
      onDone?.()
      return undefined
    }
    const start = performance.now()
    let frame
    const tick = (now) => {
      const settled = Math.floor(((now - start) / duration) * text.length)
      setShown(
        [...text]
          .map((ch, i) => (i < settled || ch === ' ' ? ch : randomGlyph()))
          .join('')
      )
      if (settled < text.length) {
        frame = requestAnimationFrame(tick)
      } else {
        setShown(text)
        onDone?.()
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animate])

  return (
    <span>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}
