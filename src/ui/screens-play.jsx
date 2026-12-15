import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useGame, Header, QuestionView, reportAnswer, Bar, Modal, Stars } from './common.jsx';
import Sprite from './Sprite.jsx';
import Avatar from './Avatar.jsx';
import { REGIONS, regionById } from '../data/regions.js';
import { SPECIES, GRADES, ELEMENTS, statsOf } from '../data/species.js';
import { buildQuestion, pickVerse, nextVerseOf } from '../engine/questions.js';
import { monsterStats } from '../engine/game.js';
import { weightedPick, uid } from '../engine/rng.js';
import { refOf, textOf } from '../data/verses.js';

let recentCaptureVerses = []; // 최근 5개 구절은 다시 안 나오도록

const tileEmoji = (theme, t) => ({ T: theme.T, c: theme.c, B: theme.B }[t] || '');
const themeVars = (th) => ({ '--path': th.path, '--grass': th.grass, '--grass2': th.grass2, '--block': th.block, '--water': th.water });

// 지역 카드용 작은 지도
export function MiniMap({ region, size = 4 }) {
  const th = region.theme;
  const color = { T: th.block, c: th.path, w: th.water, g: th.grass, '.': th.path, S: th.path, B: '#e86a6a' };
  const rows = region.map;
  return (
    <svg className="minimap" viewBox={`0 0 ${rows[0].length} ${rows.length}`} width={rows[0].length * size} height={rows.length * size} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((row, y) => row.split('').map((t, x) => <rect key={x + '-' + y} x={x} y={y} width="1" height="1" fill={color[t] || th.path} />))}
    </svg>
  );
}
const BLOCKED = new Set(['T', 'c', 'w']);

// ───────── 모험하기 ─────────
export function Adventure({ back, startBattle }) {
  const { state, dispatch } = useGame();
  const [regionId, setRegionId] = useState(null);
  const [msg, setMsg] = useState('');

  const enter = (r) => {
    const res = dispatch({ type: 'ENTER_REGION', regionId: r.id });
    if (!res.ok) { setMsg(res.message); return; }
    setMsg('');
    setRegionId(r.id);
  };

  if (regionId) return <RegionMap region={regionById(regionId)} back={() => setRegionId(null)} startBattle={startBattle} />;

  return (
    <div>
      <Header title="🗺️ 모험하기" onBack={back} />
      {msg && <div className="error">{msg}</div>}
      <div className="region-grid">
        {REGIONS.map((r) => {
          const st = state.regions[r.id];
          const locked = !st.unlocked;
          return (
            <button key={r.id} className={'region-card' + (locked ? ' locked' : '') + (st.cleared ? ' cleared' : '')} onClick={() => !locked && enter(r)} disabled={locked}>
              <div className="region-no">{r.id}장</div>
              <div className="region-title">{locked ? '🔒 ' : st.cleared ? '⭐ ' : ''}{r.title}</div>
              {!locked && r.map && <MiniMap region={r} />}
              {!locked && !r.available && <div className="tag">준비 중</div>}
            </button>
          );
        })}
      </div>
      <div className="muted small">각 지역의 보스를 이기면 다음 장이 열려요. 지역에 처음 들어가면 그 장의 말씀이 학습 목록에 추가돼요.</div>
    </div>
  );
}

function findStart(map) {
  for (let y = 0; y < map.length; y++) { const x = map[y].indexOf('S'); if (x >= 0) return { x, y }; }
  return { x: 1, y: 1 };
}

