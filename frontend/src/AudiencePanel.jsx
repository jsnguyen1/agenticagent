const SPECTATOR_COLORS = {
  'The Heckler':  { label: 'text-orange-600', border: 'border-orange-200', bg: 'bg-orange-50' },
  'The Superfan': { label: 'text-green-700',  border: 'border-green-200',  bg: 'bg-green-50'  },
  'The Undecided':{ label: 'text-gray-600',   border: 'border-gray-300',   bg: 'bg-white'     },
}

const SPECTATOR_NAMES = ['The Heckler', 'The Superfan', 'The Undecided']

function Sparkline({ data }) {
  if (data.length < 2) return null
  const W = 100
  const H = 36
  const pad = 2
  const mapX = (i) => pad + (i / (data.length - 1)) * (W - pad * 2)
  const mapY = (v) => pad + ((100 - v) / 100) * (H - pad * 2)
  const pts = data.map((v, i) => `${mapX(i)},${mapY(v)}`).join(' ')
  const last = data[data.length - 1]
  const lx = mapX(data.length - 1)
  const ly = mapY(last)
  const dotColor = last < 45 ? '#dc2626' : last > 55 ? '#1d4ed8' : '#9ca3af'

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      style={{ width: '100%', height: '36px', display: 'block' }}
    >
      {/* Midline */}
      <line x1={pad} y1={H / 2} x2={W - pad} y2={H / 2} stroke="#ddd7cc" strokeWidth="0.6" strokeDasharray="2,2" />
      {/* Line */}
      <polyline points={pts} fill="none" stroke="#374151" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      {/* Current endpoint dot */}
      <circle cx={lx} cy={ly} r="2.2" fill={dotColor} />
    </svg>
  )
}

export default function AudiencePanel({ reactions, loading, leanHistory = [] }) {
  if (!loading && reactions.length === 0) return null

  return (
    <div className="mt-4">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-xs font-black uppercase tracking-widest text-gray-400">Spectator Agents</span>
        <div className="flex-1 h-px bg-[#ddd7cc]" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {loading
          ? SPECTATOR_NAMES.map((name) => {
              const style = SPECTATOR_COLORS[name]
              return (
                <div key={name} className={`border p-3 ${style.bg} ${style.border}`}>
                  <div className={`text-xs font-black uppercase tracking-widest mb-2 ${style.label}`}>
                    {name}
                  </div>
                  <div className="flex gap-1.5 items-center h-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )
            })
          : reactions.map((r) => {
              const style = SPECTATOR_COLORS[r.name] || SPECTATOR_COLORS['The Undecided']
              const isUndecided = r.name === 'The Undecided'
              const lean = r.lean ?? null
              return (
                <div key={r.name} className={`border p-3 ${style.bg} ${style.border}`}>
                  <div className={`text-xs font-black uppercase tracking-widest mb-1.5 ${style.label}`}>
                    {r.name}
                  </div>
                  <p className="text-gray-700 text-xs leading-relaxed italic">"{r.reaction}"</p>

                  {isUndecided && lean !== null && (
                    <div className="mt-2.5">
                      <div className="flex justify-between text-xs text-gray-400 mb-1">
                        <span>A</span>
                        <span className="text-gray-500 font-medium">
                          {lean < 35 ? 'Leaning A' : lean > 65 ? 'Leaning B' : 'Undecided'}
                        </span>
                        <span>B</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#e0dbd2] relative overflow-hidden">
                        <div className="absolute inset-y-0 left-0 bg-red-500 transition-all duration-700" style={{ width: `${100 - lean}%` }} />
                        <div className="absolute inset-y-0 right-0 bg-blue-600 transition-all duration-700" style={{ width: `${lean}%` }} />
                      </div>
                      <div
                        className="w-0.5 h-3 bg-gray-800 mt-0.5 transition-all duration-700"
                        style={{ marginLeft: `calc(${lean}% - 1px)` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
      </div>

      {/* Momentum trendline */}
      {leanHistory.length >= 2 && (
        <div className="mt-3 border border-[#ddd7cc] p-3 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-black uppercase tracking-widest text-gray-400">Momentum</span>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> A</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> B</span>
            </div>
          </div>
          <Sparkline data={leanHistory} />
          <div className="flex justify-between text-xs text-gray-300 mt-1">
            <span>Round 1</span>
            <span>Round {leanHistory.length}</span>
          </div>
        </div>
      )}
    </div>
  )
}
