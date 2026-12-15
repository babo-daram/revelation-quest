import test from 'node:test';
import assert from 'node:assert/strict';
import { composeAvatar } from '../src/ui/avatar-pixels.js';
import { HAIR_STYLES, TOPS, BOTTOMS, ACCESSORIES, EYES, MOUTHS, DEFAULT_AVATAR, validateAvatar, itemKey } from '../src/data/avatar.js';

const sig = (av) => JSON.stringify(composeAvatar(av));

test('옵션 개수: 헤어·상의·하의·액세서리 6개 이상 추가, 눈·입 5개 이상 추가', () => {
  assert.ok(HAIR_STYLES.length >= 13);
  assert.ok(TOPS.length >= 10);
  assert.ok(BOTTOMS.length >= 9);
  assert.ok(ACCESSORIES.length >= 14);
  assert.ok(EYES.length >= 6);
  assert.ok(MOUTHS.length >= 6);
  for (const k of ['twinlong', 'braid', 'twinbraids']) assert.ok(HAIR_STYLES.some((h) => h.id === k));
});

test('모든 옵션이 그려지고, 같은 카테고리 안에서 모양이 서로 다름', () => {
  for (const [cat, list] of [['hair', HAIR_STYLES], ['top', TOPS], ['bottom', BOTTOMS], ['acc', ACCESSORIES], ['eyes', EYES], ['mouth', MOUTHS]]) {
    const sigs = list.map((o) => sig({ ...DEFAULT_AVATAR, top: cat === 'bottom' ? 'tee' : DEFAULT_AVATAR.top, [cat]: o.id }));
    assert.equal(new Set(sigs).size, list.length, `${cat}: 옵션마다 다른 모양`);
  }
});

test('무료 옵션은 바로 저장, 유료 옵션은 구매 후 저장', () => {
  for (const [cat, list] of [['hair', HAIR_STYLES], ['top', TOPS], ['bottom', BOTTOMS], ['acc', ACCESSORIES], ['eyes', EYES], ['mouth', MOUTHS]]) {
    for (const o of list) {
      const av = { ...DEFAULT_AVATAR, [cat]: o.id };
      assert.equal(validateAvatar(av, []), !o.price, `${cat}:${o.id}`);
      if (o.price) assert.ok(validateAvatar(av, [itemKey(cat, o.id)]));
    }
  }
});
