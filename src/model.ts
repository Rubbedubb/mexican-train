import { blankScore, classic, marathon, startTiles, type Variant } from './rules.ts'

export type Tile = [number, number]
export function tileScore([a, b]: Tile) {
  return a === 0 && b === 0 ? blankScore : a + b
}

export function duplicate(hand: Tile[], [a, b]: Tile, editing = -1) {
  return hand.some(([x, y], i) => i !== editing && ((x === a && y === b) || (x === b && y === a)))
}

export function deal(players: number) {
  const count = startTiles[players]
  const dealt = count * players
  return { count, dealt, left: 91 - 1 - dealt }
}

export type Plan = { variant: Variant; motors: number[] }
export const defaultPlan: Plan = { variant: 'klassiskt', motors: classic }
export function planFor(variant: Variant): Plan {
  return { variant, motors: variant === 'maraton' ? marathon : variant === 'snabbspel' ? classic.slice(0, 5) : classic }
}

export type Score = { points: string; penalty: string; hand?: Tile[] }
export type Setup = Plan & { names: string[]; youngest: number }
export type Game = Setup & {
  rounds: Score[][]
  draft: Score[]
  correction?: { index: number; scores: Score[] }
  tiebreak?: number
}

export const emptyScores = (names: string[]) => names.map(() => ({ points: '', penalty: '' }))
export function newGame({ names, youngest, variant, motors }: Setup): Game {
  return { names, youngest, variant, motors, rounds: [], draft: emptyScores(names) }
}
export const starter = (game: Game, round: number) => (game.youngest + round) % game.names.length
export const complete = (game: Game) => game.rounds.length === game.motors.length
export const currentRound = (game: Game) => Math.min(game.rounds.length, game.motors.length - 1)
export const sum = (score: Score) => Number(score.points) + Number(score.penalty)

export function ranking(game: Game) {
  const sorted = game.names.map((name, id) => ({
    name, id, total: game.rounds.reduce((n, row) => n + sum(row[id]), 0),
  })).sort((a, b) => a.total - b.total || Number(b.id === game.tiebreak) - Number(a.id === game.tiebreak))
  return sorted.map(player => {
    const rank = sorted.findIndex(p => p.total === player.total) + 1
    return { ...player, rank: rank === 1 && game.tiebreak != null && game.tiebreak !== player.id ? 2 : rank }
  })
}

export function saveRound(game: Game): Game {
  const scores = game.correction?.scores ?? game.draft
  if (scores.some(s => !/^\d{1,8}$/.test(s.points) || !/^\d{0,8}$/.test(s.penalty))) {
    throw new Error('Ange hela poäng för var och en.')
  }
  if (game.correction) {
    const rounds = game.rounds.map((row, i) => i === game.correction!.index ? scores : row)
    const updated = { ...game, rounds, correction: undefined }
    // A previous physical tiebreak still applies only if the same players share first place.
    const leaders = (g: Game) => ranking({ ...g, tiebreak: undefined }).filter(p => p.rank === 1).map(p => p.id).join()
    if (leaders(game) !== leaders(updated)) updated.tiebreak = undefined
    return updated
  }
  if (complete(game)) throw new Error('Alla omgångar är redan registrerade.')
  return { ...game, rounds: [...game.rounds, scores], draft: emptyScores(game.names) }
}
