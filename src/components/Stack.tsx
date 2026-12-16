'use client'

import { useEffect, useRef } from 'react'
import { AWAY, drawScene, layerPose, mixPose, plates, W, type Pose } from './stackScene'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/**
 * Pinned canvas behind its parent section. Every `[data-stop]` in that section is
 * one camera stop, reached when the element is centred: hero, four layers, project.
 */
export function Stack({ image: src }: { image: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const section = canvas?.closest('section')
    if (!canvas || !ctx || !section) return

    const stops = [...section.querySelectorAll<HTMLElement>('[data-stop]')]
    const slot = section.querySelector<HTMLElement>('[data-slot]')
    const root = document.documentElement
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const font = getComputedStyle(canvas).fontFamily
    const image = new Image()
    image.src = src

    let poses: Pose[] = []
    let centers: number[] = []
    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let last = 0
    let time = 0
    let visible = true
    let position = -1
    let intro = window.scrollY > 80 || still.matches ? 1 : 0
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

    const measure = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      centers = stops.map((el) => {
        const r = el.getBoundingClientRect()
        return r.top + window.scrollY + r.height / 2
      })

      const wide = window.matchMedia('(min-width: 64rem)').matches
      const column = Math.min(width, 1680)
      const scale = wide ? Math.min(column * 0.47, height * 0.82) / W : Math.min((width * 0.92) / 750, height / 560)
      const x = wide ? width / 2 + column * 0.225 : width / 2
      const layer = { scale: scale * (wide ? 1.08 : 1), x, y: height * (wide ? 0.5 : 0.52) }
      const box = slot?.getBoundingClientRect()
      const flat = box?.width ? { scale: box.width / W, x: box.left + box.width / 2 } : { scale: Math.min(width - 40, height * 0.98) / W, x: width / 2 }

      poses = [
        {
          yaw: -0.6,
          pitch: 0.52,
          scale,
          x,
          y: height * (wide ? 0.52 : 0.54),
          look: -110,
          z: plates.map((_, i) => i * -78),
          raise: plates.map((_, i) => (i ? 0.5 : 0)),
        },
        ...plates.map((_, i) => layerPose(i, layer)),
        {
          ...flat,
          yaw: 0,
          pitch: 1,
          y: height * (wide ? 0.5 : 0.56),
          look: 0,
          z: plates.map((_, i) => i * -14),
          raise: plates.map(() => 0),
        },
      ]
    }

    /** Which stop the viewport is at, as a float. */
    const locate = () => {
      const y = window.scrollY + window.innerHeight / 2
      const next = centers.findIndex((c) => c > y)
      if (next === 0) return 0
      if (next < 0) return centers.length - 1
      return next - 1 + (y - centers[next - 1]) / (centers[next] - centers[next - 1])
    }

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const target = locate()
      root.dataset.layer = stops[Math.round(target)].dataset.stop

      if (still.matches) {
        position = Math.round(target)
      } else {
        position = position < 0 ? target : position + (target - position) * (1 - Math.exp(-dt * 11))
        intro = Math.min(1, intro + dt / 1.5)
        time += dt
        pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 5))
        pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 5))
      }

      // Hold each stop for a moment, then travel.
      const from = Math.min(Math.floor(position), poses.length - 2)
      const pose = mixPose(poses[from], poses[from + 1], smooth(clamp((position - from - 0.18) / 0.64)))

      const free = 1 - clamp(position - (poses.length - 2))
      pose.yaw += pointer.x * 0.09 * free
      pose.pitch += pointer.y * 0.05 * free

      // Page load: the layers land one after another, bottom first.
      if (intro < 1) {
        plates.forEach((_, i) => {
          const t = clamp(intro * 1.9 - (plates.length - 1 - i) * 0.3)
          const e = 1 - (1 - t) ** 4
          pose.z[i] += (1 - e) * AWAY
        })
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawScene(ctx, pose, { dpr, time, font, image })
    }

    const loop = (now: number) => {
      frame = 0
      draw(now)
      if (visible && !still.matches) frame = requestAnimationFrame(loop)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const resize = () => {
      measure()
      wake()
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1
    }

    measure()
    wake()
    image.onload = wake
    // Font metrics move the stops; the observer also catches viewport changes.
    const sizes = new ResizeObserver(resize)
    sizes.observe(section)
    sizes.observe(canvas)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    seen.observe(section)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    still.addEventListener('change', wake)

    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('pointermove', move)
      still.removeEventListener('change', wake)
      delete root.dataset.layer
    }
  }, [src])

  return (
    <div aria-hidden='true' className='pointer-events-none absolute inset-0 z-10 lg:z-0'>
      <div className='stage'>
        <canvas ref={ref} className='h-full w-full' />
      </div>
    </div>
  )
}
