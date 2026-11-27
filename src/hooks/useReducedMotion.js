// Ska rörelserna i spelet vara lugnare? Ja om spelaren valt "Reduced motion" i Settings
// ELLER om telefonens egen inställning (prefers-reduced-motion) är på.
// Tailwinds `motion-safe:` ser bara telefonens inställning, därför behövs den här hooken i spelet.
import { useEffect, useState } from 'react'
import { getSettings } from '@/lib/gameStorage'

const QUERY = '(prefers-reduced-motion: reduce)'

function mediaQuery() {
  try {
    return window.matchMedia?.(QUERY) ?? null
  } catch {
    return null
  }
}

export function useReducedMotion() {
  // Inställningen läses en gång när skärmen öppnas (den ändras bara på Settings).
  const [setting] = useState(() => getSettings().reducedMotion === true)
  const [system, setSystem] = useState(() => mediaQuery()?.matches ?? false)

  // Telefonens inställning kan ändras medan appen är öppen.
  useEffect(() => {
    const mq = mediaQuery()
    if (!mq?.addEventListener) return undefined
    const onChange = e => setSystem(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return setting || system
}
