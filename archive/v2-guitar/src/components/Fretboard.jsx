import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects, universityProjects, writeups } from '../data.js'
import './Fretboard.css'

// SVG geometry (viewBox 1800 x 460). A single-cutaway, Les Paul style guitar
// on its side: headstock on the left, body on the right, high e on top.
const W = 1800
const H = 460
const CY = 230
const NUT = 200
const SCALE = 760 // nut to bridge saddles (24.75" on the real thing)
const BRIDGE = NUT + SCALE
const TAIL = 1015 // stop bar, where the strings end
const BOARD_END = 756
const LABEL_X = 1260

// Real guitars space frets by the twelfth root of two.
const fretX = (n) => NUT + SCALE * (1 - 2 ** (-n / 12))
const FRET_COUNT = 22
const INLAYS = [3, 5, 7, 9, 12, 15, 17, 19, 21]

// The neck widens from the nut towards the body, and so does string spacing.
// (Both are drawn about twice as wide as real, so the strings can be picked.)
const halfNeck = (x) => 48 + (12 * (x - NUT)) / (BOARD_END - NUT)
const stringY = (i, x) => CY + (i - 2.5) * (17 + (5 * (x - NUT)) / (TAIL - NUT))
const labelY = (i) => 75 + i * 62

// Body outline, drawn from where it meets the neck (BX) in body coordinates.
const BX = 658
const pt = (x, y) => `${BX + x} ${CY + y}`
const BODY = [
  `M ${pt(0, 62)}`,
  `C ${pt(20, 64)} ${pt(45, 152)} ${pt(105, 152)}`, // upper bout, bass side
  `C ${pt(160, 154)} ${pt(185, 128)} ${pt(225, 130)}`, // waist
  `C ${pt(275, 132)} ${pt(320, 202)} ${pt(400, 202)}`, // lower bout
  `C ${pt(480, 202)} ${pt(530, 120)} ${pt(530, 0)}`,
  `C ${pt(530, -120)} ${pt(480, -202)} ${pt(400, -202)}`,
  `C ${pt(320, -202)} ${pt(275, -132)} ${pt(225, -130)}`,
  `C ${pt(185, -128)} ${pt(165, -152)} ${pt(110, -152)}`, // upper bout, treble side
  `C ${pt(60, -152)} ${pt(28, -136)} ${pt(17, -112)}`, // the horn
  `C ${pt(12, -100)} ${pt(22, -92)} ${pt(38, -94)}`,
  `C ${pt(70, -96)} ${pt(92, -84)} ${pt(100, -60)}`, // the cutaway
  `L ${pt(0, -60)} Z`,
].join(' ')
const PICKGUARD = [
  `M ${pt(135, -78)}`,
  `L ${pt(300, -78)}`,
  `C ${pt(330, -80)} ${pt(338, -104)} ${pt(312, -118)}`,
  `C ${pt(262, -140)} ${pt(172, -132)} ${pt(135, -98)} Z`,
].join(' ')
const PICKUPS = [800, 922]
const KNOBS = [
  [BX + 322, CY + 100],
  [BX + 392, CY + 92],
  [BX + 332, CY + 150],
  [BX + 402, CY + 142],
]

// The "open book" headstock, with its point in the middle.
const HEAD =
  'M 200 182 C 185 180 178 158 165 150 L 30 140 C 18 140 10 160 14 178 C 18 200 10 220 2 230 ' +
  'C 10 240 18 260 14 282 C 10 300 18 320 30 320 L 165 310 C 178 302 185 280 200 278 Z'
const TRUSS_ROD = 'M 196 214 L 160 220 C 148 222 148 238 160 240 L 196 246 Z'

const levelCount = writeups.reduce((sum, s) => sum + s.levels.length, 0)
const projectCount = projects.length + universityProjects.length

// High e on top, low E at the bottom.
const STRINGS = [
  { note: 'e', name: 'high E', freq: 329.63, width: 1.3, wound: false, to: '/#contact', title: 'Contact', sub: 'email, GitHub, LinkedIn and the CV' },
  { note: 'B', name: 'B', freq: 246.94, width: 1.8, wound: false, to: '/#about', title: 'About me', sub: 'guitar, metal, football, homelab' },
  { note: 'G', name: 'G', freq: 196.0, width: 2.4, wound: false, to: '/blog', title: 'Blog', sub: 'notes on things I take apart' },
  { note: 'D', name: 'D', freq: 146.83, width: 3.2, wound: true, to: '/writeups', title: 'Write-ups', sub: `${levelCount} Natas write-ups, OWASP-tagged` },
  { note: 'A', name: 'A', freq: 110.0, width: 3.8, wound: true, to: '/projects', title: 'Projects', sub: `${projectCount} builds, for work and university` },
  { note: 'E', name: 'low E', freq: 82.41, width: 4.6, wound: true, to: '/experience', title: 'Experience', sub: 'the low end everything rests on' },
]

