// ─────────────────────────────────────────────────────────────
// 클라우드 동기화 (구글 로그인 + 중앙 저장)
// backend(어댑터)만 바꾸면 Firebase가 아닌 다른 저장소에도 쓸 수 있도록 로직을 분리했습니다.
//
// 규칙
//  - 로그인 후 클라우드에 기록이 없으면 → 이 기기 기록을 올림
//  - 이 기기가 새 게임이거나, 마지막 동기화 이후 이 기기에서 바뀐 게 없으면 → 클라우드 기록을 내려받음
//  - 양쪽 모두 진행이 있으면 → 플레이어에게 어느 쪽을 쓸지 물어봄 (몰래 덮어쓰지 않음)
//  - 저장할 때는 rev(버전 번호)를 비교해서, 다른 기기가 먼저 저장했으면 덮어쓰지 않고 충돌로 처리
//  - 게임 진행이 생기면 몇 초 뒤 자동 저장, 탭을 닫거나 숨길 때 즉시 저장
// ─────────────────────────────────────────────────────────────
export const CLOUD_META_KEY = 'revelation-quest.cloud.v1';

const ERROR_TEXT = {
  'auth/popup-blocked': '팝업이 차단됐어요. 브라우저에서 이 사이트의 팝업을 허용한 뒤 다시 눌러 주세요.',
  'auth/unauthorized-domain': '이 주소가 Firebase 승인 도메인에 없어요. (설정 가이드 3단계 확인)',
  'auth/network-request-failed': '인터넷 연결을 확인해 주세요.',
  'auth/operation-not-allowed': 'Firebase에서 Google 로그인이 꺼져 있어요. (설정 가이드 2단계 확인)',
  'permission-denied': '저장 권한이 없어요. Firestore 보안 규칙을 확인해 주세요. (설정 가이드 4단계)',
  unavailable: '오프라인 상태예요. 다시 연결되면 자동으로 저장돼요.',
  'auth/operation-not-supported-in-this-environment': '이 브라우저에서는 로그인할 수 없어요. 크롬·사파리 같은 기본 브라우저로 열어 주세요.',
  'auth/web-storage-unsupported': '브라우저 저장소가 막혀 있어 로그인할 수 없어요. 기본 브라우저(일반 창)로 열어 주세요.',
  'resource-exhausted': '오늘 무료 저장 한도를 넘었어요. 이 기기에는 계속 저장되고, 내일 다시 동기화돼요.',
};
const SILENT = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request']);

export function summarize(s) {
  return {
    name: s.player.name || '모험가',
    level: s.player.level,
    coins: s.player.coins,
    monsters: s.monsters.length,
    studied: s.stats.studied.length,
    streakBest: s.streak.best,
    verseDays: Object.keys(s.verseOfDay?.doneDates || {}).length,
    savedAt: Date.now(),
  };
}

// 아직 아무것도 안 한 새 게임인지
export function isFresh(s) {
  return s.monsters.length === 0 && s.stats.studied.length === 0 && s.stats.correctTotal === 0
    && Object.keys(s.achievements).length === 0 && !s.player.avatarCreated;
}

