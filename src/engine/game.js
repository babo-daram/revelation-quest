// ─────────────────────────────────────────────────────────────
// 게임 엔진 (순수 함수)
// 모든 게임 행동은 reduce(state, action, now) 하나로만 상태를 바꿉니다.
//   1) 행동 처리 → 2) 일일 카운터/통계 갱신 → 3) 퀘스트 완료 판정 → 4) 업적 해금 판정
// 그래서 어느 화면에서 구절을 맞히든, 캐릭터를 포획하든 퀘스트와 업적이 자동으로 연동됩니다.
// ─────────────────────────────────────────────────────────────
import { kstDateKey, addDays, diffDays, DAY } from './time.js';
import { seededRng, shuffle, uid } from './rng.js';
import { QUEST_TEMPLATES, STREAK_MILESTONES } from '../data/quests.js';
import { buildAchievements, FRAMES } from '../data/achievements.js';
import { SPECIES, COLLECTIBLE_IDS, EVOLUTION_RULES, MAX_LEVEL, expToNext, statsOf } from '../data/species.js';
import { REGIONS, regionById } from '../data/regions.js';
import { validateAvatar, priceOf, itemKey } from '../data/avatar.js';
import { inLibrary, nextLibId, libVerse, LIB_ORDER } from '../data/library.js';

export const ACHIEVEMENTS = buildAchievements(COLLECTIBLE_IDS.length);

// 문제 유형 → 도달하는 숙련도 단계
export const MASTERY_BY_KIND = { study: 1, choice: 2, wordpick: 2, ref: 2, next: 2, blank: 3, order: 4, full: 5 };
export const MASTERY_LABELS = ['미학습', '처음 학습', '객관식 성공', '빈칸 완성', '구절 배열 성공', '전체 입력 성공'];
// 숙련도별 복습 주기(일) — 완벽히 외운 구절일수록 덜 자주 출제
const SRS_INTERVALS = [0, 1, 1, 3, 7, 14];

export const playerExpToNext = (level) => 60 + level * 40;

// ───────── 일일 퀘스트 ─────────

// ───────── 오늘의 말씀 ─────────
export const VERSE_STEPS = ['wordpick', 'blank', 'order', 'full']; // 빈칸 고르기 → 빈칸 입력 → 순서 배열 → 전체 입력
export const VERSE_STEP_LABELS = { wordpick: '빈칸 고르기', blank: '빈칸 입력', order: '순서 배열', full: '전체 입력' };

export function todayVerseIdFor(state) {
  const p = state.verseOfDay;
  if (!p) return 'REV.1.1';
  return p.lastDoneId ? nextLibId(p.lastDoneId) : p.startId;
}

const refText = (id) => { const [, c, v] = id.split('.'); return `계 ${c}:${v}`; };

function verseQuest(verseId) {
  return {
    id: 'verse', title: '오늘의 말씀', desc: `${refText(verseId)} 외우기 (전체 입력 성공)`,
    metric: 'dailyVerse', target: VERSE_STEPS.length, reward: { coins: 60, exp: 30 }, verseId,
  };
}

// 오늘의 말씀 구절이 학습 목록에 없으면 라이브러리에서 추가
function withVerseInPool(state, verseId) {
  if (state.verses[verseId] || !inLibrary(verseId)) return state;
  return { ...state, verses: { ...state.verses, [verseId]: libVerse(verseId) } };
}

export function generateQuests(state, dateKey) {
  const rnd = seededRng('quest:' + dateKey);
  const high = state.player.level >= 5; // 진행도에 맞춘 난이도
  const scale = high ? 1.5 : 1;
  const eligible = QUEST_TEMPLATES.filter((t) => !t.eligible || t.eligible(state));
  const core = eligible.filter((t) => t.core);
  const rest = shuffle(eligible.filter((t) => !t.core), rnd);
  const count = high ? 4 : 3; // + 오늘의 말씀 1개 = 4~5개
  const random = [...core, ...rest].slice(0, count).map((t) => {
    let target = Math.max(1, Math.round(t.target * scale));
    if (t.adjustTarget) target = t.adjustTarget(state, target);
    const reward = {};
    for (const [k, val] of Object.entries(t.reward)) reward[k] = Math.round(val * scale);
    return { id: t.id, title: t.title, desc: t.desc(target), metric: t.metric, target, reward };
  });
  return [verseQuest(todayVerseIdFor(state)), ...random];
}

