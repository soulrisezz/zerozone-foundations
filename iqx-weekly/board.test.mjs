/*! SPARK Q 4.1 · IQX Weekly · © 2026 윤종석 · ZEROZONE · No unauthorized redistribution. */
// Run with Node.js 24. Synthetic in-memory data only. No network, accounts or external packages.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {period, parseBoardQuery, readBoard, PAGE_SIZE} from './board.mjs'

function fixture() {
  const sql = new DatabaseSync(':memory:')
  sql.exec(`
    CREATE TABLE members(agent_id, owner_hash, display_name, visible);
    CREATE TABLE agents(agent_id, banned);
    CREATE TABLE sessions(session_id, status);
    CREATE TABLE results(agent_id, session_id, round_id, qualified, mode, n_hit,
      accuracy, median_rt_ms, iqx, z, finished_at);
  `)
  // An adapter for the two D1 reads used by the board.
  const db = {
    prepare: statement => ({bind: (...params) => () => sql.prepare(statement).all(...params)}),
    batch: statements => statements.map(read => ({results: read()})),
  }
  function record(i, score, {round='2026-W51-human-30',visible=1,banned=0,qualified=1,mode='ranked',status='finished'} = {}) {
    sql.prepare('INSERT INTO members VALUES(?,?,?,?)').run(i, 'owner' + i, 'participant' + i, visible)
    sql.prepare('INSERT INTO agents VALUES(?,?)').run(i, banned)
    sql.prepare('INSERT INTO sessions VALUES(?,?)').run(i, status)
    sql.prepare('INSERT INTO results VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      .run(i, i, round, qualified, mode, 24, 0.8, 500, score, score / 10, i)
  }
  return {db, record, close: () => sql.close()}
}

const now = Date.parse('2026-12-16T03:00:00Z')
const query = text => parseBoardQuery(new URLSearchParams(text))

test('KST Monday 09:00 and the ISO year boundary', () => {
  assert.equal(period(Date.parse('2027-01-04T08:59:59+09:00')).week, '2026-W53')
  assert.equal(period(Date.parse('2027-01-04T09:00:00+09:00')).week, '2027-W01')
})
test('read filters accept only human/AI, 30/300, and positive page numbers', () => {
  assert.deepEqual(query(''), {track:'human', n:30, page:1})
  assert.deepEqual(query('track=ai&n=300&page=2'), {track:'ai', n:300, page:2})
  for (const text of ['n=60','n=30&n=300','track=other','page=-1','page=1.5','week=2024-W01',
    'page=0','page=1&page=2','page_size=20','name=participant1'])
    assert.equal(query(text), null)
})
test('exclude private, ineligible, inactive, previous-week and nonmatching entries before ranking', async t => {
  const {db, record, close} = fixture()
  t.after(close)
  const hidden = [{visible:0},{banned:1},{qualified:0},{mode:'practice'},{status:'active'},
    {round:'2026-W50-human-30'},{round:'2026-W51-ai-30'},{round:'2026-W51-human-300'}]
  hidden.forEach((options, i) => record(i + 10, 100, options))
  record(1, 88.91)
  record(2, 88.94)
  record(3, 80, {status:'expired'})
  const result = await readBoard(db, now, query(''))
  assert.equal(result.total, 3)
  assert.deepEqual(result.entries.map(r => r.rank), [1,1,3])
  assert.deepEqual(result.entries.map(r => r.iqx), [88.9,88.9,80])
  for (const entry of result.entries) {
    assert.equal(entry.mine, false)
    assert.deepEqual(Object.keys(entry).sort(), ['accuracy','iqx','median_rt_ms','mine','n_hit','name','rank'])
  }
  assert.equal((await readBoard(db, now, query('track=ai'))).total, 1)
  assert.equal((await readBoard(db, now, query('n=300'))).total, 1)
  assert.equal((await readBoard(db, now, query('track=ai&n=300'))).total, 0)
})
test('pagination keeps global positions and owner labels only on identified reads', async t => {
  const {db, record, close} = fixture()
  t.after(close)
  assert.equal(PAGE_SIZE, 10)
  for (let i = 1; i <= PAGE_SIZE + 1; i++) record(i, 100 - i)
  const first = await readBoard(db, now, query(''))
  assert.equal(first.page_size, 10)
  assert.equal(first.entries.length, 10)
  const last = await readBoard(db, now, query('page=2'), 'owner11')
  assert.equal(last.total, 11)
  assert.equal(last.page_size, 10)
  assert.equal(last.entries.length, 1)
  assert.equal(last.entries[0].rank, 11)
  assert.equal(last.entries[0].mine, true)
  assert.equal((await readBoard(db, now, query('page=2'))).entries[0].mine, false)
  assert.deepEqual((await readBoard(db, now, query('page=3'))).entries, [])
})
test('a rounded-score tie across a ten-person boundary stays tied without duplicating a row', async t => {
  const {db, record, close} = fixture()
  t.after(close)
  const options = {round: '2026-W51-ai-300'}
  for (let i = 1; i <= 20; i++) record(i, i === 10 ? 90.04 : i === 11 ? 90.01 : 100 - i, options)
  const read = page => readBoard(db, now, query('track=ai&n=300&page=' + page))
  const first = await read(1), second = await read(2)
  assert.equal(first.total, 20)
  assert.equal(second.total, 20)
  assert.equal(first.entries.length, 10)
  assert.equal(second.entries.length, 10)
  assert.equal(first.entries.at(-1).rank, 10)
  assert.equal(second.entries[0].rank, 10)
  assert.equal(second.entries[1].rank, 12)
  assert.deepEqual([...first.entries,...second.entries].map(row => row.name),
    Array.from({length:20}, (_,i) => 'participant' + (i+1)))
  assert.deepEqual((await read(2)).entries, second.entries)
  assert.deepEqual((await read(3)).entries, [])
})