export function createCloudSync({ store, backend, storage = globalThis.localStorage, now = () => Date.now(), debounceMs = 5000, retryMs = 30000 }) {
  const listeners = new Set();
  let status = { phase: 'signedOut', user: null, lastSyncAt: null, error: null, conflict: null };
  let applyingRemote = false;
  let timer = null;
  let queue = Promise.resolve();
  let pendingCloud = null;

  const meta = {
    read() { try { return JSON.parse(storage.getItem(CLOUD_META_KEY)) || {}; } catch { return {}; } },
    write(m) { try { storage.setItem(CLOUD_META_KEY, JSON.stringify(m)); } catch { /* 저장 불가 환경 */ } },
  };
  const set = (patch) => { status = { ...status, ...patch }; listeners.forEach((l) => l()); };
  const errText = (e) => ERROR_TEXT[e?.code] || `동기화 중 문제가 생겼어요 (${e?.code || e?.message || e})`;
  const uid = () => status.user?.uid;

  function applyRemote(doc) {
    applyingRemote = true;
    try { store.replaceState(JSON.parse(doc.state)); } finally { applyingRemote = false; }
  }

  async function doPush(expectedRev) {
    const id = uid();
    if (!id || status.phase === 'conflict') return;
    const m = meta.read();
    const exp = expectedRev ?? (m.uid === id ? m.rev || 0 : 0);
    set({ phase: 'syncing', error: null });
    try {
      const s = store.getState();
      const rev = await backend.save(id, exp, { state: JSON.stringify(s), summary: summarize(s) });
      if (uid() !== id) return; // 저장 중 로그아웃됨
      meta.write({ uid: id, rev, dirty: false });
      set({ phase: 'synced', lastSyncAt: now(), error: null });
    } catch (e) {
      if (e?.code === 'conflict') {
        const doc = await backend.load(id);
        pendingCloud = doc;
        set({ phase: 'conflict', conflict: { local: summarize(store.getState()), cloud: doc?.summary || null } });
      } else {
        set({ phase: 'error', error: errText(e) });
        clearTimeout(timer);
        timer = setTimeout(() => sync.saveNow(), retryMs); // 잠시 후 다시 시도
      }
    }
  }
  const push = (expectedRev) => (queue = queue.then(() => doPush(expectedRev)).catch(() => {}));

  // 로그인 이벤트는 순서대로 하나씩 처리 (Firebase는 페이지 열 때와 로그인할 때 각각 알려 줌)
  function handleUser(user) {
    queue = queue.then(() => handleUserInner(user)).catch(() => {});
    return queue;
  }

  async function handleUserInner(user) {
    if (user && status.user?.uid === user.uid && ['synced', 'pending', 'conflict', 'syncing'].includes(status.phase)) return; // 이미 처리됨
    clearTimeout(timer);
    if (!user) { pendingCloud = null; set({ phase: 'signedOut', user: null, conflict: null, error: null }); return; }
    set({ phase: 'syncing', user: { uid: user.uid, name: user.displayName || '', email: user.email || '' }, error: null, conflict: null });
    try {
      const doc = await backend.load(user.uid);
      const m = meta.read();
      const linked = m.uid === user.uid;
      const local = store.getState();
      if (!doc) { await doPush(0); return; } // 첫 로그인: 이 기기 기록을 클라우드로
      if (linked && doc.rev === m.rev) { // 이미 같은 상태
        if (m.dirty) await doPush(); else set({ phase: 'synced', lastSyncAt: now() });
        return;
      }
      if ((linked && !m.dirty && doc.rev > m.rev) || isFresh(local)) { // 다른 기기에서 진행한 기록 가져오기
        applyRemote(doc);
        meta.write({ uid: user.uid, rev: doc.rev, dirty: false });
        set({ phase: 'synced', lastSyncAt: now(), pulled: true });
        return;
      }
      pendingCloud = doc; // 양쪽 모두 진행 있음 → 플레이어가 선택
      set({ phase: 'conflict', conflict: { local: summarize(local), cloud: doc.summary || null } });
    } catch (e) {
      set({ phase: 'error', error: errText(e) });
    }
  }

  // 게임 상태가 바뀔 때마다 (로그인 상태라면) 자동 저장 예약
  store.subscribe(() => {
    if (applyingRemote || !uid() || status.phase === 'conflict') return;
    const m = meta.read();
    meta.write({ uid: uid(), rev: m.uid === uid() ? m.rev || 0 : 0, dirty: true });
    if (status.phase !== 'syncing') set({ phase: 'pending' });
    clearTimeout(timer);
    timer = setTimeout(() => push(), debounceMs);
  });

  const unsubAuth = backend.onAuth((u) => { handleUser(u); });

  const sync = {
    getStatus: () => status,
    subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
    async signIn() {
      try { await backend.signIn(); } catch (e) { if (!SILENT.has(e?.code)) set({ error: errText(e), phase: status.user ? status.phase : 'signedOut' }); }
    },
    // 지금 바로 저장 (탭 숨김/닫힘, '지금 저장' 버튼)
    saveNow() {
      clearTimeout(timer);
      if (uid() && meta.read().dirty) return push();
      return queue;
    },
    // 다른 기기에서 진행한 게 있으면 가져오기 (탭으로 돌아올 때)
    async refresh() {
      const id = uid();
      const m = meta.read();
      if (!id || m.dirty || status.phase === 'conflict' || status.phase === 'syncing') return;
      try {
        const doc = await backend.load(id);
        if (doc && m.uid === id && doc.rev > (m.rev || 0)) {
          applyRemote(doc);
          meta.write({ uid: id, rev: doc.rev, dirty: false });
          set({ phase: 'synced', lastSyncAt: now(), pulled: true });
        }
      } catch { /* 다음에 다시 */ }
    },
    async resolve(choice) {
      if (status.phase !== 'conflict' || !pendingCloud) return;
      const doc = pendingCloud;
      pendingCloud = null;
      if (choice === 'cloud') {
        applyRemote(doc);
        meta.write({ uid: uid(), rev: doc.rev, dirty: false });
        set({ phase: 'synced', conflict: null, lastSyncAt: now(), pulled: true });
      } else {
        set({ phase: 'syncing', conflict: null });
        await push(doc.rev);
      }
    },
    async signOut({ clearLocal = false } = {}) {
      await sync.saveNow();
      await backend.signOut();
      clearTimeout(timer);
      meta.write({});
      set({ phase: 'signedOut', user: null, conflict: null, error: null }); // 초기화가 클라우드로 올라가지 않도록 먼저 연결 해제
      if (clearLocal) store.reset();
    },
    async deleteCloud() {
      const id = uid();
      if (!id) return;
      clearTimeout(timer);
      await backend.remove(id);
      meta.write({});
      await backend.signOut();
      set({ phase: 'signedOut', user: null, conflict: null, error: null });
    },
    dispose() { clearTimeout(timer); unsubAuth?.(); },
  };
  return sync;
}
