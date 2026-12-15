import React, { useEffect, useState } from 'react';
import { useGame, Bar, RewardText, Header, fmtDate } from './common.jsx';
import Sprite from './Sprite.jsx';
import Avatar from './Avatar.jsx';
import {
  questProgress, ACHIEVEMENTS, achievementStatus, playerExpToNext, VERSE_STEPS, VERSE_STEP_LABELS,
} from '../engine/game.js';
import { chapterLengths } from '../data/library.js';
import { msUntilKstMidnight } from '../engine/time.js';
import { STREAK_MILESTONES } from '../data/quests.js';
import { ACHIEVEMENT_CATEGORIES, FRAMES } from '../data/achievements.js';
import { TRANSLATIONS, refOf, textOf } from '../data/verses.js';
import { runSelfTest } from '../engine/selftest.js';
import { CloudChip, CloudPanel } from './cloud-ui.jsx';

const MENU = [
  { id: 'adventure', icon: '🗺️', label: '모험하기' },
  { id: 'dex', icon: '📖', label: '캐릭터 도감' },
  { id: 'battle', icon: '⚔️', label: '전투' },
  { id: 'study', icon: '✍️', label: '말씀 암기' },
  { id: 'quests', icon: '📅', label: '오늘의 퀘스트' },
  { id: 'achievements', icon: '🏆', label: '업적' },
  { id: 'wrong', icon: '📝', label: '오답 노트' },
  { id: 'settings', icon: '⚙️', label: '게임 설정' },
];

export function useCountdown(store) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  const ms = msUntilKstMidnight(store.now());
  const h = Math.floor(ms / 3600e3), m = Math.floor((ms % 3600e3) / 60e3), s = Math.floor((ms % 60e3) / 1e3);
  return `${h}시간 ${String(m).padStart(2, '0')}분 ${String(s).padStart(2, '0')}초`;
}

