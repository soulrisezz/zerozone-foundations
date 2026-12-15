/*! IQX Weekly 3.2 · © 2026 윤종석 · ZEROZONE · No unauthorized redistribution. */
export const PAGES_ORIGIN: 'https://soulrisezz.github.io'
export const PAGE_SIZE: 20
export const listing: string
export type BoardQuery = {track: 'human' | 'ai'; n: 30 | 300; page: number}
export type BoardEntry = {
  name: string; iqx: number; accuracy: number; n_hit: number
  median_rt_ms: number | null; rank: number; mine: boolean
}
export function period(t: number): {week: string; start: number; end: number}
export function parseBoardQuery(params: URLSearchParams): BoardQuery | null
export function readBoard(db: D1Database, now: number, query: BoardQuery, owner?: string | null):
  Promise<{week: string; opens_at: string; closes_at: string; total: number; page: number; entries: BoardEntry[]}>
