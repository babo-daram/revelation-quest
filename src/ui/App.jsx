import React, { useEffect, useState } from 'react';
import { GameContext, useGame, RewardText } from './common.jsx';
import { Home, Quests, Achievements, WrongNote, Settings } from './screens-main.jsx';
import { Adventure, BattleLobby, Battle } from './screens-play.jsx';
import { Dex, Study, StudySession } from './screens-collect.jsx';
import { SAVE_KEY } from '../engine/store.js';
import { CharacterCreator } from './screens-avatar.jsx';
import { CloudContext, ConflictModal } from './cloud-ui.jsx';

function Router() {
  const { store, state } = useGame();
  const [screen, setScreen] = useState('home');
  const [battle, setBattle] = useState(null);
  const [returnTo, setReturnTo] = useState('home');
  const [session, setSession] = useState(null);

  // 한국 자정 감지: 15초마다 + 화면 복귀 시 확인 / 다른 탭 저장 반영
  useEffect(() => {
    const id = setInterval(() => store.tick(), 15000);
    const onVis = () => document.visibilityState === 'visible' && store.tick();
    const onStorage = (e) => e.key === SAVE_KEY && store.reloadFromStorage();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('storage', onStorage);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('storage', onStorage); };
  }, [store]);

  useEffect(() => { window.scrollTo?.(0, 0); }, [screen, battle, session]);

  const go = (s) => setScreen(s);
  const home = () => setScreen('home');
  const startBattle = (setup) => { setReturnTo(screen); setBattle(setup); };
  const startSession = (cfg) => { setReturnTo(screen); setSession(cfg); };

  if (!state.player.avatarCreated) return <CharacterCreator first done={() => setScreen('home')} />;
  if (battle) return <Battle setup={battle} exit={() => { setBattle(null); setScreen(returnTo); }} />;
  if (session) return <StudySession config={session} exit={(to) => { setSession(null); setScreen(typeof to === 'string' ? to : returnTo); }} />;

  switch (screen) {
    case 'adventure': return <Adventure back={home} startBattle={startBattle} />;
    case 'dex': return <Dex back={home} />;
    case 'battle': return <BattleLobby back={home} startBattle={startBattle} />;
    case 'study': return <Study back={home} startSession={startSession} />;
    case 'quests': return <Quests back={home} startSession={startSession} />;
    case 'achievements': return <Achievements back={home} />;
    case 'wrong': return <WrongNote back={home} startReview={(ids) => startSession({ mode: 'review', ids })} />;
    case 'settings': return <Settings back={home} />;
    case 'avatar': return <CharacterCreator done={home} />;
    default: return <Home go={go} startSession={startSession} />;
  }
}

// 업적 달성·레벨업·퀘스트 완료 등 알림/축하 연출
function NoticeLayer() {
  const { store } = useGame();
  const [toasts, setToasts] = useState([]);
  const [celebrate, setCelebrate] = useState(null);

  useEffect(() => {
    if (!celebrate) return;
    const id = setTimeout(() => setCelebrate(null), 2800); // 축하 연출은 잠시 후 자동으로 닫힘
    return () => clearTimeout(id);
  }, [celebrate]);

  useEffect(() => store.onNotice((list) => {
    for (const n of list) {
      if (n.type === 'achievement' || n.type === 'evolve' || n.type === 'unlock') {
        setCelebrate((c) => c || n);
      }
      const text = {
        quest: () => `📅 퀘스트 완료! 「${n.title}」 — 보상을 받으세요`,
        levelup: () => `⬆️ ${n.who} 레벨 업! Lv.${n.level}`,
        reward: () => <>🎁 {n.label}: <RewardText reward={n.reward} /></>,
        attendance: () => `🔥 오늘 출석 완료! 연속 ${n.streak}일`,
        achievement: () => `🏆 업적 달성: ${n.title}`,
        capture: () => (n.summon ? `🎟️ ${n.name} 소환!` : null),
        evolve: () => `✨ ${n.from} → ${n.to} 진화!`,
        unlock: () => `🗺️ 새 지역 해금: ${n.title}`,
        verseDone: () => `📖 오늘의 말씀 ${n.ref} 완료! 퀘스트 보상을 받으세요`,
      }[n.type]?.();
      if (!text) continue;
      const id = Math.random();
      setToasts((t) => [...t, { id, text }].slice(-4));
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
    }
  }), [store]);

  return (
    <>
      <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}</div>
      {celebrate && (
        <div className="celebrate" onClick={() => setCelebrate(null)} role="button">
          <div className="confetti">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: (i * 4.1) % 100 + '%', animationDelay: (i % 8) * 0.12 + 's', background: ['#ffd23f', '#ff8fab', '#7ec8e3', '#9be38f'][i % 4] }} />)}</div>
          <div className="celebrate-box">
            <div className="celebrate-icon">{celebrate.type === 'achievement' ? '🏆' : celebrate.type === 'evolve' ? '✨' : '🗺️'}</div>
            <div className="celebrate-kicker">{celebrate.type === 'achievement' ? '업적 달성!' : celebrate.type === 'evolve' ? '진화!' : '새 지역 해금!'}</div>
            <div className="celebrate-title">{celebrate.type === 'evolve' ? `${celebrate.from} → ${celebrate.to}` : celebrate.title}</div>
            <div className="muted small">{celebrate.type === 'achievement' ? '업적 메뉴에서 보상을 받을 수 있어요' : '화면을 눌러 닫기'}</div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App({ store, cloud = null }) {
  return (
    <GameContext.Provider value={store}>
      <CloudContext.Provider value={cloud}>
        <div className="app">
          <Router />
          <NoticeLayer />
          <ConflictModal />
        </div>
      </CloudContext.Provider>
    </GameContext.Provider>
  );
}
