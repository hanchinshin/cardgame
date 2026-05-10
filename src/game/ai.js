import { evaluateHand } from './evaluator.js'

const RANK_VALUES = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14,
}

export const AI_PERSONALITIES = [
  { name: 'Alex', style: 'tight-aggressive', aggression: 0.75, tightness: 0.7, bluffFreq: 0.08 },
  { name: 'Jordan', style: 'loose-aggressive', aggression: 0.8, tightness: 0.3, bluffFreq: 0.22 },
  { name: 'Morgan', style: 'tight-passive', aggression: 0.25, tightness: 0.65, bluffFreq: 0.05 },
  { name: 'Riley', style: 'loose-passive', aggression: 0.2, tightness: 0.25, bluffFreq: 0.03 },
  { name: 'Casey', style: 'balanced', aggression: 0.55, tightness: 0.5, bluffFreq: 0.12 },
]

function getPreFlopStrength(cards) {
  const v1 = RANK_VALUES[cards[0].rank]
  const v2 = RANK_VALUES[cards[1].rank]
  const high = Math.max(v1, v2)
  const low = Math.min(v1, v2)
  const suited = cards[0].suit === cards[1].suit
  const pair = v1 === v2
  const gap = high - low

  if (pair && high >= 10) return 0.95
  if (pair && high >= 7) return 0.8
  if (pair) return 0.65
  if (high === 14 && low >= 12) return suited ? 0.92 : 0.87
  if (high === 14 && low >= 10) return suited ? 0.76 : 0.67
  if (high === 14) return suited ? 0.58 : 0.48
  if (high >= 12 && low >= 11 && suited) return 0.72
  if (high >= 12 && low >= 10) return suited ? 0.65 : 0.55
  if (gap === 1 && suited && high >= 7) return 0.6
  if (gap <= 2 && suited && high >= 8) return 0.52
  if (high >= 10 && low >= 10) return 0.6
  if (suited && high >= 10) return 0.48
  if (gap <= 2 && suited) return 0.42
  if (high >= 10 && gap <= 3) return 0.38
  return 0.22
}

function getPostFlopStrength(hand, communityCards, holeCards) {
  if (!hand) return 0.15
  const baseStrength = [0.12, 0.38, 0.55, 0.68, 0.78, 0.82, 0.9, 0.94, 0.97, 1.0]
  let strength = baseStrength[hand.rank] || 0.12

  if (communityCards.length >= 3) {
    const drawBonus = countDraws(holeCards, communityCards)
    strength += drawBonus
  }

  return Math.min(strength, 1.0)
}

function countDraws(holeCards, communityCards) {
  const all = [...holeCards, ...communityCards]
  let bonus = 0

  const suitCounts = {}
  all.forEach(c => { suitCounts[c.suit] = (suitCounts[c.suit] || 0) + 1 })
  const maxSuit = Math.max(...Object.values(suitCounts))
  if (maxSuit === 4) bonus += 0.12

  const values = all.map(c => RANK_VALUES[c.rank])
  const unique = [...new Set(values)].sort((a, b) => a - b)
  for (let i = 0; i <= unique.length - 4; i++) {
    if (unique[i + 3] - unique[i] <= 4) {
      bonus += 0.08
      break
    }
  }

  return bonus
}

function analyzeBoardTexture(communityCards) {
  if (communityCards.length < 3) return { wet: false, paired: false, flushy: false, connected: false }

  const suitCounts = {}
  communityCards.forEach(c => { suitCounts[c.suit] = (suitCounts[c.suit] || 0) + 1 })
  const maxSuit = Math.max(...Object.values(suitCounts))
  const flushy = maxSuit >= 3

  const values = communityCards.map(c => RANK_VALUES[c.rank]).sort((a, b) => a - b)
  const valueCounts = {}
  values.forEach(v => { valueCounts[v] = (valueCounts[v] || 0) + 1 })
  const paired = Object.values(valueCounts).some(c => c >= 2)

  let connected = false
  for (let i = 0; i < values.length - 1; i++) {
    if (values[i + 1] - values[i] <= 2) { connected = true; break }
  }

  const wet = (flushy || connected) && !paired
  return { wet, paired, flushy, connected }
}

