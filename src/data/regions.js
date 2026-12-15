// 22개 지역 데이터
// bible: 해당 장의 실제 내용 요약(성경 내용)
// game: 게임을 위해 창작한 설정 (UI에서 별도 표시)
// available: false 인 지역은 해금되어도 '준비 중'으로 표시 → map/species/boss를 채우면 확장 완료

const R = (id, title, bible, game, extra = {}) => ({
  id, chapter: id, title, bible, game, available: false, ...extra,
});

// 맵 기호: T 나무(통과 불가) . 길 g 풀숲(야생 캐릭터 출현) c 촛대(장식, 통과 불가) w 물(통과 불가) S 시작점 B 보스
export const REGIONS = [
  R(1, '일곱 촛대의 세계',
    '요한이 밧모 섬에서 계시를 받고, 일곱 금 촛대 사이에 계신 인자 같은 이를 본 장면이 기록되어 있습니다.',
    '일곱 촛대가 은은하게 빛나는 숲. 촛불 정령과 별빛 새들이 살고 있으며, 숲 끝에는 촛대지기 골렘이 길을 지킵니다.',
    {
      available: true,
      bossId: 'candleguard',
      bossLevel: 6,
      bossRequires: 3, // 보스 도전 조건: 이 지역 캐릭터 3종 포획
      encounterRate: 0.28,
      wild: ['lumi', 'mongle', 'alo', 'stella', 'keykey'],
      wildLevel: [1, 4],
      clearReward: { coins: 100, exp: 80 },
      map: [
        'TTTTTTTTTTT',
        'TS..gg..c.T',
        'T.c.ggg...T',
        'T...TT.ggcT',
        'Tgg..T.gg.T',
        'Tggg...c..T',
        'T.gg.ww.ggT',
        'Tc...ww.gBT',
        'TTTTTTTTTTT',
      ],
    }),
  R(2, '일곱 교회의 세계 I', '에베소, 서머나, 버가모, 두아디라 교회에 보내는 말씀입니다.', '언덕마다 작은 마을이 있는 지역'),
  R(3, '일곱 교회의 세계 II', '사데, 빌라델비아, 라오디게아 교회에 보내는 말씀입니다.', '문과 열쇠가 많은 마을들'),
  R(4, '하늘 보좌의 세계', '하늘에 열린 문과 보좌, 그 둘레의 무지개와 경배하는 장면입니다.', '무지개 구름 위의 정원'),
  R(5, '두루마리의 세계', '일곱 인으로 봉한 두루마리와 이를 취하시는 어린양에 대한 장면입니다.', '두루마리 도서관'),
  R(6, '일곱 인의 세계', '어린양이 인을 하나씩 떼실 때 일어나는 일들이 기록되어 있습니다.', '봉인의 고원'),
  R(7, '인침의 세계', '하나님의 종들이 인침을 받고, 흰 옷 입은 큰 무리가 찬양하는 장면입니다.', '흰 옷의 들판'),
  R(8, '일곱 나팔의 세계 I', '일곱째 인 이후 일곱 천사가 나팔을 받는 장면이 시작됩니다.', '나팔 소리 울리는 계곡'),
  R(9, '일곱 나팔의 세계 II', '다섯째와 여섯째 나팔에 관한 내용입니다.', '메아리 동굴'),
  R(10, '작은 두루마리의 세계', '힘센 천사와 작은 두루마리를 받아먹는 요한의 이야기입니다.', '꿀맛 두루마리 언덕'),
  R(11, '두 증인의 세계', '두 증인과 일곱째 나팔에 관한 내용입니다.', '두 개의 등대 해안'),
  R(12, '별과 용의 세계', '해를 입은 여자와 큰 붉은 용, 하늘의 전쟁이 기록되어 있습니다.', '별자리 하늘섬'),
  R(13, '바다와 땅의 세계', '바다에서 나온 짐승과 땅에서 올라온 짐승에 관한 내용입니다.', '파도와 모래의 섬'),
  R(14, '시온산의 세계', '시온산에 선 어린양과 십사만 사천, 세 천사의 메시지입니다.', '노래하는 산'),
  R(15, '유리 바다의 세계', '불이 섞인 유리 바다 가에서 부르는 모세의 노래와 어린양의 노래입니다.', '반짝이는 유리 호수'),
  R(16, '일곱 대접의 세계', '일곱 대접이 쏟아지는 장면이 기록되어 있습니다.', '일곱 샘의 계곡'),
  R(17, '광야의 비밀의 세계', '광야에서 본 여자와 짐승의 비밀에 대한 설명입니다.', '수수께끼 사막'),
  R(18, '무너진 성의 세계', '큰 성 바벨론의 무너짐에 대한 선포입니다.', '고요해진 옛 성터'),
  R(19, '혼인 잔치의 세계', '하늘의 할렐루야 찬양과 어린양의 혼인 잔치, 백마 탄 자가 등장합니다.', '축제의 광장'),
  R(20, '천 년의 세계', '천 년 동안의 일과 크고 흰 보좌의 심판이 기록되어 있습니다.', '고요한 천년 정원'),
  R(21, '새 하늘 새 땅의 세계', '새 하늘과 새 땅, 새 예루살렘이 하늘에서 내려오는 장면입니다.', '보석으로 빛나는 성문'),
  R(22, '생명수 강의 세계', '생명수 강과 생명나무, "내가 속히 오리라"는 약속으로 마무리됩니다.', '생명나무가 있는 강가'),
];

// ── 2~22장: 맵·캐릭터·보스 연결 ──
import { MAPS } from './maps.js';
import { WORLD_WILD, WORLD_BOSSES } from './species-world.js';
import { THEMES } from './themes.js';
import { SCENE_MAPS, SCENE_PROPS } from './scenes.js';

for (const r of REGIONS) {
  r.theme = THEMES[r.id];
  r.props = SCENE_PROPS[r.id] || [];
  if (r.id === 1) { r.map = SCENE_MAPS[1]; continue; }
  const wild = WORLD_WILD.filter((w) => w[1] === r.id).map((w) => w[0]);
  const boss = WORLD_BOSSES.find((b) => b[1] === r.id);
  Object.assign(r, {
    available: true,
    map: SCENE_MAPS[r.id] || MAPS[r.id],
    wild,
    bossId: boss[0],
    bossLevel: Math.min(30, 5 + Math.round(r.id * 1.15)),
    bossRequires: 2, // 이 지역 캐릭터 2종을 포획하면 보스 도전 가능
    encounterRate: 0.28,
    wildLevel: [Math.min(26, r.id), Math.min(29, r.id + 3)],
    clearReward: { coins: 100 + r.id * 10, exp: 80 + r.id * 10 },
  });
}

export const regionById = (id) => REGIONS.find((r) => r.id === id);
