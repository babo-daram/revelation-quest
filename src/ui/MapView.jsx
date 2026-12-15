import React from 'react';
import Avatar from './Avatar.jsx';
import { SCENE_TILES, JEWELS, FOUNDATIONS, WALL_STONES } from '../data/scenes.js';

// ───────── 장면 인물 (도트 캐릭터 프리셋) ─────────
const ROBE = { top: 'robe', topHex: '#fdfaf2', outline: '#4a3a32' };
export const NPC = {
  sonofman: { ...ROBE, sash: true, hair: 'long', hairHex: '#f4f4fa', skinHex: '#ffe08a', topHex: '#ffffff' }, // 1:13-16 흰 머리, 금띠, 해같이 빛나는 얼굴
  john: { top: 'robe', topHex: '#c9b48a', hair: 'short', hairColor: 1, closedEyes: true },
  elder: { ...ROBE, hair: 'short', hairHex: '#ebebeb', acc: 'crown' }, // 4:4 흰 옷, 금 면류관
  angel: { ...ROBE, sash: true, hair: 'bob', hairColor: 3 },
  harp: { ...ROBE, hair: 'long', hairColor: 2 },
  child: { ...ROBE, hair: 'short', hairColor: 4, topHex: '#ffffff' },
  jesus: { ...ROBE, sash: true, hair: 'long', hairColor: 1, topHex: '#ffffff', skinHex: '#ffe9c9' },
  rider: { ...ROBE, hair: 'short', hairColor: 0, acc: 'crown', topHex: '#ffffff' }, // 19:12 많은 면류관
  glory: { ...ROBE, noFace: true, sash: true, hair: 'long', hairHex: '#fff3c4', skinHex: '#ffe08a', topHex: '#fff8e0', outline: '#a87a00' },
  booker: { top: 'robe', topHex: '#d9c3a0', hair: 'short', hairColor: 2 },
};

const Glow = ({ color = 'rgba(255,240,170,.95)', size = '120%' }) => (
  <div className="glow" style={{ background: `radial-gradient(circle, ${color} 0%, rgba(255,240,170,.35) 45%, transparent 70%)`, width: size, height: size }} />
);

function Church({ label, color, showLabel = true }) {
  return (
    <div className="prop-church">
      <svg viewBox="0 0 120 64" width="100%" height="78%" shapeRendering="crispEdges">
        <rect x="56" y="4" width="2" height="10" fill="#c8a03c" /><rect x="52" y="7" width="10" height="2" fill="#c8a03c" />
        <path d="M44 26 L57 12 L70 26Z" fill="#8a5a3c" stroke="#3a2e39" strokeWidth="1.5" />
        <rect x="46" y="26" width="22" height="34" fill={color} stroke="#3a2e39" strokeWidth="1.5" />
        <path d="M14 36 L57 22 L100 36Z" fill="#b5654a" stroke="#3a2e39" strokeWidth="1.5" />
        <rect x="18" y="36" width="78" height="24" fill="#fff8ea" stroke="#3a2e39" strokeWidth="1.5" />
        <rect x="51" y="44" width="12" height="16" rx="5" fill="#8a5a3c" stroke="#3a2e39" strokeWidth="1.2" />
        {[26, 36, 74, 84].map((x) => <rect key={x} x={x} y="42" width="6" height="8" fill="#9fd0e8" stroke="#3a2e39" strokeWidth="1" />)}
      </svg>
      {showLabel && <div className="prop-label">{label} 교회</div>}
    </div>
  );
}

