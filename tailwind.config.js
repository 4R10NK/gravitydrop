/** @type {import('tailwindcss').Config} */
// Färgtemat för Gravity Drop: varmt och taktilt, som lerblock på ett papper.
// Bara ljust tema (beslut 2026-11-27).
// Använd alltid dessa namn (t.ex. `bg-board`, `text-muted`) i stället för egna hexkoder.
// Blockfärgerna har en fast ordning: färg 1 = terracotta, 2 = sage, 3 = ocean, 4 = mustard, 5 = plum.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F4EFE6', // bakgrund
        board: '#E6DDCF', // brädet
        slot: '#DCD1C0', // tom ruta
        terracotta: '#D9734E', // färg 1
        sage: '#7FA77A', // färg 2
        ocean: '#4E7FA8', // färg 3
        mustard: '#E0B44C', // färg 4
        plum: '#8C5A8C', // färg 5
        stone: '#6E6A64', // sten (med diagonal randning som mönster)
        text: '#2E2A25', // text
        muted: '#8A8276', // sekundär text
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        block: '10px', // rundade hörn på blocken
      },
      spacing: {
        gap: '4px', // mellanrum mellan blocken
      },
      boxShadow: {
        // Mjuk skugga nedåt så att blocken ser ut som klossar
        block: '0 3px 0 rgba(0, 0, 0, 0.15)',
      },
      keyframes: {
        // Mjuk intoning (startsidan, overlays). Från ColorFlood.
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(-8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        // Panel som studsar in (overlays). Från ColorFlood.
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.6)' },
          '70%': { opacity: '1', transform: 'scale(1.06)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        // Blocken i startsidans bakgrund: faller från strax ovanför skärmen till strax under.
        'block-drift': {
          from: { transform: 'translateY(-15vh)' },
          to: { transform: 'translateY(115vh)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.6s ease-out both',
        'pop-in': 'pop-in 0.4s ease-out both',
        // Längden sätts per block i BlockBackground.jsx (animationDuration), 60s är bara standard.
        'block-drift': 'block-drift 60s linear infinite',
      },
    },
  },
  plugins: [],
}
