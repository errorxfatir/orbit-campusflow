/** Orbit logo mark: a ringed planet drawn in the brand gradient. */
export function OrbitMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="orbit-mark-ring" x1="4" y1="10" x2="44" y2="40">
          <stop offset="0" stopColor="#A020F0" />
          <stop offset="0.55" stopColor="#E02BFF" />
          <stop offset="1" stopColor="#FF347D" />
        </linearGradient>
        <radialGradient id="orbit-mark-planet" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFC6F2" />
          <stop offset="0.5" stopColor="#E02BFF" />
          <stop offset="1" stopColor="#8A17C9" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="7.5" fill="url(#orbit-mark-planet)" />
      <ellipse
        cx="24"
        cy="24"
        rx="17"
        ry="6.4"
        stroke="url(#orbit-mark-ring)"
        strokeWidth="2.4"
        transform="rotate(-27 24 24)"
      />
      <circle cx="38.6" cy="14.5" r="1.6" fill="#FF347D" />
    </svg>
  )
}