function Throne({ scroll, glory = true }) {
  return (
    <div className="prop-throne">
      {/* 4:3 녹보석 같은 무지개가 보좌에 둘림 */}
      <svg className="rainbow" viewBox="0 0 120 70" width="100%" height="100%">
        {['#e86a6a', '#f4a259', '#f1c232', '#6cc36c', '#3fb08a', '#5b7fd6', '#b69ce6'].map((c, i) => (
          <path key={c} d={`M${8 + i * 4} 70 A ${52 - i * 4} ${52 - i * 4} 0 0 1 ${112 - i * 4} 70`} fill="none" stroke={c} strokeWidth="4" opacity=".8" />
        ))}
      </svg>
      <Glow size="110%" />
      <svg className="seat" viewBox="0 0 60 40" width="64%" height="70%" shapeRendering="crispEdges">
        <rect x="14" y="0" width="32" height="26" rx="3" fill="#f1c232" stroke="#8a6a1a" strokeWidth="1.5" />
        <rect x="18" y="4" width="24" height="18" fill="#ffe08a" />
        <rect x="8" y="22" width="44" height="10" fill="#f1c232" stroke="#8a6a1a" strokeWidth="1.5" />
        <rect x="10" y="32" width="6" height="8" fill="#d6a82a" /><rect x="44" y="32" width="6" height="8" fill="#d6a82a" />
        <circle cx="30" cy="13" r="3" fill="#d6453d" /><circle cx="22" cy="27" r="2" fill="#3f9e7a" /><circle cx="38" cy="27" r="2" fill="#3f9e7a" />
      </svg>
      {glory && <div className="sitter"><Avatar avatar={NPC.glory} size="fill" /></div>}
      {scroll && <div className="scroll">📜</div>}
    </div>
  );
}

function Dragon() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" className="prop-dragon">
      <path d="M58 30 L92 8 L84 40 Z" fill="#f08080" stroke="#3a2e39" strokeWidth="2" />
      <path d="M40 34 L10 10 L18 44 Z" fill="#f08080" stroke="#3a2e39" strokeWidth="2" />
      <path d="M70 80 Q96 84 92 60" fill="none" stroke="#d64545" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="50" cy="64" rx="26" ry="22" fill="#e05a5a" stroke="#3a2e39" strokeWidth="2" />
      <ellipse cx="50" cy="70" rx="15" ry="12" fill="#f7b0a0" />
      <circle cx="34" cy="36" r="17" fill="#e05a5a" stroke="#3a2e39" strokeWidth="2" />
      <path d="M24 22 L22 10 L30 20 M40 20 L44 8 L46 22" stroke="#3a2e39" strokeWidth="2" fill="#f1c232" />
      <circle cx="28" cy="34" r="3" fill="#2b2230" /><circle cx="40" cy="34" r="3" fill="#2b2230" />
      <path d="M24 28 l8 3 M44 28 l-8 3" stroke="#2b2230" strokeWidth="2" />
      <path d="M28 44 q6 4 12 0" stroke="#2b2230" strokeWidth="2" fill="none" />
      <path d="M14 40 q-8 -2 -10 4" stroke="#ff9f43" strokeWidth="3" fill="none" />
    </svg>
  );
}

function Horse({ color = '#ffffff', mane = '#e8e0d0' }) {
  return (
    <svg viewBox="0 0 100 80" width="100%" height="70%" className="prop-horse" shapeRendering="crispEdges">
      <path d="M18 40 Q10 30 16 18 L26 24 Q22 32 28 38Z" fill={mane} stroke="#3a2e39" strokeWidth="2" />
      <rect x="22" y="34" width="56" height="24" rx="10" fill={color} stroke="#3a2e39" strokeWidth="2" />
      <path d="M70 38 L86 14 L96 20 L84 44Z" fill={color} stroke="#3a2e39" strokeWidth="2" />
      <path d="M78 14 L84 8 L86 16" fill={color} stroke="#3a2e39" strokeWidth="2" />
      <path d="M72 30 Q78 18 86 12" stroke={mane} strokeWidth="5" fill="none" />
      <circle cx="90" cy="20" r="1.8" fill={color === '#3a3a44' ? '#fff' : '#2b2230'} />
      {[28, 40, 62, 72].map((x) => <rect key={x} x={x} y="56" width="6" height="20" fill={color} stroke="#3a2e39" strokeWidth="2" />)}
    </svg>
  );
}

function Temple() {
  return (
    <div className="prop-temple">
      <Glow size="100%" />
      <svg viewBox="0 0 120 70" width="100%" height="100%">
        <path d="M10 22 L60 4 L110 22Z" fill="#fffaf0" stroke="#3a2e39" strokeWidth="2" />
        <rect x="14" y="22" width="92" height="6" fill="#fffaf0" stroke="#3a2e39" strokeWidth="2" />
        {[20, 38, 56, 74, 92].map((x) => <rect key={x} x={x} y="28" width="8" height="32" fill="#ffffff" stroke="#3a2e39" strokeWidth="1.5" />)}
        <rect x="10" y="60" width="100" height="8" fill="#fffaf0" stroke="#3a2e39" strokeWidth="2" />
        <rect x="47" y="36" width="26" height="24" fill="#fff3b0" />
        {[[30, 10], [60, 2], [92, 12]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="14" ry="6" fill="#ffffff" opacity=".85" />)}
      </svg>
    </div>
  );
}

