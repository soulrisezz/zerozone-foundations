/*! SPARK Q 4.1 · IQX Weekly · © 2026 윤종석 · ZEROZONE.
 * Personal noncommercial use on the official service. No unauthorized redistribution.
 * https://soulrisezz.github.io/zerozone-foundations/spark/LICENSE.txt
 */

// Public read model for the server. No account, grading or answer operations.
export const PAGES_ORIGIN = 'https://soulrisezz.github.io'
export const PAGE_SIZE = 10
const dayMs = 86_400_000

// ISO week. Monday 00:00 UTC is Monday 09:00 in Korea.
export function period(t) {
  const day = Math.floor(t / dayMs) * dayMs
  const start = day - ((new Date(day).getUTCDay() + 6) % 7) * dayMs
  const thursday = start + 3 * dayMs
  const year = new Date(thursday).getUTCFullYear()
  const num = 1 + Math.floor((thursday - Date.UTC(year, 0, 1)) / (7 * dayMs))
  return {week: year + '-W' + String(num).padStart(2, '0'), start, end: start + 7 * dayMs}
}

// Accept only documented, unambiguous choices. Client-supplied round IDs are never trusted.
export function parseBoardQuery(params) {
  const fields = new Set(['track', 'n', 'page'])
  for (const key of params.keys()) if (!fields.delete(key)) return null
  const track = params.get('track') ?? 'human'
  const n = params.get('n') ?? '30'
  const page = params.get('page') ?? '1'
  if (!['human', 'ai'].includes(track) || !['30', '300'].includes(n) ||
      !/^[1-9][0-9]{0,5}$/.test(page)) return null
  return {track, n: Number(n), page: Number(page)}
}

// Filter before computing ranks. The total count, private profile and public
// table all use this same qualification rule. All round IDs are SQL bindings.
const eligible = `
  FROM results r
  JOIN members m ON r.agent_id = m.agent_id
  JOIN agents a ON r.agent_id = a.agent_id
  JOIN sessions s ON r.session_id = s.session_id
  WHERE m.visible = 1 AND a.banned = 0 AND r.qualified = 1
    AND r.mode = 'ranked' AND s.status IN ('finished', 'expired')`

export const listing = `
  SELECT r.agent_id, r.round_id, m.display_name AS name, r.n_hit, r.accuracy, r.median_rt_ms,
    ROUND(r.iqx, 1) AS iqx, r.finished_at, r.z,
    RANK() OVER (PARTITION BY r.round_id ORDER BY ROUND(r.iqx, 1) DESC) AS pos
  ${eligible}`

// The secondary order keeps pages stable. It never breaks a shared rank.
const rowsSql = `
  SELECT name, iqx, accuracy, n_hit, median_rt_ms, pos AS rank,
    CASE WHEN agent_id = (SELECT agent_id FROM members WHERE owner_hash = ?) THEN 1 ELSE 0 END AS mine
  FROM (${listing} AND r.round_id = ?)
  ORDER BY pos, z DESC, accuracy DESC, COALESCE(median_rt_ms, 1000000000), finished_at, agent_id
  LIMIT ? OFFSET ?`

export async function readBoard(db, now, {track, n, page}, owner = null) {
  const {week, start, end} = period(now)
  const round = week + '-' + track + '-' + n
  const [counter, rows] = await db.batch([
    db.prepare('SELECT COUNT(*) AS n ' + eligible + ' AND r.round_id = ?').bind(round),
    db.prepare(rowsSql).bind(owner, round, PAGE_SIZE, (page - 1) * PAGE_SIZE),
  ])
  // Explicit field allowlist. Even a future change to SELECT cannot leak extra columns.
  const entries = rows.results.map(row => ({
    name: row.name,
    iqx: row.iqx,
    accuracy: row.accuracy,
    n_hit: row.n_hit,
    median_rt_ms: row.median_rt_ms,
    rank: row.rank,
    mine: owner !== null && !!row.mine,
  }))
  return {
    week, opens_at: new Date(start).toISOString(), closes_at: new Date(end).toISOString(),
    total: counter.results[0].n, page, page_size: PAGE_SIZE, entries,
  }
}
