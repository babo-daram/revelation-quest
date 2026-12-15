import React, { useMemo, useState } from 'react';
import { useGame, Header, Bar, Stars, QuestionView, reportAnswer, fmtDate, Modal } from './common.jsx';
import Sprite from './Sprite.jsx';
import { SPECIES, GRADES, ELEMENTS, COLLECTIBLE_IDS, expToNext } from '../data/species.js';
import { evolutionCheck, monsterStats, MASTERY_LABELS, VERSE_STEPS, VERSE_STEP_LABELS } from '../engine/game.js';
import { buildQuestion, pickVerse, kindForMastery, KIND_LABELS, nextVerseOf } from '../engine/questions.js';
import { refOf, textOf, TRANSLATIONS } from '../data/verses.js';

// ───────── 캐릭터 도감 ─────────
export function Dex({ back }) {
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState('mine');
  const [detail, setDetail] = useState(null);
  const [msg, setMsg] = useState('');
  const owned = new Set(state.monsters.map((m) => m.speciesId));
  const run = (a) => { const r = dispatch(a); setMsg(r.ok ? '' : r.message); return r; };

  const m = detail && state.monsters.find((x) => x.uid === detail);
  return (
    <div>
      <Header title="📖 캐릭터 도감" onBack={back} right={<span className="small">{owned.size}/{COLLECTIBLE_IDS.length}종</span>} />
      <div className="tabs">
        <button className={'tab' + (tab === 'mine' ? ' on' : '')} onClick={() => setTab('mine')}>내 동료 ({state.monsters.length})</button>
        <button className={'tab' + (tab === 'all' ? ' on' : '')} onClick={() => setTab('all')}>전체 도감</button>
      </div>
      {msg && <div className="error">{msg}</div>}
      {tab === 'mine' && (
        <>
          <div className="row gap center-v">
            <span className="small">🎟️ 소환권 {state.player.tickets}장</span>
            <button className="btn small" disabled={state.player.tickets < 1} onClick={() => run({ type: 'USE_TICKET' })}>소환권 사용</button>
          </div>
          {state.monsters.length === 0 && <div className="card muted">아직 동료가 없어요. 모험하기에서 말씀 미션으로 포획해 보세요!</div>}
          <div className="dex-grid">
            {state.monsters.map((mm) => {
              const sp = SPECIES[mm.speciesId];
              const evo = evolutionCheck(state, mm);
              return (
                <button key={mm.uid} className="dex-card" onClick={() => setDetail(mm.uid)}>
                  {state.party.includes(mm.uid) && <span className="party-mark">파티</span>}
                  {evo.possible && <span className="evo-mark">진화 가능!</span>}
                  <Sprite speciesId={mm.speciesId} stage={mm.stage} size={64} anim="none" />
                  <b>{sp.names[mm.stage]}</b>
                  <span className="small muted">Lv.{mm.level} · {ELEMENTS[sp.element].icon}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
      {tab === 'all' && (
        <div className="dex-grid">
          {COLLECTIBLE_IDS.map((id) => {
            const sp = SPECIES[id];
            const seen = state.seen[id];
            return (
              <div key={id} className="dex-card static">
                <Sprite speciesId={id} size={64} silhouette={!seen} anim="none" />
                <b>{seen ? sp.names[0] : '???'}</b>
                <span className="small" style={{ color: GRADES[sp.grade].color }}>{GRADES[sp.grade].label}</span>
                <span className="small muted">{owned.has(id) ? '포획 ✓' : seen ? '발견' : '미발견'}</span>
              </div>
            );
          })}
        </div>
      )}

      {m && (() => {
        const sp = SPECIES[m.speciesId];
        const st = monsterStats(m);
        const verse = state.verses[sp.verseId];
        const mastery = state.mastery[sp.verseId]?.level || 0;
        const evo = evolutionCheck(state, m);
        const inParty = state.party.includes(m.uid);
        return (
          <Modal onClose={() => { setDetail(null); setMsg(''); }} wide>
            <div className="center"><Sprite speciesId={m.speciesId} stage={m.stage} size={120} /></div>
            <h3 className="center">{sp.names[m.stage]}</h3>
            <div className="row gap-s center wrap">
              <span className="tag" style={{ background: GRADES[sp.grade].color }}>{GRADES[sp.grade].label}</span>
              <span className="tag">{ELEMENTS[sp.element].icon} {ELEMENTS[sp.element].label}</span>
              <span className="tag">진화 {m.stage + 1}/{sp.names.length}단계</span>
            </div>
            <table className="stat-table"><tbody>
              <tr><th>레벨</th><td>Lv.{m.level} <Bar value={m.exp} max={expToNext(m.level)} color="var(--sky)" height={6} /></td></tr>
              <tr><th>체력 / 공격력</th><td>{st.maxHp} / {st.atk}</td></tr>
              <tr><th>포획 날짜</th><td>{fmtDate(m.caughtAt)}</td></tr>
              <tr><th>관련 말씀</th><td>{verse ? <><b>{refOf(verse)}</b> {textOf(verse, state.settings.translation)}</> : '(삭제된 구절)'}</td></tr>
              <tr><th>암기 숙련도</th><td><Stars level={mastery} /> {MASTERY_LABELS[mastery]}</td></tr>
            </tbody></table>
            <div className="muted small">{sp.desc} <i>(게임 창작 캐릭터)</i></div>
            {!evo.final && <div className="small">다음 진화: Lv.{evo.rule.minLevel} 이상 + 관련 말씀 숙련도 {evo.rule.minMastery}단계 ({MASTERY_LABELS[evo.rule.minMastery]})</div>}
            {msg && <div className="error">{msg}</div>}
            <div className="row gap wrap">
              <button className="btn primary" disabled={!evo.possible} onClick={() => run({ type: 'EVOLVE', uid: m.uid })}>✨ 진화</button>
              <button className="btn" onClick={() => run({ type: 'TRAIN', uid: m.uid })}>훈련 (🪙50 → 경험치 40)</button>
              <button className="btn ghost" onClick={() => {
                const next = inParty ? state.party.filter((u) => u !== m.uid) : [...state.party, m.uid].slice(-3);
                run({ type: 'SET_PARTY', uids: next });
              }}>{inParty ? '파티에서 빼기' : '파티에 넣기'}</button>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

// ───────── 말씀 암기 ─────────
export function Study({ back, startSession }) {
  const { state } = useGame();
  const [tab, setTab] = useState('list');
  const verses = Object.values(state.verses).sort((a, b) => a.chapter - b.chapter || a.verse - b.verse);
  const today = state.daily.dateKey;
  const due = verses.filter((v) => { const m = state.mastery[v.id]; return !m || !m.nextReview || m.nextReview <= today; });
  const mastered = verses.filter((v) => (state.mastery[v.id]?.level || 0) >= 5).length;

  return (
    <div>
      <Header title="✍️ 말씀 암기" onBack={back} />
      <div className="card">
        <div className="row gap-s"><b>복습할 구절 {due.length}개</b><span className="spacer" /><span className="small muted">완벽 암기 {mastered}/{verses.length}</span></div>
        <div className="muted small">숙련도에 맞춰 객관식 → 빈칸 → 배열 → 전체 입력 순으로 어려워져요. 자주 틀린 구절은 더 자주, 완벽히 외운 구절은 가끔 나와요.</div>
        <button className="btn primary wide" onClick={() => startSession({ mode: 'daily' })}>오늘의 학습 시작 (5문제)</button>
      </div>
      <div className="tabs">
        <button className={'tab' + (tab === 'list' ? ' on' : '')} onClick={() => setTab('list')}>구절 목록</button>
        <button className={'tab' + (tab === 'manage' ? ' on' : '')} onClick={() => setTab('manage')}>구절 관리</button>
      </div>
      {tab === 'list' && <VerseList verses={verses} startSession={startSession} />}
      {tab === 'manage' && <VerseManager verses={verses} />}
    </div>
  );
}

function VerseList({ verses, startSession }) {
  const { state } = useGame();
  const [open, setOpen] = useState(null);
  return (
    <div className="list">
      {verses.map((v) => {
        const m = state.mastery[v.id];
        const lv = m?.level || 0;
        return (
          <div key={v.id} className="card verse-row">
            <div className="row center-v gap-s" onClick={() => setOpen(open === v.id ? null : v.id)} role="button">
              <b>{refOf(v)}</b><Stars level={lv} /><span className="small muted">{MASTERY_LABELS[lv]}</span>
              <span className="spacer" />{state.wrongNote[v.id] && <span className="tag red">오답</span>}
            </div>
            {open === v.id && (
              <>
                <blockquote className="verse-text">{textOf(v, state.settings.translation)}</blockquote>
                {m && <div className="small muted">정답 {m.correct} · 오답 {m.wrong} · 다음 복습 {m.nextReview || '-'}</div>}
                <div className="row gap wrap">
                  <button className="btn small" onClick={() => startSession({ mode: 'card', verseId: v.id })}>학습 카드</button>
                  {['wordpick', 'blank', 'order', 'full', 'choice'].map((k) => (
                    <button key={k} className="btn small ghost" onClick={() => startSession({ mode: 'single', verseId: v.id, kind: k })}>{KIND_LABELS[k]}</button>
                  ))}
                  {nextVerseOf(state, v) && <button className="btn small ghost" onClick={() => startSession({ mode: 'single', verseId: v.id, kind: 'next' })}>다음 구절</button>}
                  <button className="btn small ghost" onClick={() => startSession({ mode: 'single', verseId: v.id, kind: 'ref' })}>장절 찾기</button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function VerseManager({ verses }) {
  const { state, dispatch } = useGame();
  const blank = { chapter: 1, verse: '', translation: state.settings.translation, text: '', originalId: null };
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState('');
  const [confirmDel, setConfirmDel] = useState(null);
  const save = () => {
    const r = dispatch({ type: 'UPSERT_VERSE', ...form });
    setMsg(r.ok ? '저장했어요 ✓' : r.message);
    if (r.ok) setForm(blank);
  };
  return (
    <div>
      <div className="card">
        <div className="mini-title">{form.originalId ? '구절 수정' : '새 구절 추가'}</div>
        <div className="row gap wrap">
          <label className="field">장 <input type="number" min="1" max="22" value={form.chapter} disabled={!!form.originalId} onChange={(e) => setForm({ ...form, chapter: e.target.value })} /></label>
          <label className="field">절 <input type="number" min="1" max="99" value={form.verse} disabled={!!form.originalId} onChange={(e) => setForm({ ...form, verse: e.target.value })} /></label>
          <label className="field">번역본
            <select value={form.translation} onChange={(e) => {
              const tr = e.target.value;
              const v = form.originalId && state.verses[form.originalId];
              setForm({ ...form, translation: tr, text: v ? v.texts[tr] || '' : form.text });
            }}>
              {Object.entries(TRANSLATIONS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
        </div>
        <textarea rows={3} placeholder="본문" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
        <div className="row gap">
          <button className="btn primary" onClick={save}>저장</button>
          {form.originalId && <button className="btn ghost" onClick={() => setForm(blank)}>취소</button>}
        </div>
        {msg && <div className="small">{msg}</div>}
      </div>
      <div className="list">
        {verses.map((v) => (
          <div key={v.id} className="card row center-v gap-s">
            <b className="nowrap">{refOf(v)}</b>
            <span className="small grow ellipsis">{textOf(v, state.settings.translation)}</span>
            <button className="btn small ghost" onClick={() => setForm({ chapter: v.chapter, verse: v.verse, translation: state.settings.translation, text: v.texts[state.settings.translation] || '', originalId: v.id })}>수정</button>
            {confirmDel === v.id
              ? <button className="btn small danger" onClick={() => { const r = dispatch({ type: 'DELETE_VERSE', id: v.id }); setMsg(r.ok ? '삭제했어요' : r.message); setConfirmDel(null); }}>삭제 확인</button>
              : <button className="btn small ghost" onClick={() => setConfirmDel(v.id)}>삭제</button>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────── 학습 세션 (오늘의 학습 / 단일 연습 / 학습 카드 / 오답 복습) ─────────
export function StudySession({ config, exit }) {
  if (config.mode === 'ladder') return <VerseLadder config={config} exit={exit} />;
  return <StudySessionInner config={config} exit={exit} />;
}

// 오늘의 말씀: 학습 카드 → 빈칸 고르기 → 빈칸 입력 → 순서 배열 → 전체 입력 (틀리면 같은 단계 다시)
function VerseLadder({ config, exit }) {
  const { state, dispatch, store } = useGame();
  const steps = ['card', ...VERSE_STEPS];
  const verse = state.verses[config.verseId];
  const doneSteps = state.daily.verseId === config.verseId ? (state.daily.verseSteps || []) : [];
  const [idx, setIdx] = useState(() => {
    if (doneSteps.includes('full') || !doneSteps.length) return 0;
    const i = steps.findIndex((k) => k !== 'card' && !doneSteps.includes(k));
    return i < 0 ? steps.length : i;
  });
  const [tries, setTries] = useState(0);
  const makeQ = (kind) => {
    const st = store.getState();
    const v = st.verses[config.verseId];
    const words = textOf(v, st.settings.translation).split(/\s+/).length;
    return buildQuestion(kind, v, st, { blanks: words >= 10 ? 2 : 1 });
  };
  const [q, setQ] = useState(() => (steps[idx] && steps[idx] !== 'card' ? makeQ(steps[idx]) : null));
  const go = (i) => { setIdx(i); setTries(0); setQ(steps[i] && steps[i] !== 'card' ? makeQ(steps[i]) : null); };
  if (!verse) return <div><Header title="오늘의 말씀" onBack={() => exit()} /><div className="card">구절을 찾을 수 없어요.</div></div>;
  const finished = idx >= steps.length;

  return (
    <div>
      <Header title={`📖 오늘의 말씀 · ${refOf(verse)}`} onBack={() => exit()} />
      <div className="ladder">
        {steps.map((k, i) => (
          <span key={k} className={'ladder-step' + (i < idx || (k !== 'card' && doneSteps.includes(k)) ? ' done' : '') + (i === idx ? ' now' : '')}>
            {k === 'card' ? '읽기' : VERSE_STEP_LABELS[k]}
          </span>
        ))}
      </div>
      {!finished && steps[idx] === 'card' && (
        <div className="card study-card">
          <div className="q-kind">읽고 소리 내어 따라 하기</div>
          <h3>{refOf(verse)}</h3>
          <blockquote className="verse-text big-text">{textOf(verse, state.settings.translation)}</blockquote>
          <div className="muted small">3번 소리 내어 읽은 다음, 단계별로 외워 봐요. 마지막 전체 입력에 성공하면 오늘의 말씀 완료!</div>
          <button className="btn primary" onClick={() => { dispatch({ type: 'STUDY_VERSE', verseId: verse.id }); go(1); }}>다 읽었어요 →</button>
        </div>
      )}
      {!finished && q && (
        <div className="card">
          {tries > 0 && <div className="muted small">괜찮아요, 한 번 더! ({tries}번째 다시 도전)</div>}
          <QuestionView
            question={q}
            verses={state.verses}
            translation={state.settings.translation}
            allowSkip
            onDone={(r) => {
              reportAnswer(dispatch, q, r, 'study');
              if (r.correct) go(idx + 1);
              else { setTries(tries + 1); setQ(makeQ(steps[idx])); }
            }}
          />
          {steps[idx] === 'full' && <button className="btn ghost small" onClick={() => go(0)}>본문 다시 읽기</button>}
        </div>
      )}
      {finished && (
        <div className="card center">
          <div style={{ fontSize: 48 }}>🌟</div>
          <h3>{refOf(verse)} 외우기 완료!</h3>
          <blockquote className="verse-text">{textOf(verse, state.settings.translation)}</blockquote>
          <p className="small muted">오늘의 퀘스트에서 보상을 받으세요. 내일은 다음 구절이 기다리고 있어요.</p>
          <button className="btn primary" onClick={() => exit('quests')}>퀘스트 보상 받으러 가기</button>
        </div>
      )}
    </div>
  );
}

function StudySessionInner({ config, exit }) {
  const { state, dispatch, store } = useGame();
  const total = config.mode === 'single' || config.mode === 'card' ? 1 : config.mode === 'review' ? Math.min(5, config.ids.length) : 5;
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [used, setUsed] = useState([]);
  const [item, setItem] = useState(() => makeItem(0, []));

  function makeItem(i, usedIds) {
    const st = store.getState(); // 방금 푼 결과까지 반영된 최신 상태
    if (config.mode === 'card') return { card: st.verses[config.verseId] };
    if (config.mode === 'single') return { q: buildQuestion(config.kind, st.verses[config.verseId], st, { blanks: 2 }) };
    const opts = config.mode === 'review' ? { onlyIds: config.ids, exclude: usedIds } : { exclude: usedIds };
    const v = pickVerse(st, opts);
    const lv = st.mastery[v.id]?.level || 0;
    if (lv === 0 && config.mode === 'daily') return { card: v }; // 처음 보는 구절은 학습 카드부터
    return { q: buildQuestion(kindForMastery(lv), v, st, { blanks: lv >= 3 ? 2 : 1 }) };
  }

  const next = (gotPoint, verseId) => {
    const u = [...used, verseId];
    setUsed(u);
    if (gotPoint) setScore((s) => s + 1);
    if (idx + 1 >= total) { setIdx(total); return; }
    setIdx(idx + 1);
    setItem(makeItem(idx + 1, u));
  };

  const title = { daily: '오늘의 학습', review: '오답 복습', single: '연습', card: '학습 카드' }[config.mode];
  return (
    <div>
      <Header title={`✍️ ${title}`} onBack={() => exit()} right={idx < total && <span className="small">{idx + 1}/{total}</span>} />
      {idx < total && item.card && (
        <div className="card study-card">
          <div className="q-kind">학습 카드</div>
          <h3>{refOf(item.card)}</h3>
          <blockquote className="verse-text big-text">{textOf(item.card, state.settings.translation)}</blockquote>
          <div className="muted small">천천히 3번 소리 내어 읽어 보세요.</div>
          <button className="btn primary" onClick={() => { dispatch({ type: 'STUDY_VERSE', verseId: item.card.id }); next(true, item.card.id); }}>학습 완료 ✓</button>
        </div>
      )}
      {idx < total && item.q && (
        <div className="card">
          <QuestionView
            question={item.q}
            verses={state.verses}
            translation={state.settings.translation}
            allowSkip
            onDone={(r) => { reportAnswer(dispatch, item.q, r, config.mode === 'review' ? 'review' : 'study'); next(r.correct, item.q.verseId); }}
          />
        </div>
      )}
      {idx >= total && (
        <div className="card center">
          <h3>수고했어요! 🎉</h3>
          <p>{total}문제 중 {score}개 성공</p>
          <div className="row gap center">
            <button className="btn primary" onClick={() => exit()}>돌아가기</button>
            {config.mode !== 'card' && config.mode !== 'single' && <button className="btn" onClick={() => { setIdx(0); setScore(0); setUsed([]); setItem(makeItem(0, [])); }}>한 번 더</button>}
          </div>
        </div>
      )}
    </div>
  );
}
