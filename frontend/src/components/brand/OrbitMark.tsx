/** Orbit logo mark: a ringed planet drawn in ink and rust. */
export function OrbitMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="orbit-mark-planet" cx="0.35" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#5A5647" />
          <stop offset="0.55" stopColor="#2A2820" />
          <stop offset="1" stopColor="#16150F" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="8" fill="url(#orbit-mark-planet)" />
      <ellipse
        cx="24"
        cy="24"
        rx="17"
        ry="6.4"
        stroke="#94401F"
        strokeWidth="2.6"
        transform="rotate(-27 24 24)"
      />
      <circle cx="38.6" cy="14.5" r="1.8" fill="#94401F" />
    </svg>
  )
}
