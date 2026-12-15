// 암기 문제 생성/채점 (순수 함수)
import { refOf, textOf } from '../data/verses.js';
import { shuffle, weightedPick } from './rng.js';

export const KIND_LABELS = {
  study: '학습 카드',
  choice: '구절 고르기',
  wordpick: '빈칸 단어 고르기',
  ref: '장절 찾기',
  next: '다음 구절 맞히기',
  blank: '빈칸 채우기',
  order: '문장 순서 배열',
  full: '구절 전체 입력',
};

export const normalize = (t) => String(t || '').replace(/[\s.,!?·"'“”‘’():;~\-]/g, '').replace(/찌/g, '지').replace(/찐/g, '진').replace(/쌔/g, '새').replace(/셋째/g, '세째').replace(/넷째/g, '네째'); // 옛 철자·현대 철자 모두 인정

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export function similarity(a, b) {
  const x = normalize(a), y = normalize(b);
  if (!x && !y) return 1;
  return Math.max(0, 1 - levenshtein(x, y) / Math.max(x.length, y.length));
}

const verseList = (state) =>
  Object.values(state.verses).sort((a, b) => a.chapter - b.chapter || a.verse - b.verse);

// 출제할 구절 선택: 자주 틀린 구절↑, 복습 시기가 된 구절↑, 완벽히 외운 구절↓
export function pickVerse(state, { onlyIds, preferIds = [], exclude = [], rnd = Math.random } = {}) {
  const today = state.daily?.dateKey;
  let pool = verseList(state).filter((v) => !exclude.includes(v.id));
  if (onlyIds) pool = pool.filter((v) => onlyIds.includes(v.id));
  if (!pool.length) pool = verseList(state);
  return weightedPick(pool, (v) => {
    const m = state.mastery[v.id];
    const wrong = state.wrongNote[v.id]?.count || 0;
    const due = !m || !m.nextReview || m.nextReview <= today;
    let w = 1 + wrong * 3 + (due ? 2 : 0);
    if (m?.level >= 5 && !due) w *= 0.2;
    if (preferIds.includes(v.id)) w *= 3;
    return w;
  }, rnd);
}

function distractors(state, verse, count, mapFn, rnd) {
  const others = shuffle(verseList(state).filter((v) => v.id !== verse.id), rnd);
  const seen = new Set([mapFn(verse)]);
  const out = [];
  for (const v of others) {
    const val = mapFn(v);
    if (seen.has(val)) continue;
    seen.add(val);
    out.push(val);
    if (out.length >= count) break;
  }
  return out;
}

function makeChoice(kind, verse, correct, wrongs, prompt, rnd) {
  const options = shuffle([correct, ...wrongs], rnd);
  return { kind, verseId: verse.id, ref: refOf(verse), prompt, options, answerIndex: options.indexOf(correct) };
}

export function nextVerseOf(state, verse) {
  return state.verses[`REV.${verse.chapter}.${verse.verse + 1}`] || null;
}

export function buildQuestion(kind, verse, state, { rnd = Math.random, blanks = 1 } = {}) {
  const tr = state.settings.translation;
  const text = textOf(verse, tr);
  const T = (v) => textOf(v, tr);

  if (kind === 'next') {
    const nv = nextVerseOf(state, verse);
    if (!nv) return buildQuestion('choice', verse, state, { rnd });
    const wrongs = distractors(state, nv, 3, T, rnd).filter((t) => t !== text);
    const head = (t) => { const w = t.split(/\s+/); return w.length > 6 ? w.slice(0, 6).join(' ') + ' …' : t; };
    const correctHead = head(T(nv));
    const wrongHeads = [...new Set(wrongs.map(head))].filter((h) => h !== correctHead).slice(0, 3);
    const q = makeChoice('next', verse, correctHead, wrongHeads, '다음에 이어지는 구절의 시작은?', rnd);
    q.shownText = text;
    q.answerVerseId = nv.id;
    return q;
  }
  if (kind === 'ref') {
    const q = makeChoice('ref', verse, refOf(verse), distractors(state, verse, 3, refOf, rnd), '이 구절의 장절은?', rnd);
    q.shownText = text;
    return q;
  }
  if (kind === 'wordpick') {
    // 구절 속 단어 하나를 비우고 4개 단어 중 고르기 (첫 단계용 쉬운 객관식)
    const words = text.split(/\s+/);
    const cands = words.map((w, i) => ({ w, i })).filter((x) => normalize(x.w).length >= 2);
    const pick = cands.length ? cands[Math.floor(rnd() * cands.length)] : { w: words[0], i: 0 };
    const ans = pick.w;
    const pool = shuffle(verseList(state).flatMap((v) => T(v).split(/\s+/)), rnd);
    const seen = new Set([normalize(ans)]);
    const wrongs = [];
    // 길이가 비슷한 단어를 우선 오답으로
    for (const pass of [1, 3, 99]) {
      for (const w of pool) {
        const n = normalize(w);
        if (n.length < 2 || seen.has(n) || Math.abs(n.length - normalize(ans).length) > pass) continue;
        seen.add(n); wrongs.push(w);
        if (wrongs.length >= 3) break;
      }
      if (wrongs.length >= 3) break;
    }
    const q = makeChoice('wordpick', verse, ans, wrongs, '빈칸에 들어갈 말을 고르세요', rnd);
    q.parts = words.map((w, i) => (i === pick.i ? { blank: true, answer: w } : { text: w }));
    return q;
  }
  if (kind === 'choice') {
    return makeChoice('choice', verse, text, distractors(state, verse, 3, T, rnd), `${refOf(verse)} 말씀은?`, rnd);
  }
  if (kind === 'blank') {
    const words = text.split(/\s+/);
    const candidates = words.map((w, i) => ({ w, i })).filter((x) => normalize(x.w).length >= 2);
    const n = Math.min(blanks, candidates.length);
    const chosen = new Set(shuffle(candidates, rnd).slice(0, n).map((x) => x.i));
    const parts = words.map((w, i) => (chosen.has(i) ? { blank: true, answer: w } : { text: w }));
    return { kind, verseId: verse.id, ref: refOf(verse), prompt: '빈칸에 들어갈 말을 입력하세요', parts };
  }
  if (kind === 'order') {
    const words = text.split(/\s+/);
    const k = Math.min(5, Math.max(3, Math.ceil(words.length / 4)), words.length);
    const size = Math.ceil(words.length / k);
    const chunks = [];
    for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(' '));
    const pieces = chunks.map((t, i) => ({ id: i, text: t }));
    let shuffled = shuffle(pieces, rnd);
    if (shuffled.every((p, i) => p.id === i) && pieces.length > 1) shuffled = [...shuffled.slice(1), shuffled[0]];
    return { kind, verseId: verse.id, ref: refOf(verse), prompt: '말씀을 올바른 순서로 배열하세요', pieces: shuffled, count: pieces.length };
  }
  if (kind === 'full') {
    return { kind, verseId: verse.id, ref: refOf(verse), prompt: `${refOf(verse)} 말씀 전체를 입력하세요`, answer: text };
  }
  throw new Error('unknown kind ' + kind);
}

// response: choice류 {index} / blank {values:[]} / order {order:[id]} / full {text}
export function grade(q, response) {
  if (q.options) {
    const correct = response.index === q.answerIndex;
    return { correct, accuracy: correct ? 1 : 0 };
  }
  if (q.kind === 'blank') {
    const blanks = q.parts.filter((p) => p.blank);
    const hits = blanks.filter((p, i) => normalize(response.values?.[i]) === normalize(p.answer)).length;
    return { correct: hits === blanks.length, accuracy: blanks.length ? hits / blanks.length : 1 };
  }
  if (q.kind === 'order') {
    const ord = response.order || [];
    const hits = ord.filter((id, i) => id === i).length;
    return { correct: ord.length === q.count && hits === q.count, accuracy: hits / q.count };
  }
  if (q.kind === 'full') {
    const acc = similarity(response.text, q.answer);
    return { correct: acc >= 0.9, accuracy: acc };
  }
  return { correct: false, accuracy: 0 };
}

// 숙련도에 맞는 다음 단계 문제 유형
export function kindForMastery(level) {
  return ['wordpick', 'wordpick', 'blank', 'order', 'full', 'full'][level] || 'wordpick';
}
