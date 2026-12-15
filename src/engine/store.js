// LocalStorage 기반 저장소
// 핵심 원칙
//  - 모든 변경은 dispatch → reduce → 즉시(동기) 저장. 보상 지급과 '지급 기록(ledger)'이 같은 저장에 함께 들어감
//  - dispatch 직전에 저장소의 최신 데이터를 다시 읽어서 처리 → 새로고침/다른 탭에서 받은 보상도 인식
//  - 한국 자정이 지나면 tick()이 일일 데이터만 교체
import { createInitialState, migrate } from './state.js';
import { reduce, ensureDaily } from './game.js';
import { DAY } from './time.js';

export const SAVE_KEY = 'revelation-quest.save.v1';

function memoryStorage() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}

export function safeLocalStorage() {
  try {
    const ls = globalThis.localStorage;
    const t = '__rq_test__';
    ls.setItem(t, '1');
    ls.removeItem(t);
    return ls;
  } catch {
    return memoryStorage(); // 저장소를 쓸 수 없는 환경(일부 미리보기)에서는 메모리로 동작
  }
}

export function createStore({ storage = safeLocalStorage(), clock = () => Date.now() } = {}) {
  const listeners = new Set();
  const noticeListeners = new Set();
  let saveError = null;

  const nowFor = (s) => clock() + (s?.settings?.debugDayOffset || 0) * DAY;

  function readSaved() {
    try {
      const raw = storage.getItem(SAVE_KEY);
      return raw ? migrate(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  function write(s) {
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(s));
      saveError = null;
    } catch (e) {
      saveError = String(e);
    }
  }

  let state = readSaved() || createInitialState(clock());
  state = ensureDaily(state, nowFor(state));
  write(state);

  const emit = () => listeners.forEach((l) => l());

  const store = {
    getState: () => state,
    getSaveError: () => saveError,
    now: () => nowFor(state),
    subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
    onNotice(l) { noticeListeners.add(l); return () => noticeListeners.delete(l); },

    dispatch(action) {
      const latest = readSaved() || state; // 최신 저장본 기준 (중복 수령 차단)
      const r = reduce(latest, action, nowFor(latest));
      let next = r.state;
      if (action.type === 'SET_SETTINGS') next = ensureDaily(next, nowFor(next)); // 날짜 시뮬레이션 반영
      write(next);
      state = next;
      emit();
      if (r.notices?.length) noticeListeners.forEach((l) => l(r.notices));
      return r;
    },

    // 주기적으로 호출: 한국 날짜가 바뀌었으면 일일 퀘스트만 초기화
    tick() {
      const latest = readSaved() || state;
      const next = ensureDaily(latest, nowFor(latest));
      if (next.daily.dateKey === state.daily.dateKey) return false;
      if (next !== latest) write(next);
      state = next;
      emit();
      return true;
    },

    // 다른 탭에서 저장했을 때
    reloadFromStorage() {
      const s = readSaved();
      if (s) { state = ensureDaily(s, nowFor(s)); emit(); }
    },

    // 클라우드에서 받은 기록으로 교체
    replaceState(raw) {
      const s = migrate(raw);
      if (!s || !s.player || !s.verses) throw new Error('세이브 형식이 아닙니다');
      state = ensureDaily(s, nowFor(s));
      write(state);
      emit();
    },

    exportJson: () => JSON.stringify(state, null, 2),
    importJson(text) {
      const s = migrate(JSON.parse(text));
      if (!s || !s.player || !s.verses) throw new Error('세이브 파일 형식이 아닙니다');
      state = ensureDaily(s, nowFor(s));
      write(state);
      emit();
    },
    reset() {
      state = ensureDaily(createInitialState(clock()), clock());
      write(state);
      emit();
    },
  };
  return store;
}
