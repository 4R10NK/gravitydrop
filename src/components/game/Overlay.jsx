// Gemensam ruta ovanpå spelet (vinst, låst läge): dämpad bakgrund + panel i mitten (från Echo Path).
// role="dialog" + aria-modal talar om för skärmläsare att resten av skärmen är "bakom".
// delay (ms): vänta innan rutan tonar in, så man hinner se sista steget på brädet.
// Animationerna är motion-safe: med prefers-reduced-motion visas rutan direkt utan studs.
// titleClassName: färg på rubriken som Tailwind token, t.ex. "text-terracotta".
// animate={false}: ingen intoning alls (spelet skickar det när "Reduced motion" är på i Settings,
// som motion-safe inte känner till).
export default function Overlay({ title, titleClassName = 'text-text', delay = 0, animate = true, children }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 z-50 flex ${animate ? 'motion-safe:animate-fade-in' : ''} items-center justify-center bg-text/30 px-6 backdrop-blur-sm`}
      style={animate ? { animationDelay: `${delay}ms` } : undefined}
    >
      <div
        className={`w-full max-w-xs ${animate ? 'motion-safe:animate-pop-in' : ''} rounded-3xl border border-board bg-bg p-6 text-center shadow-2xl`}
        style={animate ? { animationDelay: `${delay}ms` } : undefined}
      >
        <h2 className={`mb-4 font-heading text-3xl font-bold ${titleClassName}`}>{title}</h2>
        {children}
      </div>
    </div>
  )
}
