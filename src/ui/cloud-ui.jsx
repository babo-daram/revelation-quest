import React, { createContext, useContext, useState, useSyncExternalStore } from 'react';
import { Modal } from './common.jsx';

export const CloudContext = createContext(null);
const noop = () => () => {};
const OFF = { phase: 'disabled' };

export function useCloud() {
  const cloud = useContext(CloudContext);
  const status = useSyncExternalStore(cloud ? cloud.subscribe : noop, cloud ? cloud.getStatus : () => OFF);
  return { cloud, status };
}

// 카카오톡·인스타그램 등 앱 안의 브라우저에서는 Google이 로그인을 막음 → 기본 브라우저로 열도록 안내
export function inAppBrowser(ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '')) {
  if (/KAKAOTALK/i.test(ua)) return 'kakao';
  if (/Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|everytimeApp|DaumApps/i.test(ua)) return 'other';
  return null;
}

function InAppNotice() {
  const kind = inAppBrowser();
  if (!kind) return null;
  const openExternal = () => { window.location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(window.location.href); };
  return (
    <div className="confirm-box">
      <div className="small"><b>앱 안의 브라우저에서는 Google 로그인이 막혀 있어요.</b> 크롬·사파리 같은 기본 브라우저로 열어 주세요.</div>
      {kind === 'kakao'
        ? <button className="btn small primary" onClick={openExternal}>기본 브라우저로 열기</button>
        : <div className="small muted">오른쪽 위 메뉴(⋯)에서 '다른 브라우저로 열기'를 눌러 주세요.</div>}
    </div>
  );
}

const time = (ms) => (ms ? new Date(ms).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '');

function GoogleButton({ onClick, children }) {
  return (
    <button className="btn google-btn" onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
      {children}
    </button>
  );
}

// 홈 화면 상태 표시
export function CloudChip({ go }) {
  const { cloud, status } = useCloud();
  if (!cloud) return null;
  const text = {
    signedOut: '☁️ 로그인하면 기록이 안전해요',
    syncing: '☁️ 저장 중…',
    pending: '☁️ 곧 저장돼요',
    synced: `☁️ 저장됨 ${time(status.lastSyncAt)}`,
    error: '⚠️ 클라우드 저장 대기 중',
    conflict: '⚠️ 기록 선택 필요',
  }[status.phase] || '☁️';
  return <button className={'cloud-chip ' + status.phase} onClick={() => go('settings')}>{text}</button>;
}

// 첫 화면: 이미 플레이한 사람은 로그인해서 이어 하기
export function CloudResume() {
  const { cloud, status } = useCloud();
  if (!cloud || status.user) return null;
  return (
    <div className="card cloud-resume">
      <b>이미 플레이한 적이 있나요?</b>
      <div className="small muted">다른 기기나 시크릿 창에서도 Google로 로그인하면 기록을 이어서 할 수 있어요.</div>
      <InAppNotice />
      <GoogleButton onClick={() => cloud.signIn()}>Google로 로그인해서 이어 하기</GoogleButton>
      {status.error && <div className="error">{status.error}</div>}
    </div>
  );
}