// Tuner posts, three a side. The E strings use the ones nearest the nut.
const POSTS = [
  [160, 168],
  [110, 166],
  [60, 164],
  [60, 296],
  [110, 294],
  [160, 292],
]

// A trapezoid inlay between two frets, wider on the bass side.
function trapezoid(n) {
  const x0 = fretX(n - 1)
  const x1 = fretX(n)
  const mid = (x0 + x1) / 2
  const half = (x1 - x0) * 0.22
  const h = halfNeck(mid) * 0.72
  return `${mid - half},${CY - h} ${mid + half},${CY - h} ${mid + half * 1.3},${CY + h} ${mid - half * 1.3},${CY + h}`
}

let audio = null

// A plucked string, synthesised with the Karplus-Strong algorithm: a burst of
// noise fed through a short, slowly damped delay line.
function pluck(freq, distorted) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return
  audio = audio || new AudioCtx()
  if (audio.state === 'suspended') audio.resume()

  const rate = audio.sampleRate
  const seconds = distorted ? 2.2 : 1.6
  const buffer = audio.createBuffer(1, Math.floor(rate * seconds), rate)
  const out = buffer.getChannelData(0)
  const period = Math.round(rate / freq)
  const ring = Float32Array.from({ length: period }, () => Math.random() * 2 - 1)
  let index = 0
  for (let i = 0; i < out.length; i += 1) {
    const next = (index + 1) % period
    out[i] = ring[index]
    ring[index] = 0.996 * 0.5 * (ring[index] + ring[next])
    index = next
  }

  const source = audio.createBufferSource()
  source.buffer = buffer
  const gain = audio.createGain()
  gain.gain.value = distorted ? 0.25 : 0.5

  if (distorted) {
    // Overdrive: a soft-clipping curve, for the metal side of things.
    const shaper = audio.createWaveShaper()
    const k = 60
    shaper.curve = Float32Array.from({ length: 1024 }, (_, i) => {
      const x = (i / 1023) * 2 - 1
      return ((1 + k) * x) / (1 + k * Math.abs(x))
    })
    shaper.oversample = '4x'
    source.connect(shaper).connect(gain)
  } else {
    source.connect(gain)
  }
  gain.connect(audio.destination)
  source.start()
}