function Lamb() {
  return (
    <div className="prop-fig">
      <Glow size="130%" />
      <svg viewBox="0 0 40 40" width="90%" height="90%" style={{ position: 'relative' }}>
        <rect x="11" y="28" width="3" height="8" fill="#3a2e39" /><rect x="26" y="28" width="3" height="8" fill="#3a2e39" />
        <ellipse cx="20" cy="24" rx="13" ry="9" fill="#ffffff" stroke="#3a2e39" strokeWidth="1.5" />
        <circle cx="31" cy="17" r="6" fill="#ffffff" stroke="#3a2e39" strokeWidth="1.5" />
        <circle cx="33" cy="16" r="1" fill="#2b2230" />
      </svg>
    </div>
  );
}

export function PropArt({ p, near = true }) {
  switch (p.kind) {
    case 'layhands': // 1:17 오른손을 엎드린 요한에게 얹음
      return (
        <div className="prop-layhands">
          <div className="fig-standing"><Glow size="150%" /><Avatar avatar={NPC.sonofman} size="fill" /></div>
          <div className="hand"><span className="stars">✨</span></div>
          <div className="fig-prostrate"><Avatar avatar={NPC.john} size="fill" /></div>
        </div>
      );
    case 'church': return <Church label={p.label} color={p.color} showLabel={!p.labelNear || near} />;
    case 'throne': return <Throne scroll={p.scroll} />;
    case 'lamb': return <Lamb />;
    case 'booker': return <div className="prop-fig"><Avatar avatar={NPC.booker} size="fill" /><span className="book">📖</span></div>;
    case 'dragon': return <Dragon />;
    case 'child': return <div className="prop-fig"><Glow size="140%" /><Avatar avatar={NPC.child} size="fill" /></div>;
    case 'temple': return <Temple />;
    case 'jesus': return <div className="prop-fig tall"><Glow size="160%" /><Avatar avatar={NPC.jesus} size="fill" /></div>;
    case 'jesusScroll': // 5:7 보좌에 앉으신 이의 오른손에서 책을 취하심
      return (
        <div className="prop-fig tall receive">
          <Glow size="160%" />
          <Avatar avatar={NPC.jesus} size="fill" />
          <span className="sealed">📜<i>●●●●●●●</i></span>
          {p.label && <div className="prop-label small">{p.label}</div>}
        </div>
      );
    case 'rider':
      return (
        <div className="prop-rider">
          <div className="rider"><Avatar avatar={NPC.rider} size="fill" /></div>
          <Horse />
          {p.label && <div className="prop-label small">{p.label}</div>}
        </div>
      );
    case 'glory': return <div className="prop-glory"><Glow size="140%" /><span>✨</span></div>;
    case 'horseman': { // 6장 네 말과 탄 자
      const mane = p.horse === '#3a3a44' ? '#6a6a78' : p.horse === '#ffffff' ? '#e8e0d0' : '#ffffff';
      return (
        <div className="prop-rider horseman">
          <div className="rider"><Avatar avatar={{ top: 'robe', topHex: p.robe, hair: 'short', hairColor: 0, acc: p.crown ? 'crown' : 'none', outline: '#4a3a32' }} size="fill" /></div>
          {p.item && <span className="held">{p.item}</span>}
          <Horse color={p.horse} mane={mane} />
        </div>
      );
    }
    case 'witness': // 11장 두 증인
      return (
        <div className="prop-fig tall">
          <Avatar avatar={{ top: 'robe', topHex: p.robe, hair: 'long', hairColor: 0, outline: '#4a3a32' }} size="fill" />
          {(!p.labelNear || near) && p.label && <div className="prop-label small">{p.label}</div>}
        </div>
      );
    default: return null;
  }
}

// 인물·건물 근처(한 칸 이내)에 있는지
export const isNear = (p, pos) => !!pos && pos.x >= p.x - 1 && pos.x <= p.x + p.w && pos.y >= p.y - 1 && pos.y <= p.y + p.h;
// 말하는 인물 근처 — 여러 명이 가까우면 중심이 가장 가까운 인물
export function talkingProp(region, pos) {
  const cand = (region.props || []).filter((p) => p.say && isNear(p, pos));
  const d = (p) => Math.abs(p.x + (p.w - 1) / 2 - pos.x) + Math.abs(p.y + (p.h - 1) / 2 - pos.y);
  return cand.sort((a, b) => d(a) - d(b))[0];
}

