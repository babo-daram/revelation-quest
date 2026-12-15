// 실행: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, SAVE_KEY } from '../src/engine/store.js';
import { questProgress, ACHIEVEMENTS, achievementStatus } from '../src/engine/game.js';
import { kstDateKey } from '../src/engine/time.js';
import { buildQuestion, grade } from '../src/engine/questions.js';

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
// 2026-12-15 23:50 KST = 14:50 UTC
const T0 = Date.parse('2026-12-15T14:50:00Z');

function setup(clockRef = { t: T0 }, storage = memStorage()) {
  const store = createStore({ storage, clock: () => clockRef.t });
  return { store, storage, clockRef };
}
const q = (store, id) => store.getState().daily.quests.find((x) => x.id === id);
const answer = (store, verseId, kind, correct = true) =>
  store.dispatch({ type: 'ANSWER', verseId, kind, correct, accuracy: correct ? 1 : 0 });

test('KST 날짜 계산', () => {
  assert.equal(kstDateKey(Date.parse('2026-12-15T14:59:59Z')), '2026-12-15');
  assert.equal(kstDateKey(Date.parse('2026-12-15T15:00:00Z')), '2026-12-16'); // 한국 자정
});

test('① 구절을 외우면 퀘스트 진행도가 자동으로 오른다', () => {
  const { store } = setup();
  const quest = q(store, 'study');
  assert.ok(quest, '말씀의 첫걸음 퀘스트는 항상 출제');
  assert.equal(questProgress(store.getState(), quest).value, 0);
  store.dispatch({ type: 'STUDY_VERSE', verseId: 'REV.1.1' });
  answer(store, 'REV.1.3', 'choice');
  answer(store, 'REV.1.7', 'blank');
  const p = questProgress(store.getState(), q(store, 'study'));
  assert.equal(p.value, 3);
  assert.equal(p.done, true);
  // 같은 구절 반복은 '구절 개수'로 중복 집계되지 않음
  answer(store, 'REV.1.7', 'blank');
  assert.equal(store.getState().daily.studiedToday.length, 3);
});

test('① 포획/조우/전투가 각각 퀘스트 카운터를 올리고, 업적이 자동 해금된다', () => {
  const { store } = setup();
  store.dispatch({ type: 'ENCOUNTER', speciesId: 'lumi', encounterId: 'e1' });
  const r = store.dispatch({ type: 'CAPTURE', speciesId: 'lumi', encounterId: 'e1', level: 2 });
  assert.ok(r.ok);
  const s = store.getState();
  assert.equal(s.daily.counters.encounter, 1);
  assert.equal(s.daily.counters.capture, 1);
  assert.ok(s.achievements.first_friend?.unlockedAt, '첫 친구 업적 자동 해금');
  assert.ok(r.notices.some((n) => n.type === 'achievement' && n.id === 'first_friend'));
  // 같은 조우로 두 번 포획 불가
  assert.equal(store.dispatch({ type: 'CAPTURE', speciesId: 'lumi', encounterId: 'e1' }).ok, false);
  store.dispatch({ type: 'BATTLE_END', battleId: 'b1', won: true, enemyLevel: 2, partyUids: s.party });
  assert.equal(store.getState().daily.counters.battle, 1);
  assert.ok(store.getState().achievements.first_win?.unlockedAt);
});

test('① 구절 10개 학습 → 「말씀의 수집가」 업적 자동 해금', () => {
  const { store } = setup();
  const ids = Object.keys(store.getState().verses).slice(0, 10);
  ids.forEach((id) => store.dispatch({ type: 'STUDY_VERSE', verseId: id }));
  const a = ACHIEVEMENTS.find((x) => x.id === 'collector');
  assert.equal(achievementStatus(store.getState(), a).state, 'unlocked');
});

test('② 퀘스트 보상은 한 번만 — 새로고침(저장소에서 다시 로드)해도 중복 수령 불가', () => {
  const clockRef = { t: T0 };
  const { store, storage } = setup(clockRef);
  ['REV.1.1', 'REV.1.2', 'REV.1.3'].forEach((id) => store.dispatch({ type: 'STUDY_VERSE', verseId: id }));
  const coins0 = store.getState().player.coins;
  const reward = q(store, 'study').reward.coins;
  assert.ok(store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok);
  assert.equal(store.getState().player.coins, coins0 + reward);
  // 같은 탭에서 재시도
  assert.equal(store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok, false);
  // 새로고침 = 같은 저장소로 새 store 생성
  const reloaded = createStore({ storage, clock: () => clockRef.t });
  assert.equal(reloaded.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok, false);
  assert.equal(reloaded.getState().player.coins, coins0 + reward);
});

