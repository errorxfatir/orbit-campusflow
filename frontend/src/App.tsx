export default function App() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(160,32,240,0.22),transparent_60%),radial-gradient(ellipse_at_80%_100%,rgba(255,52,125,0.14),transparent_55%)]"
      />

      <div className="relative flex flex-col items-center text-center">
        <div className="glass mb-6 grid size-16 place-items-center rounded-panel shadow-glow-neon">
          <span className="size-4 rounded-full bg-gradient-to-br from-magenta to-pink" />
        </div>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-gradient">ORBIT</h1>
        <p className="mt-2 text-sm text-lavender">Academia of your Own</p>

        <p className="mt-10 max-w-md text-sm leading-relaxed text-lavender">
          The project environment is ready. Frontend, Tailwind design tokens, router, query client,
          charts and icons are installed.
        </p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-lavender-dim">
          Add your reference mockups to the project. The Phase 1 dashboard build starts next.
        </p>
      </div>
    </main>
  )
}
