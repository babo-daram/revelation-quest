// 캐릭터(종) 데이터 — 모두 게임을 위해 창작한 캐릭터입니다. (성경 등장 인물/존재가 아님)
// grade: common(일반) / uncommon(고급) / rare(희귀) / special(특별) / boss(보스)
// captureMission: 포획 시 출제 유형 (등급이 높을수록 어려움)

import { WORLD_WILD, WORLD_BOSSES } from './species-world.js';

export const GRADES = {
  common: { label: '일반', color: '#8bc48a', captureMission: 'wordpick', weight: 50 },
  uncommon: { label: '고급', color: '#6fa8dc', captureMission: 'blank', weight: 35 },
  rare: { label: '희귀', color: '#c27ba0', captureMission: 'order', weight: 15 },
  special: { label: '특별', color: '#f1c232', captureMission: 'wordpick', weight: 0 },
  boss: { label: '보스', color: '#e06666', captureMission: null, weight: 0 },
};

export const ELEMENTS = {
  light: { label: '빛', icon: '✨' },
  sky: { label: '하늘', icon: '☁️' },
  word: { label: '말씀', icon: '📜' },
  star: { label: '별', icon: '⭐' },
  key: { label: '열쇠', icon: '🗝️' },
  water: { label: '물', icon: '💧' },
  flower: { label: '꽃', icon: '🌸' },
  sound: { label: '노래', icon: '🎵' },
  gem: { label: '보석', icon: '💎' },
};

export const SPECIES = {
  lumi: {
    id: 'lumi', region: 1, grade: 'common', element: 'light', shape: 'flame',
    names: ['루미', '루미나', '루미에르'], colors: ['#ffcf6b', '#ffb347', '#ff8c42'],
    verseId: 'REV.1.12', baseHp: 40, baseAtk: 9,
    desc: '작은 촛불에서 태어난 정령. 어두운 곳을 보면 몸이 더 밝게 빛난다.',
  },
  mongle: {
    id: 'mongle', region: 1, grade: 'common', element: 'sky', shape: 'cloud',
    names: ['뭉글', '뭉게뭉글', '하늘뭉글'], colors: ['#e8f1ff', '#cfe2ff', '#b4d0ff'],
    verseId: 'REV.1.7', baseHp: 48, baseAtk: 7,
    desc: '구름처럼 폭신한 아기 양. 하늘을 올려다보는 것을 좋아한다.',
  },
  alo: {
    id: 'alo', region: 1, grade: 'uncommon', element: 'word', shape: 'bunny',
    names: ['알오', '알파토', '오메가토'], colors: ['#f4e1ff', '#e3c1ff', '#c99bff'],
    verseId: 'REV.1.8', baseHp: 44, baseAtk: 11,
    desc: '귀에 A와 Ω 무늬가 있는 토끼. 처음과 끝을 함께 기억하는 연습을 한다.',
  },
  stella: {
    id: 'stella', region: 1, grade: 'uncommon', element: 'star', shape: 'bird',
    names: ['스텔라', '스텔리아', '세븐스타'], colors: ['#fff3a8', '#ffe066', '#ffd23f'],
    verseId: 'REV.1.20', baseHp: 42, baseAtk: 12,
    desc: '일곱 개의 반짝이는 깃털을 모으는 별빛 아기새.',
  },
  keykey: {
    id: 'keykey', region: 1, grade: 'rare', element: 'key', shape: 'cat',
    names: ['키키', '키키루', '키키로드'], colors: ['#d9f2e6', '#a8e6cf', '#6fd3a8'],
    verseId: 'REV.1.18', baseHp: 52, baseAtk: 13,
    desc: '꼬리 끝이 작은 열쇠 모양인 고양이. 잠긴 문을 보면 궁금해서 못 참는다.',
  },
  popo: {
    id: 'popo', region: 0, grade: 'special', element: 'light', shape: 'angel',
    names: ['포포', '포포엘', '포포리엘'], colors: ['#ffffff', '#fff6e0', '#ffe9b8'],
    verseId: 'REV.1.3', baseHp: 50, baseAtk: 12,
    desc: '꾸준히 말씀을 읽는 모험가에게만 찾아오는 아기 천사. (업적 보상 전용)',
  },
  candleguard: {
    id: 'candleguard', region: 1, grade: 'boss', element: 'light', shape: 'golem',
    names: ['촛대지기 골렘'], colors: ['#d4a373'],
    verseId: 'REV.1.20', baseHp: 160, baseAtk: 11,
    desc: '일곱 촛대의 숲을 지키는 오래된 돌 골렘. 말씀을 정확히 기억하는 자에게 길을 연다.',
  },
};

// ── 2~22장 캐릭터를 SPECIES에 추가 ──
function tint(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((v) => v.toString(16).padStart(2, '0')).join('');
}
const BASE_STATS = { common: [42, 9], uncommon: [45, 11], rare: [52, 13] };
for (const [id, region, grade, element, shape, names, color, ref, desc] of WORLD_WILD) {
  const [c, v] = ref.split(':');
  const [hp, atk] = BASE_STATS[grade];
  SPECIES[id] = {
    id, region, grade, element, shape, names, desc,
    colors: [color, tint(color, -0.12), tint(color, -0.25)],
    verseId: `REV.${c}.${v}`, baseHp: hp + (region % 3) * 2, baseAtk: atk + (region % 2),
  };
}
for (const [id, region, name, color, top, ref, desc] of WORLD_BOSSES) {
  const [c, v] = ref.split(':');
  SPECIES[id] = {
    id, region, grade: 'boss', element: 'light', shape: 'golem', top, names: [name], colors: [color], desc,
    verseId: `REV.${c}.${v}`, baseHp: 150 + region * 4, baseAtk: 10 + Math.round(region * 0.3),
  };
}

export const COLLECTIBLE_IDS = Object.values(SPECIES)
  .filter((s) => s.grade !== 'boss')
  .map((s) => s.id);

export const MAX_LEVEL = 30;

// 레벨/진화 단계에 따른 능력치
export function statsOf(speciesId, level, stage = 0) {
  const s = SPECIES[speciesId];
  const mult = 1 + stage * 0.25;
  return {
    maxHp: Math.round((s.baseHp + level * 6) * mult),
    atk: Math.round((s.baseAtk + level * 2) * mult),
  };
}

export const expToNext = (level) => 20 + level * 10;

// 진화 조건: 레벨 + 연결된 구절의 암기 숙련도
export const EVOLUTION_RULES = [
  { from: 0, to: 1, minLevel: 5, minMastery: 3 },
  { from: 1, to: 2, minLevel: 10, minMastery: 5 },
];
