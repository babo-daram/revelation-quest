// 22개 지역 데이터 검증
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../src/data/regions.js';
import { SPECIES } from '../src/data/species.js';
import { inLibrary } from '../src/data/library.js';
import { createStore } from '../src/engine/store.js';
import { WALKABLE } from '../src/data/scenes.js';

function check(map, props = []) {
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
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(`${nx},${ny}`) || !WALKABLE.has(map[ny][nx])) continue;
      seen.add(`${nx},${ny}`); q.push({ x: nx, y: ny });
    }
  }
  // 큰 그림 아래는 지나갈 수 없어야 하고, 말하는 인물 옆에는 갈 수 있어야 함
  for (const p of props) {
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) assert.equal(map[y][x], 'X', `${p.kind} 아래 칸 (${x},${y})`);
    if (p.say) {
      let ok = false;
      for (let y = p.y - 1; y <= p.y + p.h; y++) for (let x = p.x - 1; x <= p.x + p.w; x++) if (seen.has(`${x},${y}`)) ok = true;
      assert.ok(ok, `${p.name}에게 다가갈 수 있어야 함`);
    }
  }
  return { reach, grass };
}

test('22개 지역 모두 플레이 가능하고 맵이 올바름', () => {
  assert.equal(REGIONS.length, 22);
  for (const r of REGIONS) {
    assert.ok(r.available, `${r.id}장 열림`);
    assert.ok(r.theme, `${r.id}장 테마`);
    const { reach, grass } = check(r.map, r.props);
    assert.ok(reach, `${r.id}장: 시작점에서 보스까지 갈 수 있어야 함`);
    assert.ok(grass >= 12, `${r.id}장: 갈 수 있는 풀숲 ${grass}칸`);
    assert.ok(r.map[0].length >= 13 && r.map.length >= 11, `${r.id}장 맵 크기`);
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

test('요청한 장면: 말풍선 대사와 장면 인물', async () => {
  const { SCENE_PROPS } = await import('../src/data/scenes.js');
  const say = (ch) => SCENE_PROPS[ch].filter((p) => p.say).map((p) => p.say);
  assert.deepEqual(say(1), ['안수한다...']);
  assert.deepEqual(say(5), [], '5장에는 말풍선 없음');
  assert.ok(SCENE_PROPS[5].some((p) => p.kind === 'jesusScroll'), '5장: 예수님이 봉한 책을 받으심');
  assert.deepEqual(say(10), ['입에는 다나 배에는 쓰다'], '10장으로 이동');
  assert.deepEqual(say(12), ['이겼다!']);
  assert.deepEqual(say(19), ['드디어 혼인이구나']);
  assert.deepEqual(SCENE_PROPS[2].map((p) => p.label), ['에베소', '서머나', '버가모', '두아디라']);
  assert.deepEqual(SCENE_PROPS[3].map((p) => p.label), ['사데', '빌라델비아', '라오디게아']);
  assert.ok(SCENE_PROPS[19].some((p) => p.kind === 'rider') && SCENE_PROPS[19].some((p) => p.kind === 'jesus'));
  const m4 = REGIONS[3].map.join('');
  assert.equal((m4.match(/E/g) || []).length, 24, '4장 이십사 장로');
  assert.equal((m4.match(/F/g) || []).length, 7, '4장 일곱 등불');
  const m21 = REGIONS[20].map.join('');
  assert.equal((m21.match(/P/g) || []).length, 12, '21장 열두 진주 문');
});

test('21장 성곽: 20칸 모두 열두 기초석 중 하나, 12개가 각각 한 구간씩 순서대로', async () => {
  const { SCENE_MAPS, WALL_STONES, FOUNDATIONS } = await import('../src/data/scenes.js');
  assert.deepEqual(FOUNDATIONS.map((f) => f.name), ['벽옥', '남보석', '옥수', '녹보석', '홍마노', '홍보석', '황옥', '녹옥', '담황옥', '비취옥', '청옥', '자정']);
  assert.equal(new Set(FOUNDATIONS.map((f) => f.color)).size, 12, '색이 서로 달라야 함');
  const walls = [];
  SCENE_MAPS[21].forEach((r, y) => [...r].forEach((t, x) => { if (t === 'J') walls.push(`${x},${y}`); }));
  assert.equal(walls.length, 20);
  for (const k of walls) assert.ok(WALL_STONES[21][k], `${k} 칸에 기초석 지정`);
  const used = new Set(Object.values(WALL_STONES[21]).map((v) => v.stone));
  assert.equal(used.size, 12);
  assert.equal(Object.values(WALL_STONES[21]).filter((v) => v.label).length, 12, '구간마다 번호 하나');
});

test('6장 네 말과 탄 자 / 11장 두 증인 / 2·3장 교회 이름은 가까이서만', async () => {
  const { SCENE_PROPS } = await import('../src/data/scenes.js');
  const h = SCENE_PROPS[6].filter((p) => p.kind === 'horseman');
  assert.equal(h.length, 4);
  assert.deepEqual(h.map((p) => p.say.split(' · ')[0]), ['흰 말', '붉은 말', '검은 말', '청황색 말']);
  assert.deepEqual(h.map((p) => p.item), ['🏹', '🗡️', '⚖️', null]);
  assert.deepEqual(h.map((p) => p.ref), ['계 6:2', '계 6:4', '계 6:5', '계 6:8']);
  const w = SCENE_PROPS[11].filter((p) => p.kind === 'witness');
  assert.deepEqual(w.map((p) => p.robe), ['#ffffff', '#d64545']);
  assert.ok(w.every((p) => !p.label), '증인 이름표 없음');
  assert.ok([...SCENE_PROPS[2], ...SCENE_PROPS[3]].every((p) => p.labelNear));
});