export function Home({ go, startSession }) {
  const { state, store } = useGame();
  const p = state.player;
  const claimableQuests = state.daily.quests.filter((q) => { const pr = questProgress(state, q); return pr.done && !pr.claimed; }).length;
  const claimableAch = ACHIEVEMENTS.filter((a) => achievementStatus(state, a).state === 'unlocked').length;
  const studied = state.daily.studiedToday.length;
  const attended = state.streak.lastStudyDate === state.daily.dateKey;
  const countdown = useCountdown(store);
  const lead = state.party.map((u) => state.monsters.find((m) => m.uid === u)).filter(Boolean)[0];
  const badges = { quests: claimableQuests, achievements: claimableAch, wrong: Object.keys(state.wrongNote).length };

  return (
    <div className="home">
      <div className="title-banner">
        <div className="logo">REVELATION<br />QUEST</div>
        <div className="subtitle">요한계시록 말씀 암기 RPG</div>
      </div>

      <div className="card profile">
        <button className="avatar" style={{ border: FRAMES[p.frame]?.style }} onClick={() => go('avatar')} aria-label="내 캐릭터 꾸미기">
          <Avatar avatar={p.avatar} size={60} anim="idle" />
          <span className="avatar-edit">꾸미기</span>
        </button>
        <div className="grow">
          <div className="row gap-s wrap">
            <b>{p.name || '모험가'}</b>
            {p.title && <span className="tag gold">{p.title}</span>}
            <span className="tag">Lv.{p.level}</span>
          </div>
          <Bar value={p.exp} max={playerExpToNext(p.level)} color="var(--sky)" label="플레이어 경험치" />
          <div className="chips">
            <span className="chip-stat">🪙 {p.coins}</span>
            <span className="chip-stat">🎟️ {p.tickets}</span>
            <span className="chip-stat">🐾 {state.monsters.length}마리</span>
            <CloudChip go={go} />
            {lead && <span className="chip-stat lead"><Sprite speciesId={lead.speciesId} stage={lead.stage} size={18} anim="none" /> 대표 동료</span>}
          </div>
        </div>
      </div>

      <div className="grid2">
        <div className="card mini" onClick={() => go('study')} role="button">
          <div className="mini-title">오늘의 학습</div>
          <div className="big">{studied}<small> 구절</small></div>
          <Bar value={Math.min(studied, 3)} max={3} label="오늘의 학습" />
          <div className="muted small">{attended ? '✅ 오늘 출석 완료' : '말씀 1개를 학습하면 출석!'}</div>
        </div>
        <div className="card mini" onClick={() => go('quests')} role="button">
          <div className="mini-title">연속 학습</div>
          <div className="big">🔥 {state.streak.current}<small> 일</small></div>
          <div className="muted small">최고 기록 {state.streak.best}일</div>
          <div className="muted small">초기화까지 {countdown}</div>
        </div>
      </div>

      <VerseOfDayCard startSession={startSession} compact />

      {claimableQuests > 0 && (
        <button className="card notice-row" onClick={() => go('quests')}>🎁 보상 받을 수 있는 퀘스트가 {claimableQuests}개 있어요!</button>
      )}

      <div className="menu-grid">
        {MENU.map((m) => (
          <button key={m.id} className="menu-btn" onClick={() => go(m.id)}>
            <span className="menu-icon">{m.icon}</span>
            <span>{m.label}</span>
            {badges[m.id] > 0 && <span className="badge">{badges[m.id]}</span>}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="mini-title">최근 달성한 업적</div>
        {state.recentAchievements.length === 0 && <div className="muted small">아직 없어요. 첫 말씀을 맞혀 보세요!</div>}
        {state.recentAchievements.slice(0, 3).map((id) => {
          const a = ACHIEVEMENTS.find((x) => x.id === id);
          return a && <div key={id} className="recent-ach">🏅 {a.title} <span className="muted small">— {a.desc}</span></div>;
        })}
      </div>
      <div className="muted small center">한국 시간 {state.daily.dateKey}{state.settings.debugDayOffset ? ` (시뮬레이션 +${state.settings.debugDayOffset}일)` : ''} · 자동 저장됨</div>
    </div>
  );
}

// ───────── 오늘의 퀘스트 ─────────
// 오늘의 말씀 카드 (홈·퀘스트 공용)
export function VerseOfDayCard({ startSession, compact }) {
  const { state, dispatch } = useGame();
  const q = state.daily.quests.find((x) => x.id === 'verse');
  const [picker, setPicker] = useState(false);
  const [msg, setMsg] = useState('');
  const lens = chapterLengths();
  const cur = state.verseOfDay.startId.split('.');
  const [ch, setCh] = useState(+cur[1]);
  const [vs, setVs] = useState(+cur[2]);
  if (!q) return null;
  const v = state.verses[q.verseId];
  const pr = questProgress(state, q);
  const steps = state.daily.verseSteps || [];
  const doneDays = Object.keys(state.verseOfDay.doneDates).length;
  return (
    <div className={'card verse-day' + (pr.done ? ' done' : '')}>
      <div className="row center-v gap-s">
        <span className="tag gold">오늘의 말씀</span>
        <b>{v ? refOf(v) : q.desc}</b>
        <span className="spacer" />
        {pr.done && !pr.claimed && <span className="tag green">완료!</span>}
        {pr.claimed && <span className="tag">수령 완료</span>}
      </div>
      {v && <div className="verse-preview">{textOf(v, state.settings.translation)}</div>}
      <div className="step-chips">
        {VERSE_STEPS.map((k) => <span key={k} className={'step-chip' + (steps.includes(k) || pr.done ? ' on' : '')}>{VERSE_STEP_LABELS[k]}</span>)}
      </div>
      <div className="row gap-s center-v wrap">
        {!pr.done && <button className="btn primary" onClick={() => startSession({ mode: 'ladder', verseId: q.verseId })}>{steps.length ? '이어서 외우기' : '외우러 가기'}</button>}
        {pr.done && !pr.claimed && !compact && (
          <button className="btn primary" onClick={() => { const r = dispatch({ type: 'CLAIM_QUEST', questId: 'verse' }); setMsg(r.ok ? '' : r.message); }}>보상 받기</button>
        )}
        {pr.done && compact && !pr.claimed && <span className="small">퀘스트에서 보상을 받으세요 🎁</span>}
        {pr.done && pr.claimed && <span className="small muted">내일은 다음 구절이에요</span>}
        <span className="spacer" />
        <span className="small muted"><RewardText reward={q.reward} /></span>
      </div>
      {!compact && (
        <div className="small muted">
          지금까지 {doneDays}일 완료 · 시작 구절 {`계 ${cur[1]}:${cur[2]}`} ·{' '}
          <button className="linkish" onClick={() => setPicker(!picker)}>시작 구절 바꾸기</button>
        </div>
      )}
      {picker && (
        <div className="row gap-s center-v wrap picker">
          <select value={ch} onChange={(e) => { setCh(+e.target.value); setVs(1); }} aria-label="장">
            {Object.keys(lens).map((c) => <option key={c} value={c}>{c}장</option>)}
          </select>
          <select value={vs} onChange={(e) => setVs(+e.target.value)} aria-label="절">
            {Array.from({ length: lens[ch] }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}절</option>)}
          </select>
          <button className="btn small primary" onClick={() => {
            const r = dispatch({ type: 'SET_VERSE_PLAN', startId: `REV.${ch}.${vs}` });
            setMsg(r.message || ''); if (r.ok) setPicker(false);
          }}>여기서부터 시작</button>
          <div className="small muted">바꾸면 이 구절부터 하루에 한 구절씩 순서대로 나와요.</div>
        </div>
      )}
      {msg && <div className="small">{msg}</div>}
      {!compact && <div className="small muted">전체 입력에 성공해야 완료돼요. 못 외운 날에는 같은 구절이 다음 날에도 나와요.</div>}
    </div>
  );
}

export function Quests({ back, startSession }) {
  const { state, store, dispatch } = useGame();
  const countdown = useCountdown(store);
  const [msg, setMsg] = useState('');
  const claim = (id) => {
    const r = dispatch({ type: 'CLAIM_QUEST', questId: id });
    setMsg(r.ok ? '' : r.message);
  };
  return (
    <div>
      <Header title="📅 오늘의 퀘스트" onBack={back} />
      <div className="muted small">한국 시간 자정에 새 퀘스트로 바뀌어요 · 남은 시간 {countdown}</div>
      {msg && <div className="error">{msg}</div>}
      <VerseOfDayCard startSession={startSession} />
      <div className="list">
        {state.daily.quests.filter((q) => q.id !== 'verse').map((q) => {
          const pr = questProgress(state, q);
          return (
            <div key={q.id} className={'card quest' + (pr.claimed ? ' claimed' : pr.done ? ' done' : '')}>
              <div className="row">
                <div className="grow">
                  <div className="row gap-s"><b>{q.title}</b>{pr.done && !pr.claimed && <span className="tag green">완료!</span>}{pr.claimed && <span className="tag">수령 완료</span>}</div>
                  <div className="muted small">{q.desc}</div>
                </div>
                <div className="right small"><RewardText reward={q.reward} /></div>
              </div>
              <div className="row gap-s center-v">
                <Bar value={pr.value} max={q.target} color={pr.done ? 'var(--green)' : 'var(--accent)'} label={q.title} />
                <span className="small nowrap">{pr.value}/{q.target}</span>
              </div>
              <button className="btn primary small" disabled={!pr.done || pr.claimed} onClick={() => claim(q.id)}>
                {pr.claimed ? '받음 ✓' : pr.done ? '보상 받기' : '진행 중'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="mini-title">🔥 연속 학습</div>
        <div>현재 <b>{state.streak.current}일</b> · 최고 {state.streak.best}일 · 오늘 {state.streak.lastStudyDate === state.daily.dateKey ? '출석 ✅' : '아직 학습 전'}</div>
        <div className="muted small">접속만으로는 출석이 되지 않아요. 말씀 학습 활동을 1개 이상 완료해야 인정돼요.</div>
        <div className="milestones">
          {STREAK_MILESTONES.map((m) => (
            <div key={m.days} className={'milestone' + (state.streak.current >= m.days ? ' on' : '')}>
              <b>{m.days}일</b><RewardText reward={m.reward} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ───────── 업적 ─────────
export function Achievements({ back }) {
  const { state, dispatch } = useGame();
  const [cat, setCat] = useState('word');
  const total = ACHIEVEMENTS.length;
  const done = ACHIEVEMENTS.filter((a) => state.achievements[a.id]?.unlockedAt).length;
  return (
    <div>
      <Header title="🏆 업적" onBack={back} right={<span className="small">{done}/{total}</span>} />
      <div className="tabs">
        {Object.entries(ACHIEVEMENT_CATEGORIES).map(([k, label]) => (
          <button key={k} className={'tab' + (cat === k ? ' on' : '')} onClick={() => setCat(k)}>{label}</button>
        ))}
      </div>
      <div className="list">
        {ACHIEVEMENTS.filter((a) => a.category === cat).map((a) => {
          const st = achievementStatus(state, a);
          return (
            <div key={a.id} className={'card ach ' + st.state}>
              <div className="ach-icon">{st.state === 'locked' ? '🔒' : st.state === 'progress' ? '⏳' : '🏅'}</div>
              <div className="grow">
                <div className="row gap-s"><b>{a.title}</b>
                  {st.state === 'unlocked' && <span className="tag green">달성!</span>}
                  {st.state === 'claimed' && <span className="tag">수령 완료</span>}
                </div>
                <div className="muted small">{a.desc}</div>
                <div className="row gap-s center-v"><Bar value={st.value} max={a.target} label={a.title} /><span className="small nowrap">{st.value}/{a.target}</span></div>
                <div className="small"><RewardText reward={a.reward} />{st.unlockedAt && <span className="muted"> · {fmtDate(st.unlockedAt)} 달성</span>}</div>
              </div>
              {st.state === 'unlocked' && <button className="btn primary small" onClick={() => dispatch({ type: 'CLAIM_ACHIEVEMENT', id: a.id })}>받기</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ───────── 오답 노트 ─────────
export function WrongNote({ back, startReview }) {
  const { state } = useGame();
  const [open, setOpen] = useState({});
  const items = Object.entries(state.wrongNote)
    .filter(([id]) => state.verses[id])
    .sort((a, b) => b[1].count - a[1].count);
  return (
    <div>
      <Header title="📝 오답 노트" onBack={back} />
      <div className="muted small">틀린 구절이 자동으로 모여요. 2번 연속으로 맞히면 졸업! 자주 틀린 구절은 학습·전투에서 더 자주 나와요.</div>
      <button className="btn primary wide" disabled={!items.length} onClick={() => startReview(items.map(([id]) => id))}>
        복습 시작 ({items.length}구절)
      </button>
      <div className="list">
        {items.length === 0 && <div className="card muted">오답 노트가 비어 있어요 👍</div>}
        {items.map(([id, w]) => (
          <div key={id} className="card" onClick={() => setOpen({ ...open, [id]: !open[id] })} role="button">
            <div className="row"><b>{refOf(state.verses[id])}</b><span className="spacer" /><span className="tag red">틀린 횟수 {w.count}</span></div>
            <div className="muted small">마지막 오답 {w.lastWrong} · 연속 정답 {w.fixed}/2</div>
            {open[id] ? <blockquote className="verse-text">{textOf(state.verses[id], state.settings.translation)}</blockquote> : <div className="muted small">눌러서 본문 보기</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────── 설정 ─────────
export function Settings({ back }) {
  const { state, store, dispatch } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);
  const [tests, setTests] = useState(null);
  const [importText, setImportText] = useState('');
  const [msg, setMsg] = useState('');
  const p = state.player;

  const shift = (days) => dispatch({ type: 'SET_SETTINGS', patch: { debugDayOffset: days } });

  return (
    <div>
      <Header title="⚙️ 게임 설정" onBack={back} />

      <div className="card">
        <div className="mini-title">프로필</div>
        <label className="field">이름 <input value={p.name} maxLength={12} onChange={(e) => dispatch({ type: 'SET_PROFILE', name: e.target.value })} /></label>
        <label className="field">칭호
          <select value={p.title} onChange={(e) => dispatch({ type: 'SET_PROFILE', title: e.target.value })}>
            <option value="">(없음)</option>
            {p.titles.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <div className="mini-title">프로필 장식 (코인 사용)</div>
        <div className="frames">
          {Object.entries(FRAMES).map(([k, f]) => {
            const owned = p.frames.includes(k);
            return (
              <button key={k} className={'frame-btn' + (p.frame === k ? ' on' : '')} style={{ border: f.style }}
                disabled={!owned && f.price == null}
                onClick={() => {
                  const r = owned ? dispatch({ type: 'SET_PROFILE', frame: k }) : dispatch({ type: 'BUY_FRAME', frame: k });
                  setMsg(r.ok ? '' : r.message);
                }}>
                {f.label}<br /><small>{owned ? (p.frame === k ? '사용 중' : '사용하기') : f.price == null ? '업적 보상' : `🪙 ${f.price}`}</small>
              </button>
            );
          })}
        </div>
        {msg && <div className="small">{msg}</div>}
      </div>

      <CloudPanel />

      <div className="card">
        <div className="mini-title">성경 번역본</div>
        <select value={state.settings.translation} onChange={(e) => dispatch({ type: 'SET_SETTINGS', patch: { translation: e.target.value } })}>
          {Object.entries(TRANSLATIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <div className="muted small">선택한 번역본 본문이 없는 구절은 개역한글로 표시돼요. 말씀 암기 → 구절 관리에서 번역본별로 본문을 입력할 수 있어요.</div>
      </div>

      <div className="card">
        <div className="mini-title">🧪 테스트 도구</div>
        <div className="muted small">한국 시간 자정 초기화를 바로 확인할 수 있도록 게임 속 날짜를 앞당겨요. (현재 +{state.settings.debugDayOffset}일 → {state.daily.dateKey})</div>
        <div className="row gap wrap">
          <button className="btn" onClick={() => shift(state.settings.debugDayOffset + 1)}>다음 날로 이동 (+1일)</button>
          <button className="btn" onClick={() => shift(state.settings.debugDayOffset + 2)}>하루 건너뛰기 (+2일)</button>
          <button className="btn ghost" disabled={!state.settings.debugDayOffset} onClick={() => shift(0)}>실제 날짜로</button>
        </div>
        <div className="muted small">※ 날짜를 앞당겨 쌓은 기록은 실제 날짜로 돌아와도 남아요. 실제 플레이 전에는 '데이터 초기화'를 권장해요.</div>
        <button className="btn" onClick={() => setTests(runSelfTest())}>핵심 기능 자가 진단 실행</button>
        {tests && (
          <ul className="tests">
            {tests.map((t) => <li key={t.name} className={t.pass ? 'pass' : 'fail'}>{t.pass ? '✅' : '❌'} {t.name}{!t.pass && <div className="small">{t.detail}</div>}</li>)}
          </ul>
        )}
      </div>

      <div className="card">
        <div className="mini-title">저장 데이터</div>
        <div className="muted small">진행 상황은 이 브라우저의 LocalStorage에 자동 저장돼요. 다른 기기로 옮기려면 백업을 사용하세요.</div>
        {store.getSaveError() && <div className="error">저장 실패: {store.getSaveError()}</div>}
        <div className="row gap wrap">
          <button className="btn" onClick={async () => {
            try { await navigator.clipboard.writeText(store.exportJson()); setMsg('백업 내용을 복사했어요. 메모장 등에 붙여넣어 보관하세요.'); }
            catch { setImportText(store.exportJson()); setMsg('복사가 막혀 있어 아래 칸에 백업 내용을 넣었어요. 직접 복사해 보관하세요.'); }
          }}>백업 복사</button>
        </div>
        <textarea rows={2} placeholder="백업 내용을 붙여넣고 불러오기" value={importText} onChange={(e) => setImportText(e.target.value)} />
        <button className="btn" disabled={!importText} onClick={() => {
          try { store.importJson(importText); setImportText(''); setMsg('불러오기 완료'); } catch (e) { setMsg('불러오기 실패: ' + e.message); }
        }}>불러오기</button>
        {msg && <div className="small">{msg}</div>}
        {!confirmReset
          ? <button className="btn danger" onClick={() => setConfirmReset(true)}>데이터 초기화</button>
          : <div className="row gap"><span className="small">모든 진행 상황이 지워져요.</span><button className="btn danger" onClick={() => { store.reset(); setConfirmReset(false); }}>정말 초기화</button><button className="btn ghost" onClick={() => setConfirmReset(false)}>취소</button></div>}
      </div>

      <div className="card muted small">
        📖 성경 본문: 개역한글(기본 수록) · 🎮 캐릭터·지역 설정·전투는 게임을 위해 창작한 내용이며 성경의 해석이 아닙니다.
      </div>
    </div>
  );
}
