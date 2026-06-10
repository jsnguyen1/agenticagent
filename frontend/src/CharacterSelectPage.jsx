import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getElo } from './utils/elo'

export default function CharacterSelectPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [characters, setCharacters] = useState([])
  const [selected1, setSelected1] = useState(null)
  const [selected2, setSelected2] = useState(null)
  const [loading, setLoading] = useState(true)
  const [eloData, setEloData] = useState({})

  // Custom agent
  const [customMode, setCustomMode] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customDesc, setCustomDesc] = useState('')
  const [customChar, setCustomChar] = useState(null)

  const topic = state?.topic || ''

  useEffect(() => {
    if (!topic) { navigate('/'); return }
    setEloData(getElo())
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/characterlist`)
      .then((r) => r.json())
      .then((data) => { setCharacters(data.characters); setLoading(false) })
      .catch(() => setLoading(false))
  }, [topic, navigate])

  function handleSelect(char) {
    if (selected1?.name === char.name) { setSelected1(null); return }
    if (selected2?.name === char.name) { setSelected2(null); return }
    if (!selected1) { setSelected1(char); return }
    if (!selected2) { setSelected2(char); return }
    setSelected1(char)
  }

  function handleCustomSubmit(e) {
    e.preventDefault()
    if (!customName.trim() || !customDesc.trim()) return
    const char = { name: customName.trim(), personality: customDesc.trim() }
    setCustomChar(char)
    setCustomMode(false)
    handleSelect(char)
  }

  function handleBegin() {
    if (!selected1 || !selected2) return
    navigate('/debate', { state: { topic, character1: selected1, character2: selected2 } })
  }

  function getCardState(char) {
    if (selected1?.name === char.name) return 'a'
    if (selected2?.name === char.name) return 'b'
    return 'none'
  }

  const allChars = customChar ? [...characters, customChar] : characters

  return (
    <div className="min-h-screen bg-[#f0ebe2] flex flex-col">
      <nav className="border-b border-[#ddd7cc] px-8 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate('/')}
          className="text-gray-400 hover:text-gray-900 text-sm font-black uppercase tracking-wider transition-colors"
        >
          ← Back
        </button>
        <div className="w-px h-4 bg-[#ddd7cc]" />
        <p className="text-gray-700 font-semibold text-sm truncate">{topic}</p>
      </nav>

      <div className="max-w-5xl mx-auto w-full px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black uppercase tracking-tight text-gray-900 mb-2">
            Select Your Agents
          </h1>
          <p className="text-gray-500 text-sm">Pick one for Agent A, one for Agent B.</p>

          <div className="flex items-center justify-center gap-6 mt-6">
            <div className={`flex items-center gap-2 border-2 px-4 py-2 transition-colors min-w-40 justify-center ${selected1 ? 'border-red-600 bg-red-50' : 'border-dashed border-red-300'}`}>
              <div className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0" />
              <span className="text-xs font-black uppercase tracking-widest text-red-600 truncate">
                {selected1 ? selected1.name : 'Agent A'}
              </span>
            </div>
            <span className="text-xs font-black uppercase text-gray-900 tracking-widest">vs</span>
            <div className={`flex items-center gap-2 border-2 px-4 py-2 transition-colors min-w-40 justify-center ${selected2 ? 'border-blue-700 bg-blue-50' : 'border-dashed border-blue-300'}`}>
              <div className="w-2 h-2 rounded-full bg-blue-700 flex-shrink-0" />
              <span className="text-xs font-black uppercase tracking-widest text-blue-700 truncate">
                {selected2 ? selected2.name : 'Agent B'}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm font-bold uppercase tracking-wider">
            Loading agents...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-8">
            {allChars.map((char) => {
              const cs = getCardState(char)
              const record = eloData[char.name]
              const hasRecord = record && (record.wins > 0 || record.losses > 0)
              return (
                <button
                  key={char.name}
                  onClick={() => handleSelect(char)}
                  className={`text-left p-4 border-2 transition-all ${
                    cs === 'a'
                      ? 'border-red-600 bg-red-50'
                      : cs === 'b'
                      ? 'border-blue-700 bg-blue-50'
                      : 'border-[#ddd7cc] bg-white hover:border-gray-900'
                  }`}
                >
                  {cs !== 'none' && (
                    <div className={`text-xs font-black uppercase tracking-widest mb-1 ${cs === 'a' ? 'text-red-600' : 'text-blue-700'}`}>
                      {cs === 'a' ? 'Agent A' : 'Agent B'}
                    </div>
                  )}
                  <div className="font-black text-gray-900 text-sm leading-tight">{char.name}</div>
                  <div className="text-gray-400 text-xs mt-1 leading-relaxed">{char.personality}</div>
                  {hasRecord && (
                    <div className="mt-2 text-xs font-bold text-gray-300 tracking-wide">
                      <span className="text-green-600">{record.wins}W</span>
                      {' '}
                      <span className="text-red-400">{record.losses}L</span>
                    </div>
                  )}
                </button>
              )
            })}

            {/* Deploy Your Own Agent */}
            {customMode ? (
              <form onSubmit={handleCustomSubmit} className="border-2 border-dashed border-gray-400 p-3 flex flex-col gap-2">
                <div className="text-xs font-black uppercase tracking-widest text-gray-500 mb-1">Custom Agent</div>
                <input
                  autoFocus
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Agent name"
                  className="text-xs border border-gray-300 px-2 py-1.5 text-gray-900 placeholder-gray-300 focus:outline-none focus:border-gray-900 bg-transparent w-full"
                />
                <textarea
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Debate personality & style..."
                  rows={3}
                  className="text-xs border border-gray-300 px-2 py-1.5 text-gray-900 placeholder-gray-300 focus:outline-none focus:border-gray-900 bg-transparent w-full resize-none"
                />
                <div className="flex gap-1.5">
                  <button type="submit" className="flex-1 bg-gray-900 text-white text-xs font-black uppercase tracking-wider py-1.5 hover:bg-gray-700 transition-colors">
                    Deploy
                  </button>
                  <button type="button" onClick={() => setCustomMode(false)} className="text-xs text-gray-400 hover:text-gray-900 px-2 transition-colors">
                    ✕
                  </button>
                </div>
              </form>
            ) : !customChar ? (
              <button
                onClick={() => setCustomMode(true)}
                className="border-2 border-dashed border-gray-300 p-4 hover:border-gray-900 transition-colors text-center flex flex-col items-center justify-center gap-2 min-h-[90px]"
              >
                <span className="text-2xl text-gray-300 font-black leading-none">+</span>
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Deploy Your Own</span>
                <span className="text-xs text-gray-300 leading-snug">Define a custom agent</span>
              </button>
            ) : null}
          </div>
        )}

        <div className="text-center">
          <button
            onClick={handleBegin}
            disabled={!selected1 || !selected2}
            className="bg-gray-900 hover:bg-gray-700 text-white font-black py-4 px-14 text-sm uppercase tracking-widest transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Deploy Agents →
          </button>
        </div>
      </div>
    </div>
  )
}
