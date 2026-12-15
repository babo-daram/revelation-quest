// ─────────────────────────────────────────────────────────────
// 성경 장면을 재현한 지역 맵 (1·2·3·4·5·12·15·19·21장)
// 맵 글자 뜻은 아래 SCENE_TILES 참고. 큰 그림(보좌·교회·용·백마 등)은 props로 겹쳐 그리고,
// 그 아래 칸은 'X'(지나갈 수 없음)로 표시합니다.
// say가 있는 인물 가까이(한 칸 이내) 가면 말풍선이 뜹니다.
// ─────────────────────────────────────────────────────────────

// walk: 지나갈 수 있는지 / emoji: 칸에 그릴 그림 / npc: 사람 그림 / cls: 바닥 모양
export const SCENE_TILES = {
  X: { walk: false },
  D: { walk: true, cls: 't-D' }, // 다리
  E: { walk: false, npc: 'elder' }, // 이십사 장로 (금 면류관)
  N: { walk: false, npc: 'angel' }, // 흰 옷 입은 천사·성도
  H: { walk: false, npc: 'harp' }, // 거문고를 가진 이
  L: { walk: false, emoji: '🦁' }, // 네 생물: 사자
  O: { walk: false, emoji: '🐂' }, // 송아지
  M: { walk: false, emoji: '🧑' }, // 사람 같은 얼굴
  A: { walk: false, emoji: '🦅' }, // 독수리
  Z: { walk: false, emoji: '⚡', cls: 't-sky' }, // 번개
  F: { walk: false, emoji: '🔥', cls: 't-G' }, // 일곱 등불
  G: { walk: false, cls: 't-G' }, // 수정 같은 유리 바다
  I: { walk: false, cls: 't-I' }, // 불이 섞인 유리 바다
  P: { walk: true, cls: 't-P', npc: 'gateangel' }, // 진주 문 + 문을 지키는 천사
  J: { walk: false, cls: 't-J' }, // 열두 보석 기초석 성곽
  Y: { walk: true, cls: 't-Y' }, // 정금 길
  W: { walk: true, cls: 't-W' }, // 혼인 잔치 흰 융단
  Q: { walk: false, emoji: '💐' }, // 꽃 장식
  U: { walk: false, emoji: '🍽️', cls: 't-U' }, // 잔칫상
  V: { walk: false, cls: 't-V' }, // 흰 기둥
};
export const WALKABLE = new Set(['.', 'g', 'S', 'B', 'D', 'P', 'Y', 'W']);

