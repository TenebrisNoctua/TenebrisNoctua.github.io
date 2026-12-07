// Three-body widget made by claude

// Shows a random, well-known periodic solution of the planar three-body problem
// (three equal masses, G = 1) as white stars with fading trails, to match the starfield.
// The trail spans one full period, so the whole closed orbit is visible.
// It cycles through the solutions on its own, in random order.

const canvas = document.getElementById('three_body')

// ---------------------------------------------------------------------------
// Known solutions
// ---------------------------------------------------------------------------
// Layout of p and v: [x1, y1, x2, y2, x3, y3]
//
// Suvakov & Dmitrasinovic (2013) families all start with the bodies at
// (-1, 0), (1, 0) and (0, 0), with v1 = v2 = (vx, vy) and v3 = -2 * v1.
const family = (name, vx, vy, T) => ({
  name,
  T,
  p: [-1, 0, 1, 0, 0, 0],
  v: [vx, vy, vx, vy, -2 * vx, -2 * vy],
})

const SOLUTIONS = [
  {
    // Chenciner & Montgomery (2000), found numerically by Moore (1993)
    name: 'Figure-eight',
    T: 6.32591398,
    p: [-0.97000436, 0.24308753, 0.97000436, -0.24308753, 0, 0],
    v: [0.466203685, 0.43236573, 0.466203685, 0.43236573, -0.93240737, -0.86473146],
  },
  family('Butterfly I', 0.30689, 0.12551, 6.2356),
  family('Butterfly II', 0.39295, 0.09758, 7.0039),
  family('Butterfly III', 0.40592, 0.23016, 13.8658),
  family('Bumblebee', 0.18428, 0.58719, 63.5345),
  family('Moth I', 0.46444, 0.39606, 14.8939),
  family('Goggles', 0.0833, 0.12789, 10.4668),
  family('Dragonfly', 0.08058, 0.58884, 21.271),
  family('Yin-yang I', 0.51394, 0.30474, 17.3283),
]

// ---------------------------------------------------------------------------
// Integrator: RK4 with an adaptive step. These orbits have close encounters
// (separations of ~0.01), so a fixed step flings the bodies off the screen.
// ---------------------------------------------------------------------------
const HMAX = 0.002
const ETA = 0.004
const st = new Float64Array(12) // positions 0..5, velocities 6..11
const k1 = new Float64Array(12)
const k2 = new Float64Array(12)
const k3 = new Float64Array(12)
const k4 = new Float64Array(12)
const tmp = new Float64Array(12)

function deriv(y, d) {
  for (let i = 0; i < 6; i++) d[i] = y[i + 6]
  for (let i = 0; i < 3; i++) {
    let ax = 0
    let ay = 0
    for (let j = 0; j < 3; j++) {
      if (j === i) continue
      const dx = y[2 * j] - y[2 * i]
      const dy = y[2 * j + 1] - y[2 * i + 1]
      const r2 = dx * dx + dy * dy + 1e-9
      const inv = 1 / (r2 * Math.sqrt(r2))
      ax += dx * inv
      ay += dy * inv
    }
    d[6 + 2 * i] = ax
    d[7 + 2 * i] = ay
  }
}

function step(y, h) {
  deriv(y, k1)
  for (let i = 0; i < 12; i++) tmp[i] = y[i] + 0.5 * h * k1[i]
  deriv(tmp, k2)
  for (let i = 0; i < 12; i++) tmp[i] = y[i] + 0.5 * h * k2[i]
  deriv(tmp, k3)
  for (let i = 0; i < 12; i++) tmp[i] = y[i] + h * k3[i]
  deriv(tmp, k4)
  for (let i = 0; i < 12; i++) y[i] += (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])
}

// Step size shrinks as the closest pair gets closer
function stepSize(y) {
  let m2 = Infinity
  for (let a = 0; a < 3; a++) {
    for (let b = a + 1; b < 3; b++) {
      const dx = y[2 * a] - y[2 * b]
      const dy = y[2 * a + 1] - y[2 * b + 1]
      const r2 = dx * dx + dy * dy
      if (r2 < m2) m2 = r2
    }
  }
  const md = Math.sqrt(m2)
  return Math.min(HMAX, ETA * Math.sqrt((md * md * md) / 2))
}

// Half-width / half-height of the orbit, used to fit it inside the canvas
function measureExtent(sol) {
  const m = Float64Array.from([...sol.p, ...sol.v])
  let rx = 0
  let ry = 0
  let t = 0
  while (t < sol.T) {
    const h = Math.min(stepSize(m), sol.T - t)
    step(m, h)
    t += h
    for (let b = 0; b < 3; b++) {
      rx = Math.max(rx, Math.abs(m[2 * b]))
      ry = Math.max(ry, Math.abs(m[2 * b + 1]))
    }
  }
  const clamp = (v) => Math.min(Math.max(v, 0.5), 3)
  return { rx: clamp(rx), ry: clamp(ry) }
}

// ---------------------------------------------------------------------------
// Widget
// ---------------------------------------------------------------------------
if (canvas) init()

