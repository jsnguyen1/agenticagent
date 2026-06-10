import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import CharacterCard from './CharacterCard'
import ScoreBar from './ScoreBar'
import AudiencePanel from './AudiencePanel'
import VerdictCard from './VerdictCard'
import { typewriterClick, scoreChime, crowdMurmur } from './sounds'
import { recordResult } from './utils/elo'

function strategyToNote(s) {
  if (!s) return ''
  return `Attack their claim: "${s.targetClaim}". Their weakness: "${s.weakness}". Your tactic: ${s.tactic}`
}

export default function DebatePage() {
  const { state } = useLocation()
  const navigate = useNavigate()

  const [topic] = useState(state?.topic || '')
  const [character1] = useState(state?.character1 || null)
  const [character2] = useState(state?.character2 || null)

  const [history, setHistory] = useState([])
  const [args1, setArgs1] = useState([])
  const [args2, setArgs2] = useState([])
  const [score1, setScore1] = useState(0)
  const [score2, setScore2] = useState(0)
  const [reason, setReason] = useState('')
  const [roundCount, setRoundCount] = useState(0)

  // Streaming state
  const [phase, setPhase] = useState(null) // null | 'char1' | 'char2'
  const [streamText, setStreamText] = useState('')
  const arg1Ref = useRef('')

  // Audience
  const [audienceReactions, setAudienceReactions] = useState([])
  const [audienceLoading, setAudienceLoading] = useState(false)

  // Strategy (editable by user as coach)
  const [strategy1, setStrategy1] = useState(null)
  const [strategy2, setStrategy2] = useState(null)

  // Momentum trendline — lean values across rounds
  const [leanHistory, setLeanHistory] = useState([])

  // Verdict
  const [showVerdict, setShowVerdict] = useState(false)
  const [verdict, setVerdict] = useState(null)
  const [verdictLoading, setVerdictLoading] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!state?.character1 || !state?.character2) navigate('/')
  }, [state, navigate])

  async function handleNextRound() {
    setLoading(true)
    setError('')
    setStreamText('')
    setPhase('char1')
    setAudienceLoading(true)
    arg1Ref.current = ''

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/round/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic, character1, character2, history,
          coachNote1: strategyToNote(strategy1),
          coachNote2: strategyToNote(strategy2),
        }),
      })

      if (!response.ok) throw new Error('Round failed')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''

        for (const part of parts) {
          if (!part.trim()) continue
          let eventType = ''
          let dataStr = ''
          for (const line of part.split('\n')) {
            if (line.startsWith('event: ')) eventType = line.slice(7).trim()
            else if (line.startsWith('data: ')) dataStr = line.slice(6).trim()
          }
          if (!eventType || !dataStr) continue

          try {
            const data = JSON.parse(dataStr)
            switch (eventType) {
              case 'char1_token':
                typewriterClick()
                setStreamText((prev) => prev + data.token)
                break
              case 'char1_done':
                arg1Ref.current = data.argument
                setArgs1((prev) => [...prev, data.argument])
                setStreamText('')
                setPhase('char2')
                break
              case 'char2_token':
                typewriterClick()
                setStreamText((prev) => prev + data.token)
                break
              case 'char2_done':
                setArgs2((prev) => [...prev, data.argument])
                setStreamText('')
                setPhase(null)
                setHistory((prev) => [
                  ...prev,
                  { role: 'user', content: arg1Ref.current },
                  { role: 'assistant', content: data.argument },
                ])
                setRoundCount((c) => c + 1)
                break
              case 'score':
                scoreChime(data.score1 >= data.score2 ? 'up' : 'down')
                setScore1(data.score1)
                setScore2(data.score2)
                setReason(data.reason)
                break
              case 'audience':
                crowdMurmur()
                setAudienceReactions(data.reactions)
                setAudienceLoading(false)
                // Track Undecided lean for momentum trendline
                const undecided = data.reactions.find((r) => r.name === 'The Undecided')
                if (undecided?.lean != null) {
                  setLeanHistory((prev) => [...prev, undecided.lean])
                }
                break
              case 'strategy':
                setStrategy1(data.strategy1)
                setStrategy2(data.strategy2)
                break
              case 'done':
                setLoading(false)
                break
              case 'error':
                throw new Error(data.message)
            }
          } catch (parseErr) {
            console.error('SSE parse error:', parseErr)
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
      setPhase(null)
      setStreamText('')
      setAudienceLoading(false)
      setLoading(false)
    }
  }

  async function handleVerdict() {
    setVerdictLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/verdict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, character1, character2, args1, args2 }),
      })
      if (!res.ok) throw new Error('Verdict failed')
      const data = await res.json()
      setVerdict(data)
      setShowVerdict(true)
      // Record win/loss
      const loser = data.winner === character1.name ? character2.name : character1.name
      recordResult(data.winner, loser)
    } catch (err) {
      setError(err.message || 'Could not generate verdict')
    } finally {
      setVerdictLoading(false)
    }
  }

  if (!character1 || !character2) return null

  const isStreaming = phase !== null || loading

  return (
    <div className="min-h-screen bg-[#f0ebe2] flex flex-col">
      {showVerdict && verdict && (
        <VerdictCard
          verdict={verdict}
          character1={character1}
          character2={character2}
          onClose={() => setShowVerdict(false)}
        />
      )}

      <header className="sticky top-0 z-20 border-b border-[#ddd7cc] bg-[#f0ebe2]">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-400 hover:text-gray-900 text-sm transition-colors font-black uppercase tracking-wider"
          >
            ← Back
          </button>
          <div className="w-px h-4 bg-[#ddd7cc]" />
          <p className="text-gray-800 text-sm font-semibold truncate flex-1">{topic}</p>
          {roundCount > 0 && (
            <span className="text-xs text-gray-500 border border-gray-300 px-3 py-1 font-black uppercase tracking-wider flex-shrink-0">
              Round {roundCount}
            </span>
          )}
        </div>
      </header>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 gap-4">
          <CharacterCard
            character={character1}
            arguments={args1}
            side="left"
            streamingText={phase === 'char1' ? streamText : ''}
            waiting={false}
            strategy={strategy1}
            onStrategyChange={setStrategy1}
            isStreaming={isStreaming}
          />
          <CharacterCard
            character={character2}
            arguments={args2}
            side="right"
            streamingText={phase === 'char2' ? streamText : ''}
            waiting={phase === 'char1'}
            strategy={strategy2}
            onStrategyChange={setStrategy2}
            isStreaming={isStreaming}
          />
        </div>

        <AudiencePanel
          reactions={audienceReactions}
          loading={audienceLoading}
          leanHistory={leanHistory}
        />
      </div>

      <div className="sticky bottom-0 z-10 bg-[#f0ebe2] border-t-2 border-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">
          <ScoreBar
            score1={score1}
            score2={score2}
            reason={reason}
            name1={character1.name}
            name2={character2.name}
          />

          {error && <p className="text-red-600 text-xs text-center">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={handleNextRound}
              disabled={isStreaming}
              className="flex-1 bg-gray-900 hover:bg-gray-700 text-white font-black py-4 text-sm uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isStreaming
                ? (phase === 'char1'
                    ? `${character1.name} is arguing...`
                    : phase === 'char2'
                    ? `${character2.name} is arguing...`
                    : 'Judging...')
                : roundCount === 0
                ? 'Fight →'
                : 'Next Round →'}
            </button>

            {roundCount >= 2 && (
              <button
                onClick={handleVerdict}
                disabled={isStreaming || verdictLoading}
                className="border-2 border-gray-900 text-gray-900 font-black py-4 px-6 text-sm uppercase tracking-widest hover:bg-gray-900 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {verdictLoading ? 'Judging...' : 'Declare Winner'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