// 설정 화면 카드
export function CloudPanel() {
  const { cloud, status } = useCloud();
  const [confirm, setConfirm] = useState(null);
  if (!cloud) {
    return (
      <div className="card">
        <div className="mini-title">☁️ 클라우드 저장</div>
        <div className="muted small">이 버전에서는 클라우드 저장이 꺼져 있어요. 기록은 이 브라우저에만 저장돼요. (배포자가 Firebase를 설정하면 Google 로그인으로 어느 기기에서나 이어 할 수 있어요.)</div>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="mini-title">☁️ 클라우드 저장 (Google 로그인)</div>
      {!status.user ? (
        <>
          <div className="small">로그인하면 진행 상황이 자동으로 저장돼요. 다른 기기, 시크릿 창, 브라우저를 바꿔도 이어서 할 수 있어요.</div>
          <InAppNotice />
          <GoogleButton onClick={() => cloud.signIn()}>Google로 로그인</GoogleButton>
        </>
      ) : (
        <>
          <div className="small"><b>{status.user.name || 'Google 계정'}</b> <span className="muted">{status.user.email}</span></div>
          <div className="small">{{
            syncing: '저장 중…', pending: '변경 사항을 곧 저장해요', synced: `✅ 클라우드에 저장됨 (${time(status.lastSyncAt)})`,
            error: '⚠️ 아직 저장하지 못했어요. 잠시 후 자동으로 다시 시도해요.', conflict: '⚠️ 어느 기록을 쓸지 선택해 주세요',
          }[status.phase] || ''}</div>
          <div className="row gap wrap">
            <button className="btn small" onClick={() => cloud.saveNow()}>지금 저장</button>
            <button className="btn small ghost" onClick={() => setConfirm('logout')}>로그아웃</button>
            <button className="btn small ghost" onClick={() => setConfirm('delete')}>클라우드 기록 삭제</button>
          </div>
          {confirm === 'logout' && (
            <div className="confirm-box">
              <div className="small">공용 컴퓨터라면 이 기기의 기록도 지우는 게 안전해요. (클라우드 기록은 그대로 남아요)</div>
              <div className="row gap wrap">
                <button className="btn small" onClick={() => { cloud.signOut(); setConfirm(null); }}>로그아웃만</button>
                <button className="btn small danger" onClick={() => { cloud.signOut({ clearLocal: true }); setConfirm(null); }}>로그아웃 + 이 기기 기록 지우기</button>
                <button className="btn small ghost" onClick={() => setConfirm(null)}>취소</button>
              </div>
            </div>
          )}
          {confirm === 'delete' && (
            <div className="confirm-box">
              <div className="small">클라우드에 저장된 기록을 완전히 지우고 로그아웃해요. 되돌릴 수 없어요. (이 기기의 기록은 남아요)</div>
              <div className="row gap">
                <button className="btn small danger" onClick={() => { cloud.deleteCloud(); setConfirm(null); }}>클라우드 기록 삭제</button>
                <button className="btn small ghost" onClick={() => setConfirm(null)}>취소</button>
              </div>
            </div>
          )}
        </>
      )}
      {status.error && status.phase !== 'error' && <div className="error">{status.error}</div>}
      <div className="small muted">로그인하면 Google 계정의 이름·이메일과 게임 기록이 저장돼요. <a href="privacy.html" target="_blank" rel="noopener">개인정보 처리방침</a></div>
    </div>
  );
}

// 두 기록이 다를 때 선택 창
export function ConflictModal() {
  const { cloud, status } = useCloud();
  if (!cloud || status.phase !== 'conflict' || !status.conflict) return null;
  const { local, cloud: remote } = status.conflict;
  const Row = ({ s }) => s ? (
    <ul className="plain small">
      <li>{s.name} · Lv.{s.level} · 🪙 {s.coins}</li>
      <li>동료 {s.monsters}마리 · 학습한 구절 {s.studied}개</li>
      <li>최고 연속 {s.streakBest}일 · 오늘의 말씀 {s.verseDays}일</li>
      {s.savedAt && <li className="muted">저장: {new Date(s.savedAt).toLocaleString('ko-KR')}</li>}
    </ul>
  ) : <div className="small muted">정보 없음</div>;
  return (
    <Modal wide>
      <h3>어느 기록으로 이어 할까요?</h3>
      <div className="small muted">이 기기와 클라우드에 서로 다른 기록이 있어요. 선택하지 않은 쪽은 사라져요.</div>
      <div className="grid2">
        <div className="card"><b>☁️ 클라우드 기록</b><Row s={remote} /><button className="btn primary" onClick={() => cloud.resolve('cloud')}>이 기록으로 이어 하기</button></div>
        <div className="card"><b>📱 이 기기 기록</b><Row s={local} /><button className="btn" onClick={() => cloud.resolve('local')}>이 기록을 클라우드에 저장</button></div>
      </div>
    </Modal>
  );
}