export const SCENE_MAPS = {
  // 1장: 강과 다리, 일곱 금 촛대, 다리 옆에서 인자 같은 이가 엎드린 요한에게 오른손을 얹는 장면 (1:12-17)
  1: [
    'TTTTTTTTTTTTT',
    'Tgg..c.ww.ggT',
    'Tgg....wwXXXT',
    'T.c.gg.wwXXXT',
    'T....c.wwXXXT',
    'TS.....DD...T',
    'T.gg.c.ww.c.T',
    'Tggg.c.ww.ggT',
    'T.ggcg.ww.ggT',
    'Tgg....ww.gBT',
    'TTTTTTTTTTTTT',
  ],
  // 2장: 에베소·서머나·버가모·두아디라 교회
  2: [
    'TTTTTTTTTTTTTTT',
    'TXXXXXXXXXXXX.T',
    'TXXXXXXXXXXXX.T',
    'T..g....g..g..T',
    'Tgg.c..ggg..ggT',
    'Tggg..TT..gg..T',
    'T..g..T..c.gggT',
    'TS.gg...gg...gT',
    'Tgg..ww.ggT..BT',
    'T.ggg.ww.gg..gT',
    'TTTTTTTTTTTTTTT',
  ],
  // 3장: 사데·빌라델비아·라오디게아 교회
  3: [
    'TTTTTTTTTTTTT',
    'T.XXXXXXXXX.T',
    'T.XXXXXXXXX.T',
    'T...g...g...T',
    'Tgg.c.gg..ggT',
    'Tggg.TT..g..T',
    'T..g.T..c.ggT',
    'TS.gg..gg...T',
    'Tgg..c.ggT..T',
    'T.ggg...gg.BT',
    'TTTTTTTTTTTTT',
  ],
  // 4장: 하늘 보좌 — 무지개, 네 생물, 번개, 일곱 등불, 유리 바다, 이십사 장로 (4:2-8)
  4: [
    'TTTTTTTTTTTTT',
    'TEE.LXXXO.EET',
    'TEE..XXX..EET',
    'TEE.MZ.ZA.EET',
    'TEEFFFFFFFEET',
    'TEEGGGGGGGEET',
    'TEE.g.g.g.EET',
    'Tg.gg...gg.gT',
    'Tgg..g.g..ggT',
    'TS..ggg....BT',
    'TTTTTTTTTTTTT',
  ],
  // 5장: 보좌에 앉으신 이의 오른손에서 일곱 인으로 봉한 책을 받으시는 예수님, 네 생물, 수많은 천사와 장로들 (5:1-11)
  5: [
    'TTTTTTTTTTTTT',
    'TNN.LXXXO.NNT',
    'TNN..XXX..NNT',
    'TNN.M.X.A.NNT',
    'TEE.E.X.E.EET',
    'Tg.g.g.g.g.gT',
    'T..g...g...gT',
    'Tg...gg..gggT',
    'Tgg.g...g..gT',
    'TS...gg....BT',
    'TTTTTTTTTTTTT',
  ],
  // 6장: 고원 — 첫째~넷째 인을 뗄 때 나온 네 말과 탄 자 (6:2-8)
  6: [
    'TTTTTTTTTTTTT',
    'TXX.XX.XX.XXT',
    'TXX.XX.XX.XXT',
    'T...........T',
    'Tgg.gggg..c.T',
    'TgggggggTT.gT',
    'Tgg.gggg.Tg.T',
    'Tggg.ggg.g.gT',
    'TS....gTT...T',
    'T......g...BT',
    'TTTTTTTTTTTTT',
  ],
  // 11장: 두 등대 해안 — 두 증인 (11:3)
  11: [
    'TTTTTTTTTTTTT',
    'T.ggg.X.X.ggT',
    'TSggg.X.X..gT',
    'T.ggg.g.....T',
    'T.Tg....w...T',
    'T..........BT',
    'T......TTT.gT',
    'T.g.....TgTgT',
    'Tggg...cgTTTT',
    'TgwggwwwggT.T',
    'TTTTTTTTTTTTT',
  ],
  // 10장: 꿀 언덕 — 작은 책을 받아먹은 이 (10:9-10)
  10: [
    'TTTTTTTTTTTTT',
    'TSggg.ggggggT',
    'Tggg...cgg..T',
    'Tgg.....g..BT',
    'Tgg..ggg.c..T',
    'Tg.ggggg..T.T',
    'TgTggggg.TTTT',
    'Tgg...g...T.T',
    'T.gTT.X.T.c.T',
    'T...T..TTT..T',
    'TTTTTTTTTTTTT',
  ],
  // 12장: 별의 하늘섬, 용과 맞서 싸우는 흰 옷 입은 아이
  12: [
    'TTTTTTTTTTTTT',
    'Tgg.c...c.ggT',
    'Tg.........gT',
    'Tg.....XX.ggT',
    'T.g.XZZXX.g.T',
    'Tgg.......ggT',
    'T..gg.c.gg..T',
    'Tgg..gg...ggT',
    'T.c.g...g..gT',
    'TS..gg.c.g.BT',
    'TTTTTTTTTTTTT',
  ],
  // 15장: 하늘 성전, 네 생물, 일곱 천사, 불이 섞인 유리 바다, 거문고를 가진 이긴 자들 (15:2-8)
  15: [
    'TTTTTTTTTTTTT',
    'TH..LXXXO..HT',
    'TH...XXX...HT',
    'T..NNNNNNN..T',
    'T.g.......g.T',
    'TH.IIIIIII.HT',
    'T..IIIIIII..T',
    'Tg.H.H.H.H.gT',
    'Tgg.g...g.ggT',
    'TS..gg.gg..BT',
    'TTTTTTTTTTTTT',
  ],
  // 19장: 하늘의 혼인 잔치 — 보좌, 흰 융단, 잔칫상, 세마포 입은 성도, 입장하는 백마 탄 자
  19: [
    'TTTTTTTTTTTTT',
    'Tg.V.XXXX.VgT',
    'Tg.V.XXXX.VgT',
    'Tg.Q..W..Q.gT',
    'T.UU.QWQ.UU.T',
    'TgNN..W..NNgT',
    'T.UU.QWQ.UU.T',
    'Tg....WXXX.gT',
    'Tgg...WXXXggT',
    'TS.gg.W..gBgT',
    'TTTTTTTTTTTTT',
  ],
  // 21장: 새 예루살렘 — 네모반듯한 성, 열두 진주 문(문마다 천사), 열두 보석 기초석, 정금 길, 하나님의 영광 (21:10-23)
  21: [
    'TTTTTTTTTTTTTTT',
    'Tgg.gg.g.gg.ggT',
    'Tg.JJPJPJPJJ.gT',
    'Tg.JgYXXXYgJ.gT',
    'T..PYYXXXYYP..T',
    'Tg.Jg.YYY.gJ.gT',
    'Tg.PYYYYYYYP.gT',
    'T..Jg.gYg.gJ..T',
    'Tg.PYYgYgBYP.gT',
    'Tg.Jg.gYg.gJ.gT',
    'T..JJPJPJPJJ..T',
    'TS.gg.g.g.gg.gT',
    'TTTTTTTTTTTTTTT',
  ],
};

