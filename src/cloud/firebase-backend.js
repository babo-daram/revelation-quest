// Firebase 어댑터 — 무료(Spark) 요금제 기능만 사용: Authentication(Google) + Cloud Firestore
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
// lite 버전: 실시간 리스너 없이 읽기/쓰기만 → 용량이 작고 무료 한도(읽기 5만/일, 쓰기 2만/일)를 아껴 씀
import { getFirestore, doc, getDoc, runTransaction, deleteDoc, serverTimestamp } from 'firebase/firestore/lite';

export function createFirebaseBackend(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const ref = (uid) => doc(db, 'saves', uid);

  return {
    onAuth: (cb) => onAuthStateChanged(auth, cb),
    async signIn() {
      // GitHub Pages처럼 Firebase Hosting이 아닌 곳에서는 팝업 방식이 권장됨 (리디렉션은 일부 브라우저에서 막힘)
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    },
    signOut: () => signOut(auth),
    async load(uid) {
      const snap = await getDoc(ref(uid));
      return snap.exists() ? snap.data() : null;
    },
    // expectedRev가 클라우드의 rev와 같을 때만 저장 (다른 기기가 먼저 저장했으면 'conflict')
    save(uid, expectedRev, payload) {
      return runTransaction(db, async (tx) => {
        const snap = await tx.get(ref(uid));
        const cur = snap.exists() ? snap.data().rev || 0 : 0;
        if (cur !== expectedRev) {
          const e = new Error('conflict');
          e.code = 'conflict';
          throw e;
        }
        tx.set(ref(uid), { state: payload.state, summary: payload.summary, rev: cur + 1, updatedAt: serverTimestamp() });
        return cur + 1;
      });
    },
    remove: (uid) => deleteDoc(ref(uid)),
  };
}
