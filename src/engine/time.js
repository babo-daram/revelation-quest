// 한국 시간(KST, UTC+9) 날짜 유틸
// 기기 시간대와 무관하게 항상 한국 날짜를 기준으로 계산합니다. (한국은 서머타임이 없어 +9 고정)

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// 'YYYY-MM-DD' (한국 날짜)
export function kstDateKey(nowMs) {
  return new Date(nowMs + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(dateKey, n) {
  const t = Date.parse(dateKey + 'T00:00:00Z') + n * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

// b - a (일)
export function diffDays(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY_MS);
}

// 다음 한국 자정까지 남은 ms
export function msUntilKstMidnight(nowMs) {
  const kst = nowMs + KST_OFFSET_MS;
  return DAY_MS - (kst % DAY_MS);
}

export const DAY = DAY_MS;
