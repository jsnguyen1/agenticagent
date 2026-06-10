import { useEffect } from 'react'
import confetti from 'canvas-confetti'

export default function VerdictCard({ verdict, character1, character2, onClose }) {
  const isChar1      = verdict.winner === character1.name
  const accentColor  = isChar1 ? 'text-red-600'  : 'text-blue-700'
  const borderColor  = isChar1 ? 'border-red-600' : 'border-blue-700'
  const confettiColors = isChar1
    ? ['#dc2626', '#ef4444', '#fca5a5', '#ffffff']
    : ['#1d4ed8', '#3b82f6', '#93c5fd', '#ffffff']

  const marginLabel = { decisive: 'Decisive Victory', narrow: 'Narrow Victory', split: 'Split Decision' }

  useEffect(() => {
    // Centre burst
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 }, colors: confettiColors })
    // Side cannons
    setTimeout(() => {
      confetti({ particleCount: 60, angle: 60,  spread: 55, origin: { x: 0,   y: 0.65 }, colors: confettiColors })
      confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1,   y: 0.65 }, colors: confettiColors })
    }, 220)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function handleShare() {
    const text = [
      `🏆 ${verdict.winner} wins the debate!`,
      ``,
      `"${verdict.bestLine}"`,
      ``,
      verdict.reason,
      ``,
      `Watch AI characters debate anything at AgenticAgent.chat`,
    ].join('\n')
    navigator.clipboard.writeText(text).catch(() => {})
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#f0ebe2] border-2 border-gray-900 max-w-lg w-full p-8">
        <div className="text-center mb-6">
          <div className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Final Verdict</div>
          <div className={`text-5xl font-black uppercase tracking-tight leading-none ${accentColor}`}>
            {verdict.winner}
          </div>
          <div className="text-gray-500 text-sm mt-2 font-medium">wins the debate</div>
          <div className="inline-block border-2 border-gray-900 text-xs font-black uppercase tracking-widest px-3 py-1 mt-3 text-gray-900">
            {marginLabel[verdict.margin] || 'Victory'}
          </div>
        </div>

        <blockquote className={`border-l-4 pl-4 py-2 mb-5 ${borderColor}`}>
          <p className="text-gray-700 text-sm italic leading-relaxed">"{verdict.bestLine}"</p>
        </blockquote>

        <p className="text-gray-600 text-sm leading-relaxed mb-8">{verdict.reason}</p>

        <div className="flex gap-3">
          <button
            onClick={handleShare}
            className="flex-1 border-2 border-gray-900 text-gray-900 font-black py-3 text-xs uppercase tracking-widest hover:bg-gray-900 hover:text-white transition-colors"
          >
            Copy & Share
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-900 text-white font-black py-3 text-xs uppercase tracking-widest hover:bg-gray-700 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  )
}