export default function Fretboard() {
  const [ringing, setRinging] = useState(null)
  const [distorted, setDistorted] = useState(false)
  const timer = useRef(null)

  const ring = (note) => {
    setRinging(note)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setRinging(null), 900)
  }

  const play = (string) => {
    ring(string.note)
    pluck(string.freq, distorted)
  }

  return (
    <figure className="fretboard" aria-labelledby="fretboard-caption">
      <div className="fretboard__stage">
        <svg
          className="fretboard__svg"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMinYMid meet"
          aria-hidden="true"
        >
          <defs>
            {/* cherry sunburst */}
            <radialGradient id="fretboard-burst" cx="0.62" cy="0.5" r="0.62">
              <stop offset="0" stopColor="#d8913a" />
              <stop offset="0.4" stopColor="#b54a1e" />
              <stop offset="0.72" stopColor="#701810" />
              <stop offset="1" stopColor="#260806" />
            </radialGradient>
          </defs>

          {/* body: sunburst top, cream binding, pickguard, pickups, bridge,
              stop bar, four knobs and the pickup selector */}
          <path className="fretboard__body" d={BODY} fill="url(#fretboard-burst)" />
          <path className="fretboard__guard" d={PICKGUARD} />
          {PICKUPS.map((x) => (
            <g key={x}>
              <rect className="fretboard__ring" x={x - 29} y={CY - 78} width="58" height="156" rx="7" />
              <rect className="fretboard__pickup" x={x - 21} y={CY - 70} width="42" height="140" rx="3" />
              <line className="fretboard__seam" x1={x} y1={CY - 70} x2={x} y2={CY + 70} />
              {STRINGS.map((_, i) => (
                <g key={i}>
                  <circle className="fretboard__pole" cx={x - 10} cy={stringY(i, x)} r="3.2" />
                  <circle className="fretboard__pole" cx={x + 10} cy={stringY(i, x)} r="3.2" />
                </g>
              ))}
            </g>
          ))}
          <rect className="fretboard__metal" x={BRIDGE - 6} y={CY - 66} width="12" height="132" rx="3" />
          <circle className="fretboard__metal" cx={BRIDGE} cy={CY - 72} r="6" />
          <circle className="fretboard__metal" cx={BRIDGE} cy={CY + 72} r="6" />
          <rect className="fretboard__metal" x={TAIL - 8} y={CY - 68} width="16" height="136" rx="8" />
          <circle className="fretboard__metal" cx={TAIL} cy={CY - 74} r="8" />
          <circle className="fretboard__metal" cx={TAIL} cy={CY + 74} r="8" />
          {KNOBS.map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <circle className="fretboard__knob" cx={x} cy={y} r="15" />
              <circle className="fretboard__knob-top" cx={x} cy={y} r="8" />
            </g>
          ))}
          <circle className="fretboard__ring" cx={BX + 92} cy={CY - 124} r="12" />
          <line className="fretboard__switch" x1={BX + 92} y1={CY - 124} x2={BX + 104} y2={CY - 136} />
          <circle className="fretboard__switch-tip" cx={BX + 104} cy={CY - 136} r="4.5" />

          {/* headstock with keystone tuners */}
          {POSTS.map(([x, y]) => {
            const up = y < CY
            return (
              <g key={`${x}-${y}`} className="fretboard__tuner">
                <rect className="fretboard__metal" x={x - 6} y={up ? 120 : y} width="12" height={up ? y - 120 : 340 - y} />
                <path
                  d={
                    up
                      ? `M ${x - 7} 120 L ${x + 7} 120 L ${x + 11} 96 L ${x - 11} 96 Z`
                      : `M ${x - 7} 340 L ${x + 7} 340 L ${x + 11} 364 L ${x - 11} 364 Z`
                  }
                />
              </g>
            )
          })}
          <path className="fretboard__head" d={HEAD} />
          <path className="fretboard__truss" d={TRUSS_ROD} />
          {POSTS.map(([x, y]) => (
            <circle key={`${x}-${y}`} className="fretboard__post" cx={x} cy={y} r="6" />
          ))}

          {/* neck: rosewood board, cream binding, nut, frets, trapezoid inlays */}
          <polygon
            className="fretboard__wood"
            points={`${NUT},${CY - halfNeck(NUT)} ${BOARD_END},${CY - halfNeck(BOARD_END)} ${BOARD_END},${CY + halfNeck(BOARD_END)} ${NUT},${CY + halfNeck(NUT)}`}
          />
          <line className="fretboard__binding" x1={NUT} y1={CY - halfNeck(NUT)} x2={BOARD_END} y2={CY - halfNeck(BOARD_END)} />
          <line className="fretboard__binding" x1={NUT} y1={CY + halfNeck(NUT)} x2={BOARD_END} y2={CY + halfNeck(BOARD_END)} />
          {INLAYS.map((n) => (
            <polygon key={n} className="fretboard__inlay" points={trapezoid(n)} />
          ))}
          {Array.from({ length: FRET_COUNT }, (_, i) => {
            const x = fretX(i + 1)
            return <line key={i} className="fretboard__fret" x1={x} y1={CY - halfNeck(x) + 2} x2={x} y2={CY + halfNeck(x) - 2} />
          })}
          <rect className="fretboard__nut" x={NUT - 7} y={CY - halfNeck(NUT) - 1} width="8" height={halfNeck(NUT) * 2 + 2} />

          {/* strings: from the tuner post, over the nut, to the stop bar, then a
              line out to the label */}
          {STRINGS.map((s, i) => {
            const colour = s.wound ? 'var(--wound)' : 'var(--plain)'
            const y0 = stringY(i, NUT)
            const y1 = stringY(i, TAIL)
            return (
              <g
                key={s.note}
                className={'fretboard__string' + (ringing === s.note ? ' is-ringing' : '')}
                onMouseEnter={() => ring(s.note)}
              >
                <line x1={POSTS[i][0]} y1={POSTS[i][1]} x2={NUT} y2={y0} stroke={colour} strokeWidth={s.width * 0.6} />
                <line
                  className="fretboard__vibrate"
                  x1={NUT}
                  y1={y0}
                  x2={TAIL}
                  y2={y1}
                  stroke={colour}
                  strokeWidth={s.width * 0.75}
                />
                <line className="fretboard__hit" x1={NUT} y1={y0} x2={TAIL} y2={y1} />
                <polyline
                  className="fretboard__lead"
                  points={`${TAIL + 14},${y1} ${TAIL + 60},${y1} ${LABEL_X - 14},${labelY(i)}`}
                />
                <circle cx={LABEL_X - 10} cy={labelY(i)} r="3.5" fill="var(--accent)" />
              </g>
            )
          })}
        </svg>

        <ul className="fretboard__labels">
          {STRINGS.map((s, i) => (
            <li
              key={s.note}
              style={{ '--y': `${(labelY(i) / H) * 100}%` }}
              onMouseEnter={() => ring(s.note)}
            >
              <button
                type="button"
                className="fretboard__note"
                onClick={() => play(s)}
                aria-label={`Play the ${s.name} string`}
              >
                {s.note}
              </button>
              <span>
                <Link to={s.to} className="fretboard__title">
                  {s.title}
                </Link>
                <span className="fretboard__sub">{s.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <figcaption id="fretboard-caption" className="fretboard__caption">
        <span>Pick a string. Click a note to hear it.</span>
        <button
          type="button"
          className="fretboard__drive"
          aria-pressed={distorted}
          onClick={() => setDistorted((d) => !d)}
        >
          {distorted ? 'distorted' : 'clean'}
        </button>
      </figcaption>
    </figure>
  )
}
