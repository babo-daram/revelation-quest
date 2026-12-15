import React from 'react';
import { SPECIES } from '../data/species.js';

// 외부 이미지 없이 SVG로 그리는 캐릭터 — 이미지 파일로 교체하려면 species에 image 필드를 넣고 여기서 <img> 반환
function Face({ cx = 32, cy = 36, dark = '#3a2e39', scale = 1 }) {
  return (
    <g>
      <ellipse cx={cx - 7 * scale} cy={cy} rx={2.6 * scale} ry={3.2 * scale} fill={dark} />
      <ellipse cx={cx + 7 * scale} cy={cy} rx={2.6 * scale} ry={3.2 * scale} fill={dark} />
      <circle cx={cx - 6.2 * scale} cy={cy - 1.2 * scale} r={0.9 * scale} fill="#fff" />
      <circle cx={cx + 7.8 * scale} cy={cy - 1.2 * scale} r={0.9 * scale} fill="#fff" />
      <ellipse cx={cx - 12 * scale} cy={cy + 4 * scale} rx={3 * scale} ry={1.8 * scale} fill="#ff9aa2" opacity=".7" />
      <ellipse cx={cx + 12 * scale} cy={cy + 4 * scale} rx={3 * scale} ry={1.8 * scale} fill="#ff9aa2" opacity=".7" />
      <path d={`M${cx - 3 * scale} ${cy + 4 * scale} q${3 * scale} ${3 * scale} ${6 * scale} 0`} stroke={dark} strokeWidth={1.6 * scale} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Body({ shape, c, c2, top }) {
  const stroke = { stroke: '#3a2e39', strokeWidth: 2, strokeLinejoin: 'round' };
  switch (shape) {
    case 'flame':
      return (<g>
        <path d="M32 6 C40 18 52 26 50 42 C48 54 40 60 32 60 C24 60 16 54 14 42 C12 28 26 22 32 6Z" fill={c} {...stroke} />
        <path d="M32 26 C36 32 42 36 41 45 C40 52 36 55 32 55 C28 55 24 52 23 45 C22 38 29 34 32 26Z" fill={c2} opacity=".8" />
      </g>);
    case 'cloud':
      return (<g>
        <g fill={c} {...stroke}>
          <circle cx="20" cy="38" r="13" /><circle cx="44" cy="38" r="13" /><circle cx="32" cy="28" r="15" /><ellipse cx="32" cy="44" rx="20" ry="12" />
        </g>
        <ellipse cx="32" cy="40" rx="19" ry="13" fill={c} />
        <rect x="21" y="52" width="5" height="7" rx="2" fill="#3a2e39" /><rect x="38" y="52" width="5" height="7" rx="2" fill="#3a2e39" />
      </g>);
    case 'bunny':
      return (<g {...stroke}>
        <ellipse cx="23" cy="16" rx="5" ry="13" fill={c} /><ellipse cx="41" cy="16" rx="5" ry="13" fill={c} />
        <ellipse cx="23" cy="17" rx="2" ry="8" fill={c2} stroke="none" /><ellipse cx="41" cy="17" rx="2" ry="8" fill={c2} stroke="none" />
        <ellipse cx="32" cy="42" rx="20" ry="18" fill={c} />
        <text x="18" y="58" fontSize="8" fill="#7a5c9a" stroke="none" fontWeight="bold">A</text>
        <text x="40" y="58" fontSize="8" fill="#7a5c9a" stroke="none" fontWeight="bold">Ω</text>
      </g>);
    case 'bird':
      return (<g {...stroke}>
        <path d="M30 10 l3 8 l4 -7" fill={c2} />
        <circle cx="32" cy="38" r="20" fill={c} />
        <path d="M48 36 q12 2 10 12 q-8 0 -12 -6Z" fill={c2} />
        <path d="M30 44 l4 4 l4 -4Z" fill="#ff9f43" />
      </g>);
    case 'cat':
      return (<g {...stroke}>
        <path d="M50 50 q12 -2 10 -16" fill="none" stroke="#3a2e39" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="31" r="3.5" fill="#f1c232" /><rect x="59" y="33" width="2" height="6" fill="#f1c232" />
        <path d="M14 26 L18 8 L28 20Z M50 26 L46 8 L36 20Z" fill={c} />
        <ellipse cx="32" cy="38" rx="21" ry="19" fill={c} />
      </g>);
    case 'angel':
      return (<g {...stroke}>
        <ellipse cx="32" cy="8" rx="10" ry="3" fill="none" stroke="#f1c232" strokeWidth="2.5" />
        <path d="M12 34 q-12 -8 -6 -18 q8 4 12 14Z M52 34 q12 -8 6 -18 q-8 4 -12 14Z" fill="#fff" />
        <circle cx="32" cy="36" r="19" fill={c} />
        <path d="M24 18 q8 -6 16 0" fill={c2} />
      </g>);
    case 'fish':
      return (<g {...stroke}>
        <path d="M48 38 L62 26 L60 38 L62 50Z" fill={c} />
        <path d="M24 22 q8 -10 16 0" fill={c} />
        <ellipse cx="30" cy="38" rx="22" ry="16" fill={c} />
        <ellipse cx="34" cy="46" rx="12" ry="5" fill={c2} opacity=".7" stroke="none" />
        <path d="M44 30 q3 8 0 16" fill="none" />
      </g>);
    case 'sprout':
      return (<g {...stroke}>
        <path d="M32 26 L32 14" fill="none" />
        <path d="M32 16 q-14 -12 -20 -2 q10 8 20 2Z" fill="#7ccf6a" />
        <path d="M32 14 q12 -14 20 -4 q-8 10 -20 4Z" fill="#9be38f" />
        <circle cx="32" cy="42" r="19" fill={c} />
        <path d="M18 36 q14 -8 28 0" fill="none" stroke={c2} strokeWidth="2" opacity=".6" />
      </g>);
    case 'turtle':
      return (<g {...stroke}>
        <ellipse cx="14" cy="54" rx="6" ry="4" fill={c2} /><ellipse cx="50" cy="54" rx="6" ry="4" fill={c2} />
        <ellipse cx="32" cy="46" rx="26" ry="15" fill={c} />
        <path d="M20 42 l6 -6 h12 l6 6 l-6 6 h-12Z" fill="none" stroke={c2} strokeWidth="2" />
        <circle cx="32" cy="28" r="14" fill="#f6e3b0" />
      </g>);
    case 'owl':
      return (<g {...stroke}>
        <path d="M14 22 L18 8 L26 18Z M50 22 L46 8 L38 18Z" fill={c} />
        <ellipse cx="32" cy="40" rx="21" ry="22" fill={c} />
        <ellipse cx="32" cy="48" rx="12" ry="11" fill={c2} opacity=".8" />
        <path d="M11 40 q-4 10 4 16 M53 40 q4 10 -4 16" fill="none" />
        <path d="M30 41 l2 3 l2 -3Z" fill="#ff9f43" />
      </g>);
    case 'fox':
      return (<g {...stroke}>
        <path d="M50 52 q16 -4 12 -20 q-8 2 -12 10Z" fill={c} /><path d="M62 32 q-4 0 -6 4 q4 1 6 -4Z" fill="#fff" />
        <path d="M12 28 L14 6 L28 20Z M52 28 L50 6 L36 20Z" fill={c} />
        <path d="M16 24 L16 12 L24 20Z M48 24 L48 12 L40 20Z" fill="#fff" stroke="none" opacity=".8" />
        <ellipse cx="32" cy="40" rx="21" ry="19" fill={c} />
        <path d="M20 44 q12 14 24 0 q-12 4 -24 0Z" fill="#fff" stroke="none" />
      </g>);
    case 'jelly':
      return (<g {...stroke}>
        <path d="M10 56 Q8 18 32 16 Q56 18 54 56 q-5 -4 -11 0 q-5 -4 -11 0 q-5 -4 -11 0 q-5 -4 -11 0Z" fill={c} />
        <ellipse cx="22" cy="26" rx="5" ry="3" fill="#fff" stroke="none" opacity=".7" />
      </g>);
    case 'golem':
      return (<g {...stroke}>
        {top
          ? <text x="32" y="11" fontSize="15" textAnchor="middle" stroke="none">{top}</text>
          : <><rect x="29" y="2" width="6" height="10" fill="#fff6e0" /><path d="M32 -4 q4 4 0 7 q-4 -3 0 -7Z" fill="#ffb347" /></>}
        <rect x="10" y="12" width="44" height="46" rx="10" fill={c} />
        <rect x="4" y="30" width="8" height="18" rx="3" fill={c} /><rect x="52" y="30" width="8" height="18" rx="3" fill={c} />
        <path d="M16 22 l6 4 M44 50 l6 -3" stroke="#8d6748" />
      </g>);
    default:
      return <circle cx="32" cy="36" r="20" fill={c} {...stroke} />;
  }
}

export default function Sprite({ speciesId, stage = 0, size = 72, silhouette = false, anim = 'bob', flip = false }) {
  const sp = SPECIES[speciesId];
  if (!sp) return null;
  const c = silhouette ? '#b9b2c4' : sp.colors[Math.min(stage, sp.colors.length - 1)];
  const c2 = silhouette ? '#a59db3' : '#fffbe6';
  const FACE = { golem: [32, 32, 1], cloud: [32, 36, 1], flame: [32, 42, 1], fish: [26, 37, 0.9], sprout: [32, 44, 1], turtle: [32, 30, 0.75], owl: [32, 36, 1], fox: [32, 38, 1], jelly: [32, 38, 1] };
  const face = FACE[sp.shape] || [32, 38, 1];
  return (
    <svg viewBox="-6 -8 76 76" width={size} height={size} className={`sprite ${anim}`} style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-label={silhouette ? '미발견 캐릭터' : sp.names[stage]}>
      <ellipse cx="32" cy="64" rx="18" ry="3.5" fill="#000" opacity=".12" />
      <Body shape={sp.shape} c={c} c2={c2} top={silhouette ? null : sp.top} />
      {!silhouette && <Face cx={face[0]} cy={face[1]} scale={face[2]} />}
      {silhouette && <text x="32" y="44" textAnchor="middle" fontSize="20" fill="#fff">?</text>}
      {!silhouette && stage >= 1 && (
        <g fill="#fff59d" stroke="#e6b800" strokeWidth="1">
          <path d="M6 10 l2 4 l4 1 l-4 1 l-2 4 l-2 -4 l-4 -1 l4 -1Z" />
          <path d="M58 52 l1.5 3 l3 1 l-3 1 l-1.5 3 l-1.5 -3 l-3 -1 l3 -1Z" />
        </g>
      )}
      {!silhouette && stage >= 2 && (
        <path d="M22 4 l4 6 l6 -8 l6 8 l4 -6 l-2 10 h-16Z" fill="#ffd700" stroke="#b8860b" strokeWidth="1.2" />
      )}
    </svg>
  );
}
