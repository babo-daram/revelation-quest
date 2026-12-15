// 클라우드 동기화 로직 테스트 (Firebase 대신 메모리 백엔드 사용)
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/engine/store.js';
import { createCloudSync, CLOUD_META_KEY } from '../src/cloud/sync.js';

const T0 = Date.parse('2026-12-15T05:00:00Z');
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

// 클라우드 1개 + 여러 기기
function cloud() {
  const docs = new Map();
  let writes = 0;
  return {
    docs, get writes() { return writes; },
    device() {
      let cb = null, user = null;
      return {
        onAuth(f) { cb = f; Promise.resolve().then(() => f(user)); return () => {}; },
        async signIn(u = { uid: 'u1', displayName: '하은', email: 'a@b.c' }) { user = u; cb(user); },
        async signOut() { user = null; cb(null); },
        async load(uid) { const d = docs.get(uid); return d ? structuredClone(d) : null; },
        async save(uid, expectedRev, payload) {
          const cur = docs.get(uid)?.rev || 0;
          if (cur !== expectedRev) { const e = new Error('conflict'); e.code = 'conflict'; throw e; }
          docs.set(uid, { ...payload, rev: cur + 1 }); writes++;
          return cur + 1;
        },
        async remove(uid) { docs.delete(uid); },
      };
    },
  };
}
function device(c) {
  const storage = mem();
  const store = createStore({ storage, clock: () => T0 });
  const backend = c.device();
  const sync = createCloudSync({ store, backend, storage, debounceMs: 10, retryMs: 50 });
  return { store, sync, backend, storage };
}
const play = (store, n = 3) => { for (let i = 1; i <= n; i++) store.dispatch({ type: 'STUDY_VERSE', verseId: `REV.1.${i}` }); };

test('첫 로그인: 이 기기 기록을 클라우드에 올림', async () => {
  const c = cloud(); const A = device(c);
  play(A.store);
  await A.sync.signIn(); await A.backend.signIn(); await tick(20);
  assert.equal(A.sync.getStatus().phase, 'synced');
  assert.equal(c.docs.get('u1').rev, 1);
  assert.equal(JSON.parse(c.docs.get('u1').state).stats.studied.length, 3);
});

test('새 기기(시크릿 창 포함)에서 로그인하면 클라우드 기록을 그대로 불러옴', async () => {
  const c = cloud(); const A = device(c); play(A.store, 5);
  await A.backend.signIn(); await tick(20);
  const B = device(c); // 아무 기록 없는 새 브라우저
  await B.backend.signIn(); await tick(20);
  assert.equal(B.sync.getStatus().phase, 'synced');
  assert.equal(B.store.getState().stats.studied.length, 5);
  assert.equal(c.docs.get('u1').rev, 1, '불러오기만 하고 덮어쓰지 않음');
});

test('로그인 후 진행하면 자동 저장되고, 다른 기기에서 돌아올 때 최신 기록을 받음', async () => {
  const c = cloud(); const A = device(c); await A.backend.signIn(); await tick(20);
  const B = device(c); await B.backend.signIn(); await tick(20);
  play(A.store, 4); await tick(40);
  assert.equal(c.docs.get('u1').rev, 2, 'A의 진행이 자동 저장');
  await B.sync.refresh();
  assert.equal(B.store.getState().stats.studied.length, 4, 'B가 최신 기록을 받음');
});

test('두 기기에서 각각 진행하면 덮어쓰지 않고 충돌로 알림 → 선택한 쪽으로 정리', async () => {
  const c = cloud(); const A = device(c); await A.backend.signIn(); await tick(20);
  const B = device(c); await B.backend.signIn(); await tick(20);
  play(A.store, 2); await tick(40); // A 저장 (rev 2)
  play(B.store, 6); await tick(40); // B는 rev 1 기준 → 충돌
  assert.equal(B.sync.getStatus().phase, 'conflict');
  assert.equal(JSON.parse(c.docs.get('u1').state).stats.studied.length, 2, 'A 기록이 지워지지 않음');
  await B.sync.resolve('local'); await tick(20);
  assert.equal(B.sync.getStatus().phase, 'synced');
  assert.equal(JSON.parse(c.docs.get('u1').state).stats.studied.length, 6);
});

test('이미 진행한 기기에서 다른 기록이 있는 계정으로 로그인 → 선택지 제공, 클라우드 선택 시 교체', async () => {
  const c = cloud(); const A = device(c); play(A.store, 7); await A.backend.signIn(); await tick(20);
  const B = device(c); play(B.store, 2); // 로그인 전에 따로 플레이
  await B.backend.signIn(); await tick(20);
  assert.equal(B.sync.getStatus().phase, 'conflict');
  assert.equal(B.sync.getStatus().conflict.cloud.studied, 7);
  assert.equal(B.sync.getStatus().conflict.local.studied, 2);
  await B.sync.resolve('cloud');
  assert.equal(B.store.getState().stats.studied.length, 7);
});

test('클라우드에서 불러온 기록에서도 이미 받은 보상은 다시 못 받음', async () => {
  const c = cloud(); const A = device(c); play(A.store, 3);
  assert.ok(A.store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok);
  await A.backend.signIn(); await tick(20);
  const B = device(c); await B.backend.signIn(); await tick(20);
  assert.equal(B.store.dispatch({ type: 'CLAIM_QUEST', questId: 'study' }).ok, false);
});

test('로그아웃 + 이 기기 기록 지우기: 초기화된 기록이 클라우드로 올라가지 않음', async () => {
  const c = cloud(); const A = device(c); play(A.store, 5); await A.backend.signIn(); await tick(20);
  await A.sync.signOut({ clearLocal: true }); await tick(40);
  assert.equal(A.store.getState().stats.studied.length, 0);
  assert.equal(JSON.parse(c.docs.get('u1').state).stats.studied.length, 5);
  assert.equal(A.storage.getItem(CLOUD_META_KEY), '{}');
});

test('저장 실패(오프라인) 시 기록은 기기에 남고 잠시 후 다시 시도', async () => {
  const c = cloud(); const A = device(c); await A.backend.signIn(); await tick(20);
  const realSave = A.backend.save; let fail = true;
  A.backend.save = async (...args) => { if (fail) { const e = new Error('x'); e.code = 'unavailable'; throw e; } return realSave(...args); };
  play(A.store, 3); await tick(30);
  assert.equal(A.sync.getStatus().phase, 'error');
  fail = false; await tick(100);
  assert.equal(A.sync.getStatus().phase, 'synced');
  assert.equal(JSON.parse(c.docs.get('u1').state).stats.studied.length, 3);
});

