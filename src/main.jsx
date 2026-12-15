import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App.jsx';
import { createStore } from './engine/store.js';
import { firebaseConfig, cloudEnabled } from './firebase-config.js';
import { createCloudSync } from './cloud/sync.js';
import { createFirebaseBackend } from './cloud/firebase-backend.js';
import './styles.css';

const store = createStore();
window.__rq = store; // 개발용: 콘솔에서 상태 확인 (window.__rq.getState())

// Firebase 설정이 있을 때만 클라우드 저장 사용
let cloud = null;
if (cloudEnabled()) {
  try {
    cloud = createCloudSync({ store, backend: createFirebaseBackend(firebaseConfig) });
    // 탭을 숨기거나 닫을 때 바로 저장, 돌아오면 다른 기기의 진행을 확인
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') cloud.saveNow();
      else cloud.refresh();
    });
    window.addEventListener('pagehide', () => cloud.saveNow());
  } catch (e) {
    console.warn('클라우드 저장을 시작하지 못했어요', e);
    cloud = null;
  }
}
createRoot(document.getElementById('root')).render(<App store={store} cloud={cloud} />);
