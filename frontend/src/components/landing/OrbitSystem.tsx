import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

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
  onEnter?: () => void
  /**
   * `true` (default) links each page. Use `false` on the signed-out landing
   * page, where the pages cannot be opened yet and the ring only shows features.
   */
  linked?: boolean
  /** "card" is the smaller dashboard version. */
  variant?: 'hero' | 'card'
  kicker?: string
  title?: string
  hint?: string
  className?: string
  /** Pages to draw. Defaults to the eight portal pages. */
  pages?: OrbitNode[]
  /** Called after a ring item is chosen, so an overlay can close itself. */
  onPick?: () => void
  /** Extra classes for the square field, e.g. to widen it in a full-screen view. */
  fieldClassName?: string
  /** Marks the page that is open right now. */
  currentPath?: string
}

/**
 * The centre of the landing page: a wireframe sphere that turns on its axis,
 * with the portal pages on two rings around it. Drag the sphere to turn the
 * rings by hand; point at a page to hold the rings still.
 */
export function OrbitSystem({
  onEnter,
  linked = true,
  variant = 'hero',
  kicker = 'Portal',
  title = 'Sign in',
  hint,
  className,
  pages = ORBIT_PAGES,
  onPick,
  fieldClassName,
  currentPath,
}: OrbitSystemProps) {
  const fieldRef = useRef<HTMLDivElement>(null)
  const globeRef = useRef<HTMLSpanElement>(null)
  const nodesRef = useRef<Array<HTMLElement | null>>([])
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

  const isCard = variant === 'card'
  const nodeClass = isCard ? 'orbit-node' : 'lp-node'
  const ringCounts = {
    outer: pages.filter((page) => page.ring === 'outer').length,
    inner: pages.filter((page) => page.ring === 'inner').length,
  }

  // The field is square, so one measurement drives every radius.
  useEffect(() => {
    const field = fieldRef.current
    if (!field) return
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width
      const tight = width < 520
      motion.current.outerRadius = isCard ? (tight ? 34 : 38) : tight ? 35 : 40.5
      setSphereRadius(width * 0.2)
    })
    observer.observe(field)
    return () => observer.disconnect()
  }, [isCard])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let previous = performance.now()

    function draw() {
      const state = motion.current
      const turn = state.elapsed + state.manual

      pages.forEach((node, index) => {
        const element = nodesRef.current[index]
        if (!element) return
        const ring = RINGS[node.ring]
        const radius = node.ring === 'outer' ? state.outerRadius : 30
        const count = Math.max(ringCounts[node.ring], 1)
        const angle = (Math.PI / 180) * (ring.offset + (360 / count) * node.slot + ring.speed * turn)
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
  }, [sphereRadius, pages, ringCounts.inner, ringCounts.outer])

  function hold(value: boolean) {
    motion.current.paused = value
  }

  function handlePointerDown(event: React.PointerEvent<HTMLElement>) {
    const state = motion.current
    state.dragging = true
    state.lastX = event.clientX
    state.moved = 0
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    const state = motion.current
    if (!state.dragging) return
    const delta = event.clientX - state.lastX
    state.lastX = event.clientX
    state.moved += Math.abs(delta)
    state.manual -= delta * 0.4
  }

  function handlePointerUp(event: React.PointerEvent<HTMLElement>) {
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
    onEnter?.()
  }

  const pointerProps = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
  }

  const sphereBody = (
    <>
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
        <span className="lp-mono text-[0.5rem] tracking-[0.22em] opacity-60">{kicker}</span>
        <span className="lp-serif text-[clamp(1.05rem,3vw,1.6rem)] leading-none">{title}</span>
      </span>
    </>
  )

  return (
    <div className={cn(isCard ? 'w-full' : 'mt-8 sm:mt-10', className)}>
      <div
        ref={fieldRef}
        role="group"
        aria-label={linked ? 'Pages of the portal' : 'What the portal covers'}
        className={cn(
          'relative mx-auto aspect-square w-full select-none',
          isCard ? 'max-w-[30rem]' : 'max-w-[32rem]',
          fieldClassName,
        )}
      >
        <span
          aria-hidden="true"
          className={isCard ? 'orbit-ring' : 'lp-ring'}
          style={{ width: isCard ? '76%' : '81%', height: isCard ? '76%' : '81%' }}
        />
        {ringCounts.inner > 0 ? (
          <span
            aria-hidden="true"
            className={isCard ? 'orbit-ring orbit-ring-inner' : 'lp-ring hidden sm:block'}
            style={{ width: isCard ? '60%' : '59%', height: isCard ? '60%' : '59%' }}
          />
        ) : null}

        {onEnter ? (
          <button
            type="button"
            className={cn('lp-sphere', isCard && 'orbit-sphere')}
            aria-label={`${title}: open the portal`}
            onClick={handleClick}
            {...pointerProps}
          >
            {sphereBody}
          </button>
        ) : (
          <div className={cn('lp-sphere', isCard && 'orbit-sphere')} aria-hidden="true" {...pointerProps}>
            {sphereBody}
          </div>
        )}

        {pages.map((node, index) => {
          const inner = node.ring === 'inner'
          const current = currentPath === node.to
          const classes = cn(
            nodeClass,
            inner && `${nodeClass}-inner`,
            !linked && `${nodeClass}-static`,
            current && `${nodeClass}-current`,
          )
          const shared = {
            className: classes,
            style: { left: '50%', top: '50%' },
            onMouseEnter: () => hold(true),
            onMouseLeave: () => hold(false),
            onFocus: () => hold(true),
            onBlur: () => hold(false),
          }
          const body = (
            <>
              <span className={`${nodeClass}-no`}>{node.no}</span>
              {node.label}
            </>
          )

          return linked ? (
            <Link
              key={node.to}
              to={node.to}
              aria-current={current ? 'page' : undefined}
              onClick={onPick}
              ref={(element) => {
                nodesRef.current[index] = element
              }}
              {...shared}
            >
              {body}
            </Link>
          ) : (
            <span
              key={node.no}
              ref={(element) => {
                nodesRef.current[index] = element
              }}
              {...shared}
            >
              {body}
            </span>
          )
        })}
      </div>

      {hint ? (
        <p className="lp-mono mt-5 text-center text-[0.5rem] text-[var(--lp-ink-mute)]">{hint}</p>
      ) : null}
    </div>
  )
}