const tileEmoji = (theme, t) => ({ T: theme.T, c: theme.c, B: theme.B }[t] || SCENE_TILES[t]?.emoji || '');
const themeVars = (th) => ({ '--path': th.path, '--grass': th.grass, '--grass2': th.grass2, '--block': th.block, '--water': th.water });

// 맵 그리기 (게임 화면과 지도 이미지 공용)
export default function MapView({ region, pos, playerAvatar, facingLeft, showAllBubbles = false }) {
  const rows = region.map;
  const W = rows[0].length, H = rows.length;
  const near = pos ? talkingProp(region, pos) : null;
  let wallIndex = 0;
  const stones = WALL_STONES[region.id];
  return (
    <div className="map-wrap" style={{ aspectRatio: `${W} / ${H}` }}>
      <div className="map" style={{ gridTemplateColumns: `repeat(${W}, 1fr)`, ...themeVars(region.theme) }}>
        {rows.flatMap((row, y) => row.split('').map((t, x) => {
          const def = SCENE_TILES[t];
          const cls = 'tile ' + (def?.cls || 't-' + (t === '.' || t === 'S' || t === 'X' || (def && !def.cls) ? 'p' : t));
          const ws = t === 'J' && stones ? stones[`${x},${y}`] : null;
          const f = ws ? FOUNDATIONS[ws.stone] : null;
          const style = t === 'J' ? { background: f ? (f.band ? `repeating-linear-gradient(0deg, ${f.color} 0 22%, ${f.band} 22% 34%)` : f.color) : JEWELS[wallIndex++ % JEWELS.length] } : undefined;
          let content = tileEmoji(region.theme, t);
          if (ws?.label) content = <span className="stone-no">{ws.stone + 1}</span>;
          if (def?.npc) content = <span className="tile-npc"><Avatar avatar={def.npc === 'gateangel' ? NPC.angel : NPC[def.npc]} size="fill" />{def.npc === 'harp' && <i className="harp">🎵</i>}</span>;
          if (pos && pos.x === x && pos.y === y) content = <span className="player"><Avatar avatar={playerAvatar} size="fill" flip={facingLeft} /></span>;
          if (!pos && t === 'S') content = <span className="player"><Avatar avatar={playerAvatar} size="fill" /></span>;
          return <div key={x + ',' + y} className={cls + (t === 'P' ? ' gate' : '')} style={style}>{content}</div>;
        }))}
      </div>
      <div className="props">
        {(region.props || []).map((p, i) => (
          <div key={i} className={'prop prop-' + p.kind} style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%`, width: `${(p.w / W) * 100}%`, height: `${(p.h / H) * 100}%` }}>
            <PropArt p={p} near={showAllBubbles || isNear(p, pos)} />
          </div>
        ))}
        {(region.props || []).filter((p) => p.say && (showAllBubbles || p === near)).map((p, i) => (
          <div key={'b' + i} className={'bubble' + (p.y <= 1 ? ' below' : '') + (showAllBubbles ? '' : (p.x + p.w / 2) / W > 0.68 ? ' al-r' : (p.x + p.w / 2) / W < 0.32 ? ' al-l' : '')} style={{ left: `${((p.x + p.w / 2) / W) * 100}%`, top: `${((p.y <= 1 ? p.y + p.h : p.y) / H) * 100}%`, maxWidth: showAllBubbles ? `${(Math.max(p.w + 1, 3) / W) * 100}%` : '68%', minWidth: `${(Math.min(p.w + 1, 3) / W) * 100}%` }}>
            <b>{p.name}</b>
            <span>{p.say}</span>
            {p.ref && <small>{p.ref}</small>}
          </div>
        ))}
      </div>
      {stones && (
        <div className="stone-legend" aria-label="열두 기초석">
          {FOUNDATIONS.map((f, i) => (
            <span key={f.name}><i style={{ background: f.band ? `repeating-linear-gradient(0deg, ${f.color} 0 22%, ${f.band} 22% 34%)` : f.color }} />{i + 1}. {f.name}</span>
          ))}
        </div>
      )}
    </div>
  );
}
