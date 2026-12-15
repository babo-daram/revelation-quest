// 일일 퀘스트 템플릿
// metric: state.daily.counters 의 키 (게임 이벤트가 이 카운터를 올리고, 퀘스트 진행도는 카운터에서 계산됨)
// eligible: 현재 진행 상황에서 달성 가능한 퀘스트만 출제

export const QUEST_TEMPLATES = [
  {
    id: 'study', title: '말씀의 첫걸음', metric: 'studied', target: 3,
    desc: (t) => `성경 구절 ${t}개 학습하기`, reward: { coins: 30 }, core: true,
  },
  {
    id: 'blank', title: '기억의 조각', metric: 'blankCorrect', target: 5,
    desc: (t) => `빈칸 문제 ${t}개 정답 (고르기·입력 모두)`, reward: { coins: 40 },
  },
  {
    id: 'full', title: '완벽한 기억', metric: 'fullCorrect', target: 2,
    desc: (t) => `구절 전체 입력 ${t}개 성공`, reward: { coins: 70 },
    // 빈칸 단계(숙련도 3) 이상 구절이 있어야 출제
    eligible: (s) => Object.values(s.mastery).some((m) => m.level >= 3),
  },
  {
    id: 'explore', title: '탐험가', metric: 'encounter', target: 1,
    desc: (t) => `야생 캐릭터 ${t}마리 발견`, reward: { exp: 30 },
  },
  {
    id: 'capture', title: '새로운 동료', metric: 'capture', target: 1,
    desc: (t) => `캐릭터 ${t}마리 포획`, reward: { coins: 50 },
  },
  {
    id: 'battle', title: '훈련 시간', metric: 'battle', target: 1,
    desc: (t) => `캐릭터 전투 ${t}회 완료`, reward: { exp: 40 },
    eligible: (s) => s.monsters.length >= 1,
  },
  {
    id: 'review', title: '복습의 시간', metric: 'reviewCorrect', target: 3,
    desc: (t) => `오답 노트 구절 ${t}개 복습`, reward: { coins: 50 },
    eligible: (s) => Object.keys(s.wrongNote).length >= 1,
    // 오답 노트가 적으면 목표를 줄여 달성 가능하게
    adjustTarget: (s, t) => Math.min(t, Math.max(1, Object.keys(s.wrongNote).length)),
  },
];

// 연속 학습 특별 보상
export const STREAK_MILESTONES = [
  { days: 3, reward: { coins: 50 } },
  { days: 7, reward: { coins: 120, tickets: 1 } },
  { days: 14, reward: { coins: 250, tickets: 1 } },
  { days: 30, reward: { coins: 500, tickets: 2 } },
];
