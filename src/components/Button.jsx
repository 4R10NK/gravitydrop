// Återanvändbar knapp för hela appen (kopierad från Echo Path, ljust tema).
// - Med `to` blir den en länk till en annan skärm (react-router <Link>).
// - Utan `to` blir den en vanlig <button> som kör `onClick`.
// Utseendet väljs med `variant`. Lägg till fler varianter i VARIANTS vid behov.
// `fullWidth={false}` ger en knapp som bara är så bred som innehållet.
import { Link } from 'react-router-dom'

const VARIANTS = {
  // Vit text på terracotta har kontrast cirka 3,2:1. Det räcker bara för stor text,
  // därför är primärknappens text 20 px bold (text-xl). Samma "kloss" skugga som blocken.
  primary: 'bg-terracotta text-white text-xl shadow-block hover:brightness-105',
  // Heltäckande bakgrund, så att blocken i bakgrunden aldrig syns genom texten.
  secondary: 'border border-text/15 bg-board text-text text-lg shadow-block hover:bg-slot',
  ghost: 'text-text/70 text-lg hover:bg-board hover:text-text',
  // För sådant som inte går att ångra, t.ex. "Reset all progress" (Settings, fas 2b).
  danger: 'border border-terracotta/60 bg-terracotta/10 text-text text-lg hover:bg-terracotta/20',
}

// Gemensamt för alla varianter: stor tumyta (h-14 = 56 px, minst 44 px krävs), rundade hörn,
// liten "tryck" effekt (active:scale-95) och tydlig ring vid tangentbordsfokus.
// Textstorleken ligger i varianten (inte här), så att två storleksklasser aldrig krockar.
const BASE =
  'flex h-14 items-center justify-center gap-2 rounded-2xl px-6 ' +
  'font-heading font-bold tracking-wide select-none ' +
  'transition duration-150 active:scale-95 ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/70'

export default function Button({ to, onClick, variant = 'primary', fullWidth = true, className = '', children, ...rest }) {
  // Bredden styrs med en prop i stället för className: två breddklasser samtidigt (w-full + w-auto)
  // ger ingen säker vinnare i Tailwind (lärdom från ColorFlood).
  const width = fullWidth ? 'w-full' : ''
  const classes = `${BASE} ${width} ${VARIANTS[variant] ?? VARIANTS.primary} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onClick} className={classes} {...rest}>
      {children}
    </button>
  )
}
