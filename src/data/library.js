// 요한계시록 전체 본문 라이브러리 — '오늘의 말씀' 순서 진행에 사용
import { KRV_REVELATION } from './krv-revelation.js';

export const LIB_ORDER = KRV_REVELATION.map(([c, v]) => `REV.${c}.${v}`);
const MAP = new Map(KRV_REVELATION.map(([c, v, t]) => [`REV.${c}.${v}`, { c, v, t }]));

export const inLibrary = (id) => MAP.has(id);
export const chapterLengths = () => {
  const out = {};
  for (const [c, v] of KRV_REVELATION) out[c] = Math.max(out[c] || 0, v);
  return out;
};

// 다음 구절 (22:21 다음은 1:1로 다시 시작)
export function nextLibId(id) {
  const i = LIB_ORDER.indexOf(id);
  return LIB_ORDER[(i + 1) % LIB_ORDER.length];
}

export function libVerse(id) {
  const r = MAP.get(id);
  if (!r) return null;
  return { id, book: '요한계시록', chapter: r.c, verse: r.v, texts: { KRV: r.t }, custom: false, library: true };
}
