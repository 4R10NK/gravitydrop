// Lugn bakgrund bakom startsidan: några rundade block i spelets fem färger som faller
// väldigt långsamt nedåt och börjar om uppifrån (ersätter Echo Paths StarBackground).
// Seedad slump (mulberry32) gör att bakgrunden ser likadan ut varje gång appen öppnas.
// animate={false} (Reduced motion i Settings eller i telefonen) ger stillastående block.
// motion-safe: är ett extra skydd om telefonens inställning ändras medan sidan är öppen.
import { mulberry32 } from '@/lib/rng'

const BLOCK_COUNT = 12
const BLOCK_SEED = 20261127
const BLOCK_OPACITY = 0.18

// Hela klassnamnen skrivs ut här, så att Tailwind hittar dem när CSS:en byggs.
// Ordningen följer blockfärgerna: 1 terracotta, 2 sage, 3 ocean, 4 mustard, 5 plum.
const COLOR_CLASSES = ['bg-terracotta', 'bg-sage', 'bg-ocean', 'bg-mustard', 'bg-plum']

// Skapas en gång när filen laddas, inte vid varje rendering.
const BLOCKS = (() => {
  const rng = mulberry32(BLOCK_SEED)
  return Array.from({ length: BLOCK_COUNT }, (_, i) => ({
    id: i,
    color: COLOR_CLASSES[i % COLOR_CLASSES.length], // alla färger kommer med
    size: 28 + Math.round(rng() * 36), // 28 till 64 px
    left: rng() * 90, // procent från vänster
    phase: rng(), // var i fallet blocket börjar (0 = överst, 1 = nederst)
    duration: 45 + rng() * 45, // 45 till 90 sekunder för ett helt fall
  }))
})()

export default function BlockBackground({ animate = true }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {BLOCKS.map(block => (
        <span
          key={block.id}
          className={
            `absolute rounded-block shadow-block ${block.color} ` +
            (animate ? 'motion-safe:animate-block-drift' : '')
          }
          style={{
            left: `${block.left}%`,
            // I rörelse startar alla högst upp och keyframen flyttar dem. Negativ fördröjning gör
            // att varje block redan är en bit in i sitt fall, så de är utspridda från början.
            // Stilla: blocken står där de skulle ha varit.
            top: animate ? 0 : `${block.phase * 100}%`,
            width: `${block.size}px`,
            height: `${block.size}px`,
            opacity: BLOCK_OPACITY,
            animationDuration: `${block.duration}s`,
            animationDelay: `${-block.phase * block.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
