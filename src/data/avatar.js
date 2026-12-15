// 플레이어 캐릭터 꾸미기 데이터 (16×22 픽셀 도트, 게임 자체 디자인)
// price: 0 이면 기본 제공, 숫자면 코인으로 구매 후 사용

export const SKIN = ['#ffe3cc', '#f8cba5', '#e2a77e', '#b97a56', '#8a5a3c'];
export const HAIR_COLORS = [
  { c: '#3a2a20', price: 0 }, { c: '#6b4226', price: 0 }, { c: '#a8662e', price: 0 },
  { c: '#e8c35a', price: 0 }, { c: '#d9783a', price: 0 }, { c: '#2c2c3a', price: 0 },
  { c: '#c9c9d6', price: 80 }, { c: '#f08db5', price: 80 }, { c: '#7ab8e8', price: 80 },
];
export const CLOTH_COLORS = ['#e86a6a', '#f4a259', '#f1c232', '#6cc36c', '#7ec8e3', '#5b7fd6', '#b69ce6', '#fdfaf2', '#8a6a4a'];
export const BOTTOM_COLORS = ['#4a5a8a', '#6b4a3a', '#3a3a44', '#7a8a4a', '#c27ba0', '#e8e0d0', '#5b7fd6'];
export const SHOE_COLORS = ['#5b4636', '#2c2c3a', '#c0392b', '#f4f0e6'];

export const HAIR_STYLES = [
  { id: 'short', label: '단정한 단발', price: 0 },
  { id: 'long', label: '긴 생머리', price: 0 },
  { id: 'ponytail', label: '포니테일', price: 0 },
  { id: 'bob', label: '보브컷', price: 0 },
  { id: 'curly', label: '곱슬머리', price: 0 },
  { id: 'spiky', label: '삐죽머리', price: 0 },
  { id: 'buns', label: '양갈래 번', price: 100 },
];
export const TOPS = [
  { id: 'tee', label: '반팔 티셔츠', price: 0 },
  { id: 'overalls', label: '멜빵바지', price: 0 },
  { id: 'hoodie', label: '후드티', price: 0 },
  { id: 'vest', label: '모험가 조끼', price: 120 },
];
export const BOTTOMS = [
  { id: 'pants', label: '바지', price: 0 },
  { id: 'shorts', label: '반바지', price: 0 },
  { id: 'skirt', label: '치마', price: 0 },
];
export const ACCESSORIES = [
  { id: 'none', label: '없음', price: 0 },
  { id: 'ribbon', label: '리본', price: 0 },
  { id: 'glasses', label: '동그란 안경', price: 0 },
  { id: 'strawhat', label: '밀짚모자', price: 100 },
  { id: 'cap', label: '모험가 모자', price: 80 },
  { id: 'flower', label: '꽃 핀', price: 60 },
  { id: 'leafcrown', label: '올리브 화관', price: 150 },
  { id: 'scarf', label: '목도리', price: 90 },
];

export const DEFAULT_AVATAR = {
  skin: 1, hair: 'short', hairColor: 1, top: 'overalls', topColor: 7, bottom: 'pants', bottomColor: 0, shoes: 0, acc: 'none',
};

// 상점 아이템 키 (구매 기록용)
export const itemKey = (cat, id) => `${cat}:${id}`;

export function priceOf(cat, id) {
  const list = { hair: HAIR_STYLES, top: TOPS, bottom: BOTTOMS, acc: ACCESSORIES }[cat];
  if (list) return list.find((x) => x.id === id)?.price ?? null;
  if (cat === 'hairColor') return HAIR_COLORS[id]?.price ?? null;
  return 0;
}

// 아바타 값이 유효하고 잠긴 아이템을 쓰지 않는지 확인
export function validateAvatar(av, wardrobe = []) {
  const owned = (cat, id) => (priceOf(cat, id) || 0) === 0 || wardrobe.includes(itemKey(cat, id));
  const checks = [
    av.skin >= 0 && av.skin < SKIN.length,
    HAIR_STYLES.some((h) => h.id === av.hair) && owned('hair', av.hair),
    av.hairColor >= 0 && av.hairColor < HAIR_COLORS.length && owned('hairColor', av.hairColor),
    TOPS.some((t) => t.id === av.top) && owned('top', av.top),
    av.topColor >= 0 && av.topColor < CLOTH_COLORS.length,
    BOTTOMS.some((b) => b.id === av.bottom) && owned('bottom', av.bottom),
    av.bottomColor >= 0 && av.bottomColor < BOTTOM_COLORS.length,
    av.shoes >= 0 && av.shoes < SHOE_COLORS.length,
    ACCESSORIES.some((a) => a.id === av.acc) && owned('acc', av.acc),
  ];
  return checks.every(Boolean);
}