function RegionMap({ region, back, startBattle }) {
  const { state, dispatch } = useGame();
  const [pos, setPos] = useState(() => {
    try { const s = JSON.parse(sessionStorage.getItem('rq.pos.' + region.id)); if (s) return s; } catch {}
    return findStart(region.map);
  });
  const [encounter, setEncounter] = useState(null);
  const [info, setInfo] = useState('방향 버튼이나 키보드 화살표로 움직여요. 🌿 풀숲에서 야생 캐릭터를 만날 수 있어요!');
  const [showLore, setShowLore] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);

  useEffect(() => { try { sessionStorage.setItem('rq.pos.' + region.id, JSON.stringify(pos)); } catch {} }, [pos, region.id]);

  const ownedHere = new Set(state.monsters.map((m) => m.speciesId).filter((id) => region.wild.includes(id))).size;

  const move = (dx, dy) => {
    if (encounter) return;
    if (dx) setFacingLeft(dx < 0);
    const nx = pos.x + dx, ny = pos.y + dy;
    const t = region.map[ny]?.[nx];
    if (!t || BLOCKED.has(t)) return;
    setPos({ x: nx, y: ny });
    if (t === 'B') {
      if (ownedHere < region.bossRequires) {
        setInfo(`${region.theme.B} ${SPECIES[region.bossId].names[0]}: "이곳의 친구 ${region.bossRequires}종을 만나고 오너라." (현재 ${ownedHere}종 포획)`);
      } else {
        setInfo('보스 전투를 시작합니다!');
        startBattle({ speciesId: region.bossId, level: region.bossLevel, isBoss: true, regionId: region.id });
      }
      return;
    }
    if (t === 'g' && Math.random() < region.encounterRate) {
      const sp = weightedPick(region.wild, (id) => GRADES[SPECIES[id].grade].weight);
      const [lo, hi] = region.wildLevel;
      const level = lo + Math.floor(Math.random() * (hi - lo + 1));
      const e = { speciesId: sp, level, encounterId: uid() };
      dispatch({ type: 'ENCOUNTER', ...e });
      setEncounter(e);
    } else if (t === 'g') setInfo('풀숲이 바스락거려요…');
    else setInfo('');
  };

  const moveRef = useRef(move);
  moveRef.current = move;
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
      if (d) { e.preventDefault(); moveRef.current(...d); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div>
      <Header title={`${region.id}장 · ${region.title}`} onBack={back} right={<button className="btn ghost small" onClick={() => setShowLore(true)}>지역 정보</button>} />
      <div className="map" style={{ gridTemplateColumns: `repeat(${region.map[0].length}, 1fr)`, ...themeVars(region.theme) }}>
        {region.map.flatMap((row, y) => row.split('').map((t, x) => (
          <div key={x + ',' + y} className={'tile t-' + (t === '.' || t === 'S' ? 'p' : t)}>
            {pos.x === x && pos.y === y ? <span className="player"><Avatar avatar={state.player.avatar} size={40} flip={facingLeft} /></span> : tileEmoji(region.theme, t)}
          </div>
        )))}
      </div>
      <div className="info-line">{info}</div>
      <div className="dpad">
        <button onClick={() => move(0, -1)} aria-label="위">▲</button>
        <div><button onClick={() => move(-1, 0)} aria-label="왼쪽">◀</button><button onClick={() => move(1, 0)} aria-label="오른쪽">▶</button></div>
        <button onClick={() => move(0, 1)} aria-label="아래">▼</button>
      </div>
      <div className="muted small center">이 지역 캐릭터 {ownedHere}/{region.wild.length}종 포획 · 보스 도전 조건 {region.bossRequires}종 · 보스 Lv.{region.bossLevel}</div>

      {showLore && (
        <Modal onClose={() => setShowLore(false)}>
          <h3>{region.id}장 · {region.title}</h3>
          <div className="lore bible"><b>📖 성경 내용</b><p>{region.bible}</p></div>
          <div className="lore game"><b>🎮 게임 설정 (창작)</b><p>{region.game}</p></div>
        </Modal>
      )}
      {encounter && (
        <EncounterModal e={encounter} close={(text) => { setEncounter(null); setInfo(text || ''); }} startBattle={startBattle} region={region} />
      )}
    </div>
  );
}

