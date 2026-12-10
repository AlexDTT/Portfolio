import { useEffect, useRef, useState } from 'react'
import './Background.css'

// The page background: a nod to Project Hail Mary, drawn on one canvas at a
// third of the screen resolution and scaled up, so everything is crisp pixels.
//  - a starfield drifting slowly to the left
//  - Gargantua (the black hole from Interstellar) on the left: a thin bright
//    disk across it and the lensed halo over and under it
//  - Tau Ceti, top right, with a flickering corona
//  - the Petrova line: Astrophage migrating along a curve between Tau Ceti and
//    the planet Adrian
//  - the Hail Mary flying in now and then, bent (or swallowed) by Gargantua's
//    gravity
// The padlock from the logo hides in the stars as a constellation (top left).
// Gargantua doubles as a 'blackhole route': hovering
// it shows the route, and a rocket that falls in is dropped traffic. The
// rocket is a payload you can steer: drag it back like a slingshot and let go.
// The mouse is an infrared source: Astrophage nearby leave the line and swarm
// to it, then drift back. A click on empty space releases a burst of light.
// The ships are original pixel drawings, not the film's designs. CSS fades
// the middle of the canvas out so the text stays easy to read.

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
  diskHot: [255, 244, 222],
  diskWarm: [255, 210, 150],
  diskCool: [230, 160, 100],
  hole: [4, 3, 8],
}
const rgba = ([r, g, b], a) => `rgba(${r},${g},${b},${a})`
const rand = (min, max) => min + Math.random() * (max - min)

// Clicks on these belong to the page, not to the background.
const INTERACTIVE = 'a, button, input, textarea, select, summary, label, img, video, iframe, pre, code'

// The Hail Mary, drawn as a small rocket facing right: fins and nozzle at the
// back, a blue band, a round window, and a pointed nose.
const HAIL_MARY = {
  palette: {
    B: '#c9c6e0',
    L: '#e9e6f2',
    D: '#8b93b8',
    a: '#4d8dff',
    A: '#2b4f9e',
    f: '#4d8dff',
    n: '#4a4f6e',
    r: '#4a4f6e',
    w: '#3ee6d2',
  },
  rows: [
    'fff...................',
    '.fff.LLaLLLLLLLL.a....',
    '..ffBBBaBBBBBBBBBAaa..',
    '...nBBBaBBBrrBBBBAAaa.',
    '..nnBBBaBBrwwrBBBAAaaa',
    '...nBBBaBBBrrBBBBAAaa.',
    '..ffBDDaDDDDDDDDBAaa..',
    '.fff.DDaDDDDDDDD.a....',
    'fff...................',
  ],
}

// Draws a sprite rotated by `angle` around its centre, by sampling the sprite
// for every canvas pixel it covers (so a turned rocket has no gaps).
function drawRotated(ctx, sprite, cx, cy, angle, alpha) {
  const sw = sprite.rows[0].length
  const sh = sprite.rows.length
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const reach = Math.ceil(Math.hypot(sw, sh) / 2)
  ctx.globalAlpha = alpha
  for (let py = -reach; py <= reach; py += 1) {
    for (let px = -reach; px <= reach; px += 1) {
      const u = Math.round(px * cos + py * sin + sw / 2 - 0.5)
      const v = Math.round(-px * sin + py * cos + sh / 2 - 0.5)
      const ch = sprite.rows[v]?.[u]
      if (!ch || ch === '.') continue
      ctx.fillStyle = sprite.palette[ch]
      ctx.fillRect(Math.round(cx) + px, Math.round(cy) + py, 1, 1)
    }
  }
  ctx.globalAlpha = 1
}

