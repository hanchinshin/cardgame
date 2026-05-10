const RANK_VALUES = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7,
  '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14,
}

export const HAND_RANKINGS = {
  ROYAL_FLUSH: 9,
  STRAIGHT_FLUSH: 8,
  FOUR_OF_A_KIND: 7,
  FULL_HOUSE: 6,
  FLUSH: 5,
  STRAIGHT: 4,
  THREE_OF_A_KIND: 3,
  TWO_PAIR: 2,
  PAIR: 1,
  HIGH_CARD: 0,
}

export const HAND_NAMES = [
  'High Card', 'Pair', 'Two Pair', 'Three of a Kind',
  'Straight', 'Flush', 'Full House', 'Four of a Kind',
  'Straight Flush', 'Royal Flush',
]

function getCombinations(arr, size) {
  const result = []
  function combine(start, combo) {
    if (combo.length === size) {
      result.push([...combo])
      return
    }
    for (let i = start; i < arr.length; i++) {
      combo.push(arr[i])
      combine(i + 1, combo)
      combo.pop()
    }
  }
  combine(0, [])
  return result
}

function evaluateFive(cards) {
  const values = cards.map(c => RANK_VALUES[c.rank]).sort((a, b) => b - a)
  const suits = cards.map(c => c.suit)
  const isFlush = suits.every(s => s === suits[0])
  const uniqueValues = [...new Set(values)].sort((a, b) => b - a)
  const isStraight = uniqueValues.length === 5 && uniqueValues[0] - uniqueValues[4] === 4
  const isWheel = uniqueValues.length === 5 && uniqueValues[0] === 14 && uniqueValues[1] === 5

  if (isFlush && isStraight && values[0] === 14 && values[1] === 13) {
    return { rank: 9, score: [9, 14], name: 'Royal Flush' }
  }
  if (isFlush && isStraight) {
    return { rank: 8, score: [8, values[0]], name: 'Straight Flush' }
  }
  if (isFlush && isWheel) {
    return { rank: 8, score: [8, 5], name: 'Straight Flush' }
  }

  const counts = {}
  values.forEach(v => { counts[v] = (counts[v] || 0) + 1 })
  const groups = Object.entries(counts)
    .map(([v, c]) => ({ value: +v, count: c }))
    .sort((a, b) => b.count - a.count || b.value - a.value)

  if (groups[0].count === 4) {
    return { rank: 7, score: [7, groups[0].value, groups[1].value], name: 'Four of a Kind' }
  }
  if (groups[0].count === 3 && groups[1].count === 2) {
    return { rank: 6, score: [6, groups[0].value, groups[1].value], name: 'Full House' }
  }
  if (isFlush) {
    return { rank: 5, score: [5, ...values], name: 'Flush' }
  }
  if (isStraight) {
    return { rank: 4, score: [4, values[0]], name: 'Straight' }
  }
  if (isWheel) {
    return { rank: 4, score: [4, 5], name: 'Straight' }
  }
  if (groups[0].count === 3) {
    const kickers = groups.filter(g => g.count === 1).map(g => g.value).sort((a, b) => b - a)
    return { rank: 3, score: [3, groups[0].value, ...kickers], name: 'Three of a Kind' }
  }
  if (groups[0].count === 2 && groups[1]?.count === 2) {
    const pairs = groups.filter(g => g.count === 2).map(g => g.value).sort((a, b) => b - a)
    const kicker = groups.find(g => g.count === 1)?.value || 0
    return { rank: 2, score: [2, ...pairs, kicker], name: 'Two Pair' }
  }
  if (groups[0].count === 2) {
    const kickers = groups.filter(g => g.count === 1).map(g => g.value).sort((a, b) => b - a)
    return { rank: 1, score: [1, groups[0].value, ...kickers], name: 'Pair' }
  }
  return { rank: 0, score: [0, ...values], name: 'High Card' }
}

export function evaluateHand(holeCards, communityCards) {
  const allCards = [...holeCards, ...communityCards]
  if (allCards.length < 5) return null

  const combos = getCombinations(allCards, 5)
  let best = null

  for (const combo of combos) {
    const result = evaluateFive(combo)
    if (!best || compareScores(result.score, best.score) > 0) {
      best = { ...result, cards: combo }
    }
  }
  return best
}

function compareScores(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0)
  }
  return 0
}

export function compareHands(handA, handB) {
  return compareScores(handA.score, handB.score)
}

export function findWinners(players, communityCards) {
  const evaluations = players
    .filter(p => !p.folded)
    .map(p => ({
      player: p,
      hand: evaluateHand(p.holeCards, communityCards),
    }))

  evaluations.sort((a, b) => compareHands(b.hand, a.hand))
  const bestScore = evaluations[0].hand.score

  return evaluations
    .filter(e => compareScores(e.hand.score, bestScore) === 0)
    .map(w => ({ ...w.player, handResult: w.hand }))
}