test('② 두 탭이 동시에 열려 있어도 중복 수령 불가 (오래된 탭 상태 무시)', () => {
  const clockRef = { t: T0 };
  const { store: tabA, storage } = setup(clockRef);
  ['REV.1.1', 'REV.1.2', 'REV.1.3'].forEach((id) => tabA.dispatch({ type: 'STUDY_VERSE', verseId: id }));
  const tabB = createStore({ storage, clock: () => clockRef.t }); // 같은 시점에 열린 두 번째 탭
  assert.ok(tabA.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok);
  assert.equal(tabB.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok, false);
  const saved = JSON.parse(storage.getItem(SAVE_KEY));
  const reward = tabA.getState().daily.quests.find((x) => x.id === 'study').reward.coins;
  assert.equal(saved.player.coins, reward);
});

test('② 업적 보상도 한 번만, 미달성 업적은 수령 불가', () => {
  const { store, storage, clockRef } = setup();
  assert.equal(store.dispatch({ type: 'CLAIM_ACHIEVEMENT', id: 'first_word' }).ok, false);
  answer(store, 'REV.1.1', 'choice');
  assert.ok(store.dispatch({ type: 'CLAIM_ACHIEVEMENT', id: 'first_word' }).ok);
  const coins = store.getState().player.coins;
  const reloaded = createStore({ storage, clock: () => clockRef.t });
  assert.equal(reloaded.dispatch({ type: 'CLAIM_ACHIEVEMENT', id: 'first_word' }).ok, false);
  assert.equal(reloaded.getState().player.coins, coins);
});

test('② 전투 결과 정산도 한 번만 (같은 battleId 재전송 무시)', () => {
  const { store } = setup();
  store.dispatch({ type: 'BATTLE_END', battleId: 'bx', won: true, enemyLevel: 3, partyUids: [] });
  const c = store.getState().player.coins;
  assert.equal(store.dispatch({ type: 'BATTLE_END', battleId: 'bx', won: true, enemyLevel: 3, partyUids: [] }).ok, false);
  assert.equal(store.getState().player.coins, c);
});

test('③ 한국 자정이 지나면 일일 퀘스트만 초기화, 업적·캐릭터·학습 기록은 유지', () => {
  const clockRef = { t: T0 };
  const { store } = setup(clockRef);
  ['REV.1.1', 'REV.1.2', 'REV.1.3'].forEach((id) => store.dispatch({ type: 'STUDY_VERSE', verseId: id }));
  store.dispatch({ type: 'CAPTURE', speciesId: 'lumi', encounterId: 'z1', level: 3 });
  store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' });
  answer(store, 'REV.1.7', 'choice', false); // 오답 노트
  const before = store.getState();
  assert.equal(before.daily.dateKey, '2026-12-15');

  clockRef.t = Date.parse('2026-12-15T14:59:59Z'); // 23:59:59 KST
  assert.equal(store.tick(), false, '자정 전에는 초기화 안 됨');

  clockRef.t = Date.parse('2026-12-15T15:00:01Z'); // 00:00:01 KST
  assert.equal(store.tick(), true);
  const after = store.getState();
  assert.equal(after.daily.dateKey, '2026-12-16');
  assert.equal(after.daily.studiedToday.length, 0);
  assert.deepEqual(after.daily.counters, {});
  assert.equal(questProgress(after, after.daily.quests.find((x) => x.id === 'study')).claimed, false, '새 날의 퀘스트는 다시 수령 가능');
  // 유지되어야 하는 것들
  for (const k of ['monsters', 'achievements', 'mastery', 'wrongNote', 'player', 'stats', 'regions', 'verses', 'party', 'recentAchievements']) {
    assert.deepEqual(after[k], before[k], `${k} 유지`);
  }
  assert.ok(after.ledger[`q:2026-12-15:study`], '어제 수령 기록도 유지');
  assert.equal(after.streak.best, before.streak.best);
});

test('③ 연속 학습: 접속만으로는 출석 X, 하루 건너뛰면 현재 연속만 0', () => {
  const clockRef = { t: T0 };
  const { store } = setup(clockRef);
  assert.equal(store.getState().streak.current, 0, '접속만으로는 0');
  store.dispatch({ type: 'STUDY_VERSE', verseId: 'REV.1.1' });
  assert.equal(store.getState().streak.current, 1);
  clockRef.t += 24 * 3600e3; store.tick();
  store.dispatch({ type: 'STUDY_VERSE', verseId: 'REV.1.2' });
  clockRef.t += 24 * 3600e3; store.tick();
  store.dispatch({ type: 'STUDY_VERSE', verseId: 'REV.1.3' });
  const s3 = store.getState();
  assert.equal(s3.streak.current, 3);
  assert.ok(s3.achievements.streak3?.unlockedAt, '3일의 약속 해금');
  assert.ok(Object.keys(s3.ledger).some((k) => k.startsWith('s:') && k.endsWith(':3')), '3일 특별 보상 지급');
  clockRef.t += 3 * 24 * 3600e3; store.tick(); // 이틀 건너뜀
  assert.equal(store.getState().streak.current, 0);
  assert.equal(store.getState().streak.best, 3);
});