function drawSprite(ctx, sprite, x, y, flip, alpha, blink) {
  const width = sprite.rows[0].length
  ctx.globalAlpha = alpha
  sprite.rows.forEach((row, j) => {
    ;[...row].forEach((ch, i) => {
      if (ch === '.') return
      if (ch === 'l' && !blink) return
      ctx.fillStyle = sprite.palette[ch]
      ctx.fillRect(Math.round(x + (flip ? width - 1 - i : i)), Math.round(y + j), 1, 1)
    })
  })
  ctx.globalAlpha = 1
}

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

  // Gargantua: particles on a thin, wide disk around it
  const garg = {
    x: w * 0.09,
    y: h * 0.42,
    r: Math.max(6, Math.min(w, h) * 0.04),
  }
  const gargDisk = Array.from({ length: 420 }, () => {
    const radius = rand(garg.r * 1.35, garg.r * 3.4)
    return {
      angle: rand(0, Math.PI * 2),
      radius,
      speed: (garg.r * 3) / radius,
      jitter: rand(-0.35, 0.35),
    }
  })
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
    ship: { active: false, nextAt: 4, x: 0, y: 0, vx: 0, vy: 0, flash: null },
    garg,
    gargDisk,
    lock: { x: w * 0.045, y: h * 0.08, s: 1.6 },
    // a short label shown next to things (see Background below)
    hint: null,
    flashHint: null,
    // while the rocket is being dragged: where the pointer is
    aim: null,
    // phones have no side margins, so only the stars and the rocket are drawn
    compact: w * SCALE < 760,
  }
}

