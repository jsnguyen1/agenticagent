import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { rateLimit } from 'express-rate-limit'

dotenv.config()

import characters from './characters.js'
import { getArgumentStream, getJudgeScore, getAudienceReactions, getStrategyBriefing, getFinalVerdict } from './debate.js'

const app = express()
app.use(cors({ origin: '*' }))
app.use(express.json({ limit: '20kb' }))

// 20 rounds or verdicts per IP per 10 minutes
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
})
app.use('/round/stream', limiter)
app.use('/verdict', limiter)

app.get('/', (req, res) => {
  res.json({ message: 'AgenticAgent backend running' })
})

app.get('/characterlist', (req, res) => {
  res.json({ characters })
})

// SSE streaming round — char1 streams, then char2 streams, then score + audience in parallel
app.post('/round/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const send = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  }

  try {
    const { topic, character1, character2, history, coachNote1 = '', coachNote2 = '' } = req.body

    if (!topic || typeof topic !== 'string' || topic.length > 300) {
      send('error', { message: 'Invalid topic.' }); return res.end()
    }
    if (!character1?.name || !character2?.name) {
      send('error', { message: 'Invalid characters.' }); return res.end()
    }

    const history1 =
      history.length === 0
        ? [{ role: 'user', content: `The debate topic is: "${topic}". Make your opening argument.` }]
        : [...history, { role: 'user', content: 'Make your argument for this round.' }]

    // Stream character 1
    const argument1 = await getArgumentStream(character1, topic, history1, (token) => {
      send('char1_token', { token })
    }, coachNote1)
    send('char1_done', { argument: argument1 })

    // Stream character 2 — sees character 1's argument first
    const history2 = [
      ...history1,
      { role: 'assistant', content: argument1 },
      { role: 'user', content: 'Respond with your counter-argument.' },
    ]
    const argument2 = await getArgumentStream(character2, topic, history2, (token) => {
      send('char2_token', { token })
    }, coachNote2)
    send('char2_done', { argument: argument2 })

    // Score + audience in parallel
    const judgeHistory = [
      {
        role: 'user',
        content: `Debate topic: "${topic}"\n\n${character1.name} argues: ${argument1}\n\n${character2.name} argues: ${argument2}`,
      },
    ]

    const [score, reactions, strategies] = await Promise.all([
      getJudgeScore(judgeHistory),
      getAudienceReactions(topic, character1, character2, argument1, argument2),
      getStrategyBriefing(topic, character1, character2, argument1, argument2),
    ])

    send('score', score)
    send('audience', { reactions })
    send('strategy', strategies)
    send('done', {})
    res.end()
  } catch (error) {
    console.error('Stream error:', error)
    send('error', { message: error.message })
    res.end()
  }
})

app.post('/verdict', async (req, res) => {
  try {
    const { topic, character1, character2, args1, args2 } = req.body
    const verdict = await getFinalVerdict(topic, character1, character2, args1, args2)
    res.json(verdict)
  } catch (error) {
    console.error('Verdict error:', error)
    res.status(500).json({ error: error.message })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
