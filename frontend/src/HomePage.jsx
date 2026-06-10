import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const SUGGESTIONS = [
  'Should AI agents replace human decision-makers?',
  'Is AGI inevitable or just Silicon Valley cope?',
  'Would you let an AI raise your kids?',
  'Consciousness: prerequisite for rights, or just vibes?',
  'Tabs vs spaces: the final reckoning',
  'Should self-driving cars be programmed to sacrifice passengers?',
  'Is the internet making us smarter or just more confident?',
  'Pineapple on pizza: civilization-ending or actually based?',
  'Should billionaires exist?',
  'Was the moon landing faked by a better AI than we have today?',
  'Is free will just a story we tell ourselves?',
  'Hot dogs: sandwich or not?',
]

export default function HomePage() {
  const [topic, setTopic] = useState('')
  const [placeholderIdx, setPlaceholderIdx] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    const id = setInterval(() => setPlaceholderIdx((i) => (i + 1) % SUGGESTIONS.length), 3200)
    return () => clearInterval(id)
  }, [])

  function handleStart(e) {
    e.preventDefault()
    if (!topic.trim()) return
    navigate('/select', { state: { topic: topic.trim() } })
  }

  const visibleSuggestions = [
    SUGGESTIONS[placeholderIdx % SUGGESTIONS.length],
    SUGGESTIONS[(placeholderIdx + 1) % SUGGESTIONS.length],
    SUGGESTIONS[(placeholderIdx + 2) % SUGGESTIONS.length],
    SUGGESTIONS[(placeholderIdx + 3) % SUGGESTIONS.length],
  ]

  return (
    <div className="min-h-screen bg-[#f0ebe2] flex flex-col">
      <nav className="flex items-center px-8 py-5 border-b border-[#ddd7cc]">
        <span className="font-black text-sm tracking-tight uppercase leading-none">
          <span className="text-red-600">Agentic</span><span className="text-gray-900">Agent</span>
        </span>
      </nav>

      <main className="flex flex-col items-center justify-center flex-1 px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-block">
            <div className="text-5xl sm:text-6xl font-black uppercase leading-none tracking-tight">
              <span className="text-red-600">Agentic</span><span className="text-gray-900">Agent</span>
            </div>
            <div className="h-0.5 bg-gray-900 mt-2.5 mb-2" />
            <div className="text-xs font-black uppercase tracking-[0.45em] text-gray-500 text-center">
              The Debate Arena
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-10">
          <div className="w-3 h-3 rounded-full bg-red-600" />
          <span className="text-xs font-black uppercase tracking-widest text-gray-900">vs</span>
          <div className="w-3 h-3 rounded-full bg-blue-700" />
        </div>

        <h1 className="text-6xl sm:text-7xl font-black text-gray-900 text-center leading-none tracking-tight mb-4 uppercase">
          Instigate
          <br />
          <span className="text-gray-900">Something</span>
        </h1>

        <p className="text-gray-500 text-base text-center mb-10 max-w-xs leading-relaxed">
          Two AI agents with opposing personalities. One topic you choose. Watch them battle it out round by round and decide who made the better case.
        </p>

        <form onSubmit={handleStart} className="w-full max-w-md flex flex-col gap-0">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={SUGGESTIONS[placeholderIdx]}
            className="w-full border-2 border-b-0 border-gray-900 px-5 py-4 text-gray-900 placeholder-gray-300 text-base focus:outline-none focus:border-red-600 transition-colors bg-transparent"
          />
          <button
            type="submit"
            disabled={!topic.trim()}
            className="w-full bg-gray-900 hover:bg-gray-700 text-white font-black py-4 text-sm uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed border-2 border-gray-900"
          >
            Deploy Your Agents →
          </button>
        </form>

        <div className="mt-10 flex flex-col items-center gap-3">
          <span className="text-xs text-gray-900 font-bold uppercase tracking-widest">Try a topic</span>
          <div className="flex flex-wrap justify-center gap-2 max-w-md">
            {visibleSuggestions.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className="text-xs text-gray-500 border border-gray-200 hover:border-gray-900 hover:text-gray-900 px-3 py-1.5 transition-all"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
