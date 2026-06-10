import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './HomePage'
import CharacterSelectPage from './CharacterSelectPage'
import DebatePage from './DebatePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/select" element={<CharacterSelectPage />} />
        <Route path="/debate" element={<DebatePage />} />
      </Routes>
    </BrowserRouter>
  )
}
