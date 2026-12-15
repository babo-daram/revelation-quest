import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App.jsx';
import { createStore } from './engine/store.js';
import './styles.css';

const store = createStore();
window.__rq = store; // 개발용: 콘솔에서 상태 확인 (window.__rq.getState())
createRoot(document.getElementById('root')).render(<App store={store} />);