function init() {
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Trail samples: shared timestamps, per-body coordinates
  const ts = []
  const trailX = [[], [], []]
  const trailY = [[], [], []]
  const lastX = [0, 0, 0]
  const lastY = [0, 0, 0]
  const BUCKETS = 36
  const MOVE2 = 0.03 * 0.03 // also sample when a body moved this far (sharp turns)

  let sol = null
  let extent = { rx: 1, ry: 1 }
  let speed = 1
  let sampleDt = 0.01
  let span = 6
  let runTime = 0
  let simTime = 0
  let acc = 0
  let sampleAcc = 0

  let w = 0
  let h = 0
  let dpr = 1
  let scale = 1

  let fade = 0
  let fadeDir = 1
  let visible = true

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi)

  function pickRandom(avoid) {
    let next
    do {
      next = SOLUTIONS[Math.floor(Math.random() * SOLUTIONS.length)]
    } while (next === avoid && SOLUTIONS.length > 1)
    return next
  }

  function fit() {
    if (!w || !h) return
    scale = Math.min((w * 0.5 * 0.92) / extent.rx, (h * 0.5 * 0.92) / extent.ry)
  }

  function pushSample() {
    ts.push(simTime)
    for (let b = 0; b < 3; b++) {
      trailX[b].push(st[2 * b])
      trailY[b].push(st[2 * b + 1])
      lastX[b] = st[2 * b]
      lastY[b] = st[2 * b + 1]
    }
    sampleAcc = 0
  }

  function maybeSample() {
    let need = sampleAcc >= sampleDt
    if (!need) {
      for (let b = 0; b < 3; b++) {
        const dx = st[2 * b] - lastX[b]
        const dy = st[2 * b + 1] - lastY[b]
        if (dx * dx + dy * dy > MOVE2) {
          need = true
          break
        }
      }
    }
    if (need) pushSample()
  }

  function trim() {
    const cutoff = simTime - span
    let k = 0
    while (k < ts.length && ts[k] < cutoff) k++
    if (k > 0) {
      ts.splice(0, k)
      for (let b = 0; b < 3; b++) {
        trailX[b].splice(0, k)
        trailY[b].splice(0, k)
      }
    }
  }

  function advanceBy(simDt, maxSteps) {
    acc += simDt
    let guard = 0
    while (acc > 1e-12 && guard++ < maxSteps) {
      const hh = Math.min(stepSize(st), acc)
      step(st, hh)
      acc -= hh
      simTime += hh
      sampleAcc += hh
      maybeSample()
    }
    if (guard >= maxSteps) acc = 0 // skip ahead rather than stall
  }

  function load(next) {
    sol = next
    st.set([...sol.p, ...sol.v])
    simTime = 0
    acc = 0
    sampleAcc = 0
    ts.length = 0
    for (let b = 0; b < 3; b++) {
      trailX[b].length = 0
      trailY[b].length = 0
    }
    extent = sol.extent || (sol.extent = measureExtent(sol))
    speed = sol.T / clamp(6 + sol.T * 0.3, 10, 24) // sim time per real second
    sampleDt = sol.T / 500
    span = sol.T // trail covers one full orbit
    runTime = sol.T * (sol.T < 12 ? 3 : 2) // restart before numerical drift shows
    pushSample()
    fit()

    if (reduced) {
      // Static picture of one full orbit
      advanceBy(sol.T, 1e9)
      fade = 1
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    if (!w || !h || !sol) return

    const cx = w / 2
    const cy = h / 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const n = ts.length

    for (let b = 0; b < 3; b++) {
      const xs = trailX[b]
      const ys = trailY[b]
      const hx = cx + st[2 * b] * scale
      const hy = cy + st[2 * b + 1] * scale
      const px = (i) => (i < n ? cx + xs[i] * scale : hx)
      const py = (i) => (i < n ? cy + ys[i] * scale : hy)
      const pt = (i) => (i < n ? ts[i] : simTime)

      // Trail: older = fainter and thinner, drawn in a few batches
      if (n > 0) {
        for (let k = 0; k < BUCKETS; k++) {
          const a0 = Math.floor((k * n) / BUCKETS)
          const a1 = Math.floor(((k + 1) * n) / BUCKETS)
          if (a1 <= a0) continue
          const mid = Math.min(n, Math.floor((a0 + a1) / 2))
          const t = clamp(1 - (simTime - pt(mid)) / span, 0, 1)
          ctx.strokeStyle = `rgba(255,255,255,${(0.9 * t * t * fade).toFixed(3)})`
          ctx.lineWidth = 0.8 + 2.4 * t
          ctx.beginPath()
          ctx.moveTo(px(a0), py(a0))
          for (let i = a0 + 1; i <= a1; i++) ctx.lineTo(px(i), py(i))
          ctx.stroke()
        }
      }

      // Star
      ctx.save()
      ctx.shadowColor = `rgba(255,255,255,${fade})`
      ctx.shadowBlur = 16 * dpr
      ctx.fillStyle = `rgba(255,255,255,${fade})`
      ctx.beginPath()
      ctx.arc(hx, hy, 3.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  function resize() {
    const r = canvas.getBoundingClientRect()
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = r.width
    h = r.height
    canvas.width = Math.max(1, Math.round(w * dpr))
    canvas.height = Math.max(1, Math.round(h * dpr))
    fit()
    draw()
  }

  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting
    },
    { threshold: 0 }
  ).observe(canvas)

  load(pickRandom(null))
  resize()

  if (reduced) return

  let lastT = performance.now()
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000)
    lastT = now

    if (visible) {
      if (fadeDir === 1) {
        fade = Math.min(1, fade + dt / 0.8)
        let escaped = false
        for (let b = 0; b < 3; b++) {
          if (Math.hypot(st[2 * b], st[2 * b + 1]) > 6) escaped = true
        }
        if (simTime >= runTime || escaped) fadeDir = -1
      } else {
        fade -= dt / 0.6
        if (fade <= 0) {
          load(pickRandom(sol)) // next random solution
          fade = 0
          fadeDir = 1
        }
      }
      advanceBy(dt * speed, 4000)
      trim()
      draw()
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
