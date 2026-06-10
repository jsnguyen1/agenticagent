import { useState, useEffect, useRef } from 'react'

function AnimatedNumber({ value, color, className }) {
  const [display, setDisplay] = useState(value)
  const [popKey, setPopKey]   = useState(0)
  const prevRef = useRef(value)
  const rafRef  = useRef(null)

  useEffect(() => {
    if (value === prevRef.current) return
    const from = prevRef.current
    const to   = value
    prevRef.current = value

    setPopKey((k) => k + 1)

    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const dur = 700
    const t0  = performance.now()
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1)
      const ease = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(from + (to - from) * ease))
      if (p < 1) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [value])

  return (
    <span key={popKey} className={`${className} score-pop`} style={{ color }}>
      {display}
    </span>
  )
}

export default function ScoreBar({ score1, score2, reason, name1, name2 }) {
  const total   = score1 + score2
  const pct1    = total === 0 ? 50 : Math.round((score1 / total) * 100)
  const pct2    = 100 - pct1
  const hasScores = total > 0
  const leading = pct1 > pct2 ? 'left' : pct2 > pct1 ? 'right' : 'tie'

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 items-end">
        <div>
          <AnimatedNumber
            value={score1}
            color={hasScores && leading === 'left' ? '#dc2626' : '#111827'}
            className="text-5xl font-black tabular-nums leading-none"
          />
          <div className="text-xs text-gray-900 font-bold uppercase tracking-wider mt-1.5 truncate">{name1}</div>
        </div>

        <div className="text-center">
          <div className="text-xs font-black uppercase tracking-widest text-gray-900 border border-gray-900 inline-block px-3 py-1">
            Score
          </div>
          {hasScores && (
            <div className="text-xs text-gray-400 mt-1">
              {leading === 'tie' ? 'Tied' : `${Math.abs(pct1 - pct2)}% lead`}
            </div>
          )}
        </div>

        <div className="text-right">
          <AnimatedNumber
            value={score2}
            color={hasScores && leading === 'right' ? '#1d4ed8' : '#111827'}
            className="text-5xl font-black tabular-nums leading-none"
          />
          <div className="text-xs text-gray-900 font-bold uppercase tracking-wider mt-1.5 truncate">{name2}</div>
        </div>
      </div>

      <div className="w-full h-3 flex bg-[#e0dbd2]">
        <div className="h-full bg-red-600 transition-all duration-700 ease-out" style={{ width: `${pct1}%` }} />
        <div className="h-full bg-blue-700 transition-all duration-700 ease-out" style={{ width: `${pct2}%` }} />
      </div>

      {reason && (
        <div className="border-l-4 border-gray-300 pl-4 py-1">
          <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Judge's note</div>
          <p className="text-gray-500 text-xs leading-relaxed">{reason}</p>
        </div>
      )}
    </div>
  )
}
