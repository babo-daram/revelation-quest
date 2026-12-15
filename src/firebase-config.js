// ─────────────────────────────────────────────────────────────
// Firebase 설정 — FIREBASE_SETUP.md 5단계에서 복사한 값을 붙여넣으세요.
// 이 값들은 비밀번호가 아니라 '어느 Firebase 프로젝트인지' 알려 주는 공개 정보라 GitHub에 올려도 됩니다.
// 데이터 보호는 firestore.rules(보안 규칙)가 담당합니다.
// 값이 비어 있으면 클라우드 저장 기능이 자동으로 꺼지고, 브라우저 저장만 사용합니다.
// ─────────────────────────────────────────────────────────────
export const firebaseConfig = {
  apiKey: "AIzaSyDKAzjlDbbimyjpPqMpJ8CiMQx6uU4y-ME",
  authDomain: "revelation-quest-50232.firebaseapp.com",
  projectId: "revelation-quest-50232",
  storageBucket: "revelation-quest-50232.firebasestorage.app",
  messagingSenderId: "907179132917",
  appId: "1:907179132917:web:9ad850eae8976f874e02bc"
};

export const cloudEnabled = () => Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