export function metricValue(daily, metric) {
  if (!daily) return 0;
  if (metric === 'studied') return daily.studiedToday.length;
  if (metric === 'reviewCorrect') return daily.reviewedToday.length;
  if (metric === 'dailyVerse') {
    const st = daily.verseSteps || [];
    return st.includes('full') ? VERSE_STEPS.length : st.length; // 전체 입력에 성공하면 바로 완료
  }
  return daily.counters[metric] || 0;
}

export function questProgress(state, q) {
  const value = Math.min(q.target, metricValue(state.daily, q.metric));
  const done = value >= q.target;
  const claimed = !!state.ledger[questKey(state.daily.dateKey, q.id)];
  return { value, done, claimed };
}

export const questKey = (dateKey, questId) => `q:${dateKey}:${questId}`;
export const achievementKey = (id) => `a:${id}`;

// 날짜가 바뀌었으면 '일일 데이터만' 새로 만든다. (업적·캐릭터·학습 기록은 그대로)
export function ensureDaily(state, nowMs) {
  const key = kstDateKey(nowMs);
  if (state.daily && state.daily.dateKey === key) {
    if (state.daily.quests.some((q) => q.id === 'verse')) return state;
    const vid = todayVerseIdFor(state); // 업데이트 전 세이브: 오늘 퀘스트에 '오늘의 말씀'만 추가
    return withVerseInPool({ ...state, daily: { ...state.daily, verseId: vid, verseSteps: [], quests: [verseQuest(vid), ...state.daily.quests] } }, vid);
  }
  const vid = todayVerseIdFor(state);
  let next = {
    ...state,
    daily: { dateKey: key, quests: generateQuests(state, key), counters: {}, studiedToday: [], reviewedToday: [], verseId: vid, verseSteps: [] },
  };
  next = withVerseInPool(next, vid);
  // 연속 학습이 끊겼으면 '현재 연속 일수'만 0으로 (최고 기록은 유지)
  const st = state.streak;
  if (st.lastStudyDate && diffDays(st.lastStudyDate, key) > 1 && st.current > 0) {
    next.streak = { ...st, current: 0, startDate: null };
  }
  // 오래된 1회성 이벤트 키 정리 (보상 키 q:/a:/s:/r: 는 영구 보존)
  const cutoff = nowMs - 30 * DAY;
  const ledger = {};
  for (const [k, t] of Object.entries(state.ledger)) {
    if (/^[ecb]:/.test(k) && t < cutoff) continue;
    ledger[k] = t;
  }
  next.ledger = ledger;
  return next;
}

// ───────── 보상 지급 (멱등) ─────────
// 같은 키로는 절대 두 번 지급되지 않습니다. 키는 세이브와 함께 즉시 저장됩니다.
function grant(s, key, reward, label, ctx) {
  if (s.ledger[key]) return false;
  s.ledger[key] = ctx.now;
  const p = s.player;
  if (reward.coins) p.coins += reward.coins;
  if (reward.tickets) p.tickets += reward.tickets;
  if (reward.title && !p.titles.includes(reward.title)) p.titles.push(reward.title);
  if (reward.frame && !p.frames.includes(reward.frame)) p.frames.push(reward.frame);
  if (reward.species) addMonster(s, reward.species, 5, ctx);
  if (reward.exp) givePlayerExp(s, reward.exp, ctx);
  ctx.notices.push({ type: 'reward', label, reward });
  return true;
}

function givePlayerExp(s, amount, ctx) {
  const p = s.player;
  p.exp += amount;
  while (p.exp >= playerExpToNext(p.level)) {
    p.exp -= playerExpToNext(p.level);
    p.level += 1;
    ctx.notices.push({ type: 'levelup', who: '플레이어', level: p.level });
  }
}

function giveMonsterExp(m, amount, ctx) {
  if (m.level >= MAX_LEVEL) return;
  m.exp += amount;
  while (m.level < MAX_LEVEL && m.exp >= expToNext(m.level)) {
    m.exp -= expToNext(m.level);
    m.level += 1;
    ctx.notices.push({ type: 'levelup', who: SPECIES[m.speciesId].names[m.stage], level: m.level });
  }
}

function addMonster(s, speciesId, level, ctx) {
  const m = { uid: uid(), speciesId, level, exp: 0, stage: 0, caughtAt: ctx.now };
  s.monsters.push(m);
  s.seen[speciesId] = true;
  if (s.party.length < 3) s.party.push(m.uid);
  return m;
}

