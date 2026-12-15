import React, { useState } from 'react';
import { useGame, Header } from './common.jsx';
import Avatar from './Avatar.jsx';
import { CloudResume } from './cloud-ui.jsx';
import {
  SKIN, HAIR_COLORS, CLOTH_COLORS, BOTTOM_COLORS, SHOE_COLORS, HAIR_STYLES, TOPS, BOTTOMS, ACCESSORIES, EYES, MOUTHS,
  priceOf, itemKey, validateAvatar,
} from '../data/avatar.js';

const STYLE_ROWS = [
  { cat: 'eyes', label: '눈', list: EYES },
  { cat: 'mouth', label: '입', list: MOUTHS },
  { cat: 'hair', label: '헤어스타일', list: HAIR_STYLES },
  { cat: 'top', label: '상의', list: TOPS },
  { cat: 'bottom', label: '하의', list: BOTTOMS },
  { cat: 'acc', label: '액세서리', list: ACCESSORIES },
];
const COLOR_ROWS = [
  { key: 'skin', label: '피부', colors: SKIN },
  { key: 'hairColor', label: '머리색', colors: HAIR_COLORS.map((h) => h.c), priced: true },
  { key: 'topColor', label: '상의 색', colors: CLOTH_COLORS },
  { key: 'bottomColor', label: '하의 색', colors: BOTTOM_COLORS },
  { key: 'shoes', label: '신발', colors: SHOE_COLORS },
];

export function CharacterCreator({ first, done }) {
  const { state, dispatch } = useGame();
  const p = state.player;
  const [draft, setDraft] = useState(p.avatar);
  const [name, setName] = useState(first ? '' : p.name);
  const [msg, setMsg] = useState('');
  const owned = (cat, id) => (priceOf(cat, id) || 0) === 0 || p.wardrobe.includes(itemKey(cat, id));

  const cycle = (row, dir) => {
    const i = Math.max(0, row.list.findIndex((x) => x.id === draft[row.cat]));
    const n = row.list[(i + dir + row.list.length) % row.list.length];
    setDraft({ ...draft, [row.cat]: n.id });
    setMsg('');
  };

  const buy = (cat, id) => {
    const r = dispatch({ type: 'BUY_COSMETIC', cat, id });
    setMsg(r.ok ? '구매했어요! 이제 사용할 수 있어요.' : r.message);
  };

  const randomize = () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const ownedIds = (row) => row.list.filter((x) => owned(row.cat, x.id)).map((x) => x.id);
    const ownedHair = HAIR_COLORS.map((_, i) => i).filter((i) => owned('hairColor', i));
    setDraft({
      skin: pick(SKIN.map((_, i) => i)), hair: pick(ownedIds(STYLE_ROWS[2])), hairColor: pick(ownedHair),
      top: pick(ownedIds(STYLE_ROWS[3])), topColor: pick(CLOTH_COLORS.map((_, i) => i)),
      bottom: pick(ownedIds(STYLE_ROWS[4])), bottomColor: pick(BOTTOM_COLORS.map((_, i) => i)),
      shoes: pick(SHOE_COLORS.map((_, i) => i)), acc: pick(ownedIds(STYLE_ROWS[5])),
      eyes: pick(EYES.map((e) => e.id)), mouth: pick(MOUTHS.map((m) => m.id)),
    });
    setMsg('');
  };

  const save = () => {
    const r = dispatch({ type: 'SET_AVATAR', avatar: draft, finish: true, name: name.trim() || p.name || '모험가' });
    if (r.ok) done(); else setMsg(r.message);
  };

  const valid = validateAvatar(draft, p.wardrobe);

  return (
    <div className="creator">
      {first
        ? <div className="creator-intro"><div className="logo small-logo">REVELATION QUEST</div><p>말씀의 세계로 떠날 나의 모험가를 만들어 주세요!</p></div>
        : null}
      {first && <CloudResume />}
      {first ? null
        : <Header title="🧑‍🌾 내 캐릭터 꾸미기" onBack={done} right={<span className="small">🪙 {p.coins}</span>} />}

      <div className="creator-stage">
        <div className="stage-ground">
          <Avatar avatar={draft} size={190} anim="idle" />
        </div>
        <button className="btn small" onClick={randomize}>🎲 랜덤</button>
      </div>

      <label className="field">모험가 이름
        <input value={name} maxLength={12} placeholder="이름을 입력하세요" onChange={(e) => setName(e.target.value)} />
      </label>

      <div className="card">
        {STYLE_ROWS.map((row) => {
          const cur = row.list.find((x) => x.id === draft[row.cat]) || row.list[0];
          const isOwned = owned(row.cat, cur.id);
          return (
            <div key={row.cat} className="sel-row">
              <span className="sel-label">{row.label}</span>
              <button className="arrow" onClick={() => cycle(row, -1)} aria-label={`이전 ${row.label}`}>◀</button>
              <span className="sel-value">{isOwned ? '' : '🔒 '}{cur.label}</span>
              <button className="arrow" onClick={() => cycle(row, 1)} aria-label={`다음 ${row.label}`}>▶</button>
              {!isOwned && <button className="btn small primary" onClick={() => buy(row.cat, cur.id)}>🪙{cur.price}</button>}
            </div>
          );
        })}
      </div>

      <div className="card">
        {COLOR_ROWS.map((row) => (
          <div key={row.key} className="sel-row">
            <span className="sel-label">{row.label}</span>
            <div className="swatches">
              {row.colors.map((c, i) => {
                const locked = row.priced && !owned('hairColor', i);
                return (
                  <button key={i} className={'swatch' + (draft[row.key] === i ? ' on' : '') + (locked ? ' locked' : '')}
                    style={{ background: c }} aria-label={`${row.label} ${i + 1}${locked ? ' (잠김)' : ''}`}
                    onClick={() => { setDraft({ ...draft, [row.key]: i }); setMsg(''); }}>
                    {locked ? '🔒' : ''}
                  </button>
                );
              })}
            </div>
            {row.priced && !owned('hairColor', draft.hairColor) && (
              <button className="btn small primary" onClick={() => buy('hairColor', draft.hairColor)}>🪙{HAIR_COLORS[draft.hairColor].price}</button>
            )}
          </div>
        ))}
      </div>

      {msg && <div className="small center">{msg}</div>}
      {!valid && <div className="muted small center">🔒 표시 아이템은 코인으로 구매해야 저장할 수 있어요. 코인은 퀘스트·업적·전투로 모아요.</div>}
      <button className="btn primary wide" disabled={!valid} onClick={save}>{first ? '이 모습으로 모험 시작!' : '저장하기'}</button>
      {first && <button className="btn ghost wide" onClick={() => { dispatch({ type: 'SET_AVATAR', avatar: {}, finish: true }); done(); }}>나중에 꾸미기</button>}
    </div>
  );
}
