import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

type OrbitNode = {
  no: string
  label: string
  to: string
  ring: 'outer' | 'inner'
  slot: number
}

/** Every page of the portal, placed on one of two rings around the sphere. */
export const ORBIT_PAGES: OrbitNode[] = [
  { no: '01', label: 'Registration', to: '/registration', ring: 'outer', slot: 0 },
  { no: '02', label: 'Fees', to: '/fees', ring: 'outer', slot: 1 },
  { no: '03', label: 'Date sheet', to: '/datesheet', ring: 'outer', slot: 2 },
  { no: '04', label: 'Results', to: '/results', ring: 'outer', slot: 3 },
  { no: '05', label: 'Courses', to: '/my-courses', ring: 'inner', slot: 0 },
  { no: '06', label: 'Exams', to: '/exams', ring: 'inner', slot: 1 },
  { no: '07', label: 'Resources', to: '/resources', ring: 'inner', slot: 2 },
  { no: '08', label: 'Challan', to: '/verify-challan', ring: 'inner', slot: 3 },
]

/** Each ring has four slots. Speed is degrees of turn per second. */
const RINGS = {
  outer: { count: 4, offset: -90, speed: 3.2 },
  // Both rings turn at the same rate, so a page from one ring never runs into
  // a page from the other.
  inner: { count: 4, offset: -45, speed: 3.2 },
} as const

const MERIDIANS = [0, 30, 60, 90, 120, 150]

/** Latitude rings of the wireframe globe: cos/sin of 30° and 60°. */
const LATITUDES = [
  { scale: 0.866, z: 0.5 },
  { scale: 0.5, z: 0.866 },
  { scale: 0.866, z: -0.5 },
  { scale: 0.5, z: -0.866 },
]

type OrbitSystemProps = {
  /** Called when the centre sphere is pressed without a drag. */
  onEnter: () => void
}

/**
 * The centre of the landing page: a wireframe sphere that turns on its axis,
 * with the portal pages on two rings around it. Drag the sphere to turn the
 * rings by hand; point at a page to hold the rings still.
 */
export function OrbitSystem({ onEnter }: OrbitSystemProps) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const globeRef = useRef<HTMLSpanElement>(null)
  const nodesRef = useRef<Array<HTMLAnchorElement | null>>([])
  const [sphereRadius, setSphereRadius] = useState(0)

  const motion = useRef({
    elapsed: 0,
    manual: 0,
    dragging: false,
    paused: false,
    lastX: 0,
    moved: 0,
    suppressClick: false,
    outerRadius: 40.5,
  })

  // The field is square, so one measurement drives every radius.
  useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      motion.current.outerRadius = width < 520 ? 35 : 40.5
      setSphereRadius(width * 0.2)
    })
    observer.observe(field)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let previous = performance.now()

    function draw() {
      const state = motion.current
      const turn = state.elapsed + state.manual

      ORBIT_PAGES.forEach((node, index) => {
        const element = nodesRef.current[index]
        if (!element) return
        const ring = RINGS[node.ring]
        const radius = node.ring === 'outer' ? state.outerRadius : 30
        const angle = (Math.PI / 180) * (ring.offset + (360 / ring.count) * node.slot + ring.speed * turn)
        element.style.left = `${50 + Math.cos(angle) * radius}%`
        element.style.top = `${50 + Math.sin(angle) * radius}%`
      })

      if (globeRef.current) {
        globeRef.current.style.transform = `rotateX(-12deg) rotateY(${turn * 1.6}deg)`
      }
    }

    function step(now: number) {
      const delta = Math.min(now - previous, 64) / 1000
      previous = now
      const state = motion.current
      if (!state.dragging && !state.paused && !reduceMotion) state.elapsed += delta * 10
      draw()
      frame = requestAnimationFrame(step)
    }

    draw()
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [sphereRadius])

  function hold(value: boolean) {
    motion.current.paused = value
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    const state = motion.current
    state.dragging = true
    state.lastX = event.clientX
    state.moved = 0
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLButtonElement>) {
    const state = motion.current
    if (!state.dragging) return
    const delta = event.clientX - state.lastX
    state.lastX = event.clientX
    state.moved += Math.abs(delta)
    state.manual -= delta * 0.4
  }

  function handlePointerUp(event: React.PointerEvent<HTMLButtonElement>) {
    const state = motion.current
    state.dragging = false
    state.suppressClick = state.moved > 8
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function handleClick() {
    const state = motion.current
    if (state.suppressClick) {
      state.suppressClick = false
      return
    }
    onEnter()
  }

  return (
    <div className="mt-8 sm:mt-10">
      <div
        ref={fieldRef}
        role="group"
        aria-label="Pages of the portal"
        className="relative mx-auto aspect-square w-full max-w-[32rem] select-none"
      >
        <span aria-hidden="true" className="lp-ring" style={{ width: '81%', height: '81%' }} />
        <span
          aria-hidden="true"
          className="lp-ring hidden sm:block"
          style={{ width: '59%', height: '59%' }}
        />

        <button
          type="button"
          className="lp-sphere"
          aria-label="Sign in to open the portal"
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <span aria-hidden="true" className="lp-sphere-shade" />
          <span aria-hidden="true" className="lp-sphere-grid">
            <span
              ref={globeRef}
              className="lp-globe"
              style={{ ['--sphere-r' as string]: `${sphereRadius}px` }}
            >
              {MERIDIANS.map((angle) => (
                <span
                  key={`m-${angle}`}
                  className="lp-meridian"
                  style={{ transform: `translate(-50%, -50%) rotateY(${angle}deg)` }}
                />
              ))}
              {LATITUDES.map((line) => (
                <span
                  key={`l-${line.z}`}
                  className="lp-latitude"
                  style={{
                    width: `${line.scale * 100}%`,
                    height: `${line.scale * 100}%`,
                    transform: `translate(-50%, -50%) rotateX(90deg) translateZ(calc(var(--sphere-r) * ${line.z}))`,
                  }}
                />
              ))}
            </span>
          </span>
          <span aria-hidden="true" className="lp-sphere-gloss" />
          <span className="lp-sphere-text">
            <span className="lp-mono text-[0.5rem] tracking-[0.22em] opacity-60">Portal</span>
            <span className="lp-serif text-[clamp(1.05rem,3vw,1.6rem)] leading-none">Sign in</span>
          </span>
        </button>

        {ORBIT_PAGES.map((node, index) => (
          <Link
            key={node.to}
            to={node.to}
            ref={(element) => {
              nodesRef.current[index] = element
            }}
            onMouseEnter={() => hold(true)}
            onMouseLeave={() => hold(false)}
            onFocus={() => hold(true)}
            onBlur={() => hold(false)}
            className={node.ring === 'inner' ? 'lp-node lp-node-inner' : 'lp-node'}
            style={{ left: '50%', top: '50%' }}
          >
            <span className="lp-node-no">{node.no}</span>
            {node.label}
          </Link>
        ))}
      </div>

      <p className="lp-mono mt-5 text-center text-[0.5rem] text-[var(--lp-ink-mute)]">
        Drag the sphere to turn the orbit · Choose a page
      </p>
    </div>
  )
}