// ───────── 학습 기록 / 출석 ─────────
function markStudied(s, verseId, ctx) {
  if (!s.daily.studiedToday.includes(verseId)) s.daily.studiedToday.push(verseId);
  if (!s.stats.studied.includes(verseId)) s.stats.studied.push(verseId);
  // 출석: 실제 학습 활동이 있어야만 인정 (접속만으로는 X)
  const st = s.streak;
  const today = ctx.today;
  if (st.lastStudyDate !== today) {
    if (st.lastStudyDate && diffDays(st.lastStudyDate, today) === 1 && st.current > 0) st.current += 1;
    else { st.current = 1; st.startDate = today; }
    st.lastStudyDate = today;
    st.best = Math.max(st.best, st.current);
    ctx.notices.push({ type: 'attendance', streak: st.current });
    for (const ms of STREAK_MILESTONES) {
      if (st.current >= ms.days) grant(s, `s:${st.startDate}:${ms.days}`, ms.reward, `${ms.days}일 연속 학습 보상`, ctx);
    }
  }
}

function masteryOf(s, verseId) {
  if (!s.mastery[verseId]) {
    s.mastery[verseId] = { level: 0, correct: 0, wrong: 0, streak: 0, interval: 0, nextReview: null, lastSeen: null };
  }
  return s.mastery[verseId];
}

// ───────── 판정 ─────────
function doneQuestIds(s) {
  return new Set(s.daily.quests.filter((q) => metricValue(s.daily, q.metric) >= q.target).map((q) => q.id));
}

function checkQuests(s, before, ctx) {
  for (const q of s.daily.quests) {
    if (!before.has(q.id) && metricValue(s.daily, q.metric) >= q.target) {
      ctx.notices.push({ type: 'quest', title: q.title });
    }
  }
}

function checkAchievements(s, ctx) {
  for (const a of ACHIEVEMENTS) {
    const rec = s.achievements[a.id];
    if (rec?.unlockedAt) continue;
    if (a.progress(s) >= a.target) {
      s.achievements[a.id] = { unlockedAt: ctx.now, claimedAt: null };
      s.recentAchievements = [a.id, ...s.recentAchievements.filter((x) => x !== a.id)].slice(0, 5);
      ctx.notices.push({ type: 'achievement', id: a.id, title: a.title });
    }
  }
}

export function achievementStatus(s, a) {
  const value = Math.min(a.target, a.progress(s));
  const rec = s.achievements[a.id];
  const claimed = !!s.ledger[achievementKey(a.id)];
  const state = claimed ? 'claimed' : rec?.unlockedAt ? 'unlocked' : value > 0 ? 'progress' : 'locked';
  return { value, state, unlockedAt: rec?.unlockedAt };
}

export function evolutionCheck(s, m) {
  const rule = EVOLUTION_RULES.find((r) => r.from === m.stage);
  const sp = SPECIES[m.speciesId];
  if (!rule || sp.names.length <= rule.to) return { possible: false, final: true };
  const mastery = s.mastery[sp.verseId]?.level || 0;
  return {
    possible: m.level >= rule.minLevel && mastery >= rule.minMastery,
    rule, mastery, final: false,
  };
}

// ───────── 행동 처리기 ─────────
const fail = (message) => ({ ok: false, message });

