import { SolutionFigure } from '../../components/ConceptFigure'
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import {
  MOCK_EXAMS,
  practiceScoreLabel,
  type MathMockExamDefinition,
  type MockExamType,
} from '../data/mockExams'
import { MathFormula } from './MathFormula'
import { recordMockScore, loadMathProgress, saveMathProgress } from '../utils/mathStorage'
import { useI18n } from '../../i18n/i18n'
import { localizeMathExam } from '../../i18n/mathTeachingCopy'
import type { UiLocale } from '../../i18n/locale'

type Props = {
  onExit: () => void
}

export type MathMockScoreResult = {
  correctCount: number
  totalCount: number
  percentage: number
  wrongQuestionIds: string[]
}

/** 只由穩定評分事實與目前語系的題卷推導顯示文案。 */
// oxlint-disable-next-line react/only-export-components -- 聚焦測試需直接驗證純函式，且不另增平行模組。
export function deriveMathMockResultDisplay(
  result: MathMockScoreResult,
  exam: MathMockExamDefinition,
  locale: UiLocale,
): { scaleGrade: string; weakStrands: string[] } {
  const wrongQuestionIds = new Set(result.wrongQuestionIds)
  const weakStrands = Array.from(
    new Set(
      exam.questions
        .filter((question) => wrongQuestionIds.has(question.id))
        .map((question) => question.title),
    ),
  )

  return {
    scaleGrade:
      locale === 'en'
        ? `Correct ${result.correctCount} of ${result.totalCount}. This is a practice-paper result, not an official level or scaled score.`
        : practiceScoreLabel(result.correctCount, result.totalCount),
    weakStrands,
  }
}

/**
 * 三張短練習卷。答對率不換算會考等級或學測級分。
 */