// 겹쳐 그리는 큰 그림과 말하는 인물
export const SCENE_PROPS = {
  1: [{ x: 9, y: 2, w: 3, h: 3, kind: 'layhands', name: '인자 같은 이', say: '안수한다...', ref: '계 1:17' }],
  2: [
    { x: 1, y: 1, w: 3, h: 2, kind: 'church', label: '에베소', color: '#e8a87c', labelNear: true },
    { x: 4, y: 1, w: 3, h: 2, kind: 'church', label: '서머나', color: '#9ccfe8', labelNear: true },
    { x: 7, y: 1, w: 3, h: 2, kind: 'church', label: '버가모', color: '#c3a6e0', labelNear: true },
    { x: 10, y: 1, w: 3, h: 2, kind: 'church', label: '두아디라', color: '#f2c46b', labelNear: true },
  ],
  3: [
    { x: 2, y: 1, w: 3, h: 2, kind: 'church', label: '사데', color: '#b8c9a6', labelNear: true },
    { x: 5, y: 1, w: 3, h: 2, kind: 'church', label: '빌라델비아', color: '#f5b0c0', labelNear: true },
    { x: 8, y: 1, w: 3, h: 2, kind: 'church', label: '라오디게아', color: '#a6c8e8', labelNear: true },
  ],
  // 6:2 흰 말·활·면류관 / 6:4 붉은 말·큰 칼 / 6:5 검은 말·저울 / 6:8 청황색 말·이름은 사망
  6: [
    { x: 1, y: 1, w: 2, h: 2, kind: 'horseman', horse: '#ffffff', robe: '#fdfaf2', item: '🏹', crown: true, name: '흰 말을 탄 자', say: '흰 말 · 활을 가졌고 면류관을 받음', ref: '계 6:2' },
    { x: 4, y: 1, w: 2, h: 2, kind: 'horseman', horse: '#d9534f', robe: '#f2c2b8', item: '🗡️', name: '붉은 말을 탄 자', say: '붉은 말 · 큰 칼을 받음', ref: '계 6:4' },
    { x: 7, y: 1, w: 2, h: 2, kind: 'horseman', horse: '#3a3a44', robe: '#9a9aa8', item: '⚖️', name: '검은 말을 탄 자', say: '검은 말 · 손에 저울을 가짐', ref: '계 6:5' },
    { x: 10, y: 1, w: 2, h: 2, kind: 'horseman', horse: '#c9d8a8', robe: '#b8c4b0', item: null, name: '청황색 말을 탄 자', say: '청황색 말 · 든 물건은 기록되지 않음 (이름은 사망)', ref: '계 6:8' },
  ],
  // 11:3 두 증인
  11: [
    { x: 6, y: 1, w: 1, h: 2, kind: 'witness', robe: '#ffffff', label: '증인', labelNear: true },
    { x: 8, y: 1, w: 1, h: 2, kind: 'witness', robe: '#d64545', label: '증인', labelNear: true },
  ],
  4: [{ x: 5, y: 1, w: 3, h: 2, kind: 'throne', name: '보좌에 앉으신 이' }],
  5: [
    { x: 5, y: 1, w: 3, h: 2, kind: 'throne', name: '보좌에 앉으신 이' },
    { x: 6, y: 3, w: 1, h: 2, kind: 'jesusScroll', name: '예수님', label: '일곱 인으로 봉한 책' },
  ],
  10: [{ x: 6, y: 8, w: 1, h: 1, kind: 'booker', name: '책을 받아먹은 이', say: '입에는 다나 배에는 쓰다', ref: '계 10:10' }],
  12: [
    { x: 7, y: 3, w: 2, h: 2, kind: 'dragon', name: '용' },
    { x: 4, y: 4, w: 1, h: 1, kind: 'child', name: '흰 옷 입은 아이', say: '이겼다!' },
  ],
  15: [{ x: 5, y: 1, w: 3, h: 2, kind: 'temple', name: '증거 장막의 성전' }],
  19: [
    { x: 5, y: 1, w: 3, h: 2, kind: 'throne', name: '하나님', say: '드디어 혼인이구나' },
    { x: 8, y: 1, w: 1, h: 2, kind: 'jesus', name: '예수님' },
    { x: 7, y: 7, w: 3, h: 2, kind: 'rider', name: '백마 탄 자', label: '충신과 진실' },
  ],
  21: [{ x: 6, y: 3, w: 3, h: 2, kind: 'glory', name: '하나님의 영광' }],
};

