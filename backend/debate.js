import dotenv from 'dotenv'
dotenv.config()
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function getArgumentStream(character, topic, history, onToken, coachNote = '') {
  const coachSuffix = coachNote ? ` Coach's instruction for this round: ${coachNote}` : ''
  const stream = client.messages.stream({
    model: 'claude-sonnet-4-5',
    max_tokens: 512,
    system: `You are ${character.name} in a debate about "${topic}". ${character.personality}. Argue in 2-3 punchy sentences. No fluff.${coachSuffix}`,
    messages: history,
  })
  stream.on('text', (text) => onToken(text))
  const final = await stream.finalMessage()
  return final.content[0].text
}

export async function getArgument(character, topic, history) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 512,
    system: `You are ${character.name} in a debate about "${topic}". ${character.personality}. Argue in 2-3 punchy sentences.`,
    messages: history,
  })
  return response.content[0].text
}

export async function getJudgeScore(history) {
  const judgeHistory = [
    ...history,
    {
      role: 'user',
      content:
        'Score both sides. Respond with ONLY this JSON, nothing else: {"score1": 0-100, "score2": 0-100, "reason": "one sentence"}',
    },
  ]
  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 256,
    system: 'You are a neutral debate judge. Respond with ONLY valid JSON, no markdown.',
    messages: judgeHistory,
  })
  const cleaned = response.content[0].text.replace(/```json|```/g, '').trim()
  return JSON.parse(cleaned)
}

const SPECTATORS = [
  {
    name: 'The Heckler',
    personality: 'Dismissive and snarky. Roasts whoever just spoke. Finds everything ridiculous.',
    format: '{"reaction": "one sentence"}',
  },
  {
    name: 'The Superfan',
    personality: 'Completely swept up in the drama. Cheers wildly for whoever just scored a point.',
    format: '{"reaction": "one sentence"}',
  },
  {
    name: 'The Undecided',
    personality: 'Carefully weighing both sides. Thoughtful. Genuinely torn.',
    format: '{"reaction": "one sentence", "lean": <0-100 where 0=fully agent1, 100=fully agent2>}',
  },
]

export async function getAudienceReactions(topic, character1, character2, argument1, argument2) {
  const reactions = await Promise.all(
    SPECTATORS.map(async (spectator) => {
      const res = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        system: `You are ${spectator.name} watching a live debate about "${topic}". ${spectator.personality} Respond with ONLY valid JSON: ${spectator.format}`,
        messages: [
          {
            role: 'user',
            content: `${character1.name} said: "${argument1}"\n${character2.name} said: "${argument2}"\nYour reaction:`,
          },
        ],
      })
      try {
        const data = JSON.parse(res.content[0].text.replace(/```json|```/g, '').trim())
        return { name: spectator.name, reaction: String(data.reaction).replace(/^["']|["']$/g, ''), lean: data.lean ?? null }
      } catch {
        return { name: spectator.name, reaction: res.content[0].text.trim(), lean: null }
      }
    })
  )
  return reactions
}

export async function getStrategyBriefing(topic, character1, character2, argument1, argument2) {
  const makePrompt = (self, opponent, selfArg, oppArg) =>
    `Topic: "${topic}"\nYour argument: "${selfArg}"\n${opponent.name}'s argument: "${oppArg}"\n\nPrepare ${self.name} for next round. JSON only: {"targetClaim": "opponent's main claim to attack", "weakness": "their biggest logical gap", "tactic": "one sharp sentence on how to counter"}`

  const [r1, r2] = await Promise.all([
    client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      system: 'You are a debate coach. Respond with ONLY valid JSON, no markdown.',
      messages: [{ role: 'user', content: makePrompt(character1, character2, argument1, argument2) }],
    }),
    client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      system: 'You are a debate coach. Respond with ONLY valid JSON, no markdown.',
      messages: [{ role: 'user', content: makePrompt(character2, character1, argument2, argument1) }],
    }),
  ])

  const parse = (res) => {
    try { return JSON.parse(res.content[0].text.replace(/```json|```/g, '').trim()) }
    catch { return { targetClaim: '', weakness: '', tactic: '' } }
  }

  return { strategy1: parse(r1), strategy2: parse(r2) }
}

export async function getFinalVerdict(topic, character1, character2, allArgs1, allArgs2) {
  const rounds = allArgs1
    .map((arg, i) => `Round ${i + 1} — ${character1.name}: ${arg}\nRound ${i + 1} — ${character2.name}: ${allArgs2[i]}`)
    .join('\n\n')

  const res = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 400,
    system: 'You are a debate judge. Be decisive and entertaining. Respond with ONLY valid JSON, no markdown.',
    messages: [{
      role: 'user',
      content: `Topic: "${topic}"\n\n${rounds}\n\nFinal verdict JSON:\n{"winner": "<exact name>", "reason": "<2 sentences>", "bestLine": "<verbatim quote from winner>", "margin": "decisive" | "narrow" | "split"}`,
    }],
  })

  const cleaned = res.content[0].text.replace(/```json|```/g, '').trim()
  return JSON.parse(cleaned)
}