function getPositionMultiplier(position) {
  switch (position) {
    case 'early': return 0.85
    case 'middle': return 0.95
    case 'late': return 1.15
    case 'button': return 1.2
    case 'blinds': return 0.9
    default: return 1.0
  }
}

function getStackCategory(chips, bigBlind) {
  const bb = chips / bigBlind
  if (bb <= 10) return 'short'
  if (bb <= 30) return 'medium'
  return 'deep'
}

export function getAIDecision(player, gameState) {
  const { phase, currentBet, pot, communityCards, position, bigBlind = 20 } = gameState
  const personality = player.personality
  const toCall = currentBet - player.bet
  const stackCategory = getStackCategory(player.chips, bigBlind)

  if (stackCategory === 'short' && phase === 'preflop') {
    return getShortStackDecision(player, toCall, pot)
  }

  let strength
  if (phase === 'preflop') {
    strength = getPreFlopStrength(player.holeCards)
    strength *= getPositionMultiplier(position || 'middle')
  } else {
    const hand = evaluateHand(player.holeCards, communityCards)
    strength = getPostFlopStrength(hand, communityCards, player.holeCards)
  }

  const noise = (Math.random() - 0.5) * 0.12
  let adjusted = strength + noise

  adjusted += (personality.aggression - 0.5) * 0.08

  const board = analyzeBoardTexture(communityCards)

  const foldThreshold = 0.2 + personality.tightness * 0.25

  if (toCall === 0) {
    const raiseChance = personality.aggression * (adjusted > 0.55 ? 1.2 : 0.4)
    if (adjusted > 0.5 && Math.random() < raiseChance) {
      return { action: 'raise', amount: getRaiseAmount(strength, pot, player.chips, personality, board) }
    }
    return { action: 'check' }
  }

  const potOdds = toCall / (pot + toCall)

  if (adjusted < foldThreshold) {
    const shouldBluff = Math.random() < personality.bluffFreq
      && player.chips > toCall * 3
      && (!board.wet || personality.aggression > 0.6)
    if (shouldBluff) {
      return { action: 'raise', amount: getRaiseAmount(0.55, pot, player.chips, personality, board) }
    }
    return { action: 'fold' }
  }

  if (adjusted > 0.7 || (adjusted > 0.55 && adjusted > potOdds + 0.15)) {
    const raiseChance = personality.aggression * (board.wet ? 1.3 : 0.9)
    if (Math.random() < raiseChance) {
      const amount = getRaiseAmount(strength, pot, player.chips, personality, board)
      if (amount > toCall) {
        return { action: 'raise', amount }
      }
    }
  }

  if (personality.style === 'tight-passive' || personality.style === 'loose-passive') {
    return { action: 'call' }
  }

  if (adjusted >= potOdds) {
    return { action: 'call' }
  }

  return { action: 'fold' }
}

function getShortStackDecision(player, toCall, pot) {
  const strength = getPreFlopStrength(player.holeCards)
  if (strength >= 0.6) {
    return { action: 'raise', amount: player.chips }
  }
  if (toCall === 0) return { action: 'check' }
  if (strength >= 0.45 && toCall <= player.chips * 0.3) return { action: 'call' }
  return { action: 'fold' }
}

function getRaiseAmount(strength, pot, chips, personality, board) {
  let base
  if (strength > 0.85) {
    base = Math.floor(pot * (0.75 + Math.random() * 0.5))
  } else if (strength > 0.65) {
    base = Math.floor(pot * (0.5 + Math.random() * 0.3))
  } else {
    base = Math.floor(pot * (0.4 + Math.random() * 0.2))
  }

  base = Math.floor(base * (0.8 + personality.aggression * 0.5))

  if (board && board.wet && strength > 0.6) {
    base = Math.floor(base * 1.2)
  }

  base = Math.max(base, 40)
  base = Math.min(base, chips)
  return base
}
