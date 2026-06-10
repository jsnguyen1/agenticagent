const EMOJI = {
  'The Skeptic':          '🤨',
  'The Optimist':         '😊',
  'The Philosopher':      '🧐',
  'The Contrarian':       '😤',
  'The Pragmatist':       '🤝',
  'The Romantic':         '😍',
  'The Scientist':        '🧪',
  'The Cynic':            '🙄',
  'The Populist':         '✊',
  "The Devil's Advocate": '😈',
  'The Historian':        '📜',
  'The Futurist':         '🚀',
  'The Minimalist':       '⬜',
  'The Absolutist':       '⚖️',
  'The Empath':           '🫂',
  'The Economist':        '📊',
  'The Traditionalist':   '🏛️',
  'The Anarchist':        '🏴',
  'The Stoic':            '🗿',
  'The Provocateur':      '😏',
}

const BAR_DELAYS = ['0ms', '120ms', '60ms', '180ms', '30ms']

export default function Avatar({ character, side, talking }) {
  const isLeft = side === 'left'
  const color     = isLeft ? '#dc2626' : '#1d4ed8'
  const border    = isLeft ? 'border-red-600'  : 'border-blue-700'
  const bg        = isLeft ? 'bg-red-50'       : 'bg-blue-50'
  const emoji     = EMOJI[character.name] || '🗣️'

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      {/* Face */}
      <div className="relative flex items-center justify-center w-16 h-16">
        {/* Outer pulse ring — only when talking */}
        {talking && (
          <div
            className="speak-ring absolute inset-0 rounded-full pointer-events-none"
            style={{ backgroundColor: color }}
          />
        )}

        {/* Emoji circle */}
        <div
          className={`w-16 h-16 rounded-full border-2 ${border} ${bg} flex items-center justify-center text-3xl leading-none ${talking ? 'avatar-talking' : ''}`}
        >
          {emoji}
        </div>
      </div>

      {/* Voice equalizer bars — visible only while talking */}
      <div
        className="flex gap-0.5 items-end"
        style={{ height: '16px', opacity: talking ? 1 : 0, transition: 'opacity 0.2s' }}
      >
        {BAR_DELAYS.map((delay, i) => (
          <div
            key={i}
            className="voice-bar"
            style={{
              backgroundColor: color,
              animationDelay: delay,
              animationPlayState: talking ? 'running' : 'paused',
            }}
          />
        ))}
      </div>
    </div>
  )
}
