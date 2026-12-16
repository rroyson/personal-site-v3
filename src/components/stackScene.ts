/**
 * The stack: four plates in orthographic projection, drawn on a 2D canvas.
 * Orthographic means every plate is one affine transform, so images and text
 * sit on the surfaces through ctx.setTransform and no 3D library is needed.
 */

/** Plate size in scene units; matches the 16:10 project captures. */
export const W = 640
export const H = 400
const THICK = 14
const INK = '#0b0f2b'

interface Block {
  x: number
  y: number
  w: number
  h: number
  label?: string
  core?: boolean
  /** Lifts this region of the screenshot instead of drawing a labelled block. */
  crop?: boolean
}

interface Plate {
  top: string
  front: string
  side: string
  block: string
  hue: string
  blocks: Block[]
  /** Polylines on the surface that signals travel along. */
  traces: number[][]
}

const crop = (x: number, y: number, w: number, h: number): Block => ({ x: x / 2, y: y / 2, w: w / 2, h: h / 2, crop: true })
const block = (label: string, x: number, y: number, w: number, h: number, core = false): Block => ({ label, x, y, w, h, core })

export const plates: Plate[] = [
  {
    top: '#fcf8f0',
    front: '#e6d9c4',
    side: '#c4b193',
    block: '#fcf8f0',
    hue: '#ff8a57',
    // Regions of public/projects/naba.jpg, in its own pixels.
    blocks: [crop(1118, 8, 146, 52), crop(20, 168, 606, 196), crop(776, 194, 480, 402), crop(24, 512, 418, 72), crop(16, 716, 1248, 50)],
    traces: [],
  },
  {
    top: '#6b46f2',
    front: '#5233cf',
    side: '#3c21a3',
    block: '#b9a6ff',
    hue: '#b9a6ff',
    blocks: [
      block('Agentic pipelines', 36, 40, 164, 84, true),
      block('Agent harnesses', 240, 40, 164, 84, true),
      block('MCP servers', 36, 176, 164, 84, true),
      block('Tool calling', 240, 176, 164, 84, true),
      block('OpenAI', 468, 40, 136, 50),
      block('Anthropic', 468, 125, 136, 50),
      block('Gemini', 468, 210, 136, 50),
      block('Local LLMs', 36, 312, 164, 52),
      block('Ollama', 240, 312, 164, 52),
      block('Hugging Face', 468, 312, 136, 52),
    ],
    traces: [
      [118, 82, 322, 82, 322, 218, 118, 218, 118, 82],
      [322, 82, 436, 82, 436, 65, 536, 65],
      [322, 82, 436, 82, 436, 150, 536, 150],
      [322, 82, 436, 82, 436, 235, 536, 235],
      [322, 218, 322, 338, 118, 338],
      [322, 338, 536, 338],
    ],
  },
  {
    top: '#1f66ff',
    front: '#124cd0',
    side: '#0a369c',
    block: '#a9c8ff',
    hue: '#a9c8ff',
    blocks: [
      block('Java', 40, 40, 160, 88),
      block('Node.js', 40, 168, 160, 72),
      block('Express', 40, 280, 160, 80),
      block('Kafka', 272, 40, 96, 320),
      block('PostgreSQL', 440, 40, 160, 140),
      block('MongoDB', 440, 220, 160, 140),
    ],
    traces: [
      [120, 84, 320, 84],
      [120, 204, 320, 204],
      [120, 204, 120, 320],
      [120, 320, 320, 320],
      [320, 110, 520, 110],
      [320, 290, 520, 290],
    ],
  },
  {
    top: '#00a577',
    front: '#00845f',
    side: '#006047',
    block: '#9cebd0',
    hue: '#9cebd0',
    blocks: [
      block('GitHub Actions', 36, 40, 156, 80),
      block('Jenkins', 36, 160, 156, 80),
      block('Maven', 36, 280, 156, 80),
      block('Docker', 250, 130, 130, 140),
      block('Continuous deployment', 222, 306, 186, 54, true),
      block('Kubernetes', 448, 40, 156, 140),
      block('AWS', 448, 220, 156, 140),
    ],
    traces: [
      [114, 80, 222, 80, 222, 180, 315, 180],
      [114, 200, 315, 200],
      [114, 320, 114, 200],
      [315, 200, 315, 333],
      [315, 180, 420, 180, 420, 110, 526, 110],
      [315, 333, 526, 333],
      [526, 110, 526, 290],
    ],
  },
]

/** Where signals drop from one plate to the next: the front margin, clear of every block. */
const LINKS = [
  [18, 384],
  [212, 384],
  [424, 384],
  [622, 384],
]

export interface Pose {
  /** Radians. Zero is square to the viewer. */
  yaw: number
  /** Sine of the viewing angle: 1 looks straight down. */
  pitch: number
  scale: number
  x: number
  y: number
  /** Height the camera is centred on. */
  look: number
  z: number[]
  /** How far each plate's blocks stand up, 0 to 1. */
  raise: number[]
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const mixAll = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t))

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  return {
    yaw: mix(a.yaw, b.yaw, t),
    pitch: mix(a.pitch, b.pitch, t),
    scale: mix(a.scale, b.scale, t),
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    look: mix(a.look, b.look, t),
    z: mixAll(a.z, b.z, t),
    raise: mixAll(a.raise, b.raise, t),
  }
}

/** Lifts a plate clear of the top of any viewport. Plates stay opaque, so nothing ghosts through. */
export const AWAY = 1300

/** Plate `active` in focus: the ones above have lifted away, the ones below wait. */
export function layerPose(active: number, view: Pick<Pose, 'scale' | 'x' | 'y'>): Pose {
  return {
    ...view,
    yaw: -0.46,
    pitch: 0.64,
    look: -40,
    z: plates.map((_, i) => (i < active ? AWAY : (active - i) * 150)),
    raise: plates.map((_, i) => (i === active ? 1 : 0.2)),
  }
}