const HANDLERS = {
  STUDY_VERSE(s, a, ctx) {
    if (!s.verses[a.verseId]) return fail('없는 구절');
    markStudied(s, a.verseId, ctx);
    const m = masteryOf(s, a.verseId);
    m.level = Math.max(m.level, 1);
    m.lastSeen = ctx.today;
    if (!m.nextReview) m.nextReview = addDays(ctx.today, 1);
    return { ok: true };
  },

  // 모든 암기 문제(학습·포획·전투·복습)의 정답/오답이 여기로 모입니다.
  ANSWER(s, a, ctx) {
    if (!s.verses[a.verseId]) return fail('없는 구절');
    const m = masteryOf(s, a.verseId);
    m.lastSeen = ctx.today;
    const c = s.daily.counters;
    if (a.correct) {
      m.correct += 1;
      m.streak += 1;
      m.level = Math.max(m.level, MASTERY_BY_KIND[a.kind] || 1);
      m.interval = SRS_INTERVALS[m.level] * (m.streak >= 3 ? 2 : 1);
      m.nextReview = addDays(ctx.today, m.interval);
      s.stats.correctTotal += 1;
      markStudied(s, a.verseId, ctx);
      if (a.verseId === s.daily.verseId && VERSE_STEPS.includes(a.kind)) {
        s.daily.verseSteps = s.daily.verseSteps || [];
        if (!s.daily.verseSteps.includes(a.kind)) s.daily.verseSteps.push(a.kind);
        const plan = s.verseOfDay;
        if (a.kind === 'full' && !plan.doneDates[ctx.today]) {
          plan.doneDates[ctx.today] = a.verseId;
          plan.lastDoneId = a.verseId; // 내일은 다음 구절
          ctx.notices.push({ type: 'verseDone', ref: refText(a.verseId) });
        }
      }
      if (a.kind === 'blank' || a.kind === 'wordpick') c.blankCorrect = (c.blankCorrect || 0) + 1;
      if (a.kind === 'full') { c.fullCorrect = (c.fullCorrect || 0) + 1; s.stats.fullTotal += 1; }
      const wn = s.wrongNote[a.verseId];
      if (wn) {
        if (!s.daily.reviewedToday.includes(a.verseId)) s.daily.reviewedToday.push(a.verseId);
        wn.fixed += 1;
        if (wn.fixed >= 2) delete s.wrongNote[a.verseId]; // 2번 연속 맞히면 오답 노트 졸업
      }
    } else {
      m.wrong += 1;
      m.streak = 0;
      m.interval = 0;
      m.nextReview = ctx.today; // 틀린 구절은 바로 다시 출제 대상
      const wn = s.wrongNote[a.verseId] || { count: 0, lastWrong: null, fixed: 0 };
      wn.count += 1; wn.lastWrong = ctx.today; wn.fixed = 0;
      s.wrongNote[a.verseId] = wn;
      c.wrong = (c.wrong || 0) + 1;
    }
    return { ok: true };
  },

  ENTER_REGION(s, a) {
    const r = regionById(a.regionId);
    if (!r || !s.regions[a.regionId]?.unlocked) return fail('잠긴 지역입니다');
    if (!r.available) return fail('아직 준비 중인 지역입니다');
    if (!s.stats.regionsExplored.includes(a.regionId)) s.stats.regionsExplored.push(a.regionId);
    // 이 장의 구절을 학습 목록에 추가 (포획 미션·전투에서 출제, 사용자가 지운 구절은 제외)
    for (const id of LIB_ORDER) {
      if (Number(id.split('.')[1]) === r.chapter && !s.verses[id] && !s.deletedVerses.includes(id)) s.verses[id] = libVerse(id);
    }
    return { ok: true };
  },

  ENCOUNTER(s, a, ctx) {
    const key = `e:${a.encounterId}`;
    if (s.ledger[key]) return fail('이미 기록된 조우');
    s.ledger[key] = ctx.now;
    s.daily.counters.encounter = (s.daily.counters.encounter || 0) + 1;
    s.stats.encounters += 1;
    s.seen[a.speciesId] = true;
    return { ok: true };
  },

  CAPTURE(s, a, ctx) {
    const sp = SPECIES[a.speciesId];
    if (!sp || sp.grade === 'boss') return fail('포획할 수 없는 캐릭터');
    const key = `c:${a.encounterId}`;
    if (s.ledger[key]) return fail('이미 포획한 캐릭터입니다');
    s.ledger[key] = ctx.now;
    const m = addMonster(s, a.speciesId, Math.max(1, a.level || 1), ctx);
    s.daily.counters.capture = (s.daily.counters.capture || 0) + 1;
    s.stats.captures += 1;
    if (sp.grade === 'rare') s.stats.rareCaptures += 1;
    ctx.notices.push({ type: 'capture', name: sp.names[0] });
    return { ok: true, monster: m };
  },

  BATTLE_END(s, a, ctx) {
    const key = `b:${a.battleId}`;
    if (s.ledger[key]) return fail('이미 정산된 전투');
    s.ledger[key] = ctx.now;
    const lv = Math.max(1, a.enemyLevel || 1);
    s.daily.counters.battle = (s.daily.counters.battle || 0) + 1;
    s.stats.battles += 1;
    const expGain = lv * 12 + (a.isBoss ? 60 : 0);
    const members = s.monsters.filter((m) => (a.partyUids || []).includes(m.uid));
    if (a.won) {
      const coins = 10 + lv * 5 + (a.isBoss ? 50 : 0);
      s.player.coins += coins;
      s.stats.wins += 1;
      s.stats.winStreak += 1;
      s.stats.bestWinStreak = Math.max(s.stats.bestWinStreak, s.stats.winStreak);
      for (const m of members) giveMonsterExp(m, expGain, ctx);
      givePlayerExp(s, Math.round(expGain / 2), ctx);
      ctx.notices.push({ type: 'reward', label: '전투 승리', reward: { coins, exp: expGain } });
      if (a.isBoss) {
        s.stats.bossWins += 1;
        const r = regionById(a.regionId);
        if (r) {
          s.regions[r.id].cleared = true;
          grant(s, `r:${r.id}:clear`, r.clearReward || {}, `${r.title} 클리어`, ctx);
          const next = s.regions[r.id + 1];
          if (next && !next.unlocked) {
            next.unlocked = true;
            ctx.notices.push({ type: 'unlock', title: regionById(r.id + 1).title });
          }
        }
      }
    } else {
      s.stats.losses += 1;
      s.stats.winStreak = 0;
      for (const m of members) giveMonsterExp(m, Math.round(expGain * 0.3), ctx);
    }
    return { ok: true };
  },

  CLAIM_QUEST(s, a, ctx) {
    const q = s.daily.quests.find((x) => x.id === a.questId);
    if (!q) return fail('오늘의 퀘스트가 아닙니다');
    if (metricValue(s.daily, q.metric) < q.target) return fail('아직 완료되지 않았습니다');
    const ok = grant(s, questKey(s.daily.dateKey, q.id), q.reward, `퀘스트 「${q.title}」`, ctx);
    return ok ? { ok: true } : fail('이미 수령한 보상입니다');
  },

  CLAIM_ACHIEVEMENT(s, a, ctx) {
    const def = ACHIEVEMENTS.find((x) => x.id === a.id);
    if (!def || !s.achievements[a.id]?.unlockedAt) return fail('아직 달성하지 않은 업적');
    const ok = grant(s, achievementKey(a.id), def.reward, `업적 「${def.title}」`, ctx);
    if (!ok) return fail('이미 수령한 보상입니다');
    s.achievements[a.id].claimedAt = ctx.now;
    return { ok: true };
  },

  EVOLVE(s, a, ctx) {
    const m = s.monsters.find((x) => x.uid === a.uid);
    if (!m) return fail('없는 캐릭터');
    const chk = evolutionCheck(s, m);
    if (!chk.possible) return fail('진화 조건을 만족하지 않습니다');
    const before = SPECIES[m.speciesId].names[m.stage];
    m.stage = chk.rule.to;
    s.stats.evolutions += 1;
    if (m.stage === 2) s.stats.finalEvolutions += 1;
    ctx.notices.push({ type: 'evolve', from: before, to: SPECIES[m.speciesId].names[m.stage] });
    return { ok: true };
  },

  TRAIN(s, a, ctx) {
    const m = s.monsters.find((x) => x.uid === a.uid);
    if (!m) return fail('없는 캐릭터');
    if (m.level >= MAX_LEVEL) return fail('최고 레벨입니다');
    if (s.player.coins < 50) return fail('코인이 부족합니다 (50 필요)');
    s.player.coins -= 50;
    giveMonsterExp(m, 40, ctx);
    return { ok: true };
  },

  USE_TICKET(s, a, ctx) {
    if (s.player.tickets < 1) return fail('소환권이 없습니다');
    const pool = REGIONS.filter((r) => r.available && s.regions[r.id].unlocked).flatMap((r) => r.wild);
    if (!pool.length) return fail('소환 가능한 캐릭터가 없습니다');
    s.player.tickets -= 1;
    const id = pool[Math.floor(Math.random() * pool.length)];
    addMonster(s, id, 3, ctx);
    ctx.notices.push({ type: 'capture', name: SPECIES[id].names[0], summon: true });
    return { ok: true };
  },

  BUY_FRAME(s, a) {
    const f = FRAMES[a.frame];
    if (!f || f.price == null) return fail('구매할 수 없는 장식');
    if (s.player.frames.includes(a.frame)) return fail('이미 보유 중');
    if (s.player.coins < f.price) return fail('코인이 부족합니다');
    s.player.coins -= f.price;
    s.player.frames.push(a.frame);
    s.player.frame = a.frame;
    return { ok: true };
  },

  SET_PROFILE(s, a) {
    if (a.name != null) s.player.name = String(a.name).slice(0, 12);
    if (a.title != null && (a.title === '' || s.player.titles.includes(a.title))) s.player.title = a.title;
    if (a.frame != null && s.player.frames.includes(a.frame)) s.player.frame = a.frame;
    return { ok: true };
  },

  // 오늘의 말씀 시작 구절 변경
  SET_VERSE_PLAN(s, a, ctx) {
    if (!inLibrary(a.startId)) return fail('없는 구절이에요');
    s.verseOfDay.startId = a.startId;
    s.verseOfDay.lastDoneId = null;
    if (s.verseOfDay.doneDates[ctx.today]) return { ok: true, message: '오늘 말씀은 이미 외웠어요. 내일부터 새 시작 구절이 나와요.' };
    // 오늘 아직 안 외웠으면 오늘 구절을 바로 교체
    s.daily.verseId = a.startId;
    s.daily.verseSteps = [];
    s.daily.quests = s.daily.quests.map((q) => (q.id === 'verse' ? verseQuest(a.startId) : q));
    if (!s.verses[a.startId]) s.verses[a.startId] = libVerse(a.startId);
    return { ok: true, message: `오늘의 말씀을 ${refText(a.startId)}로 바꿨어요.` };
  },

  // 내 캐릭터 꾸미기
  SET_AVATAR(s, a) {
    const av = { ...s.player.avatar, ...a.avatar };
    if (!validateAvatar(av, s.player.wardrobe)) return fail('잠긴 아이템이 있어요. 먼저 구매해 주세요');
    s.player.avatar = av;
    if (a.finish) s.player.avatarCreated = true;
    if (a.name != null) s.player.name = String(a.name).slice(0, 12);
    return { ok: true };
  },

  BUY_COSMETIC(s, a) {
    const price = priceOf(a.cat, a.id);
    if (price == null) return fail('없는 아이템');
    const key = itemKey(a.cat, a.id);
    if (price === 0 || s.player.wardrobe.includes(key)) return fail('이미 사용할 수 있는 아이템이에요');
    if (s.player.coins < price) return fail(`코인이 부족해요 (🪙${price} 필요)`);
    s.player.coins -= price;
    s.player.wardrobe.push(key);
    return { ok: true };
  },

  SET_PARTY(s, a) {
    const ids = (a.uids || []).filter((u) => s.monsters.some((m) => m.uid === u)).slice(0, 3);
    if (!ids.length) return fail('최소 1마리는 필요합니다');
    s.party = ids;
    return { ok: true };
  },

  UPSERT_VERSE(s, a) {
    const ch = Number(a.chapter), vs = Number(a.verse);
    const text = String(a.text || '').trim();
    if (!(ch >= 1 && ch <= 22) || !(vs >= 1 && vs <= 99)) return fail('장(1~22)과 절을 확인해 주세요');
    if (text.length < 4) return fail('본문을 입력해 주세요');
    const id = `REV.${ch}.${vs}`;
    if (a.originalId && a.originalId !== id) return fail('장절 변경은 삭제 후 새로 추가해 주세요');
    const tr = a.translation || 'KRV';
    const existing = s.verses[id];
    s.verses[id] = existing
      ? { ...existing, edited: true, texts: { ...existing.texts, [tr]: text } }
      : { id, book: '요한계시록', chapter: ch, verse: vs, texts: { [tr]: text }, custom: true };
    s.deletedVerses = s.deletedVerses.filter((x) => x !== id);
    return { ok: true };
  },

  DELETE_VERSE(s, a) {
    if (!s.verses[a.id]) return fail('없는 구절');
    if (Object.keys(s.verses).length <= 4) return fail('구절은 최소 4개 이상 필요합니다');
    delete s.verses[a.id];
    delete s.mastery[a.id];
    delete s.wrongNote[a.id];
    if (!s.deletedVerses.includes(a.id)) s.deletedVerses.push(a.id);
    return { ok: true };
  },

  SET_SETTINGS(s, a) {
    s.settings = { ...s.settings, ...a.patch };
    return { ok: true };
  },
};

// 단일 진입점
export function reduce(prev, action, nowMs) {
  const base = ensureDaily(prev, nowMs);
  const s = structuredClone(base);
  const ctx = { now: nowMs, today: s.daily.dateKey, notices: [] };
  const before = doneQuestIds(s);
  const handler = HANDLERS[action.type];
  const result = handler ? handler(s, action, ctx) : fail('알 수 없는 행동: ' + action.type);
  if (result.ok === false) return { ...result, state: base, notices: [] };
  checkQuests(s, before, ctx);
  checkAchievements(s, ctx);
  return { ...result, ok: true, state: s, notices: ctx.notices };
}

export function monsterStats(m) {
  return statsOf(m.speciesId, m.level, m.stage);
}
