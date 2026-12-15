// 22개 지역 데이터 검증
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../src/data/regions.js';
import { SPECIES } from '../src/data/species.js';
import { inLibrary } from '../src/data/library.js';
import { createStore } from '../src/engine/store.js';

const BLOCK = new Set(['T', 'c', 'w']);
function check(map) {
  const H = map.length, W = map[0].length;
  let S, B, sCount = 0, bCount = 0;
  map.forEach((row, y) => { assert.equal(row.length, W, '모든 줄 길이가 같아야 함'); [...row].forEach((t, x) => { if (t === 'S') { S = { x, y }; sCount++; } if (t === 'B') { B = { x, y }; bCount++; } }); });
  assert.equal(sCount, 1); assert.equal(bCount, 1);
  const seen = new Set([`${S.x},${S.y}`]); const q = [S]; let grass = 0, reach = false;
  while (q.length) {
    const p = q.shift();
    if (map[p.y][p.x] === 'g') grass++;
    if (p.x === B.x && p.y === B.y) reach = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = p.x + dx, ny = p.y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(`${nx},${ny}`) || BLOCK.has(map[ny][nx])) continue;
      seen.add(`${nx},${ny}`); q.push({ x: nx, y: ny });
    }
  }
  return { reach, grass };
}

test('22개 지역 모두 플레이 가능하고 맵이 올바름', () => {
  assert.equal(REGIONS.length, 22);
  for (const r of REGIONS) {
    assert.ok(r.available, `${r.id}장 열림`);
    assert.ok(r.theme, `${r.id}장 테마`);
    const { reach, grass } = check(r.map);
    assert.ok(reach, `${r.id}장: 시작점에서 보스까지 갈 수 있어야 함`);
    assert.ok(grass >= 10, `${r.id}장: 갈 수 있는 풀숲 ${grass}칸`);
  }
});

test('지역 캐릭터·보스가 존재하고, 연결된 구절이 그 장의 개역한글 구절', () => {
  for (const r of REGIONS) {
    assert.ok(r.wild.length >= 2);
    for (const id of [...r.wild, r.bossId]) {
      const sp = SPECIES[id];
      assert.ok(sp, `${id} 존재`);
      assert.ok(inLibrary(sp.verseId), `${id} 구절 ${sp.verseId}`);
      if (r.id > 1) assert.equal(Number(sp.verseId.split('.')[1]), r.id, `${id}는 ${r.id}장 구절`);
    }
    assert.equal(SPECIES[r.bossId].grade, 'boss');
    assert.ok(r.bossRequires <= r.wild.length);
  }
  const names = Object.values(SPECIES).flatMap((s) => s.names);
  assert.equal(new Set(Object.keys(SPECIES)).size, Object.keys(SPECIES).length);
  assert.ok(names.every((n) => n && n.length <= 10), '이름이 너무 길지 않음');
});

test('지역에 들어가면 그 장 구절이 학습 목록에 추가되고, 보스를 이기면 다음 장이 열림', () => {
  const store = createStore({ storage: { m: new Map(), getItem(k) { return this.m.get(k) ?? null; }, setItem(k, v) { this.m.set(k, v); }, removeItem(k) { this.m.delete(k); } }, clock: () => Date.parse('2026-12-15T05:00:00Z') });
  assert.equal(store.dispatch({ type: 'ENTER_REGION', regionId: 2 }).ok, false, '잠긴 지역');
  for (let ch = 1; ch <= 12; ch++) store.dispatch({ type: 'BATTLE_END', battleId: 'b' + ch, won: true, isBoss: true, regionId: ch, enemyLevel: 5, partyUids: [] });
  assert.ok(store.getState().regions[13].unlocked);
  const before = Object.keys(store.getState().verses).length;
  assert.ok(store.dispatch({ type: 'ENTER_REGION', regionId: 13 }).ok);
  const ch13 = Object.values(store.getState().verses).filter((v) => v.chapter === 13).length;
  assert.equal(ch13, 18, '13장 18절 모두 추가');
  assert.ok(Object.keys(store.getState().verses).length > before);
  store.dispatch({ type: 'BATTLE_END', battleId: 'b22', won: true, isBoss: true, regionId: 21, enemyLevel: 5, partyUids: [] });
  assert.ok(store.getState().regions[22].unlocked);
});
