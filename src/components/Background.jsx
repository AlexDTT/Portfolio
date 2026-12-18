import { useEffect, useRef, useState } from 'react'
import SpaceFlint from './Flint.jsx'
import Santa from './Santa.jsx'
import { gargantua } from './gargantua.js'
import './Background.css'

// The page background: a nod to Project Hail Mary, drawn on one canvas at a
// third of the screen resolution and scaled up, so everything is crisp pixels.
//  - a starfield drifting slowly to the left
//  - Gargantua (the black hole from Interstellar) on the left: a thin bright
//    disk across it and the lensed halo over and under it
//  - Tau Ceti, top right, with a flickering corona
//  - the Petrova line: Astrophage migrating along a curve between Tau Ceti and
//    the planet Adrian
// The padlock from the logo hides in the stars as a constellation (top left).
// Gargantua doubles as a 'blackhole route': hovering it shows the route, and
// stars behind it are lensed into short arcs.
// The mouse is an infrared source: Astrophage nearby leave the line and swarm
// to it, then drift back. A click on empty space releases a burst of light.
// Everything is an original pixel drawing. CSS fades the middle of the canvas out so the text stays easy to read.

const SCALE = 3 // CSS pixels per canvas pixel
const FPS = 30

const C = {
  star: [201, 198, 224],
  sunCore: [255, 248, 222],
  sun: [255, 214, 128],
  sunEdge: [226, 150, 72],
  astro: [155, 123, 255],
  astroHot: [214, 200, 255],
  adrian: [70, 132, 150],
  adrianCloud: [150, 196, 198],
  adrianNight: [12, 20, 34],
  adrianDark: [32, 60, 88],
  air: [62, 230, 210],
  white: [233, 230, 242],
  accent: [77, 141, 255],
  steel: [74, 79, 110],
  diskHot: [255, 242, 214],
  diskWarm: [255, 196, 118],
  diskCool: [236, 128, 56],
  diskDeep: [150, 62, 22],
  hole: [4, 3, 8],
}
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`
const rand = (min, max) => min + Math.random() * (max - min)

// Clicks on these belong to the page, not to the background.
const INTERACTIVE = '.spaceflint, a, button, input, textarea, select, summary, label, img, video, iframe, pre, code'

// The padlock constellation, in its own units (scaled when drawn). The body
// is a box with a star for the keyhole; the shackle is closed.
const LOCK_BODY = [
  [0, 10],
  [12, 10],
  [12, 20],
  [0, 20],
]
const LOCK_KEYHOLE = [6, 14.5]
const LOCK_SHACKLE = [
  [3, 10],
  [3, 5],
  [6, 2],
  [9, 5],
  [9, 10],
]

function dottedLine(ctx, ax, ay, bx, by) {
  const steps = Math.max(1, Math.floor(Math.hypot(bx - ax, by - ay) / 2))
  for (let i = 1; i < steps; i += 1) {
    ctx.fillRect(Math.round(ax + ((bx - ax) * i) / steps), Math.round(ay + ((by - ay) * i) / steps), 1, 1)
  }
}

function drawLock(ctx, lock, t) {
  const { x, y, s } = lock
  const P = ([px, py]) => [x + px * s, y + py * s]
  const shackle = LOCK_SHACKLE.map(P)
  ctx.fillStyle = rgba(C.steel, 0.55)
  const body = LOCK_BODY.map(P)
  body.forEach((a, i) => dottedLine(ctx, ...a, ...body[(i + 1) % body.length]))
  for (let i = 0; i < shackle.length - 1; i += 1) dottedLine(ctx, ...shackle[i], ...shackle[i + 1])
  // the stars themselves, twinkling
  const stars = [...body, P(LOCK_KEYHOLE), ...shackle.slice(1, 4)]
  stars.forEach(([sx, sy], i) => {
    const twinkle = 0.65 + 0.35 * Math.sin(t * 1.6 + i * 1.7)
    ctx.fillStyle = rgba(C.white, 0.9 * twinkle)
    ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1)
    ctx.fillStyle = rgba(C.white, 0.25 * twinkle)
    ctx.fillRect(Math.round(sx) - 1, Math.round(sy), 1, 1)
    ctx.fillRect(Math.round(sx) + 1, Math.round(sy), 1, 1)
    ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 1)
    ctx.fillRect(Math.round(sx), Math.round(sy) + 1, 1, 1)
  })
}

// A point on the Petrova line (a quadratic curve) and the direction across it.
function onLine(line, t) {
  const { a, b, c } = line
  const u = 1 - t
  const x = u * u * a.x + 2 * u * t * c.x + t * t * b.x
  const y = u * u * a.y + 2 * u * t * c.y + t * t * b.y
  const dx = 2 * u * (c.x - a.x) + 2 * t * (b.x - c.x)
  const dy = 2 * u * (c.y - a.y) + 2 * t * (b.y - c.y)
  const len = Math.hypot(dx, dy) || 1
  return { x, y, nx: -dy / len, ny: dx / len }
}

// Gargantua, drawn smoothly at full screen resolution on its own canvas (the
// pixel canvas is too coarse for its glow). Layers, back to front:
//  - a soft warm glow
//  - the far side of the disk, out at the sides behind the shadow
//  - light from behind the disk bent over the top (broad) and under the
//    bottom (thin): what makes Interstellar's black hole look the way it does
//  - the black shadow and a thin, bright photon ring
//  - the near side of the disk sweeping across the front, white-hot near the
//    shadow and orange towards the edge, brighter on the side moving towards us
//  - faint streaks orbiting in the disk, so it turns
// `r` is the shadow's radius and (cx, cy) its centre, in the canvas's own
// pixels; `unit` scales blurs and line widths to match.
function drawGargantuaSmooth(ctx, cx, cy, r, t, unit = 1) {
  const diskOut = r * 3.6
  const diskIn = r * 1.25
  const flat = 0.13

  // fills an annulus, optionally only its top or bottom half
  const annulus = (inner, outer, half, sy = 1) => {
    ctx.save()
    ctx.beginPath()
    if (half === 'top') ctx.rect(cx - outer - 2, cy - outer * sy - 2, outer * 2 + 4, outer * sy + 2)
    if (half === 'bottom') ctx.rect(cx - outer - 2, cy, outer * 2 + 4, outer * sy + 2)
    if (half) ctx.clip()
    ctx.beginPath()
    ctx.ellipse(cx, cy, outer, outer * sy, 0, 0, Math.PI * 2)
    ctx.ellipse(cx, cy, inner, inner * sy, 0, 0, Math.PI * 2)
    ctx.fill('evenodd')
    ctx.restore()
  }
  // a radial fill: white-hot at the inner edge, gold, then orange, then gone
  const heat = (inner, outer, strength = 1) => {
    const g = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer)
    g.addColorStop(0, `rgba(255, 248, 230, ${strength})`)
    g.addColorStop(0.25, `rgba(255, 214, 140, ${0.95 * strength})`)
    g.addColorStop(0.6, `rgba(240, 140, 60, ${0.75 * strength})`)
    g.addColorStop(1, 'rgba(180, 70, 20, 0)')
    return g
  }
  // the disk seen nearly edge-on: a horizontal gradient for the brighter side
  const diskFill = (strength) => {
    const g = ctx.createLinearGradient(cx - diskOut, 0, cx + diskOut, 0)
    g.addColorStop(0, 'rgba(200, 90, 30, 0)')
    g.addColorStop(0.2, `rgba(255, 190, 110, ${0.85 * strength})`)
    g.addColorStop(0.42, `rgba(255, 246, 226, ${strength})`)
    g.addColorStop(0.58, `rgba(255, 236, 200, ${0.95 * strength})`)
    g.addColorStop(0.82, `rgba(240, 150, 70, ${0.7 * strength})`)
    g.addColorStop(1, 'rgba(180, 70, 20, 0)')
    return g
  }

  ctx.save()
  // a soft warm glow
  const glow = ctx.createRadialGradient(cx, cy, r, cx, cy, r * 3.4)
  const pulse = 0.9 + 0.1 * Math.sin(t * 0.8)
  glow.addColorStop(0, `rgba(255, 160, 70, ${0.28 * pulse})`)
  glow.addColorStop(1, 'rgba(255, 120, 40, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(cx - r * 4, cy - r * 3.5, r * 8, r * 7)

  // the far side of the disk, behind (only its ends show past the halo)
  ctx.filter = `blur(${1.5 * unit}px)`
  ctx.fillStyle = diskFill(0.55)
  annulus(diskIn, diskOut, 'top', flat)

  // light bent over the top and under the bottom: blurred once for the glow,
  // then sharper on top
  for (const [blur, alpha] of [
    [6, 0.6],
    [1.2, 1],
  ]) {
    ctx.filter = `blur(${blur * unit}px)`
    ctx.fillStyle = heat(r * 1.14, r * 1.95, alpha)
    annulus(r * 1.14, r * 1.95, 'top')
    ctx.fillStyle = heat(r * 1.14, r * 1.55, alpha * 0.8)
    annulus(r * 1.14, r * 1.55, 'bottom')
  }

  // the shadow and the photon ring hugging it
  ctx.filter = 'none'
  ctx.fillStyle = '#030206'
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.12, 0, Math.PI * 2)
  ctx.fill()
  ctx.filter = `blur(${0.6 * unit}px)`
  ctx.strokeStyle = `rgba(255, 226, 170, ${0.75 + 0.2 * Math.sin(t * 1.3)})`
  ctx.lineWidth = Math.max(unit, r * 0.04)
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.02, 0, Math.PI * 2)
  ctx.stroke()

  // the near side of the disk, in front: glow, then the bright band
  for (const [blur, alpha] of [
    [5, 0.7],
    [1, 1],
  ]) {
    ctx.filter = `blur(${blur * unit}px)`
    ctx.fillStyle = diskFill(alpha)
    annulus(diskIn, diskOut, 'bottom', flat)
  }
  // keep a thin dark line where the disk meets the shadow's middle
  ctx.filter = 'none'

  // The flow. As in the film, the disk is one rotating ring and gravity bends
  // its light: material crosses the front. On the far side its light is
  // bent up over the top of the shadow (blending into the far disk out at the
  // sides), with a fainter copy under the bottom. Each clump follows its own
  // orbit, inner ones faster (Kepler), leaving a short trail.
  const place = (phi, rho, lower) => {
    const R = diskIn + rho * (diskOut - diskIn)
    const sin = Math.sin(phi)
    const cos = Math.cos(phi)
    if (lower) {
      // the faint image under the shadow
      const rad = r * (1.18 + rho * 0.3)
      return [cx + cos * rad, cy + Math.abs(sin) * rad]
    }
    if (sin >= 0) return [cx + cos * R, cy + sin * R * flat] // near side, in front
    // far side: bent over the top, flattening back into the disk at the sides
    const rad = r * (1.18 + rho * 0.75)
    const halo = [cx + cos * rad, cy + sin * rad]
    const disk = [cx + cos * R, cy + sin * R * flat]
    const w = Math.pow(Math.abs(cos), 4)
    return [halo[0] + (disk[0] - halo[0]) * w, halo[1] + (disk[1] - halo[1]) * w]
  }
  ctx.filter = `blur(${0.5 * unit}px)`
  ctx.lineCap = 'round'
  const clumps = 34
  for (let k = 0; k < clumps; k += 1) {
    const rho = ((k * 0.618) % 1) * 0.92 + 0.04 // spread over the disk's width
    const speed = 0.9 * Math.pow(diskIn / (diskIn + rho * (diskOut - diskIn)), 1.5)
    const phi = (t * speed + k * 2.39) % (Math.PI * 2)
    const flicker = 0.75 + 0.25 * Math.sin(t * 3.1 + k * 7.3)
    const hot = rho < 0.35
    const color = hot ? '255, 250, 238' : rho < 0.7 ? '255, 214, 150' : '245, 160, 80'
    for (const lower of [false, true]) {
      if (lower && Math.sin(phi) >= 0) continue // only the far side shows underneath
      const behind = !lower && Math.sin(phi) < 0
      const alpha = (lower ? 0.25 : behind ? 0.5 : 0.8) * flicker * (1 - rho * 0.5)
      // a short trail: a few points back along the orbit
      ctx.strokeStyle = `rgba(${color}, ${alpha})`
      ctx.lineWidth = Math.max(unit, r * (hot ? 0.09 : 0.065))
      ctx.beginPath()
      for (let j = 0; j <= 4; j += 1) {
        const [x, y] = place(phi - j * 0.06, rho, lower)
        if (j === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
  ctx.filter = 'none'
  ctx.restore()
}

function setup(w, h) {
  const stars = Array.from({ length: Math.round((w * h) / 700) }, () => ({
    x: rand(0, w),
    y: rand(0, h),
    depth: [0.35, 0.6, 1][Math.floor(Math.random() * 3)],
    phase: rand(0, Math.PI * 2),
    vx: 0,
    vy: 0,
  }))

  const sun = {
    x: w * 0.93,
    y: h * 0.15,
    r: Math.max(5, Math.min(w, h) * 0.028),
  }
  const adrian = {
    x: w * 0.87,
    y: h * 0.76,
    r: Math.max(6, Math.min(w, h) * 0.03),
  }

  // Gargantua: the black hole on the left (drawn in drawGargantua)
  const garg = {
    x: w * 0.12,
    y: h * 0.42,
    r: Math.max(7, Math.min(w, h) * 0.045),
  }
  const line = {
    a: { x: sun.x, y: sun.y },
    b: { x: adrian.x, y: adrian.y },
    c: { x: w * 1.02, y: h * 0.48 },
  }
  // Astrophage: each rides the line (t) with a sideways wobble, plus an
  // offset (ox, oy) when the cursor pulls it away
  const astrophage = Array.from({ length: 160 }, () => ({
    t: Math.random(),
    speed: rand(0.012, 0.03) * (Math.random() < 0.5 ? 1 : -1),
    wobble: rand(-2.5, 2.5),
    phase: rand(0, Math.PI * 2),
    ox: 0,
    oy: 0,
  }))

  return {
    stars,
    sun,
    adrian,
    line,
    astrophage,
    pointer: { x: -999, y: -999, seen: -99 },
    waves: [],
    garg,
    lock: { x: w * 0.045, y: h * 0.08, s: 1.6 },
    // a short label shown next to things (see Background below)
    hint: null,
    // phones have no side margins, so only the stars are drawn
    compact: w * SCALE < 760,
  }
}

function draw(ctx, w, h, world, t, dt) {
  const { stars, sun, adrian, line, astrophage, pointer, waves, garg } = world
  ctx.clearRect(0, 0, w, h)
  const pointerActive = t - pointer.seen < 2.5

  // ---- bursts of light from clicks ----
  for (let i = waves.length - 1; i >= 0; i -= 1) {
    const wave = waves[i]
    if (dt) wave.r += 90 * dt
    const life = 1 - wave.r / wave.max
    if (life <= 0) {
      waves.splice(i, 1)
      continue
    }
    ctx.fillStyle = rgba(C.astroHot, life * 0.7)
    const dots = Math.max(12, Math.floor(wave.r * 1.2))
    for (let k = 0; k < dots; k += 1) {
      const a = (k / dots) * Math.PI * 2
      ctx.fillRect(Math.round(wave.x + Math.cos(a) * wave.r), Math.round(wave.y + Math.sin(a) * wave.r), 1, 1)
    }
  }

  // ---- stars ----
  for (const s of stars) {
    if (dt) {
      for (const wave of waves) {
        const wx = s.x - wave.x
        const wy = s.y - wave.y
        const wd = Math.hypot(wx, wy) || 1
        if (Math.abs(wd - wave.r) < 3) {
          const push = 50 * (1 - wave.r / wave.max)
          s.vx += (wx / wd) * push
          s.vy += (wy / wd) * push
        }
      }
      s.x += s.vx * dt - 1.2 * s.depth * dt
      // Gargantua pulls in stars that pass too close, swirling them round
      const gx = garg.x - s.x
      const gy = garg.y - s.y
      const gd = Math.hypot(gx, gy) || 1
      if (!world.compact && gd < garg.r * 6) {
        const pull = (garg.r * 10) / gd
        s.x += ((gx / gd) * pull + (-gy / gd) * pull * 0.7) * dt
        s.y += ((gy / gd) * pull + (gx / gd) * pull * 0.7) * dt
      }
      s.y += s.vy * dt
      const damp = Math.pow(0.15, dt)
      s.vx *= damp
      s.vy *= damp
      if (s.x < -2 || s.y < -10 || s.y > h + 10 || s.x > w + 30 || (!world.compact && gd < garg.r)) {
        s.x = w + rand(0, 20)
        s.y = rand(0, h)
        s.vx = 0
        s.vy = 0
      }
    }
    const twinkle = 0.55 + 0.45 * Math.sin(t * 1.3 + s.phase)
    const alpha = 0.75 * (0.25 + 0.6 * s.depth * twinkle)
    ctx.fillStyle = rgba(C.star, alpha)
    if (world.compact) {
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1)
      continue
    }
    // gravitational lensing: light from a star behind Gargantua bends round
    // it, so the star appears pushed outward and stretched into a short arc
    // (point-mass lens; the Einstein radius is a little outside the bands)
    const lx = s.x - garg.x
    const ly = s.y - garg.y
    const dist = Math.hypot(lx, ly) || 0.01
    const einstein = garg.r * 2.1
    if (dist > garg.r * 8) {
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1)
      continue
    }
    const seen = (dist + Math.sqrt(dist * dist + 4 * einstein * einstein)) / 2
    const ux = lx / dist
    const uy = ly / dist
    const ax = garg.x + ux * seen
    const ay = garg.y + uy * seen
    // the closer to the ring, the longer and brighter the arc
    const stretch = Math.max(0, 1 - (seen - einstein) / (einstein * 1.6))
    const arc = Math.round(stretch * 5)
    for (let k = -arc; k <= arc; k += 1) {
      const a = Math.atan2(uy, ux) + k / seen
      ctx.fillStyle = rgba(C.star, Math.min(1, alpha * (1 + stretch) * (1 - Math.abs(k) / (arc + 1))))
      ctx.fillRect(Math.round(garg.x + Math.cos(a) * seen), Math.round(garg.y + Math.sin(a) * seen), 1, 1)
    }
    if (!arc) {
      ctx.fillStyle = rgba(C.star, alpha)
      ctx.fillRect(Math.round(ax), Math.round(ay), 1, 1)
    }
  }

  // The scene: Gargantua, Adrian, the Petrova line and Tau Ceti.
  // Skipped on phones, where it would sit on top of the text.
  if (!world.compact) {
    // ---- Gargantua: drawn on its own smooth canvas (drawGargantuaSmooth) ----

    // ---- Adrian: a planet lit by Tau Ceti, drawn pixel by pixel ----
    {
      const R = adrian.r
      const cx = Math.round(adrian.x)
      const cy = Math.round(adrian.y)
      // direction to Tau Ceti, which lights the planet
      const lx0 = sun.x - adrian.x
      const ly0 = sun.y - adrian.y
      const ll = Math.hypot(lx0, ly0) || 1
      const lx = lx0 / ll
      const ly = ly0 / ll
      const reach = Math.ceil(R + 2)
      for (let py = -reach; py <= reach; py += 1) {
        for (let px = -reach; px <= reach; px += 1) {
          const d = Math.hypot(px, py)
          if (d <= R) {
            // sphere normal, then how much light it gets from Tau Ceti
            const nz = Math.sqrt(Math.max(0, 1 - (d / R) ** 2))
            const light = Math.max(0, (px / R) * lx + (py / R) * ly + nz * 0.35)
            // soft cloud bands across the planet, drifting slowly
            const band = 0.5 + 0.5 * Math.sin((py / R) * 5.5 + Math.sin((px / R) * 2 + t * 0.15) * 0.8)
            const base = band > 0.62 ? C.adrianCloud : C.adrian
            const k = Math.min(1, 0.12 + light * 0.95)
            ctx.fillStyle = rgba([0, 1, 2].map((j) => Math.round(C.adrianNight[j] + (base[j] - C.adrianNight[j]) * k)), 1)
            ctx.fillRect(cx + px, cy + py, 1, 1)
          } else if (d <= R + 1.6) {
            // the atmosphere: a thin glowing rim, brightest on the lit side
            const lit = Math.max(0, (px / d) * lx + (py / d) * ly)
            ctx.fillStyle = rgba(C.air, 0.12 + 0.5 * lit)
            ctx.fillRect(cx + px, cy + py, 1, 1)
          }
        }
      }
    }

    // ---- the Petrova line: Astrophage migrating, pulled by the cursor ----
    for (const p of astrophage) {
      if (dt) {
        p.t += p.speed * dt
        if (p.t > 1) p.t -= 1
        if (p.t < 0) p.t += 1
      }
      const base = onLine(line, p.t)
      const wob = p.wobble + Math.sin(t * 2 + p.phase) * 0.8
      let x = base.x + base.nx * wob + p.ox
      let y = base.y + base.ny * wob + p.oy
      if (dt) {
        const mx = pointer.x - x
        const my = pointer.y - y
        const md = Math.hypot(mx, my)
        if (pointerActive && md < 45 && md > 1.5) {
          // drawn to the infrared: move in and circle the cursor
          const pull = 34 * dt
          p.ox += (mx / md) * pull * 0.9 + (-my / md) * pull * 0.5
          p.oy += (my / md) * pull * 0.9 + (mx / md) * pull * 0.5
        } else {
          // drift back to the line
          const back = Math.pow(0.35, dt)
          p.ox *= back
          p.oy *= back
        }
        for (const wave of waves) {
          const wx = x - wave.x
          const wy = y - wave.y
          const wd = Math.hypot(wx, wy) || 1
          if (Math.abs(wd - wave.r) < 3) {
            p.ox += (wx / wd) * 6
            p.oy += (wy / wd) * 6
          }
        }
        x = base.x + base.nx * wob + p.ox
        y = base.y + base.ny * wob + p.oy
      }
      // the ones pulled off the line by the cursor glow brighter
      const away = Math.hypot(p.ox, p.oy)
      ctx.fillStyle =
        away > 6 ? rgba(C.astroHot, 0.65) : rgba(C.astro, 0.75 * (0.45 + 0.25 * Math.sin(t * 3 + p.phase)))
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
    }

    // ---- the padlock constellation ----
    const { lock } = world
    drawLock(ctx, lock, t)

    // ---- labels: Gargantua as a blackhole route and short notices ----
    const overGarg = pointerActive && Math.hypot(pointer.x - garg.x, pointer.y - garg.y) < garg.r * 2.2
    if (overGarg) {
      world.hint = { text: '0.0.0.0/0 → null0 · blackhole route', x: garg.x, y: garg.y - garg.r * 1.8 }
    } else {
      world.hint = null
    }

    // ---- Tau Ceti: drawn pixel by pixel so it stays crisp ----
    {
      const R = sun.r
      const cx = Math.round(sun.x)
      const cy = Math.round(sun.y)
      const reach = Math.ceil(R * 2.8)
      for (let py = -reach; py <= reach; py += 1) {
        for (let px = -reach; px <= reach; px += 1) {
          const d = Math.hypot(px, py)
          if (d <= R) {
            // the disc: darker and redder towards the edge (limb darkening),
            // with a slowly boiling surface
            const mu = Math.sqrt(Math.max(0, 1 - (d / R) ** 2))
            const boil = 0.06 * Math.sin(t * 1.3 + px * 2.1 + py * 3.7) * Math.sin(t * 0.7 + px * 1.3 - py * 1.9)
            const k = Math.min(1, Math.max(0, mu + boil))
            const from = k > 0.55 ? C.sun : C.sunEdge
            const to = k > 0.55 ? C.sunCore : C.sun
            const m = k > 0.55 ? (k - 0.55) / 0.45 : k / 0.55
            ctx.fillStyle = rgba([0, 1, 2].map((j) => Math.round(from[j] + (to[j] - from[j]) * m)), 1)
            ctx.fillRect(cx + px, cy + py, 1, 1)
          } else if (d <= R * 2.8) {
            // the corona: a soft glow made of dithered pixels
            const fade = 1 - (d - R) / (R * 1.8)
            if (fade <= 0) continue
            const dither = (px + py) % 2 === 0 ? 1 : 0.55
            ctx.fillStyle = rgba(C.sunEdge, 0.32 * fade * fade * dither)
            ctx.fillRect(cx + px, cy + py, 1, 1)
          }
        }
      }
      // a few faint rays, turning slowly
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * Math.PI * 2 + t * 0.05
        const length = R * (2.2 + 0.5 * Math.sin(t * 0.9 + k * 2))
        for (let r = R * 1.3; r < length; r += 1) {
          ctx.fillStyle = rgba(C.sunEdge, 0.3 * (1 - (r - R) / (length - R)))
          ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1)
        }
      }
    }
  }
}

export default function Background({ calm = false }) {
  const canvas = useRef(null)
  const hole = useRef(null)
  const [hint, setHint] = useState(null)

  useEffect(() => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let world = null
    let frame = 0
    let last = performance.now()
    let acc = 0
    let shownHint = null

    const resize = () => {
      w = Math.ceil(window.innerWidth / SCALE)
      h = Math.ceil(window.innerHeight / SCALE)
      c.width = w
      c.height = h
      world = setup(w, h)
      draw(ctx, w, h, world, 0, 0)
      paintHole(0)
    }
    // Gargantua's own canvas: sized around it, at the screen's real resolution
    const hc = hole.current
    const hctx = hc.getContext('2d')
    const paintHole = (time) => {
      if (world.compact) {
        hc.style.display = 'none'
        gargantua.visible = false
        return
      }
      const r = world.garg.r
      // keep clear of the content column: slide left into the margin (even
      // partly off-screen). Hide it if there is no room at all
      const content = document.querySelector('.wrap')
      if (content) {
        const contentLeft = (content.getBoundingClientRect().left + 16) / SCALE
        const reach = r * 3.9 // the disk's half-width, glow included
        const home = w * 0.12
        world.garg.x = Math.min(home, contentLeft - reach)
        if (world.garg.x < r * 1.2) {
          world.garg.x = -999 // out of the way, for the lensing too
          hc.style.display = 'none'
          gargantua.visible = false
          return
        }
      }
      // drawn at the same pixel size as the rest of the scene (one canvas
      // pixel per SCALE screen pixels), then scaled up with hard edges
      const boxW = Math.ceil(r * 8)
      const boxH = Math.ceil(r * 7)
      if (hc.width !== boxW || hc.height !== boxH) {
        hc.width = boxW
        hc.height = boxH
        Object.assign(hc.style, { width: `${boxW * SCALE}px`, height: `${boxH * SCALE}px` })
      }
      // line up with the pixel grid of the main canvas
      Object.assign(hc.style, {
        display: 'block',
        left: `${Math.round(world.garg.x - boxW / 2) * SCALE}px`,
        top: `${Math.round(world.garg.y - boxH / 2) * SCALE}px`,
      })
      hctx.clearRect(0, 0, boxW, boxH)
      const cx = world.garg.x - Math.round(world.garg.x - boxW / 2)
      const cy = world.garg.y - Math.round(world.garg.y - boxH / 2)
      drawGargantuaSmooth(hctx, cx, cy, r, time, 1 / SCALE)
      Object.assign(gargantua, { x: world.garg.x * SCALE, y: world.garg.y * SCALE, r: r * SCALE, visible: true })
    }
    resize()
    window.addEventListener('resize', resize)

    // ---- the mouse ----
    const onPage = (e) => e.target instanceof Element && e.target.closest(INTERACTIVE)
    const onMove = (e) => {
      const x = e.clientX / SCALE
      const y = e.clientY / SCALE
      world.pointer.x = x
      world.pointer.y = y
      world.pointer.seen = performance.now() / 1000
    }
    const onDown = (e) => {
      if (still || e.button !== 0 || onPage(e)) return
      if (window.getSelection()?.toString()) return
      world.waves.push({
        x: e.clientX / SCALE,
        y: e.clientY / SCALE,
        r: 1,
        max: 70,
      })
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    const removeAll = () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
    }
    if (still) return removeAll

    const tick = (now) => {
      acc += now - last
      last = now
      if (acc >= 1000 / FPS) {
        draw(ctx, w, h, world, now / 1000, Math.min(acc, 100) / 1000)
        paintHole(now / 1000)
        acc = 0
        // only re-render the label when it changes
        const next = world.hint
        if ((next?.text ?? null) !== shownHint) {
          shownHint = next?.text ?? null
          setHint(next ? { text: next.text, x: next.x * SCALE, y: next.y * SCALE } : null)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      removeAll()
    }
  }, [])

  return (
    <>
      <canvas ref={canvas} className={calm ? 'bg bg--calm' : 'bg'} aria-hidden="true" />
      {!calm && <Santa />}
      {/* between the two canvases: behind Gargantua on the far side of his orbit */}
      {!calm && <SpaceFlint />}
      {/* positioned here as well as in the CSS, so it can never push the page down */}
      <canvas
        ref={hole}
        className={calm ? 'bg__hole bg--calm' : 'bg__hole'}
        style={{ position: 'fixed', zIndex: 0, pointerEvents: 'none', display: 'none' }}
        aria-hidden="true"
      />
      {hint && (
        <span
          className="bg__hint"
          // keep the whole label on screen (about 6.6px per character, plus padding)
          style={{ left: Math.max(hint.x, hint.text.length * 3.4 + 14), top: hint.y }}
          aria-hidden="true"
        >
          {hint.text}
        </span>
      )}
    </>
  )
}