function draw(ctx, w, h, world, t, dt) {
  const { stars, sun, adrian, line, astrophage, pointer, waves, ship, garg, gargDisk } = world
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
    ctx.fillStyle = rgba(C.star, 0.25 + 0.6 * s.depth * twinkle)
    ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1)
  }

  // The scene: Gargantua, Adrian, the Petrova line and Tau Ceti.
  // Skipped on phones, where it would sit on top of the text.
  if (!world.compact) {
    // ---- Gargantua ----
    const diskColor = (q) => {
      const heat = 1 - (q.radius - garg.r * 1.35) / (garg.r * 2.05)
      return heat > 0.6 ? C.diskHot : heat > 0.3 ? C.diskWarm : C.diskCool
    }
    // the far half of the disk, behind the hole
    for (const q of gargDisk) {
      if (dt) q.angle += q.speed * 0.25 * dt
      const sin = Math.sin(q.angle)
      if (sin > 0) continue
      // the side coming towards us (left) is brighter, like in the film
      const doppler = 0.55 + 0.45 * -Math.cos(q.angle)
      ctx.fillStyle = rgba(diskColor(q), 0.25 + 0.5 * doppler)
      ctx.fillRect(
        Math.round(garg.x + Math.cos(q.angle) * q.radius),
        Math.round(garg.y + sin * q.radius * 0.12 + q.jitter),
        1,
        1,
      )
    }
    // drawn pixel by pixel so it stays crisp
    const gr = garg.r
    const gx0 = Math.round(garg.x)
    const gy0 = Math.round(garg.y)
    // the lensed light: the back of the disk bent over the top (broad and
    // bright) and under the bottom (thin), as a thin line hugging the shadow
    const glowReach = Math.ceil(gr * 1.4)
    for (let py = -glowReach; py <= glowReach; py += 1) {
      for (let px = -glowReach; px <= glowReach; px += 1) {
        const d = Math.hypot(px, py)
        if (d <= gr) continue
        const up = -py / d // 1 straight above, -1 straight below
        const side = 0.7 + 0.3 * (-px / d) // the left side (coming towards us) is brighter
        const ringWidth = up > 0 ? gr * (0.08 + 0.1 * up * up) : gr * 0.08
        const inRing = d - gr
        if (inRing <= ringWidth) {
          const core = 1 - inRing / (ringWidth + 0.01)
          const shimmer = 0.85 + 0.15 * Math.sin(t * 2 + px * 0.9 + py * 0.7)
          const strength = (up > 0 ? 0.8 + 0.2 * up : 0.6 + 0.2 * -up) * side * shimmer
          ctx.fillStyle = rgba(core > 0.45 ? C.diskHot : C.diskWarm, Math.min(1, strength * (0.65 + 0.35 * core)))
          ctx.fillRect(gx0 + px, gy0 + py, 1, 1)
        }
      }
    }
    // the shadow itself: a crisp black disc
    ctx.fillStyle = rgba(C.hole, 1)
    for (let py = -Math.ceil(gr); py <= Math.ceil(gr); py += 1) {
      const half = Math.floor(Math.sqrt(Math.max(0, gr * gr - py * py)))
      ctx.fillRect(gx0 - half, gy0 + py, half * 2 + 1, 1)
    }
    // the photon ring: a thin, white-hot edge, brightest on the left
    const ringSteps = Math.round(gr * 8)
    for (let k = 0; k < ringSteps; k += 1) {
      const a = (k / ringSteps) * Math.PI * 2
      ctx.fillStyle = rgba(C.diskHot, 0.45 + 0.4 * (0.5 - 0.5 * Math.cos(a + Math.PI)))
      ctx.fillRect(Math.round(gx0 + Math.cos(a) * (gr + 0.5)), Math.round(gy0 + Math.sin(a) * (gr + 0.5)), 1, 1)
    }
    // the near half of the disk, crossing in front of the shadow
    for (const q of gargDisk) {
      const sin = Math.sin(q.angle)
      if (sin <= 0) continue
      const doppler = 0.55 + 0.45 * -Math.cos(q.angle)
      ctx.fillStyle = rgba(diskColor(q), 0.35 + 0.6 * doppler)
      ctx.fillRect(
        Math.round(garg.x + Math.cos(q.angle) * q.radius),
        Math.round(garg.y + sin * q.radius * 0.12 + q.jitter),
        1,
        1,
      )
    }
    // the bright band of the disk straight across the middle, fading out
    // towards the ends and brighter on the left
    const bandReach = Math.round(gr * 3.4)
    for (let px = -bandReach; px <= bandReach; px += 1) {
      const along = 1 - Math.abs(px) / bandReach
      const doppler = 0.6 + 0.4 * (-px / bandReach)
      ctx.fillStyle = rgba(along > 0.45 ? C.diskHot : C.diskWarm, Math.min(1, 0.45 + 0.6 * along * doppler))
      ctx.fillRect(gx0 + px, gy0, 1, 1)
      if (along > 0.35) {
        ctx.fillStyle = rgba(C.diskWarm, 0.35 * along * doppler)
        ctx.fillRect(gx0 + px, gy0 + 1, 1, 1)
      }
    }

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
        away > 6 ? rgba(C.astroHot, 0.85) : rgba(C.astro, 0.45 + 0.25 * Math.sin(t * 3 + p.phase))
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
    }

    // ---- the padlock constellation ----
    const { lock } = world
    drawLock(ctx, lock, t)

    // ---- labels: Gargantua as a blackhole route, and short notices ----
    const overGarg = pointerActive && Math.hypot(pointer.x - garg.x, pointer.y - garg.y) < garg.r * 2.2
    if (overGarg) {
      world.hint = { text: '0.0.0.0/0 → null0 · blackhole route', x: garg.x, y: garg.y - garg.r * 1.8 }
    } else if (world.flashHint && t < world.flashHint.until) {
      world.hint = world.flashHint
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

  // ---- the Hail Mary: flies in from the right and feels Gargantua's pull ----
  if (dt) {
    if (!ship.active && t >= ship.nextAt) {
      // a new flight from the right edge, heading left
      Object.assign(ship, {
        active: true,
        x: w + 15,
        y: rand(h * 0.12, h * 0.75),
        vx: -rand(10, 14),
        vy: rand(-2.5, 2.5),
      })
    }
    if (ship.active && !world.aim) {
      const gx = garg.x - ship.x
      const gy = garg.y - ship.y
      const d = Math.hypot(gx, gy) || 1
      // gravity: falls off with the square of the distance (capped near the hole)
      const a = world.compact ? 0 : Math.min(45, (garg.r * garg.r * 70) / (d * d))
      ship.vx += (gx / d) * a * dt
      ship.vy += (gy / d) * a * dt
      ship.x += ship.vx * dt
      ship.y += ship.vy * dt
      if (!world.compact && d < garg.r * 1.05) {
        // swallowed: a short flash at the edge, then the next flight later
        ship.flash = { x: ship.x, y: ship.y, until: t + 0.6 }
        ship.active = false
        ship.nextAt = t + rand(20, 40)
        world.flashHint = {
          text: 'dropped: hail-mary → null0',
          x: garg.x,
          y: garg.y - garg.r * 1.8,
          until: t + 2.5,
        }
      } else if (ship.x < -40 || ship.x > w + 40 || ship.y < -40 || ship.y > h + 40) {
        ship.active = false
        ship.nextAt = t + rand(15, 35)
      }
    }
  }
  if (ship.flash && t < ship.flash.until) {
    const life = (ship.flash.until - t) / 0.6
    ctx.fillStyle = rgba(C.diskHot, life)
    for (let k = 0; k < 10; k += 1) {
      const a = (k / 10) * Math.PI * 2
      ctx.fillRect(
        Math.round(ship.flash.x + Math.cos(a) * (1 - life) * 6),
        Math.round(ship.flash.y + Math.sin(a) * (1 - life) * 6),
        1,
        1,
      )
    }
  }
  // while aiming: a rubber band back to the pointer and the launch direction
  const aim = world.aim
  if (aim && ship.active) {
    const lx = ship.x - aim.x
    const ly = ship.y - aim.y
    ctx.fillStyle = rgba(C.steel, 0.8)
    dottedLine(ctx, ship.x, ship.y, aim.x, aim.y)
    ctx.fillStyle = rgba(C.accent, 0.8)
    dottedLine(ctx, ship.x, ship.y, ship.x + lx * 1.5, ship.y + ly * 1.5)
  }
  if (ship.active || (!dt && ship.x)) {
    const heading = aim ? Math.atan2(ship.y - aim.y, ship.x - aim.x) : Math.atan2(ship.vy, ship.vx)
    // Astrophage exhaust, streaming out behind along the heading
    const bx = -Math.cos(heading)
    const by = -Math.sin(heading)
    const half = 11
    for (let k = 1; k <= 8; k += 1) {
      for (const side of [-1, 0, 1]) {
        if (side && k > 4) continue
        const spread = side * 0.9
        ctx.fillStyle = rgba(
          k <= 2 ? C.astroHot : C.astro,
          Math.max(0, (1 - k / 9) * (0.45 + 0.55 * Math.random())),
        )
        ctx.fillRect(
          Math.round(ship.x + bx * (half + k) - by * spread),
          Math.round(ship.y + by * (half + k) + bx * spread),
          1,
          1,
        )
      }
    }
    drawRotated(ctx, HAIL_MARY, ship.x, ship.y, heading, 0.95)
  }
}

