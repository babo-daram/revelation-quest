import { DEFAULT_VERSES } from '../data/verses.js';
import { REGIONS } from '../data/regions.js';
import { DEFAULT_AVATAR } from '../data/avatar.js';
import { LIB_ORDER, libVerse } from '../data/library.js';

// 열린 지역의 장 구절 전체 — 포획 미션에서 랜덤 출제 (지역에 들어갈 때마다 그 장이 추가됨)
export const chapterVerseIds = (chapters) => LIB_ORDER.filter((id) => chapters.has(Number(id.split('.')[1])));
const regionChapterIds = (regions) => {
  const open = regions ? Object.entries(regions).filter(([, r]) => r.unlocked).map(([id]) => Number(id)) : [1];
  return chapterVerseIds(new Set(open.length ? open : [1]));
};

export const SAVE_VERSION = 1;

export function createInitialState(nowMs) {
  const verses = {};
  for (const v of DEFAULT_VERSES) verses[v.id] = structuredClone(v);
  for (const id of regionChapterIds(null)) if (!verses[id]) verses[id] = libVerse(id);
  const regions = {};
  for (const r of REGIONS) regions[r.id] = { unlocked: r.id === 1, cleared: false };
  return {
    version: SAVE_VERSION,
    createdAt: nowMs,
    player: { name: '모험가', level: 1, exp: 0, coins: 0, tickets: 0, title: '', titles: [], frame: 'none', frames: ['none'], avatar: { ...DEFAULT_AVATAR }, avatarCreated: false, wardrobe: [] },
    verses,
    deletedVerses: [],
    mastery: {}, // verseId → { level 0~5, correct, wrong, streak, interval(일), nextReview(dateKey), lastSeen }
    wrongNote: {}, // verseId → { count, lastWrong, fixed(연속 정답 수) }
    monsters: [], // { uid, speciesId, level, exp, stage, caughtAt, nickname }
    party: [],
    seen: {},
    regions,
    daily: null, // ensureDaily 가 채움
    // 오늘의 말씀: 시작 구절부터 하루 한 구절씩. 다 외운 날에만 다음 구절로 넘어감
    verseOfDay: { startId: 'REV.1.1', lastDoneId: null, doneDates: {} },
    streak: { current: 0, best: 0, lastStudyDate: null, startDate: null },
    stats: {
      studied: [], correctTotal: 0, fullTotal: 0, captures: 0, rareCaptures: 0,
      encounters: 0, wins: 0, losses: 0, winStreak: 0, bestWinStreak: 0, bossWins: 0,
      evolutions: 0, finalEvolutions: 0, regionsExplored: [], battles: 0,
    },
    achievements: {}, // id → { unlockedAt, claimedAt }
    recentAchievements: [],
    ledger: {}, // 보상 지급 기록 (멱등 키 → 지급 시각). 같은 키로는 두 번 지급되지 않음
    settings: { translation: 'KRV', debugDayOffset: 0, sound: false },
  };
}

// 저장 데이터 버전 업 시 마이그레이션
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const base = createInitialState(raw.createdAt || Date.now());
  const s = { ...base, ...raw };
  s.player = { ...base.player, ...raw.player };
  s.player.avatar = { ...DEFAULT_AVATAR, ...(raw.player?.avatar || {}) };
  s.stats = { ...base.stats, ...raw.stats };
  s.settings = { ...base.settings, ...raw.settings };
  s.streak = { ...base.streak, ...raw.streak };
  s.verseOfDay = { ...base.verseOfDay, ...raw.verseOfDay };
  s.regions = { ...base.regions, ...raw.regions };
  // 새로 추가된 기본 구절은 넣되, 사용자가 수정한 구절은 덮어쓰지 않음
  s.verses = { ...base.verses, ...raw.verses };
  for (const [id, bv] of Object.entries(base.verses)) {
    const rv = raw.verses?.[id];
    if (rv && !rv.edited) s.verses[id] = { ...rv, texts: { ...rv.texts, KRV: bv.texts.KRV } };
  }
  for (const id of regionChapterIds(s.regions)) if (!s.verses[id]) s.verses[id] = libVerse(id);
  for (const id of raw.deletedVerses || []) delete s.verses[id];
  s.version = SAVE_VERSION;
  return s;
}
