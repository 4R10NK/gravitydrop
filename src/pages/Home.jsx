// Startsidan: titel, knappar till spelets lägen och långsamt fallande block i bakgrunden.
import BlockBackground from '@/components/BlockBackground'
import Button from '@/components/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { getActiveGame, getLevelProgress } from '@/lib/gameStorage'
import { nextLevel } from '@/lib/progress'

export default function Home() {
  // Pågående nivå (lämnad mitt i) går före nästa oklarade nivå.
  const active = getActiveGame()
  const next = active?.levelId ?? nextLevel(getLevelProgress())
  const hasProgress = next > 1 || !!active
  const reducedMotion = useReducedMotion()

  return (
    <div className="safe-area relative min-h-[100dvh] overflow-hidden">
      <BlockBackground animate={!reducedMotion} />

      {/* Innehållet ligger ovanpå bakgrunden (relative + z-10). */}
      <main className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-sm flex-col px-5 py-6">
        <div className="flex justify-end">
          <Button to="/settings" variant="ghost" fullWidth={false}>
            Settings
          </Button>
        </div>

        {/* Titeln, centrerad i den lediga ytan. */}
        <div className="flex flex-1 flex-col items-center justify-center text-center motion-safe:animate-fade-in">
          <h1 className="font-heading text-5xl font-bold tracking-tight text-text">
            GRAVITY <span className="text-terracotta">DROP</span>
          </h1>
          <p className="mt-6 text-sm text-text/70">
            {active
              ? `Level ${next} in progress`
              : hasProgress ? `Next up: level ${next}` : 'Turn the board. Clear the blocks.'}
          </p>
        </div>

        <nav className="flex flex-col gap-3 pb-4 motion-safe:animate-fade-in">
          <Button to={`/game/${next}`}>{hasProgress ? 'Continue' : 'Play'}</Button>
          <Button to="/levels" variant="secondary">Levels</Button>
          <Button to="/daily" variant="secondary">Daily Challenge</Button>
          <Button to="/endless" variant="secondary">Endless</Button>
        </nav>
      </main>
    </div>
  )
}
