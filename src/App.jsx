// Appens "router": vilken skärm som visas för vilken adress (kopierat från Echo Path).
// HashRouter (adresser som #/levels) fungerar utan serverinställningar: i webbläsaren,
// på Netlify och senare i Capacitor appen.
// Alla skärmar utom Home är platshållare tills de byggs (fas 2b, 3 och 4).
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Home from '@/pages/Home.jsx'
import Placeholder from '@/pages/Placeholder.jsx'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/levels" element={<Placeholder title="Levels" />} />
        <Route path="/game/:levelId" element={<Placeholder title="Level" />} />
        <Route path="/endless" element={<Placeholder title="Endless" />} />
        <Route path="/daily" element={<Placeholder title="Daily Challenge" />} />
        <Route path="/settings" element={<Placeholder title="Settings" />} />
        {/* Okänd adress: skicka tillbaka till startsidan. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