function EncounterModal({ e, close, startBattle, region }) {
  const { state, dispatch } = useGame();
  const sp = SPECIES[e.speciesId];
  const g = GRADES[sp.grade];
  const [q, setQ] = useState(null);
  const [tries, setTries] = useState(0);
  const [caught, setCaught] = useState(false);
  const [verse] = useState(() => {
    const chapterIds = Object.values(state.verses).filter((v) => v.chapter === region.chapter).map((v) => v.id);
    const recent = recentCaptureVerses.slice(-Math.min(5, chapterIds.length - 1));
    const v = pickVerse(state, { onlyIds: chapterIds, exclude: recent });
    recentCaptureVerses = [...recentCaptureVerses, v.id].slice(-5);
    return v;
  });

  const newQuestion = () => {
    // 등급이 높을수록 어려운 유형 (일반: 객관식, 고급: 빈칸 2개, 희귀: 문장 배열)
    setQ(buildQuestion(g.captureMission, verse, state, { blanks: sp.grade === 'uncommon' ? 2 : 1 }));
  };

  const onDone = (r) => {
    reportAnswer(dispatch, q, r, 'capture');
    if (r.correct) {
      const res = dispatch({ type: 'CAPTURE', speciesId: e.speciesId, encounterId: e.encounterId, level: e.level });
      if (res.ok) setCaught(true);
      setQ(null);
    } else {
      setTries(tries + 1);
      setQ(null);
    }
  };

  return (
    <Modal wide>
      {!caught && (
        <div className="encounter">
          <div className="enc-stage"><Sprite speciesId={sp.id} size={110} anim="pop" /></div>
          <h3>야생의 {sp.names[0]}(이)가 나타났다!</h3>
          <div className="row gap-s center"><span className="tag" style={{ background: g.color }}>{g.label}</span><span className="tag">{ELEMENTS[sp.element].icon} {ELEMENTS[sp.element].label}</span><span className="tag">Lv.{e.level}</span></div>
          <div className="muted small center">{sp.desc}</div>
          {!q && (
            <>
              {tries > 0 && <div className="error center">포획 실패! 다시 도전할 수 있어요. ({tries}번 실패)</div>}
              <div className="muted small center">미션 말씀: {refOf(verse)} ({region.chapter}장에서 랜덤) · 포획 미션: {({ wordpick: '빈칸 단어 고르기', blank: '빈칸 채우기', order: '문장 순서 배열' })[g.captureMission]}</div>
              <div className="col gap">
                <button className="btn primary" onClick={newQuestion}>✨ 말씀 포획 미션 도전</button>
                {state.monsters.length > 0 && <button className="btn" onClick={() => { close(); startBattle({ speciesId: sp.id, level: e.level, regionId: region.id }); }}>⚔️ 전투하기</button>}
                <button className="btn ghost" onClick={() => close(`${sp.names[0]}(이)가 숲으로 돌아갔어요.`)}>도망가기</button>
              </div>
            </>
          )}
          {q && <QuestionView question={q} onDone={onDone} verses={state.verses} translation={state.settings.translation} allowSkip />}
        </div>
      )}
      {caught && (
        <div className="encounter center">
          <div className="enc-stage caught"><Sprite speciesId={sp.id} size={110} anim="pop" /></div>
          <h3>🎉 {sp.names[0]} 포획 성공!</h3>
          <div className="muted small">도감에 등록되었어요.</div>
          <button className="btn primary" onClick={() => close(`${sp.names[0]}(이)가 동료가 되었어요!`)}>계속 탐험하기</button>
        </div>
      )}
    </Modal>
  );
}

