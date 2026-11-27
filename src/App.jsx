// Tillfällig startskärm (fas 0). Visar bara att Vite, React och Tailwind fungerar
// och att färgtemat är rätt. Ersätts av Home och en router i fas 2.
const PREVIEW = ['bg-terracotta', 'bg-sage', 'bg-ocean', 'bg-mustard', 'bg-plum', 'stone-pattern']

export default function App() {
  return (
    <main className="safe-area flex min-h-full flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="grid grid-cols-3 gap-gap rounded-block bg-board p-2" aria-hidden="true">
        {PREVIEW.map((cls) => (
          <div key={cls} className={`h-10 w-10 rounded-block shadow-block ${cls}`} />
        ))}
      </div>
      <h1 className="font-heading text-4xl font-bold text-text">Gravity Drop</h1>
      <p className="max-w-xs text-muted">Fas 0 klar. Spelet byggs i nästa fas.</p>
    </main>
  )
}
