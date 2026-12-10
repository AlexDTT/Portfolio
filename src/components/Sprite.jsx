import { SPRITES } from '../sprites.js'

// Relative brightness of a #rrggbb colour, 0 to 1.
const brightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Draws a sprite from src/sprites.js as crisp SVG squares.
// `px` is the size of one sprite pixel in CSS pixels. With `mono`, the sprite
// takes the current text colour and keeps its shading as opacity.
export default function Sprite({ name, px = 4, mono = false, className, title }) {
  const sprite = SPRITES[name]
  if (!sprite) return null
  const w = Math.max(...sprite.rows.map((row) => row.length))
  const h = sprite.rows.length

  return (
    <svg
      className={'sprite' + (className ? ` ${className}` : '')}
      viewBox={`0 0 ${w} ${h}`}
      width={w * px}
      height={h * px}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : 'true'}
    >
      {sprite.rows.flatMap((row, y) =>
        [...row].map((c, x) => {
          if (c === '.') return null
          const colour = sprite.palette[c]
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1.02"
              height="1.02"
              fill={mono ? 'currentColor' : colour}
              opacity={mono ? (0.3 + 0.7 * brightness(colour)).toFixed(2) : undefined}
            />
          )
        }),
      )}
    </svg>
  )
}
