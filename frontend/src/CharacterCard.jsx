import { useState } from 'react'
import Avatar from './Avatar'

export default function CharacterCard({ character, arguments: args, side, streamingText, waiting, strategy, onStrategyChange, isStreaming }) {
  const isLeft   = side === 'left'
  const talking  = !!streamingText
  const [coachOpen, setCoachOpen] = useState(false)

  function handleField(key, value) {
    if (onStrategyChange) onStrategyChange({ ...strategy, [key]: value })
  }

  return (
    <div className="flex flex-col gap-3 min-w-0">
      {/* Avatar + header */}
      <div className={`flex flex-col items-center gap-3 p-4 border-2 ${isLeft ? 'border-red-600 bg-red-50' : 'border-blue-700 bg-blue-50'}`}>
        <Avatar character={character} side={side} talking={talking} />
        <div className="text-center">
          <div className={`text-xs font-black uppercase tracking-widest mb-0.5 ${isLeft ? 'text-red-600' : 'text-blue-700'}`}>
            {isLeft ? 'Agent A' : 'Agent B'}
          </div>
          <h2 className="text-gray-900 font-black text-base leading-tight">{character.name}</h2>
          <p className="text-gray-500 text-xs mt-1 leading-relaxed">{character.personality}</p>
        </div>
      </div>

      {/* Arguments */}
      <div className="flex flex-col gap-2">
        {args.length === 0 && !streamingText && !waiting && (
          <div className={`border border-dashed p-8 text-center ${isLeft ? 'border-red-200' : 'border-blue-200'}`}>
            <p className="text-gray-300 text-xs font-bold uppercase tracking-widest">Awaiting argument</p>
          </div>
        )}

        {args.map((arg, i) => (
          <div key={i} className={`border-l-4 pl-4 py-3 pr-3 bg-[#e8e3da] ${isLeft ? 'border-red-600' : 'border-blue-700'}`}>
            <div className={`text-xs font-black uppercase tracking-widest mb-1.5 ${isLeft ? 'text-red-600' : 'text-blue-700'}`}>
              Round {i + 1}
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">{arg}</p>
          </div>
        ))}

        {waiting && !streamingText && (
          <div className={`border-l-4 pl-4 py-4 pr-3 bg-[#e8e3da] ${isLeft ? 'border-red-600' : 'border-blue-700'}`}>
            <div className={`text-xs font-black uppercase tracking-widest mb-2 ${isLeft ? 'text-red-600' : 'text-blue-700'}`}>
              Preparing...
            </div>
            <div className="flex gap-1.5 items-center h-4">
              {[0, 150, 300].map((d) => (
                <div key={d} className={`w-1.5 h-1.5 rounded-full animate-bounce ${isLeft ? 'bg-red-400' : 'bg-blue-500'}`} style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}

        {streamingText && (
          <div className={`border-l-4 pl-4 py-3 pr-3 bg-[#e8e3da] ${isLeft ? 'border-red-600' : 'border-blue-700'}`}>
            <div className={`text-xs font-black uppercase tracking-widest mb-1.5 ${isLeft ? 'text-red-600' : 'text-blue-700'}`}>
              Round {args.length + 1}
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              {streamingText}
              <span className={`inline-block w-0.5 h-3.5 ml-0.5 align-middle animate-pulse ${isLeft ? 'bg-red-600' : 'bg-blue-700'}`} />
            </p>
          </div>
        )}
      </div>

      {/* Coach Mode — editable strategy for next round */}
      {strategy && (
        <div className={`border border-dashed ${isLeft ? 'border-red-200' : 'border-blue-200'}`}>
          <button
            onClick={() => setCoachOpen((o) => !o)}
            className={`w-full text-left px-3 py-2 flex items-center gap-2 ${isLeft ? 'text-red-600' : 'text-blue-700'}`}
          >
            <span className="text-xs font-black uppercase tracking-widest">
              {coachOpen ? '▾' : '▸'} Coach Mode
            </span>
            {!isStreaming && (
              <span className="text-xs text-gray-400 font-medium normal-case tracking-normal">edit before next round</span>
            )}
          </button>

          {coachOpen && (
            <div className="px-3 pb-3 space-y-2.5">
              {[
                { key: 'targetClaim', label: 'Target' },
                { key: 'weakness',    label: 'Weakness' },
                { key: 'tactic',      label: 'Tactic' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <div className="text-xs font-black uppercase tracking-wide text-gray-400 mb-1">{label}</div>
                  <textarea
                    value={strategy[key] || ''}
                    onChange={(e) => handleField(key, e.target.value)}
                    disabled={isStreaming}
                    rows={2}
                    className="text-xs text-gray-700 leading-relaxed w-full bg-transparent border border-gray-200 focus:border-gray-900 focus:outline-none px-2 py-1.5 resize-none disabled:opacity-50"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
