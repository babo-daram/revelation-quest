// 업적 데이터
// progress(state) → 현재 값. target 이상이면 달성. (게임 상태에서 계산하므로 별도 집계 코드가 필요 없음)

const masteredCount = (s) => Object.values(s.mastery).filter((m) => m.level >= 5).length;
const studiedChapters = (s) =>
  new Set(s.stats.studied.map((id) => s.verses[id]?.chapter).filter(Boolean)).size;
const unlockedRegions = (s) => Object.values(s.regions).filter((r) => r.unlocked).length;
const ownedSpecies = (s) => new Set(s.monsters.map((m) => m.speciesId)).size;

export const ACHIEVEMENT_CATEGORIES = {
  word: '말씀 암기',
  explore: '탐험',
  collect: '캐릭터 수집',
  battle: '전투',
  streak: '꾸준함',
};

const A = (id, category, title, desc, target, progress, reward) => ({
  id, category, title, desc, target, progress, reward,
});

export function buildAchievements(collectibleCount) {
  return [
    A('first_word', 'word', '첫 말씀', '첫 번째 구절 암기 문제 정답', 1, (s) => s.stats.correctTotal, { coins: 20, title: '말씀의 새싹' }),
    A('collector', 'word', '말씀의 수집가', '구절 10개 학습', 10, (s) => s.stats.studied.length, { coins: 100, tickets: 1 }),
    A('guardian', 'word', '기억의 수호자', '구절 30개 완벽 암기 (숙련도 5)', 30, masteredCount, { coins: 300, title: '기억의 수호자' }),
    A('word_master', 'word', '말씀의 달인', '구절 100개 완벽 암기', 100, masteredCount, { coins: 1000, frame: 'gold' }),
    A('witness', 'word', '계시록의 증인', '22장 전체 학습 완료', 22, studiedChapters, { coins: 1000, title: '계시록의 증인' }),
    A('verse_steps7', 'word', '말씀의 계단', '오늘의 말씀 7일 완료', 7, (s) => Object.keys(s.verseOfDay?.doneDates || {}).length, { coins: 150, title: '한 걸음씩' }),
    A('verse_steps30', 'word', '날마다 한 구절', '오늘의 말씀 30일 완료', 30, (s) => Object.keys(s.verseOfDay?.doneDates || {}).length, { coins: 500, tickets: 2 }),
    A('perfect_memory', 'word', '완벽한 기억', '구절 50개를 전체 입력으로 성공', 50, (s) => s.stats.fullTotal, { coins: 400, exp: 200 }),

    A('first_adventure', 'explore', '첫 번째 모험', '첫 지역 탐험', 1, (s) => s.stats.regionsExplored.length, { coins: 20 }),
    A('new_world', 'explore', '새로운 세계', '지역 5개 해금', 5, unlockedRegions, { coins: 150 }),
    A('traveler', 'explore', '대륙의 여행자', '지역 10개 해금', 10, unlockedRegions, { coins: 300, title: '대륙의 여행자' }),
    A('revelation_explorer', 'explore', '계시록 탐험가', '22개 지역 모두 해금', 22, unlockedRegions, { coins: 1000, frame: 'rainbow' }),

    A('first_friend', 'collect', '첫 친구', '캐릭터 1마리 포획', 1, (s) => s.stats.captures, { coins: 30, tickets: 1 }),
    A('collect_start', 'collect', '수집의 시작', '캐릭터 10마리 포획', 10, (s) => s.stats.captures, { coins: 150 }),
    A('special_friend', 'collect', '특별한 동료', '희귀 등급 캐릭터 포획', 1, (s) => s.stats.rareCaptures, { coins: 100, title: '희귀 수집가' }),
    A('full_dex', 'collect', '완벽한 도감', '전체 캐릭터 수집', collectibleCount, ownedSpecies, { coins: 500, frame: 'star' }),
    A('evo_start', 'collect', '진화의 시작', '캐릭터 첫 진화', 1, (s) => s.stats.evolutions, { coins: 80 }),
    A('evo_master', 'collect', '진화 마스터', '캐릭터 10마리 최종 진화', 10, (s) => s.stats.finalEvolutions, { coins: 800 }),

    A('first_win', 'battle', '첫 승리', '첫 전투 승리', 1, (s) => s.stats.wins, { coins: 30 }),
    A('battle_master', 'battle', '전투의 달인', '전투 10회 승리', 10, (s) => s.stats.wins, { coins: 150, title: '전투의 달인' }),
    A('boss_hunter', 'battle', '보스 사냥꾼', '보스 5회 격파', 5, (s) => s.stats.bossWins, { coins: 300 }),
    A('undefeated', 'battle', '무패의 전설', '연속 전투 10회 승리', 10, (s) => s.stats.bestWinStreak, { coins: 300, title: '무패의 전설' }),

    A('streak3', 'streak', '3일의 약속', '3일 연속 학습', 3, (s) => s.streak.best, { coins: 50, species: 'popo' }),
    A('streak7', 'streak', '일주일의 기억', '7일 연속 학습', 7, (s) => s.streak.best, { coins: 120, tickets: 1 }),
    A('streak30', 'streak', '말씀과 함께', '30일 연속 학습', 30, (s) => s.streak.best, { coins: 500, title: '말씀과 함께' }),
    A('streak100', 'streak', '변함없는 여정', '100일 연속 학습', 100, (s) => s.streak.best, { coins: 2000, frame: 'gold' }),
  ];
}

export const FRAMES = {
  none: { label: '기본', price: 0, style: '3px solid #fff' },
  leaf: { label: '새싹 테두리', price: 150, style: '3px solid #8bc48a' },
  sky: { label: '하늘 테두리', price: 300, style: '3px dashed #6fa8dc' },
  star: { label: '별빛 테두리 (업적)', price: null, style: '3px double #f1c232' },
  gold: { label: '황금 테두리 (업적)', price: null, style: '4px solid #e6b800' },
  rainbow: { label: '무지개 테두리 (업적)', price: null, style: '4px solid #c27ba0' },
};
