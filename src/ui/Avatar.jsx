import React, { useMemo } from 'react';
import { SKIN, HAIR_COLORS, CLOTH_COLORS, BOTTOM_COLORS, SHOE_COLORS, DEFAULT_AVATAR } from '../data/avatar.js';

// 16×22 도트 캐릭터를 픽셀 단위로 조립 → 자동 외곽선 → SVG 사각형으로 출력
const W = 16, H = 22;
const OUTLINE = '#3a2e39';

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function composeAvatar(avIn) {
  const av = { ...DEFAULT_AVATAR, ...avIn };
  const g = new Map();
  const px = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g.set(x + ',' + y, c); };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, c); };
  const skin = av.skinHex || SKIN[av.skin] || SKIN[0];
  const hair = av.hairHex || HAIR_COLORS[av.hairColor]?.c || HAIR_COLORS[0].c;
  const top = av.topHex || CLOTH_COLORS[av.topColor] || CLOTH_COLORS[0];
  const bot = BOTTOM_COLORS[av.bottomColor] || BOTTOM_COLORS[0];
  const shoe = SHOE_COLORS[av.shoes] || SHOE_COLORS[0];

  // 1. 뒷머리
  if (av.hair === 'long') rect(3, 4, 12, 13, shade(hair, -0.15));
  if (av.hair === 'bob') rect(3, 4, 12, 9, shade(hair, -0.15));
  if (av.hair === 'curly') rect(3, 3, 12, 8, shade(hair, -0.15));
  if (av.hair === 'ponytail') { rect(12, 4, 13, 9, shade(hair, -0.15)); px(13, 10, shade(hair, -0.15)); }

  // 2. 하의 + 신발 (긴 겉옷이면 다리를 덮음)
  const robe = av.top === 'robe';
  if (robe) { rect(4, 17, 11, 19, top); rect(4, 19, 11, 19, shade(top, -0.12)); }
  else if (av.bottom === 'pants') { rect(5, 17, 7, 19, bot); rect(8, 17, 10, 19, bot); px(7, 19, shade(bot, -0.3)); px(8, 19, shade(bot, -0.3)); }
  else if (av.bottom === 'shorts') { rect(5, 17, 10, 18, bot); rect(5, 19, 6, 19, skin); rect(9, 19, 10, 19, skin); }
  else if (av.bottom === 'skirt') { rect(4, 17, 11, 18, bot); rect(4, 18, 11, 18, shade(bot, -0.15)); rect(5, 19, 6, 19, skin); rect(9, 19, 10, 19, skin); }
  rect(4, 20, 6, 20, shoe); rect(9, 20, 11, 20, shoe);
  if (av.bottom === 'pants' && !robe) { rect(4, 20, 7, 20, shoe); rect(8, 20, 11, 20, shoe); }

  // 3. 상의 + 팔
  const shirt = av.top === 'vest' ? '#fdfaf2' : top;
  rect(4, 11, 11, 16, shirt);
  const longSleeve = av.top === 'hoodie' || robe;
  for (const x of [3, 12]) {
    rect(x, 12, x, 13, shirt);
    rect(x, 14, x, 15, longSleeve ? shirt : skin);
    px(x, 16, skin);
  }
  rect(4, 16, 11, 16, shade(shirt, -0.2)); // 밑단
  if (av.top === 'overalls') {
    rect(5, 13, 10, 16, bot); rect(5, 11, 5, 12, bot); rect(10, 11, 10, 12, bot);
    px(5, 13, '#f1c232'); px(10, 13, '#f1c232'); rect(7, 14, 8, 15, shade(bot, -0.2));
  }
  if (av.top === 'vest') { rect(4, 11, 5, 16, top); rect(10, 11, 11, 16, top); px(6, 14, shade(top, -0.3)); }
  if (av.top === 'hoodie') { rect(5, 11, 10, 11, shade(top, -0.2)); px(6, 12, '#fdfaf2'); px(9, 12, '#fdfaf2'); px(6, 13, '#fdfaf2'); px(9, 13, '#fdfaf2'); rect(6, 15, 9, 15, shade(top, -0.12)); }
  if (robe) { rect(4, 16, 11, 16, top); px(7, 13, shade(top, -0.08)); px(8, 15, shade(top, -0.08)); }
  if (av.sash) rect(4, 12, 11, 12, '#f1c232'); // 가슴의 금띠
  if (av.top !== 'hoodie') rect(7, 11, 8, 11, skin); // 목

  // 4. 얼굴
  rect(4, 3, 11, 10, skin);
  for (const [x, y] of [[4, 3], [11, 3], [4, 10], [11, 10]]) g.delete(x + ',' + y);
  rect(3, 6, 3, 7, skin); rect(12, 6, 12, 7, skin);
  if (!av.noFace) {
    rect(6, 6, 6, 7, av.closedEyes ? shade(skin, -0.35) : '#2b2230'); rect(9, 6, 9, 7, av.closedEyes ? shade(skin, -0.35) : '#2b2230');
    if (av.closedEyes) { g.delete('6,6'); g.delete('9,6'); }
    px(5, 8, '#ff9aa2'); px(10, 8, '#ff9aa2');
    rect(7, 9, 8, 9, shade(skin, -0.3));
  }

  // 5. 앞머리
  const hl = shade(hair, 0.25);
  const topHair = () => { rect(5, 1, 10, 1, hair); rect(4, 2, 11, 4, hair); px(6, 2, hl); px(7, 2, hl); };
  switch (av.hair) {
    case 'short': topHair(); px(4, 5, hair); px(5, 5, hair); px(10, 5, hair); px(11, 5, hair); px(11, 6, hair); break;
    case 'long': topHair(); rect(4, 5, 4, 9, hair); rect(11, 5, 11, 9, hair); px(5, 5, hair); break;
    case 'ponytail': topHair(); px(4, 5, hair); px(11, 5, hair); px(10, 5, hair); break;
    case 'bob': topHair(); rect(4, 5, 4, 8, hair); rect(11, 5, 11, 8, hair); rect(3, 4, 3, 9, hair); rect(12, 4, 12, 9, hair); break;
    case 'curly': topHair(); px(5, 0, hair); px(7, 0, hair); px(9, 0, hair); rect(3, 3, 3, 7, hair); rect(12, 3, 12, 7, hair); px(4, 5, hair); px(6, 5, hair); px(9, 5, hair); px(11, 5, hair); break;
    case 'spiky': rect(4, 1, 11, 1, hair); px(5, 0, hair); px(8, 0, hair); px(10, 0, hair); rect(4, 2, 11, 4, hair); px(6, 2, hl); px(5, 5, hair); px(7, 5, hair); px(9, 5, hair); px(11, 5, hair); px(4, 5, hair); break;
    case 'buns': topHair(); rect(2, 1, 3, 3, hair); rect(12, 1, 13, 3, hair); px(2, 1, hl); px(12, 1, hl); px(4, 5, hair); px(11, 5, hair); break;
    default: topHair();
  }

  // 6. 액세서리
  switch (av.acc) {
    case 'ribbon': rect(11, 1, 13, 2, '#ff6f91'); px(12, 1, '#d94f73'); px(12, 2, '#d94f73'); break;
    case 'glasses': rect(5, 6, 7, 7, '#dff1ff'); rect(8, 6, 10, 7, '#dff1ff'); rect(6, 6, 6, 7, '#2b2230'); rect(9, 6, 9, 7, '#2b2230'); rect(5, 5, 10, 5, OUTLINE); break;
    case 'strawhat': rect(5, 0, 10, 2, '#f0d27a'); rect(4, 2, 11, 2, '#f0d27a'); rect(4, 3, 11, 3, '#c0392b'); rect(1, 4, 14, 4, '#e8c46a'); rect(2, 5, 3, 5, shade('#e8c46a', -0.15)); rect(12, 5, 13, 5, shade('#e8c46a', -0.15)); break;
    case 'cap': rect(4, 1, 11, 3, '#d9534f'); px(7, 1, '#f08080'); rect(9, 4, 13, 4, shade('#d9534f', -0.25)); px(7, 2, '#fdfaf2'); break;
    case 'flower': px(11, 2, '#f1c232'); px(10, 2, '#ff8fab'); px(12, 2, '#ff8fab'); px(11, 1, '#ff8fab'); px(11, 3, '#ff8fab'); break;
    case 'leafcrown': for (let x = 3; x <= 12; x++) px(x, 2, x % 2 ? '#6cc36c' : '#3e8e41'); px(4, 1, '#6cc36c'); px(7, 1, '#6cc36c'); px(10, 1, '#6cc36c'); break;
    case 'crown': rect(5, 1, 10, 2, '#f1c232'); px(5, 0, '#f1c232'); px(7, 0, '#ffd86b'); px(8, 0, '#ffd86b'); px(10, 0, '#f1c232'); px(7, 2, '#e86a6a'); break;
    case 'scarf': rect(4, 11, 11, 12, '#e86a6a'); rect(10, 13, 11, 14, '#e86a6a'); px(5, 11, '#f5a3a3'); px(9, 12, '#c94c4c'); break;
    default: break;
  }

  // 7. 자동 외곽선
  const out = new Map(g);
  for (const k of g.keys()) {
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nk = (x + dx) + ',' + (y + dy);
      if (!g.has(nk)) out.set(nk, av.outline || OUTLINE);
    }
  }
  // 가로 줄 단위로 합쳐 사각형 수 줄이기
  const rows = {};
  for (const [k, c] of out) { const [x, y] = k.split(',').map(Number); (rows[y] ||= []).push([x, c]); }
  const rects = [];
  for (const [y, cells] of Object.entries(rows)) {
    cells.sort((a, b) => a[0] - b[0]);
    let start = cells[0], len = 1;
    for (let i = 1; i <= cells.length; i++) {
      const cur = cells[i];
      if (cur && cur[1] === start[1] && cur[0] === start[0] + len) { len++; continue; }
      rects.push({ x: start[0], y: +y, w: len, c: start[1] });
      start = cur; len = 1;
    }
  }
  return rects;
}

export default function Avatar({ avatar, size = 64, anim = 'none', flip = false, title }) {
  const rects = useMemo(() => composeAvatar(avatar), [JSON.stringify(avatar)]);
  return (
    <svg viewBox="-1.5 -1.5 19 25" width={size === 'fill' ? '100%' : size * (19 / 25)} height={size === 'fill' ? '100%' : size} shapeRendering="crispEdges"
      className={'avatar-svg ' + anim} style={{ transform: flip ? 'scaleX(-1)' : undefined }} role="img" aria-label={title || '내 캐릭터'}>
      <ellipse cx="8" cy="21.6" rx="6" ry="1.2" fill="#000" opacity=".15" shapeRendering="auto" />
      {rects.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={1.02} fill={r.c} />)}
    </svg>
  );
}
