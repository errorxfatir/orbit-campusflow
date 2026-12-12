import { cn } from '@/lib/utils'

/**
 * Orbit's robot mascot, drawn as SVG so it stays sharp at any size and never
 * loads an external asset. Decorative only — it is hidden from screen readers.
 */
export function RobotMascot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 180"
      className={cn('overflow-visible', className)}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="bot-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7F2FF" />
          <stop offset="1" stopColor="#C9BEE8" />
        </linearGradient>
        <linearGradient id="bot-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1B1030" />
          <stop offset="1" stopColor="#2E1348" />
        </linearGradient>
        <linearGradient id="bot-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E02BFF" />
          <stop offset="1" stopColor="#FF347D" />
        </linearGradient>
        <radialGradient id="bot-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#A020F0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#A020F0" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ambient halo + ring */}
      <ellipse cx="80" cy="108" rx="74" ry="58" fill="url(#bot-halo)" />
      <ellipse
        cx="80"
        cy="126"
        rx="66"
        ry="16"
        stroke="url(#bot-glow)"
        strokeOpacity="0.5"
        strokeWidth="1.6"
        transform="rotate(-8 80 126)"
      />

      {/* antenna */}
      <path d="M80 40 L80 26" stroke="#C9BEE8" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="80" cy="22" r="6" fill="url(#bot-glow)" />

      {/* head */}
      <rect x="38" y="40" width="84" height="62" rx="24" fill="url(#bot-shell)" />
      <rect x="48" y="52" width="64" height="38" rx="17" fill="url(#bot-visor)" />
      {/* eyes */}
      <circle cx="66" cy="71" r="4.6" fill="#E7FBFF" />
      <circle cx="94" cy="71" r="4.6" fill="#E7FBFF" />
      <circle cx="67.2" cy="69.4" r="1.5" fill="#fff" />
      <circle cx="95.2" cy="69.4" r="1.5" fill="#fff" />
      {/* cheeks */}
      <rect x="57" y="80" width="9" height="2.6" rx="1.3" fill="#E02BFF" fillOpacity="0.8" />
      <rect x="94" y="80" width="9" height="2.6" rx="1.3" fill="#E02BFF" fillOpacity="0.8" />

      {/* ears */}
      <rect x="30" y="62" width="9" height="22" rx="4.5" fill="#D6CBEF" />
      <rect x="121" y="62" width="9" height="22" rx="4.5" fill="#D6CBEF" />

      {/* body */}
      <rect x="52" y="106" width="56" height="42" rx="18" fill="url(#bot-shell)" />
      <rect
        x="68"
        y="120"
        width="24"
        height="14"
        rx="7"
        fill="#1B1030"
        stroke="#E02BFF"
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      <circle cx="80" cy="127" r="3.4" fill="url(#bot-glow)" />
      {/* arms */}
      <rect x="38" y="112" width="12" height="28" rx="6" fill="#D6CBEF" />
      <rect x="110" y="112" width="12" height="28" rx="6" fill="#D6CBEF" />

      {/* feet */}
      <rect x="58" y="148" width="18" height="9" rx="4.5" fill="#B9ACDC" />
      <rect x="84" y="148" width="18" height="9" rx="4.5" fill="#B9ACDC" />
    </svg>
  )
}
