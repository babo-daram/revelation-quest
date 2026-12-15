// 게임 안에서 실행하는 자가 진단 (실제 세이브와 분리된 메모리 저장소 사용)
import { createStore, SAVE_KEY } from './store.js';
import { questProgress } from './game.js';

function mem() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

export function runSelfTest() {
  const results = [];
  const check = (name, fn) => {
    try { const r = fn(); results.push({ name, pass: r === true, detail: r === true ? '' : String(r) }); }
    catch (e) { results.push({ name, pass: false, detail: e.message }); }
  };
  const clock = { t: Date.parse('2026-12-15T14:50:00Z') }; // 23:50 KST
  const storage = mem();
  const store = createStore({ storage, clock: () => clock.t });
  const ids = Object.keys(store.getState().verses);

  check('① 구절 3개 학습 → 「말씀의 첫걸음」 진행도 자동 3/3', () => {
    ids.slice(0, 3).forEach((id) => store.dispatch({ type: 'STUDY_VERSE', verseId: id }));
    const q = store.getState().daily.quests.find((x) => x.id === 'study');
    const p = questProgress(store.getState(), q);
    return p.value === 3 && p.done ? true : `진행도 ${p.value}/${q.target}`;
  });
  check('① 캐릭터 포획 → 포획 카운터 + 「첫 친구」 업적 자동 해금', () => {
    store.dispatch({ type: 'ENCOUNTER', speciesId: 'lumi', encounterId: 't1' });
    store.dispatch({ type: 'CAPTURE', speciesId: 'lumi', encounterId: 't1' });
    const s = store.getState();
    return s.daily.counters.capture === 1 && !!s.achievements.first_friend ? true : '카운터/업적 미반영';
  });
  check('① 구절 10개 학습 → 「말씀의 수집가」 자동 해금', () => {
    ids.slice(0, 10).forEach((id) => store.dispatch({ type: 'STUDY_VERSE', verseId: id }));
    return store.getState().achievements.collector ? true : '미해금';
  });
  check('② 퀘스트 보상: 수령 후 새로고침해도 재수령 불가', () => {
    const c0 = store.getState().player.coins;
    const first = store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok;
    const reloaded = createStore({ storage, clock: () => clock.t });
    const again = reloaded.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok;
    const saved = JSON.parse(storage.getItem(SAVE_KEY));
    return first && !again && saved.player.coins === c0 + 30 ? true : `first=${first} again=${again} coins=${saved.player.coins}`;
  });
  check('② 업적 보상: 한 번만 지급', () => {
    const a = store.dispatch({ type: 'CLAIM_ACHIEVEMENT', id: 'first_friend' }).ok;
    const b = store.dispatch({ type: 'CLAIM_ACHIEVEMENT', id: 'first_friend' }).ok;
    return a && !b ? true : `a=${a} b=${b}`;
  });
  check('③ 23:59 KST에는 유지, 00:00 KST에 일일 퀘스트만 초기화', () => {
    const before = store.getState();
    clock.t = Date.parse('2026-12-15T14:59:59Z');
    if (store.tick()) return '자정 전에 초기화됨';
    clock.t = Date.parse('2026-12-15T15:00:01Z');
    if (!store.tick()) return '자정 후 초기화 안 됨';
    const after = store.getState();
    for (const k of ['monsters', 'achievements', 'mastery', 'player', 'stats', 'regions']) {
      if (JSON.stringify(after[k]) !== JSON.stringify(before[k])) return `${k} 변경됨`;
    }
    if (after.daily.dateKey !== '2026-12-16') return '날짜 키 오류 ' + after.daily.dateKey;
    if (after.daily.studiedToday.length !== 0) return '일일 학습 기록이 남아 있음';
    const q = after.daily.quests.find((x) => x.id === 'study');
    return questProgress(after, q).claimed === false ? true : '새 퀘스트가 이미 수령 상태';
  });
  return results;
}
