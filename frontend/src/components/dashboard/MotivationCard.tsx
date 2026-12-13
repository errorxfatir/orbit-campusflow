import sunsetQuote from '@/assets/images/sunset-quote.webp'
import { cn } from '@/lib/utils'

export function MotivationCard({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        'relative isolate flex min-h-[9.5rem] items-center overflow-hidden rounded-panel border border-line-strong p-5 shadow-card sm:p-7',
        className,
      )}
    >
      <img
        src={sunsetQuote}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover object-[72%_center] grayscale-[0.45] sepia-[0.3] saturate-[0.7]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#efeae0_0%,rgba(239,234,224,0.94)_45%,rgba(239,234,224,0.15)_100%)]"
      />

      <blockquote className="max-w-md">
        <p className="font-serif text-2xl italic leading-tight text-ice sm:text-[1.75rem] lg:text-3xl">
          “Dream bigger,
          <br />
          Study harder.”
        </p>
        <footer className="mt-2.5 font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-lavender-dim">
          — Orbit
        </footer>
      </blockquote>
    </section>
  )
}