// ───────── 전투 ─────────
const ACTIONS = [
  { id: 'basic', label: '기본 공격', kind: 'blank', icon: '🗡️', desc: '빈칸 채우기' },
  { id: 'strong', label: '강력한 공격', kind: 'full', icon: '💥', desc: '구절 전체 입력' },
  { id: 'special', label: '필살기', kind: 'order', icon: '🌟', desc: '문장 순서 배열' },
  { id: 'guard', label: '방어', kind: 'next', icon: '🛡️', desc: '다음 구절 맞히기' },
  { id: 'heal', label: '회복', kind: 'wrong', icon: '💚', desc: '오답 구절 다시 맞히기' },
];

export function BattleLobby({ back, startBattle }) {
  const { state, dispatch } = useGame();
  const [sel, setSel] = useState(state.party);
  const toggle = (u) => setSel(sel.includes(u) ? sel.filter((x) => x !== u) : sel.length < 3 ? [...sel, u] : sel);
  if (!state.monsters.length) {
    return (<div><Header title="⚔️ 전투" onBack={back} /><div className="card">아직 동료가 없어요. 모험하기에서 첫 캐릭터를 포획해 보세요!</div></div>);
  }
  const avg = Math.round(state.monsters.filter((m) => sel.includes(m.uid)).reduce((a, m) => a + m.level, 0) / Math.max(1, sel.length));
  const opened = REGIONS.filter((r) => r.available && state.regions[r.id].unlocked);
  return (
    <div>
      <Header title="⚔️ 전투" onBack={back} />
      <div className="muted small">함께 싸울 동료를 최대 3마리 고르세요. 모든 공격은 말씀으로!</div>
      <div className="party-pick">
        {state.monsters.map((m) => (
          <button key={m.uid} className={'pick' + (sel.includes(m.uid) ? ' on' : '')} onClick={() => toggle(m.uid)}>
            <Sprite speciesId={m.speciesId} stage={m.stage} size={48} anim="none" />
            <div className="small">{SPECIES[m.speciesId].names[m.stage]}</div>
            <div className="small muted">Lv.{m.level}</div>
          </button>
        ))}
      </div>
      <button className="btn primary wide" disabled={!sel.length} onClick={() => {
        dispatch({ type: 'SET_PARTY', uids: sel });
        const pool = opened.flatMap((r) => r.wild);
        const sp = pool[Math.floor(Math.random() * pool.length)];
        startBattle({ speciesId: sp, level: Math.max(1, avg + Math.floor(Math.random() * 3) - 1), regionId: opened[0]?.id, practice: true });
      }}>훈련 전투 시작 (상대 Lv.{Math.max(1, avg - 1)}~{avg + 1})</button>
      <div className="card small">
        <b>공격 방법</b>
        <ul className="plain">{ACTIONS.map((a) => <li key={a.id}>{a.icon} {a.label} — {a.desc}</li>)}</ul>
        <div className="muted">정답의 정확도와 문제 난이도에 따라 피해량이 달라져요.</div>
      </div>
    </div>
  );
}