test('문제 생성/채점', () => {
  const { store } = setup();
  const s = store.getState();
  const v = s.verses['REV.1.19'];
  const full = buildQuestion('full', v, s);
  assert.ok(grade(full, { text: full.answer }).correct);
  assert.ok(grade(full, { text: full.answer.replace('기록하라', '기록하') }).correct, '사소한 오타는 90% 이상이면 인정');
  const blank = buildQuestion('blank', v, s, { blanks: 2 });
  const values = blank.parts.filter((p) => p.blank).map((p) => p.answer);
  assert.ok(grade(blank, { values }).correct);
  const order = buildQuestion('order', v, s);
  assert.ok(grade(order, { order: [...Array(order.count).keys()] }).correct);
  const ch = buildQuestion('choice', v, s);
  assert.ok(grade(ch, { index: ch.answerIndex }).correct);
  assert.equal(ch.options.length, 4);
  const nx = buildQuestion('next', s.verses['REV.1.17'], s);
  assert.equal(nx.answerVerseId, 'REV.1.18');
});

test('보스 격파 → 지역 클리어 보상 1회 + 다음 지역 해금', () => {
  const { store } = setup();
  store.dispatch({ type: 'BATTLE_END', battleId: 'boss1', won: true, isBoss: true, regionId: 1, enemyLevel: 6, partyUids: [] });
  const s = store.getState();
  assert.ok(s.regions[1].cleared);
  assert.ok(s.regions[2].unlocked);
  const coins = s.player.coins;
  store.dispatch({ type: 'BATTLE_END', battleId: 'boss2', won: true, isBoss: true, regionId: 1, enemyLevel: 6, partyUids: [] });
  // 두 번째 보스전은 전투 보상만, 클리어 보상은 없음
  assert.equal(store.getState().player.coins - coins, 10 + 6 * 5 + 50);
});

test('캐릭터 꾸미기: 잠긴 아이템은 구매 후에만 사용, 코인 차감', () => {
  const { store } = setup();
  assert.equal(store.dispatch({ type: 'SET_AVATAR', avatar: { hair: 'long', topColor: 3 }, finish: true }).ok, true);
  assert.equal(store.getState().player.avatarCreated, true);
  assert.equal(store.dispatch({ type: 'SET_AVATAR', avatar: { acc: 'strawhat' } }).ok, false, '미구매 모자 착용 불가');
  assert.equal(store.dispatch({ type: 'BUY_COSMETIC', cat: 'acc', id: 'strawhat' }).ok, false, '코인 부족');
  store.dispatch({ type: 'BATTLE_END', battleId: 'm1', won: true, isBoss: true, regionId: 1, enemyLevel: 6, partyUids: [] });
  const c = store.getState().player.coins;
  assert.ok(store.dispatch({ type: 'BUY_COSMETIC', cat: 'acc', id: 'strawhat' }).ok);
  assert.equal(store.getState().player.coins, c - 100);
  assert.equal(store.dispatch({ type: 'BUY_COSMETIC', cat: 'acc', id: 'strawhat' }).ok, false, '중복 구매 불가');
  assert.ok(store.dispatch({ type: 'SET_AVATAR', avatar: { acc: 'strawhat' } }).ok);
});

test('본문 갱신: 예전 세이브의 기본 구절은 새 개역한글로, 직접 수정한 구절은 그대로', async () => {
  const { migrate } = await import('../src/engine/state.js');
  const { store } = setup();
  const old = structuredClone(store.getState());
  old.verses['REV.1.12'].texts.KRV = '옛 본문';
  old.verses['REV.1.19'] = { ...old.verses['REV.1.19'], edited: true, texts: { KRV: '내가 고친 본문' } };
  const m = migrate(old);
  assert.match(m.verses['REV.1.12'].texts.KRV, /알아 보려고 하여/);
  assert.equal(m.verses['REV.1.19'].texts.KRV, '내가 고친 본문');
});

test('빈칸 단어 고르기: 단어 4개 선택지, 정답 1개, 숙련도 2단계 + 빈칸 퀘스트 집계', () => {
  const { store } = setup();
  const s = store.getState();
  for (let i = 0; i < 30; i++) {
    const q = buildQuestion('wordpick', s.verses['REV.1.12'], s);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4, '선지 중복 없음');
    const blank = q.parts.find((p) => p.blank);
    assert.equal(q.options[q.answerIndex], blank.answer);
    assert.ok(q.options.every((o) => !o.includes(' ')), '선지는 단어 하나');
    assert.ok(grade(q, { index: q.answerIndex }).correct);
  }
  answer(store, 'REV.1.12', 'wordpick');
  assert.equal(store.getState().mastery['REV.1.12'].level, 2);
  assert.equal(store.getState().daily.counters.blankCorrect, 1);
});

