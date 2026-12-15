import React, { createContext, useContext, useState, useSyncExternalStore, useEffect, useRef } from 'react';
import { KIND_LABELS, grade } from '../engine/questions.js';
import { textOf, refOf } from '../data/verses.js';

export const GameContext = createContext(null);

export function useGame() {
  const store = useContext(GameContext);
  const state = useSyncExternalStore(store.subscribe, store.getState);
  return { state, store, dispatch: store.dispatch };
}

// 어떤 화면에서든 문제를 푼 결과는 반드시 이 함수로 엔진에 전달 → 퀘스트/업적 자동 연동
export function reportAnswer(dispatch, q, result, context) {
  return dispatch({
    type: 'ANSWER',
    verseId: q.answerVerseId || q.verseId,
    kind: q.kind,
    correct: result.correct,
    accuracy: result.accuracy,
    context,
  });
}

export function Bar({ value, max, color = 'var(--accent)', height = 10, label }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="bar" style={{ height }} role="progressbar" aria-valuenow={value} aria-valuemax={max} aria-label={label}>
      <div className="bar-fill" style={{ width: pct + '%', background: color }} />
    </div>
  );
}

export function Stars({ level, max = 5 }) {
  return (
    <span className="stars" title={`숙련도 ${level}/5`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < level ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}

export function RewardText({ reward }) {
  const parts = [];
  if (reward.coins) parts.push(`🪙 ${reward.coins}`);
  if (reward.exp) parts.push(`✨ 경험치 ${reward.exp}`);
  if (reward.tickets) parts.push(`🎟️ 소환권 ${reward.tickets}`);
  if (reward.title) parts.push(`🏷️ 칭호 「${reward.title}」`);
  if (reward.frame) parts.push('🖼️ 프로필 장식');
  if (reward.species) parts.push('🐣 특별 캐릭터');
  return <span className="reward">{parts.join(' · ')}</span>;
}

export function Header({ title, onBack, right }) {
  return (
    <div className="screen-header">
      {onBack && <button className="btn ghost small" onClick={onBack}>← 뒤로</button>}
      <h2>{title}</h2>
      <div className="spacer" />
      {right}
    </div>
  );
}

// ───────── 문제 화면 (모든 미션/전투/학습 공용) ─────────
export function QuestionView({ question, onDone, verses, translation, allowSkip, submitLabel = '제출' }) {
  const [resp, setResp] = useState(() => initResp(question));
  const [result, setResult] = useState(null);
  const [shownQ, setShownQ] = useState(question);
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [question]);

  // 문제가 바뀌면 이전 문제의 답 상태를 쓰지 않도록 그리기 전에 초기화 (유형이 달라도 안전)
  if (shownQ !== question) {
    setShownQ(question);
    setResp(initResp(question));
    setResult(null);
    return null;
  }


  const submit = (override) => {
    if (result) return;
    const r = grade(question, override || resp);
    setResult(r);
  };

  const correctText = () => {
    if (question.answerVerseId) return textOf(verses[question.answerVerseId], translation);
    if (question.kind === 'choice') return question.options[question.answerIndex];
    return textOf(verses[question.verseId], translation);
  };

  return (
    <div className="question">
      <div className="q-kind">{KIND_LABELS[question.kind]}</div>
      <div className="q-prompt">{question.prompt}</div>
      {question.shownText && <blockquote className="verse-text">{question.shownText}</blockquote>}
      {question.kind === 'wordpick' && (
        <blockquote className="verse-text">
          {question.parts.map((p, i) => p.blank
            ? <span key={i} className={'pick-slot' + (result ? (result.correct ? ' correct' : ' wrong') : resp.index != null ? ' filled' : '')}>
                {resp.index != null ? question.options[resp.index] : '\u00a0\u00a0\u00a0\u00a0\u00a0'}
              </span>
            : <span key={i}>{p.text}</span>).reduce((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}
        </blockquote>
      )}

      {question.options && (
        <div className={'options' + (question.kind === 'wordpick' ? ' word-options' : '')}>
          {question.options.map((opt, i) => {
            let cls = 'option';
            if (result) {
              if (i === question.answerIndex) cls += ' correct';
              else if (i === resp.index) cls += ' wrong';
            } else if (i === resp.index) cls += ' picked';
            return (
              <button key={i} className={cls} disabled={!!result} onClick={() => { const r = { index: i }; setResp(r); submit(r); }}>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {question.kind === 'blank' && (
        <div className="blank-text">
          {(() => {
            let bi = -1;
            return question.parts.map((p, i) => {
              if (!p.blank) return <span key={i}>{p.text} </span>;
              bi += 1;
              const idx = bi;
              const ok = result && grade({ ...question, parts: [p] }, { values: [resp.values[idx]] }).correct;
              return (
                <span key={i}>
                  <input
                    ref={idx === 0 ? inputRef : undefined}
                    className={'blank-input' + (result ? (ok ? ' correct' : ' wrong') : '')}
                    style={{ width: Math.max(3, p.answer.length + 1) + 'em' }}
                    value={resp.values[idx] || ''}
                    disabled={!!result}
                    onChange={(e) => { const values = [...resp.values]; values[idx] = e.target.value; setResp({ values }); }}
                    onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && submit()}
                    aria-label={`빈칸 ${idx + 1}`}
                  />
                  {result && !ok && <span className="fix">({p.answer})</span>}{' '}
                </span>
              );
            });
          })()}
        </div>
      )}

      {question.kind === 'order' && (
        <div className="order">
          <div className="order-picked">
            {resp.order.length === 0 && <span className="muted">아래 조각을 순서대로 누르세요</span>}
            {resp.order.map((id, i) => {
              const p = question.pieces.find((x) => x.id === id);
              const cls = result ? (id === i ? 'chip correct' : 'chip wrong') : 'chip';
              return (
                <button key={id} className={cls} disabled={!!result} onClick={() => setResp({ order: resp.order.filter((x) => x !== id) })}>
                  {p.text}
                </button>
              );
            })}
          </div>
          <div className="order-pool">
            {question.pieces.filter((p) => !resp.order.includes(p.id)).map((p) => (
              <button key={p.id} className="chip pool" disabled={!!result} onClick={() => setResp({ order: [...resp.order, p.id] })}>
                {p.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {question.kind === 'full' && (
        <textarea
          ref={inputRef}
          className="full-input"
          rows={4}
          placeholder="기억나는 대로 입력하세요 (띄어쓰기·문장부호는 채점하지 않아요)"
          value={resp.text}
          disabled={!!result}
          onChange={(e) => setResp({ text: e.target.value })}
        />
      )}

      {!result && !question.options && (
        <div className="row gap">
          <button className="btn primary" onClick={() => submit()} disabled={question.kind === 'order' && resp.order.length < question.count}>
            {submitLabel}
          </button>
          {allowSkip && <button className="btn ghost" onClick={() => setResult({ correct: false, accuracy: 0, skipped: true })}>모르겠어요</button>}
        </div>
      )}

      {result && (
        <div className={'feedback ' + (result.correct ? 'ok' : 'ng')}>
          <div className="feedback-title">
            {result.correct ? '정답! 🎉' : result.accuracy > 0 ? `아쉬워요 (정확도 ${Math.round(result.accuracy * 100)}%)` : '오답이에요'}
          </div>
          {!result.correct && (
            <div className="answer-reveal">
              <b>{question.answerVerseId ? refOf(verses[question.answerVerseId]) : question.ref}</b> {question.kind === 'ref' ? '' : correctText()}
            </div>
          )}
          {question.kind === 'full' && result.correct && result.accuracy < 1 && (
            <div className="answer-reveal small">정답: {question.answer}</div>
          )}
          <button className="btn primary" autoFocus onClick={() => onDone(result)}>계속</button>
        </div>
      )}
    </div>
  );
}

function initResp(q) {
  if (q.options) return { index: null };
  if (q.kind === 'blank') return { values: q.parts.filter((p) => p.blank).map(() => '') };
  if (q.kind === 'order') return { order: [] };
  return { text: '' };
}

export function Modal({ children, onClose, wide }) {
  return (
    <div className="modal-back" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={'modal' + (wide ? ' wide' : '')}>
        {onClose && <button className="modal-x" onClick={onClose} aria-label="닫기">✕</button>}
        {children}
      </div>
    </div>
  );
}

export const fmtDate = (ms) => {
  const d = new Date(ms + 9 * 3600e3);
  return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`;
};