export function Battle({ setup, exit }) {
  const { state, dispatch } = useGame();
  const battleId = useMemo(() => uid(), []);
  const enemySp = SPECIES[setup.speciesId];
  const enemyStats = statsOf(setup.speciesId, setup.level, 0);
  const [enemyHp, setEnemyHp] = useState(enemyStats.maxHp);
  const [party, setParty] = useState(() => state.party
    .map((u) => state.monsters.find((m) => m.uid === u)).filter(Boolean)
    .map((m) => ({ uid: m.uid, speciesId: m.speciesId, stage: m.stage, level: m.level, ...monsterStats(m), hp: monsterStats(m).maxHp })));
  const [active, setActive] = useState(0);
  const [q, setQ] = useState(null);
  const [pending, setPending] = useState(null);
  const [log, setLog] = useState([`${setup.isBoss ? '보스 ' : '야생의 '}${enemySp.names[0]}(Lv.${setup.level})와(과) 전투 시작!`]);
  const [shield, setShield] = useState(false);
  const [turn, setTurn] = useState(1);
  const [fx, setFx] = useState('');
  const [over, setOver] = useState(null);
  const [busy, setBusy] = useState(false);
  const addLog = (t) => setLog((l) => [t, ...l].slice(0, 6));

  const me = party[active];

  const choose = (action) => {
    let verse, kind = action.kind;
    if (action.id === 'heal') {
      const wrongIds = Object.keys(state.wrongNote).filter((id) => state.verses[id]);
      verse = pickVerse(state, wrongIds.length ? { onlyIds: wrongIds } : {});
      kind = (state.mastery[verse.id]?.level || 0) >= 2 ? 'blank' : 'wordpick';
    } else if (action.id === 'guard') {
      const withNext = Object.values(state.verses).filter((v) => nextVerseOf(state, v)).map((v) => v.id);
      verse = pickVerse(state, { onlyIds: withNext });
    } else {
      const prefer = [SPECIES[me.speciesId].verseId, enemySp.verseId];
      if (action.id === 'strong') {
        const known = Object.entries(state.mastery).filter(([, m]) => m.level >= 3).map(([id]) => id);
        verse = pickVerse(state, known.length ? { onlyIds: known, preferIds: prefer } : { preferIds: prefer });
      } else verse = pickVerse(state, { preferIds: prefer });
    }
    setPending(action);
    setQ(buildQuestion(kind, verse, state, { blanks: setup.isBoss ? 2 : 1 }));
  };

  const finish = (won) => {
    const res = dispatch({ type: 'BATTLE_END', battleId, won, isBoss: !!setup.isBoss, regionId: setup.regionId, enemyLevel: setup.level, partyUids: party.map((p) => p.uid) });
    setOver({ won, notices: res.notices || [] });
  };

  const enemyTurn = (curEnemyHp, curParty, curActive, curShield) => {
    if (curEnemyHp <= 0) return;
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      const t = turn;
      const crit = setup.isBoss && t % 3 === 0;
      let dmg = Math.round(enemyStats.atk * (0.85 + Math.random() * 0.3) * (crit ? 1.5 : 1));
      if (curShield) dmg = Math.round(dmg * 0.3);
      const np = curParty.map((p, i) => (i === curActive ? { ...p, hp: Math.max(0, p.hp - dmg) } : p));
      setFx('hit-me');
      setTimeout(() => setFx(''), 400);
      addLog(`${enemySp.names[0]}의 ${crit ? '촛대의 빛! ' : ''}공격 → ${dmg} 피해${curShield ? ' (방어!)' : ''}`);
      setShield(false);
      setTurn(t + 1);
      let na = curActive;
      if (np[curActive].hp <= 0) {
        addLog(`${SPECIES[np[curActive].speciesId].names[np[curActive].stage]}(이)가 지쳤어요…`);
        na = np.findIndex((p) => p.hp > 0);
      }
      setParty(np);
      if (na < 0) { finish(false); return; }
      setActive(na);
    }, 650);
  };

  const onAnswer = (r) => {
    reportAnswer(dispatch, q, r, 'battle');
    const a = pending;
    setQ(null); setPending(null);
    let eHp = enemyHp, np = party, sh = shield;
    const name = SPECIES[me.speciesId].names[me.stage];
    if (a.id === 'guard') {
      if (r.correct) { sh = true; setShield(true); addLog(`${name}의 방어 태세! 다음 공격 피해 70% 감소`); }
      else addLog('방어 실패…');
    } else if (a.id === 'heal') {
      if (r.correct) {
        np = party.map((p, i) => ({ ...p, hp: Math.min(p.maxHp, p.hp + Math.round(p.maxHp * (i === active ? 0.4 : 0.2)) * (p.hp > 0 ? 1 : 0)) }));
        setParty(np);
        addLog('말씀의 회복! 체력이 회복되었어요');
      } else addLog('회복 실패…');
    } else {
      const mult = { basic: 1.0, strong: 2.0, special: 2.6 }[a.id];
      let dmg = 0;
      if (r.correct) dmg = me.atk * mult * (0.7 + 0.3 * r.accuracy);
      else if (r.accuracy >= 0.6) dmg = me.atk * mult * 0.4 * r.accuracy; // 부분 점수
      dmg = Math.round(dmg * (0.9 + Math.random() * 0.2));
      if (dmg > 0) {
        eHp = Math.max(0, enemyHp - dmg);
        setEnemyHp(eHp);
        setFx('hit-enemy');
        setTimeout(() => setFx(''), 400);
        addLog(`${name}의 ${a.label}! ${dmg} 피해${r.correct ? '' : ' (부분 성공)'}`);
      } else addLog(`${name}의 ${a.label}이(가) 빗나갔어요`);
    }
    if (eHp <= 0) { addLog(`${enemySp.names[0]}을(를) 이겼어요!`); finish(true); return; }
    enemyTurn(eHp, np, active, sh);
  };

  if (!party.length) return (<div><Header title="전투" onBack={() => exit()} /><div className="card">파티가 비어 있어요.</div></div>);

  return (
    <div className="battle">
      <Header title={setup.isBoss ? '⚔️ 보스 전투' : '⚔️ 전투'} right={!over && <button className="btn ghost small" onClick={() => { finish(false); }}>항복</button>} />
      <div className="arena">
        <div className={'fighter enemy ' + (fx === 'hit-enemy' ? 'shake' : '')}>
          <div className="hpbox"><b>{enemySp.names[0]}</b> Lv.{setup.level}<Bar value={enemyHp} max={enemyStats.maxHp} color="var(--red)" label="적 체력" /><small>{enemyHp}/{enemyStats.maxHp}</small></div>
          <Sprite speciesId={enemySp.id} size={setup.isBoss ? 120 : 96} />
        </div>
        <div className={'fighter mine ' + (fx === 'hit-me' ? 'shake' : '')}>
          <Sprite speciesId={me.speciesId} stage={me.stage} size={96} flip />
          <div className="hpbox"><b>{SPECIES[me.speciesId].names[me.stage]}</b> Lv.{me.level}{shield && ' 🛡️'}<Bar value={me.hp} max={me.maxHp} color="var(--green)" label="내 체력" /><small>{me.hp}/{me.maxHp}</small></div>
        </div>
      </div>
      <div className="bench">
        {party.map((p, i) => (
          <button key={p.uid} className={'bench-item' + (i === active ? ' on' : '') + (p.hp <= 0 ? ' down' : '')} disabled={p.hp <= 0 || !!q || !!over} onClick={() => setActive(i)}>
            <Sprite speciesId={p.speciesId} stage={p.stage} size={32} anim="none" />
            <Bar value={p.hp} max={p.maxHp} color="var(--green)" height={5} />
          </button>
        ))}
      </div>
      {!q && !over && (
        <div className={'actions' + (busy ? ' busy' : '')}>
          {ACTIONS.map((a) => (
            <button key={a.id} className={'action a-' + a.id} disabled={busy} onClick={() => choose(a)}>
              <span>{a.icon} {a.label}</span><small>{a.desc}</small>
            </button>
          ))}
        </div>
      )}
      {q && <div className="card"><QuestionView question={q} onDone={onAnswer} verses={state.verses} translation={state.settings.translation} allowSkip /></div>}
      <div className="log">{log.map((l, i) => <div key={i} className={i === 0 ? 'latest' : ''}>{l}</div>)}</div>

      {over && (
        <Modal>
          <div className="center">
            <h3>{over.won ? '🎉 승리!' : '😢 패배…'}</h3>
            {over.won ? <p>경험치와 코인을 얻었어요.{setup.isBoss ? ' 지역을 클리어했어요!' : ''}</p> : <p>괜찮아요! 동료들도 조금 성장했어요. 말씀을 복습하고 다시 도전해요.</p>}
            <button className="btn primary" onClick={() => exit(over)}>확인</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