test('다음 구절 맞히기: 선지는 앞부분만 짧게', () => {
  const { store } = setup();
  const s = store.getState();
  const q = buildQuestion('next', s.verses['REV.1.17'], s);
  assert.ok(q.options.every((o) => o.split(' ').length <= 7));
  assert.ok(q.options[q.answerIndex].startsWith('곧 산 자라'));
});

test('오늘의 말씀: 13:1부터 하루 한 구절, 다 외운 날에만 다음 구절로', () => {
  const clockRef = { t: T0 };
  const { store } = setup(clockRef);
  const vq = () => store.getState().daily.quests.find((x) => x.id === 'verse');
  assert.ok(vq(), '오늘의 말씀 퀘스트 항상 포함');
  assert.equal(vq().verseId, 'REV.1.1');
  assert.ok(store.getState().daily.quests.length >= 4 && store.getState().daily.quests.length <= 5);

  const r = store.dispatch({ type: 'SET_VERSE_PLAN', startId: 'REV.13.1' });
  assert.ok(r.ok);
  assert.equal(vq().verseId, 'REV.13.1');
  assert.ok(store.getState().verses['REV.13.1'], '라이브러리에서 학습 목록에 추가');

  answer(store, 'REV.13.1', 'wordpick');
  answer(store, 'REV.13.1', 'blank');
  let p = questProgress(store.getState(), vq());
  assert.equal(p.value, 2); assert.equal(p.done, false);
  answer(store, 'REV.13.1', 'full');
  p = questProgress(store.getState(), vq());
  assert.ok(p.done, '전체 입력 성공 → 완료');
  assert.ok(store.dispatch({ type: 'CLAIM_QUEST', questId: 'verse' }).ok);
  assert.equal(store.dispatch({ type: 'CLAIM_QUEST', questId: 'verse' }).ok, false);

  clockRef.t += 24 * 3600e3; store.tick();
  assert.equal(vq().verseId, 'REV.13.2', '다음 날은 13:2');
  assert.equal(questProgress(store.getState(), vq()).value, 0);

  clockRef.t += 24 * 3600e3; store.tick(); // 13:2를 안 외우고 하루 지남
  assert.equal(vq().verseId, 'REV.13.2', '못 외운 구절은 다시 나옴');
});

test('오늘의 말씀: 다른 문제 유형/다른 구절은 진행도에 포함되지 않음, 22:21 다음은 1:1', async () => {
  const { store } = setup();
  answer(store, 'REV.1.3', 'full');
  assert.equal(questProgress(store.getState(), store.getState().daily.quests[0]).value, 0);
  const { nextLibId } = await import('../src/data/library.js');
  assert.equal(nextLibId('REV.22.21'), 'REV.1.1');
  assert.equal(nextLibId('REV.13.18'), 'REV.14.1');
});

test('옛 철자와 현대 철자 모두 정답', async () => {
  const { similarity } = await import('../src/engine/questions.js');
  assert.equal(similarity('세째 천사가 나팔을 부니', '셋째 천사가 나팔을 부니'), 1);
  assert.equal(similarity('들을찌어다', '들을지어다'), 1);
});

test('포획 미션 구절: 1장 20절 전체가 후보이고, 골고루 나옴', async () => {
  const { pickVerse } = await import('../src/engine/questions.js');
  const { store } = setup();
  const s = store.getState();
  const ch1 = Object.values(s.verses).filter((v) => v.chapter === 1).map((v) => v.id);
  assert.equal(ch1.length, 20);
  const seen = new Set();
  let last = null;
  for (let i = 0; i < 200; i++) {
    const v = pickVerse(s, { onlyIds: ch1, exclude: last ? [last] : [] });
    assert.notEqual(v.id, last, '직전 구절은 연달아 안 나옴');
    seen.add(v.id); last = v.id;
  }
  assert.equal(seen.size, 20);
});

test('예전 세이브에도 1장 나머지 구절이 추가되고, 삭제한 구절은 다시 안 생김', async () => {
  const { migrate } = await import('../src/engine/state.js');
  const { store } = setup();
  const old = structuredClone(store.getState());
  delete old.verses['REV.1.5']; delete old.verses['REV.1.9'];
  old.deletedVerses = ['REV.1.9'];
  const m = migrate(old);
  assert.ok(m.verses['REV.1.5']);
  assert.equal(m.verses['REV.1.9'], undefined);
});