export default function Background() {
  const canvas = useRef(null)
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
      if (still) Object.assign(world.ship, { x: w * 0.3, y: h * 0.2, vx: -1, vy: 0 })
      draw(ctx, w, h, world, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    // ---- the mouse ----
    const onPage = (e) => e.target instanceof Element && e.target.closest(INTERACTIVE)
    const setCursor = (value) => {
      document.documentElement.style.cursor = value
    }
    const onShip = (x, y) => world.ship.active && Math.hypot(x - world.ship.x, y - world.ship.y) < 9
    const onMove = (e) => {
      const x = e.clientX / SCALE
      const y = e.clientY / SCALE
      world.pointer.x = x
      world.pointer.y = y
      world.pointer.seen = performance.now() / 1000
      if (world.aim) {
        world.aim = { x, y }
        return
      }
      const grab = !still && !onPage(e) && onShip(x, y)
      if (grab !== world.overShip) {
        world.overShip = grab
        setCursor(grab ? 'grab' : '')
      }
    }
    const onDown = (e) => {
      if (still || e.button !== 0 || onPage(e)) return
      const x = e.clientX / SCALE
      const y = e.clientY / SCALE
      // grab the rocket to steer it
      if (onShip(x, y)) {
        world.aim = { x, y }
        setCursor('grabbing')
        e.preventDefault()
        return
      }
      if (window.getSelection()?.toString()) return
      world.waves.push({
        x: e.clientX / SCALE,
        y: e.clientY / SCALE,
        r: 1,
        max: 70,
      })
    }
    // let go: fire the rocket away from the pointer, like a slingshot
    const onUp = () => {
      const { aim, ship } = world
      if (!aim) return
      let vx = (ship.x - aim.x) * 1.2
      let vy = (ship.y - aim.y) * 1.2
      const speed = Math.hypot(vx, vy)
      if (speed < 6) {
        // barely pulled: keep the old course
        vx = ship.vx
        vy = ship.vy
      } else if (speed > 40) {
        vx = (vx / speed) * 40
        vy = (vy / speed) * 40
      }
      ship.vx = vx
      ship.vy = vy
      world.aim = null
      world.flashHint = {
        text: 'payload redirected',
        x: ship.x,
        y: ship.y - 10,
        until: performance.now() / 1000 + 1.5,
      }
      setCursor(world.overShip ? 'grab' : '')
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    const removeAll = () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      setCursor('')
    }
    if (still) return removeAll

    const tick = (now) => {
      acc += now - last
      last = now
      if (acc >= 1000 / FPS) {
        draw(ctx, w, h, world, now / 1000, Math.min(acc, 100) / 1000)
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
      <canvas ref={canvas} className="bg" aria-hidden="true" />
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
