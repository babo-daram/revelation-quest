// 2~22장 맵 생성기 — 실행: node scripts/gen-maps.mjs  →  src/data/maps.js
// 장마다 시드가 고정되어 항상 같은 맵이 나옵니다. 마음에 안 드는 맵은 SEED_OFFSET 값을 바꾸거나 maps.js를 직접 고치세요.
import { writeFileSync } from 'node:fs';
import { seededRng } from '../src/engine/rng.js';

const H = 11, W = 13;
// 성경 장면을 직접 그린 장은 src/data/scenes.js에 있으므로 건너뜀
const SCENE_CHAPTERS = new Set([1, 2, 3, 4, 5, 6, 10, 11, 12, 15, 19, 21]);
const WATER = { 7: 'pond', 11: 'sea', 13: 'sea', 16: 'pond', 20: 'pond', 22: 'river' };
const SEED_OFFSET = {};
const BLOCK = new Set(['T', 'c', 'w']);

function gen(ch, attempt = 0) {
  const rnd = seededRng(`map:${ch}:${(SEED_OFFSET[ch] || 0) + attempt}`);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 'T' : '.')));
  const inside = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1;
  const blob = (ch2, n, rMin, rMax, prob) => {
    for (let i = 0; i < n; i++) {
      const cx = ri(1, W - 2), cy = ri(1, H - 2), r = ri(rMin, rMax);
      for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
        if (inside(x, y) && Math.abs(x - cx) + Math.abs(y - cy) <= r && rnd() < prob) g[y][x] = ch2;
      }
    }
  };
  // 물
  const wt = WATER[ch];
  if (wt === 'river') for (let y = 1; y < H - 1; y++) { g[y][6] = 'w'; if (rnd() < 0.5) g[y][7] = 'w'; }
  if (wt === 'lake') { for (let y = 3; y <= 5; y++) for (let x = 4; x <= 7; x++) g[y][x] = 'w'; }
  if (wt === 'sea') { const side = rnd() < 0.5 ? 1 : H - 2; for (let x = 2; x < W - 2; x++) if (rnd() < 0.8) g[side][x] = 'w'; blob('w', 1, 1, 1, 1); }
  if (wt === 'pond') blob('w', 1, 1, 1, 1);
  // 풀숲, 장식
  blob('g', 7, 1, 2, 0.85);
  blob('T', 4, 0, 1, 0.8);
  for (let i = 0; i < 6; i++) { const x = ri(1, W - 2), y = ri(1, H - 2); if (g[y][x] === '.') g[y][x] = 'c'; }
  // 시작점(왼쪽)과 보스(오른쪽), 그 사이 길 (물 위를 지나면 다리가 됨)
  const S = { x: 1, y: ri(1, H - 2) }, B = { x: W - 2, y: ri(1, H - 2) };
  let x = S.x, y = S.y;
  while (x !== B.x || y !== B.y) {
    if (g[y][x] !== 'g') g[y][x] = '.';
    if (rnd() < 0.3 && y !== B.y) y += Math.sign(B.y - y);
    else if (rnd() < 0.15) { const ny = y + (rnd() < 0.5 ? -1 : 1); if (inside(x, ny)) y = ny; }
    else if (x !== B.x) x += 1;
    else y += Math.sign(B.y - y);
  }
  g[S.y][S.x] = 'S'; g[B.y][B.x] = 'B';
  // 검증: 보스까지 갈 수 있는지, 갈 수 있는 풀숲이 충분한지
  const seen = new Set([`${S.x},${S.y}`]); const q = [S]; let grass = 0, reachB = false;
  while (q.length) {
    const p = q.shift();
    if (g[p.y][p.x] === 'g') grass++;
    if (p.x === B.x && p.y === B.y) reachB = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = p.x + dx, ny = p.y + dy, k = `${nx},${ny}`;
      if (inside(nx, ny) && !seen.has(k) && !BLOCK.has(g[ny][nx])) { seen.add(k); q.push({ x: nx, y: ny }); }
    }
  }
  if (!reachB || grass < 16) return gen(ch, attempt + 1);
  return g.map((r) => r.join(''));
}

const out = {};
for (let ch = 2; ch <= 22; ch++) if (!SCENE_CHAPTERS.has(ch)) out[ch] = gen(ch);
const body = Object.entries(out).map(([ch, rows]) => `  ${ch}: [\n${rows.map((r) => `    '${r}',`).join('\n')}\n  ],`).join('\n');
writeFileSync('src/data/maps.js', `// 자동 생성: node scripts/gen-maps.mjs (손으로 고쳐도 됩니다)\n// T 막힌 장식  c 작은 장식  w 물  g 풀숲  . 길  S 시작  B 보스\nexport const MAPS = {\n${body}\n};\n`);
console.log(Object.entries(out).map(([ch, r]) => `${ch}장\n${r.join('\n')}`).slice(0, 2).join('\n\n'));