// 열두 기초석 (21:19-20, 개역한글 순서)
export const FOUNDATIONS = [
  { name: '벽옥', color: '#a8dcc8' }, // 1 — 수정처럼 맑은 빛 (21:11)
  { name: '남보석', color: '#2549b8' }, // 2
  { name: '옥수', color: '#d5dde6' }, // 3
  { name: '녹보석', color: '#1e8449' }, // 4
  { name: '홍마노', color: '#e59866', band: '#fbe3d3' }, // 5 — 띠 무늬
  { name: '홍보석', color: '#c0392b' }, // 6
  { name: '황옥', color: '#b7950b' }, // 7
  { name: '녹옥', color: '#48c9b0' }, // 8
  { name: '담황옥', color: '#f7dc6f' }, // 9
  { name: '비취옥', color: '#82e05e' }, // 10
  { name: '청옥', color: '#5dade2' }, // 11
  { name: '자정', color: '#8e44ad' }, // 12
];
export const JEWELS = FOUNDATIONS.map((f) => f.color);

// 21장 성곽 12구간: 왼쪽 위 모서리부터 시계 방향으로 첫째~열두째 기초석 (각 배열의 첫 칸에 번호 표시)
const WALL_21 = [
  [[3, 2], [4, 2], [3, 3]], [[6, 2]], [[8, 2]], [[10, 2], [11, 2], [11, 3]],
  [[11, 5]], [[11, 7]], [[11, 9], [11, 10], [10, 10]], [[8, 10]],
  [[6, 10]], [[4, 10], [3, 10], [3, 9]], [[3, 7]], [[3, 5]],
];
export const WALL_STONES = { 21: {} };
WALL_21.forEach((cells, i) => cells.forEach(([x, y], k) => { WALL_STONES[21][`${x},${y}`] = { stone: i, label: k === 0 }; }));
