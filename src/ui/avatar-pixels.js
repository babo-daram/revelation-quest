// 16×22 도트 캐릭터 조립 (React 없이 순수 함수 → 테스트 가능)
// 순서: 뒷머리 → 하의·신발 → 상의·팔 → 얼굴(눈·입) → 앞머리 → 액세서리 → 자동 외곽선
import { SKIN, HAIR_COLORS, CLOTH_COLORS, BOTTOM_COLORS, SHOE_COLORS, DEFAULT_AVATAR } from '../data/avatar.js';

const W = 16, H = 22;
const OUTLINE = '#3a2e39';
const DARK = '#2b2230';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function composeAvatar(avIn) {
  const av = { ...DEFAULT_AVATAR, ...avIn };
  const g = new Map();
  const px = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g.set(x + ',' + y, c); };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px(x, y, c); };
  const del = (x, y) => g.delete(x + ',' + y);
  const skin = av.skinHex || SKIN[av.skin] || SKIN[0];
  const hair = av.hairHex || HAIR_COLORS[av.hairColor]?.c || HAIR_COLORS[0].c;
  const hairD = shade(hair, -0.15), hairL = shade(hair, 0.25);
  const top = av.topHex || CLOTH_COLORS[av.topColor] || CLOTH_COLORS[0];
  const bot = BOTTOM_COLORS[av.bottomColor] || BOTTOM_COLORS[0];
  const shoe = SHOE_COLORS[av.shoes] || SHOE_COLORS[0];
  const TIE = '#ff6f91';

  // 1. 뒷머리 (몸 뒤로 내려오는 머리)
  switch (av.hair) {
    case 'long': rect(3, 4, 12, 13, hairD); break;
    case 'bob': rect(3, 4, 12, 9, hairD); break;
    case 'curly': rect(3, 3, 12, 8, hairD); break;
    case 'ponytail': rect(12, 4, 13, 9, hairD); px(13, 10, hairD); break;
    case 'twinlong': rect(2, 4, 3, 15, hairD); rect(12, 4, 13, 15, hairD); px(2, 16, hairD); px(13, 16, hairD); break;
    case 'braid': rect(3, 4, 12, 8, hairD); for (let y = 8; y <= 15; y++) { px(12, y, y % 2 ? hair : hairD); px(13, y, y % 2 ? hairD : hair); } break;
    case 'twinbraids': for (let y = 6; y <= 15; y++) { px(2, y, y % 2 ? hair : hairD); px(3, y, y % 2 ? hairD : hair); px(12, y, y % 2 ? hairD : hair); px(13, y, y % 2 ? hair : hairD); } break;
    case 'sidepony': rect(2, 4, 3, 11, hairD); px(2, 12, hairD); break;
    case 'wavy': rect(3, 4, 12, 14, hairD); for (let y = 5; y <= 14; y += 2) { px(2, y, hairD); px(13, y + 1, hairD); } break;
    default: break;
  }

  // 2. 하의 + 신발 (긴 겉옷·원피스는 다리를 덮음)
  const robe = av.top === 'robe';
  const B = av.bottom;
  if (robe) { rect(4, 17, 11, 19, top); rect(4, 19, 11, 19, shade(top, -0.12)); }
  else if (['pants', 'cargo', 'jogger', 'rolled'].includes(B)) {
    rect(5, 17, 7, 19, bot); rect(8, 17, 10, 19, bot); px(7, 19, shade(bot, -0.3)); px(8, 19, shade(bot, -0.3));
    if (B === 'cargo') { rect(5, 18, 5, 18, shade(bot, -0.25)); rect(10, 18, 10, 18, shade(bot, -0.25)); }
    if (B === 'jogger') { rect(5, 19, 7, 19, shade(bot, 0.3)); rect(8, 19, 10, 19, shade(bot, 0.3)); }
    if (B === 'rolled') { rect(5, 19, 6, 19, shade(bot, 0.35)); rect(9, 19, 10, 19, shade(bot, 0.35)); px(7, 19, skin); px(8, 19, skin); }
  }
  else if (B === 'shorts') { rect(5, 17, 10, 18, bot); rect(5, 19, 6, 19, skin); rect(9, 19, 10, 19, skin); }
  else if (B === 'skirt' || B === 'pleated' || B === 'checkskirt') {
    rect(4, 17, 11, 18, bot); rect(4, 18, 11, 18, shade(bot, -0.15)); rect(5, 19, 6, 19, skin); rect(9, 19, 10, 19, skin);
    if (B === 'pleated') for (const x of [5, 7, 9]) rect(x, 17, x, 18, shade(bot, -0.25));
    if (B === 'checkskirt') for (let x = 4; x <= 11; x++) for (const y of [17, 18]) if ((x + y) % 2) px(x, y, shade(bot, 0.35));
  }
  else if (B === 'longskirt') { rect(4, 17, 11, 19, bot); rect(4, 19, 11, 19, shade(bot, -0.15)); px(6, 18, shade(bot, -0.2)); px(9, 18, shade(bot, -0.2)); }
  const pantsLike = !robe && ['pants', 'cargo', 'jogger', 'rolled'].includes(B);
  if (pantsLike) { rect(4, 20, 7, 20, shoe); rect(8, 20, 11, 20, shoe); }
  else { rect(4, 20, 6, 20, shoe); rect(9, 20, 11, 20, shoe); }

  // 3. 상의 + 팔
  const T = av.top;
  const shirt = T === 'vest' || T === 'jacket' ? '#fdfaf2' : top;
  rect(4, 11, 11, 16, shirt);
  const longSleeve = ['hoodie', 'sweater', 'jacket', 'robe'].includes(T);
  for (const x of [3, 12]) {
    rect(x, 12, x, 13, T === 'jacket' ? top : shirt);
    rect(x, 14, x, 15, longSleeve ? (T === 'jacket' ? top : shirt) : skin);
    px(x, 16, skin);
  }
  rect(4, 16, 11, 16, shade(shirt, -0.2)); // 밑단
  if (T === 'overalls') {
    rect(5, 13, 10, 16, bot); rect(5, 11, 5, 12, bot); rect(10, 11, 10, 12, bot);
    px(5, 13, '#f1c232'); px(10, 13, '#f1c232'); rect(7, 14, 8, 15, shade(bot, -0.2));
  }
  if (T === 'vest') { rect(4, 11, 5, 16, top); rect(10, 11, 11, 16, top); px(6, 14, shade(top, -0.3)); }
  if (T === 'hoodie') { rect(5, 11, 10, 11, shade(top, -0.2)); px(6, 12, '#fdfaf2'); px(9, 12, '#fdfaf2'); px(6, 13, '#fdfaf2'); px(9, 13, '#fdfaf2'); rect(6, 15, 9, 15, shade(top, -0.12)); }
  if (T === 'sweater') { for (let x = 4; x <= 11; x++) { if (x % 2) px(x, 13, shade(top, 0.4)); else px(x, 14, shade(top, 0.4)); } rect(6, 11, 9, 11, shade(top, -0.2)); }
  if (T === 'stripe') {
    const n = parseInt(top.slice(1), 16), lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    const st = lum > 200 ? shade(top, -0.45) : '#fdfaf2'; // 밝은 옷이면 진한 줄무늬
    rect(4, 12, 11, 12, st); rect(4, 14, 11, 14, st); px(3, 12, st); px(12, 12, st);
  }
  if (T === 'jacket') { rect(4, 11, 5, 16, top); rect(10, 11, 11, 16, top); px(6, 11, top); px(9, 11, top); px(5, 14, '#f1c232'); }
  if (T === 'apron') { rect(5, 12, 10, 16, '#fffaf0'); px(6, 11, '#fffaf0'); px(9, 11, '#fffaf0'); rect(6, 14, 9, 14, shade('#fffaf0', -0.12)); px(7, 15, '#ff8fab'); }
  if (T === 'dress') { // 원피스: 치마까지 이어짐
    rect(4, 17, 11, 18, top); rect(3, 18, 12, 18, shade(top, -0.15)); rect(5, 19, 6, 19, skin); rect(9, 19, 10, 19, skin);
    del(7, 19); del(8, 19); del(4, 19); del(11, 19);
    rect(4, 16, 11, 16, shade(top, -0.25)); px(7, 12, '#fdfaf2'); px(8, 12, '#fdfaf2');
  }
  if (robe) { rect(4, 16, 11, 16, top); px(7, 13, shade(top, -0.08)); px(8, 15, shade(top, -0.08)); }
  if (av.sash) rect(4, 12, 11, 12, '#f1c232'); // 가슴의 금띠
  if (T !== 'hoodie') rect(7, 11, 8, 11, skin); // 목

  // 4. 얼굴
  rect(4, 3, 11, 10, skin);
  for (const [x, y] of [[4, 3], [11, 3], [4, 10], [11, 10]]) del(x, y);
  rect(3, 6, 3, 7, skin); rect(12, 6, 12, 7, skin);
  if (!av.noFace) {
    const shut = shade(skin, -0.4);
    const arc = (x0) => { px(x0, 7, DARK); px(x0 + 1, 6, DARK); px(x0 + 2, 7, DARK); }; // ^ 모양
    switch (av.closedEyes ? 'closed' : av.eyes) {
      case 'closed': px(6, 7, shut); px(9, 7, shut); break;
      case 'round': rect(5, 6, 6, 7, DARK); px(5, 6, '#fff'); rect(9, 6, 10, 7, DARK); px(9, 6, '#fff'); break;
      case 'sparkle': rect(5, 6, 6, 7, '#6a4fc4'); px(5, 6, '#fff'); px(6, 7, '#3a2a7a'); rect(9, 6, 10, 7, '#6a4fc4'); px(9, 6, '#fff'); px(10, 7, '#3a2a7a'); break;
      case 'smile': arc(5); arc(8); break;
      case 'sleepy': rect(5, 7, 6, 7, DARK); rect(9, 7, 10, 7, DARK); break;
      case 'wink': rect(6, 6, 6, 7, DARK); arc(8); break;
      case 'lashes': rect(6, 6, 6, 7, DARK); rect(9, 6, 9, 7, DARK); px(5, 6, DARK); px(10, 6, DARK); break;
      default: rect(6, 6, 6, 7, DARK); rect(9, 6, 9, 7, DARK); // dot
    }
    px(5, 8, '#ff9aa2'); px(10, 8, '#ff9aa2');
    const lip = shade(skin, -0.3), red = '#a8323e';
    switch (av.mouth) {
      case 'grin': rect(6, 9, 9, 9, red); px(7, 9, '#fff'); px(8, 9, '#fff'); break;
      case 'wide': px(6, 9, lip); px(7, 10, lip); px(8, 10, lip); px(9, 9, lip); break;
      case 'o': rect(7, 9, 8, 9, red); break;
      case 'flat': rect(6, 9, 9, 9, shade(skin, -0.45)); break;
      case 'tongue': rect(7, 9, 8, 9, lip); px(8, 10, '#ff7a8a'); break;
      case 'smirk': px(7, 9, lip); px(8, 9, lip); px(9, 8, lip); break;
      default: rect(7, 9, 8, 9, lip); // smile
    }
  }

  // 5. 앞머리
  const topHair = () => { rect(5, 1, 10, 1, hair); rect(4, 2, 11, 4, hair); px(6, 2, hairL); px(7, 2, hairL); };
  switch (av.hair) {
    case 'short': topHair(); px(4, 5, hair); px(5, 5, hair); px(10, 5, hair); px(11, 5, hair); px(11, 6, hair); break;
    case 'long': topHair(); rect(4, 5, 4, 9, hair); rect(11, 5, 11, 9, hair); px(5, 5, hair); break;
    case 'ponytail': topHair(); px(4, 5, hair); px(11, 5, hair); px(10, 5, hair); break;
    case 'bob': topHair(); rect(4, 5, 4, 8, hair); rect(11, 5, 11, 8, hair); rect(3, 4, 3, 9, hair); rect(12, 4, 12, 9, hair); break;
    case 'curly': topHair(); px(5, 0, hair); px(7, 0, hair); px(9, 0, hair); rect(3, 3, 3, 7, hair); rect(12, 3, 12, 7, hair); px(4, 5, hair); px(6, 5, hair); px(9, 5, hair); px(11, 5, hair); break;
    case 'spiky': rect(4, 1, 11, 1, hair); px(5, 0, hair); px(8, 0, hair); px(10, 0, hair); rect(4, 2, 11, 4, hair); px(6, 2, hairL); px(5, 5, hair); px(7, 5, hair); px(9, 5, hair); px(11, 5, hair); px(4, 5, hair); break;
    case 'buns': topHair(); rect(2, 1, 3, 3, hair); rect(12, 1, 13, 3, hair); px(2, 1, hairL); px(12, 1, hairL); px(4, 5, hair); px(11, 5, hair); break;
    case 'twinlong': topHair(); px(4, 5, hair); px(11, 5, hair); px(2, 5, TIE); px(3, 5, TIE); px(12, 5, TIE); px(13, 5, TIE); break;
    case 'braid': topHair(); rect(4, 5, 4, 7, hair); px(11, 5, hair); px(12, 15, TIE); px(13, 15, TIE); break;
    case 'twinbraids': topHair(); px(4, 5, hair); px(11, 5, hair); px(2, 15, TIE); px(3, 15, TIE); px(12, 15, TIE); px(13, 15, TIE); rect(2, 5, 3, 5, hair); rect(12, 5, 13, 5, hair); break;
    case 'topbun': topHair(); rect(6, 0, 9, 0, hair); px(7, 0, hairL); px(5, 0, hairD); px(10, 0, hairD); px(4, 5, hair); px(11, 5, hair); px(5, 5, hair); break;
    case 'sidepony': topHair(); rect(4, 5, 5, 5, hair); px(11, 5, hair); px(3, 4, TIE); px(2, 4, hair); break;
    case 'wavy': topHair(); rect(4, 5, 4, 10, hair); rect(11, 5, 11, 10, hair); px(3, 6, hair); px(12, 7, hair); px(5, 5, hair); px(10, 5, hair); break;
    default: topHair();
  }

  // 6. 액세서리
  switch (av.acc) {
    case 'ribbon': rect(11, 1, 13, 2, '#ff6f91'); px(12, 1, '#d94f73'); px(12, 2, '#d94f73'); break;
    case 'glasses': rect(5, 6, 7, 7, '#dff1ff'); rect(8, 6, 10, 7, '#dff1ff'); rect(6, 6, 6, 7, DARK); rect(9, 6, 9, 7, DARK); rect(5, 5, 10, 5, OUTLINE); break;
    case 'strawhat': rect(5, 0, 10, 2, '#f0d27a'); rect(4, 2, 11, 2, '#f0d27a'); rect(4, 3, 11, 3, '#c0392b'); rect(1, 4, 14, 4, '#e8c46a'); rect(2, 5, 3, 5, shade('#e8c46a', -0.15)); rect(12, 5, 13, 5, shade('#e8c46a', -0.15)); break;
    case 'cap': rect(4, 1, 11, 3, '#d9534f'); px(7, 1, '#f08080'); rect(9, 4, 13, 4, shade('#d9534f', -0.25)); px(7, 2, '#fdfaf2'); break;
    case 'flower': px(11, 2, '#f1c232'); px(10, 2, '#ff8fab'); px(12, 2, '#ff8fab'); px(11, 1, '#ff8fab'); px(11, 3, '#ff8fab'); break;
    case 'leafcrown': for (let x = 3; x <= 12; x++) px(x, 2, x % 2 ? '#6cc36c' : '#3e8e41'); px(4, 1, '#6cc36c'); px(7, 1, '#6cc36c'); px(10, 1, '#6cc36c'); break;
    case 'scarf': rect(4, 11, 11, 12, '#e86a6a'); rect(10, 13, 11, 14, '#e86a6a'); px(5, 11, '#f5a3a3'); px(9, 12, '#c94c4c'); break;
    case 'crown': rect(5, 1, 10, 2, '#f1c232'); px(5, 0, '#f1c232'); px(7, 0, '#ffd86b'); px(8, 0, '#ffd86b'); px(10, 0, '#f1c232'); px(7, 2, '#e86a6a'); break;
    case 'headband': rect(4, 3, 11, 3, '#ff8fab'); px(11, 2, '#ff8fab'); px(12, 2, '#ffb3c7'); break;
    case 'beanie': rect(4, 1, 11, 3, '#5b7fd6'); rect(4, 4, 11, 4, '#a9bdf0'); rect(7, 0, 8, 0, '#ffffff'); px(6, 2, '#7d98e0'); px(9, 2, '#7d98e0'); break;
    case 'bowtie': px(6, 11, '#d9534f'); px(9, 11, '#d9534f'); px(5, 11, '#d9534f'); px(10, 11, '#d9534f'); px(7, 11, '#a83232'); px(8, 11, '#a83232'); break;
    case 'cross': px(7, 12, '#f1c232'); px(7, 13, '#f1c232'); px(7, 14, '#f1c232'); px(6, 13, '#f1c232'); px(8, 13, '#f1c232'); px(6, 11, '#d6b25a'); px(8, 11, '#d6b25a'); break;
    case 'starclip': px(11, 2, '#ffd23f'); px(10, 2, '#ffd23f'); px(12, 2, '#ffd23f'); px(11, 1, '#ffd23f'); px(11, 3, '#ffe98a'); break;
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
