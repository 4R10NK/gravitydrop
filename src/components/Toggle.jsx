// Återanvändbart reglage (på/av), t.ex. för inställningar (kopierat från Echo Path, ljust tema).
// Hela raden är EN knapp med role="switch": skärmläsare säger "Sound, switch, on" och
// aria-checked talar om läget. Stor tryckyta (minst 56 px hög), man behöver inte träffa själva reglaget.
// - badge: litet märke bredvid rubriken, t.ex. "Coming soon"
// - children: extra innehåll under beskrivningen
import { useId } from 'react'

export default function Toggle({ checked, onChange, label, description, disabled = false, badge, children }) {
  const id = useId()
  const labelId = `${id}-label`
  const descId = `${id}-desc`

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={
        'flex min-h-14 w-full items-center gap-4 rounded-2xl px-4 py-3 text-left text-text ' +
        'transition-colors hover:bg-board focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/70 ' +
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent'
      }
    >
      <span className="flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span id={labelId} className="font-heading text-base font-bold">{label}</span>
          {badge && (
            <span className="rounded-full bg-board px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-text/70">
              {badge}
            </span>
          )}
        </span>
        {description && <span id={descId} className="mt-0.5 block text-sm text-text/70">{description}</span>}
        {children}
      </span>

      {/* Själva reglaget: terracotta när det är på, knoppen glider åt höger. */}
      <span
        aria-hidden="true"
        className={`relative h-8 w-14 shrink-0 rounded-full motion-safe:transition-colors ${checked ? 'bg-terracotta' : 'bg-slot'}`}
      >
        <span
          className={`absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow motion-safe:transition-transform ${checked ? 'translate-x-6' : ''}`}
        />
      </span>
    </button>
  )
}