export const MathMockExam: React.FC<Props> = ({ onExit }) => {
  const { locale } = useI18n()
  const copy = (zhHant: string, en: string) => locale === 'en' ? en : zhHant
  const [examType, setExamType] = useState<MockExamType>('cap')
  const [isStarted, setIsStarted] = useState(false)
  const [answers, setAnswers] = useState<Record<number, any>>({})
  const [isFinished, setIsFinished] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number>(80 * 60)
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(true)
  const timerRef = useRef<number | null>(null)
  const examHeadingRef = useRef<HTMLHeadingElement>(null)
  const resultHeadingRef = useRef<HTMLHeadingElement>(null)
  const [scoreResult, setScoreResult] = useState<MathMockScoreResult | null>(null)
  const [flagged, setFlagged] = useState<Record<number, boolean>>({})

  const exam = useMemo(() => localizeMathExam(MOCK_EXAMS[examType], locale), [examType, locale])
  const resultDisplay = useMemo(
    () => scoreResult && deriveMathMockResultDisplay(scoreResult, exam, locale),
    [exam, locale, scoreResult],
  )

  useEffect(() => {
    if (!isStarted) return
    if (isFinished) resultHeadingRef.current?.focus()
    else examHeadingRef.current?.focus()
  }, [isStarted, isFinished])

  // 初始化時長
  const defaultMinutes = examType === 'cap' ? 80 : examType === 'gsat' ? 100 : 40

  function handleStart() {
    setAnswers({})
    setFlagged({})
    setIsFinished(false)
    setTimeLeft(defaultMinutes * 60)
    setIsTimerRunning(true)
    setIsStarted(true)
  }

  function handleSelectOption(qIndex: number, optIndex: number) {
    if (isFinished) return
    setAnswers((prev) => ({ ...prev, [qIndex]: optIndex }))
  }

  function handleFillAnswer(qIndex: number, val: string) {
    if (isFinished) return
    setAnswers((prev) => ({ ...prev, [qIndex]: val }))
  }

  const handleSubmit = useCallback(() => {
    let correct = 0
    const wrongQIds: string[] = []

    exam.questions.forEach((q, idx) => {
      const userAns = answers[idx]
      let qCorrect = false
      if (q.type === 'choice') {
        qCorrect = userAns === q.answer
      } else if (q.type === 'fill') {
        const parsed = parseFloat(String(userAns || '').trim())
        const target = typeof q.answer === 'number' ? q.answer : parseFloat(String(q.answer))
        if (!isNaN(parsed) && !isNaN(target)) {
          qCorrect = Math.abs(parsed - target) < 0.01
        } else {
          qCorrect = String(userAns || '').trim().toLowerCase() === String(q.answer).trim().toLowerCase()
        }
      }

      if (qCorrect) {
        correct++
      } else {
        wrongQIds.push(q.id)
      }
    })

    const pct = Math.round((correct / exam.questions.length) * 100)

    // 自動將錯題寫入 LocalStorage
    try {
      const currentProgress = loadMathProgress()
      const errorSet = new Set(currentProgress.errorQuestions)
      wrongQIds.forEach((id) => errorSet.add(id))
      saveMathProgress({
        ...currentProgress,
        errorQuestions: Array.from(errorSet),
      })
    } catch {
      /* ignore */
    }

    setScoreResult({
      correctCount: correct,
      totalCount: exam.questions.length,
      percentage: pct,
      wrongQuestionIds: wrongQIds,
    })
    setIsFinished(true)
    recordMockScore(examType, pct)
  }, [answers, exam, examType])

  // Keep the countdown interval independent from answers. A separate effect
  // submits when the stable countdown reaches zero, so the latest answer
  // snapshot is graded without resetting the timer after every response.
  useEffect(() => {
    if (!isStarted || isFinished || !isTimerRunning) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isStarted, isFinished, isTimerRunning])

  useEffect(() => {
    if (isStarted && !isFinished && timeLeft === 0) handleSubmit()
  }, [handleSubmit, isFinished, isStarted, timeLeft])

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <div className="math-mock-shell" lang={locale}>
      {!isStarted ? (
        <div className="mock-intro-card">
          <div className="mock-nav-tabs">
            <button
              type="button"
              className={`mock-tab ${examType === 'elementary' ? 'active' : ''}`}
              aria-pressed={examType === 'elementary'}
              onClick={() => setExamType('elementary')}
            >
              {copy('國小練習卷', 'Elementary practice')}
            </button>
            <button
              type="button"
              className={`mock-tab ${examType === 'cap' ? 'active' : ''}`}
              aria-pressed={examType === 'cap'}
              onClick={() => setExamType('cap')}
            >
              {copy('國中練習卷', 'Junior high practice')}
            </button>
            <button
              type="button"
              className={`mock-tab ${examType === 'gsat' ? 'active' : ''}`}
              aria-pressed={examType === 'gsat'}
              onClick={() => setExamType('gsat')}
            >
              {copy('高中練習卷', 'Senior high practice')}
            </button>
          </div>

          <div className="mock-details">
            <h2>{exam.title}</h2>
            <p className="mock-sub">{exam.subtitle}</p>
            <div className="exam-meta-grid">
              <div className="meta-cell">
                <span>{copy('適合學段', 'Target grades')}</span>
                <strong>{exam.targetGrade}</strong>
              </div>
              <div className="meta-cell">
                <span>{copy('測驗題數', 'Questions')}</span>
                <strong>{exam.questions.length} {copy('題', 'questions')}</strong>
              </div>
              <div className="meta-cell">
                <span>{copy('評分標準', 'Scoring')}</span>
                <strong>{exam.gradingScale}</strong>
              </div>
            </div>
            <div className="mock-actions">
              <button type="button" className="btn-primary btn-start-exam" onClick={handleStart}>
                {copy('開始練習卷', 'Start practice')}
              </button>
              <button type="button" className="btn-back" onClick={onExit}>
                {copy('返回今日學習', 'Back to today')}
              </button>
            </div>
          </div>
        </div>
      ) : !isFinished ? (
        <div className="mock-exam-body">
          <div className="exam-header-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <h3 ref={examHeadingRef} tabIndex={-1} style={{ margin: 0 }}>{exam.title}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span
                className="exam-timer-pill"
                style={{
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: '999px',
                  background: timeLeft < 300 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                  color: timeLeft < 300 ? '#ef4444' : '#3b82f6',
                  border: `1px solid ${timeLeft < 300 ? 'rgba(239, 68, 68, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`,
                }}
              >
                ⏱️ {formatTimer(timeLeft)}
              </span>
              <button
                type="button"
                className="pill-btn"
                style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
                onClick={() => setIsTimerRunning(!isTimerRunning)}
              >
                {isTimerRunning ? copy('⏸️ 暫停', '⏸️ Pause') : copy('▶️ 繼續', '▶️ Resume')}
              </button>
            </div>
          </div>

          {/* 頂部題號導覽膠囊網格 */}
          <div
            className="exam-nav-grid"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.3rem',
              marginBottom: '0.85rem',
              padding: '0.5rem',
              background: 'var(--surface-soft)',
              borderRadius: '8px',
            }}
          >
            {exam.questions.map((_, idx) => {
              const isAnswered = answers[idx] !== undefined && answers[idx] !== ''
              const isFlagged = flagged[idx]
              return (
                <button
                  key={idx}
                  type="button"
                  style={{
                    width: '32px',
                    height: '28px',
                    borderRadius: '6px',
                    border: isFlagged ? '1.5px solid #f59e0b' : '1px solid var(--line)',
                    background: isFlagged ? '#fef3c7' : isAnswered ? '#3b82f6' : 'var(--surface)',
                    color: isFlagged ? '#b45309' : isAnswered ? '#ffffff' : 'var(--text)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.15s ease',
                  }}
                  onClick={() => {
                    const el = document.getElementById(`math-mock-q-${idx}`)
                    if (el) {
                      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                      el.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'center' })
                      el.focus({ preventScroll: true })
                    }
                  }}
                  aria-label={`第 ${idx + 1} 題，${isAnswered ? '已作答' : '未作答'}${isFlagged ? '，已標記' : ''}`}
                >
                  {idx + 1}
                  {isFlagged && ' 🚩'}
                </button>
              )
            })}
          </div>

          <div className="mock-questions-list">
            {exam.questions.map((q, idx) => (
              <div key={q.id} id={`math-mock-q-${idx}`} className="mock-q-item" role="group" tabIndex={-1} aria-labelledby={`math-mock-number-${idx}`}>
                <div className="mock-q-num" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span id={`math-mock-number-${idx}`}>
                    {copy(`第 ${idx + 1} 題（難度 ★${q.difficulty}）`, `Question ${idx + 1} (difficulty ★${q.difficulty})`)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFlagged((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    aria-pressed={Boolean(flagged[idx])}
                    style={{
                      border: flagged[idx] ? '1px solid #f59e0b' : '1px solid var(--line)',
                      background: flagged[idx] ? '#fef3c7' : 'transparent',
                      color: flagged[idx] ? '#b45309' : 'var(--muted)',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                      transition: 'all 0.15s ease',
                    }}
                    title={flagged[idx] ? copy('點擊取消標記', 'Remove flag') : copy('點擊標記此題為不確定', 'Flag this question as uncertain')}
                  >
                    {flagged[idx] ? copy('🚩 已標記', '🚩 Flagged') : copy('🏳️ 標記', '🏳️ Flag')}
                  </button>
                </div>
                <div id={`math-mock-prompt-${idx}`} className="mock-q-text">
                  <MathFormula math={q.question} />
                </div>

                {q.type === 'choice' && q.options && (
                  <div className="mock-options">
                    {q.options.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        className={`mock-opt-btn ${answers[idx] === oIdx ? 'selected' : ''}`}
                        onClick={() => handleSelectOption(idx, oIdx)}
                        aria-pressed={answers[idx] === oIdx}
                      >
                        <span className="opt-char">{String.fromCharCode(65 + oIdx)}</span>
                        <MathFormula math={opt} />
                      </button>
                    ))}
                  </div>
                )}

                {q.type === 'fill' && (
                  <div className="mock-fill">
                    <input
                      type="text"
                      aria-labelledby={`math-mock-number-${idx} math-mock-prompt-${idx}`}
                      placeholder={copy('請輸入答案', 'Enter your answer')}
                      value={answers[idx] || ''}
                      onChange={(e) => handleFillAnswer(idx, e.target.value)}
                      className="fill-text-input"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mock-footer-bar">
            <button type="button" className="btn-secondary" onClick={() => setIsStarted(false)}>
              {copy('放棄交卷', 'Exit without submitting')}
            </button>
            <button type="button" className="btn-primary" onClick={handleSubmit}>
              {copy('交卷評分 📝', 'Submit for scoring 📝')}
            </button>
          </div>
        </div>
      ) : (
        <div className="mock-result-card">
          <div className="result-header">
            <h3 ref={resultHeadingRef} tabIndex={-1}>{exam.title} · {copy('答對紀錄', 'Result')}</h3>
          </div>

          <div className="score-hero">
            <div className="score-circle">
              <span className="score-num">{scoreResult?.percentage}</span>
              <span className="score-unit">%</span>
            </div>
            <div className="scale-result">
              <span className="scale-label">{copy('這一卷：', 'This paper:')}</span>
              <strong className="scale-badge">{resultDisplay?.scaleGrade}</strong>
              <p>{copy(`答對 ${scoreResult?.correctCount} / ${scoreResult?.totalCount} 題`, `Correct ${scoreResult?.correctCount} of ${scoreResult?.totalCount}`)}</p>
            </div>
          </div>

          {resultDisplay && resultDisplay.weakStrands.length > 0 && (
            <div className="weakness-box">
              <h4>🎯 {copy('弱點觀念複習建議：', 'Topics to review:')}</h4>
              <ul>
                {resultDisplay.weakStrands.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {exam.questions.map((q, idx) => <details key={q.id}><summary>{idx + 1} · {q.title}</summary><SolutionFigure subject="math" key={q.id} q={q} given={answers[idx]} /><MathFormula math={q.solution} block /></details>)}
          <div className="result-actions">
            <button type="button" className="btn-primary" onClick={() => setIsStarted(false)}>
              {copy('再測一次', 'Try again')}
            </button>
            <button type="button" className="btn-back" onClick={onExit}>
              {copy('返回學習中心', 'Back to learning center')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