export function drawScene(ctx: CanvasRenderingContext2D, pose: Pose, opts: { dpr: number; time: number; font: string; image: HTMLImageElement }) {
  const { dpr, time, font, image } = opts
  const s = pose.scale * dpr
  const cos = Math.cos(pose.yaw)
  const sin = Math.sin(pose.yaw)
  const rise = Math.sqrt(Math.max(0, 1 - pose.pitch ** 2))

  const project = (u: number, v: number, z: number): [number, number] => {
    const du = u - W / 2
    const dv = v - H / 2
    return [
      pose.x * dpr + (du * cos - dv * sin) * s,
      pose.y * dpr + ((du * sin + dv * cos) * pose.pitch - (z - pose.look) * rise) * s,
    ]
  }

  /** Draw in surface units on the plane at height z. */
  const onPlane = (z: number) => {
    const [e, f] = project(0, 0, z)
    ctx.setTransform(cos * s, sin * pose.pitch * s, -sin * s, cos * pose.pitch * s, e, f)
  }

  const quad = (pts: [number, number][], fill: string) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.beginPath()
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }

  /** The two walls that face the viewer; yaw stays in (-90deg, 90deg), so the front wall always does. */
  const walls = (b: Block, lo: number, hi: number, front: string, side: string) => {
    if (hi - lo < 0.1) return
    const edge = sin < 0 ? b.x : b.x + b.w
    quad([project(edge, b.y, hi), project(edge, b.y + b.h, hi), project(edge, b.y + b.h, lo), project(edge, b.y, lo)], side)
    const y = b.y + b.h
    quad([project(b.x, y, hi), project(b.x + b.w, y, hi), project(b.x + b.w, y, lo), project(b.x, y, lo)], front)
  }

  const signal = (length: number, offset: number) => {
    ctx.setLineDash([22, length])
    ctx.lineDashOffset = -((time * 90 + offset) % (length + 22))
  }

  for (let i = plates.length - 1; i >= 0; i--) {
    const plate = plates[i]
    const z = pose.z[i]

    // Links up to this plate from the one below, drawn before it covers them.
    if (i < plates.length - 1) {
      // Links only show at working distance, not while closed up or lifting away.
      const gap = z - pose.z[i + 1]
      const strength = Math.min(1, Math.max(0, (gap - 30) / 30)) * Math.min(1, Math.max(0, (300 - gap) / 120))
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.lineCap = 'round'
      for (const [n, [u, v]] of LINKS.entries()) {
        const [x1, y1] = project(u, v, z - THICK)
        const [x2, y2] = project(u, v, pose.z[i + 1])
        const length = Math.hypot(x2 - x1, y2 - y1) / dpr
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = plates[i + 1].hue
        ctx.globalAlpha = 0.45 * strength
        ctx.lineWidth = 1.5 * dpr
        ctx.stroke()
        ctx.globalAlpha = strength
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 3 * dpr
        ctx.setLineDash([14 * dpr, length * dpr])
        ctx.lineDashOffset = -(((time * 80 + n * 47) % (length + 14)) * dpr)
        ctx.stroke()
        ctx.setLineDash([])
      }
      ctx.globalAlpha = 1
    }

    walls({ x: 0, y: 0, w: W, h: H }, z - THICK, z, plate.front, plate.side)
    onPlane(z)
    ctx.fillStyle = plate.top
    ctx.fillRect(0, 0, W, H)

    if (i === 0) {
      if (image.complete && image.naturalWidth) ctx.drawImage(image, 0, 0, W, H)
    } else {
      ctx.lineCap = 'butt'
      ctx.lineJoin = 'round'
      plate.traces.forEach((t, n) => {
        ctx.beginPath()
        let length = 0
        for (let p = 0; p < t.length; p += 2) {
          if (p) {
            ctx.lineTo(t[p], t[p + 1])
            length += Math.abs(t[p] - t[p - 2]) + Math.abs(t[p + 1] - t[p - 1])
          } else ctx.moveTo(t[p], t[p + 1])
        }
        ctx.setLineDash([])
        ctx.strokeStyle = plate.side
        ctx.lineWidth = 5
        ctx.stroke()
        signal(length, n * 61)
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 3
        ctx.stroke()
        ctx.setLineDash([])
      })
    }

    // Back to front, so nearer blocks cover the ones behind them.
    const depth = (b: Block) => (b.x + b.w / 2) * sin + (b.y + b.h / 2) * cos
    for (const b of [...plate.blocks].sort((p, q) => depth(p) - depth(q))) {
      const height = (b.core ? 40 : 24) * pose.raise[i]
      if (b.crop && height < 0.1) continue
      // Contact shadow, cast down the surface.
      onPlane(z)
      ctx.fillStyle = 'rgba(11, 15, 43, 0.22)'
      ctx.fillRect(b.x + height * 0.35, b.y + height * 0.35, b.w, b.h)
      walls(b, z, z + height, plate.front, plate.side)
      onPlane(z + height)
      if (b.crop) {
        if (image.naturalWidth) ctx.drawImage(image, b.x * 2, b.y * 2, b.w * 2, b.h * 2, b.x, b.y, b.w, b.h)
        continue
      }
      ctx.fillStyle = b.core ? '#fff' : plate.block
      ctx.fillRect(b.x, b.y, b.w, b.h)
      ctx.fillStyle = INK
      ctx.font = `600 16px ${font}`
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(b.label ?? '', b.x + 12, b.y + b.h - 14, b.w - 20)
    }
  }
}
