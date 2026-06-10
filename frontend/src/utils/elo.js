export function getElo() {
  try { return JSON.parse(localStorage.getItem('agenticagent_elo') || '{}') }
  catch { return {} }
}

export function recordResult(winnerName, loserName) {
  const elo = getElo()
  if (!elo[winnerName]) elo[winnerName] = { wins: 0, losses: 0 }
  if (!elo[loserName])  elo[loserName]  = { wins: 0, losses: 0 }
  elo[winnerName].wins++
  elo[loserName].losses++
  localStorage.setItem('agenticagent_elo', JSON.stringify(elo))
}
