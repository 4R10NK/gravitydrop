// TILLFÄLLIG platshållare för skärmar som inte är byggda än.
// Ersätts av riktiga sidor en i taget (LevelSelect, GameScreen, Endless, Daily, Settings).
import { useParams } from 'react-router-dom'
import Button from '@/components/Button'

export default function Placeholder({ title }) {
  // useParams ger delarna av adressen som har ":" i routen, t.ex. { levelId: '12' } för /game/12.
  const params = useParams()

  return (
    <main className="safe-area mx-auto flex min-h-[100dvh] max-w-sm flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="font-heading text-3xl font-bold">{title}</h1>
      {Object.entries(params).map(([key, value]) => (
        <p key={key} className="text-text/70">
          {key}: {value}
        </p>
      ))}
      <p className="text-text/70">Coming soon</p>
      <Button to="/" variant="secondary" className="mt-4">
        Back
      </Button>
    </main>
  )
}
