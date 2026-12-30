import { SolutionFigure } from '../../components/ConceptFigure'
import React, { useState } from 'react'
import type { MathQuestion, MathUnit } from '../data/curriculum'
import { MathFormula } from './MathFormula'
import { recordMathAnswer } from '../utils/mathStorage'
import { playCorrectSound } from '../../engine/audioSynthesizer'
import { Scratchpad } from '../../components/Scratchpad'
import { useI18n } from '../../i18n/i18n'

type Props = {
  unit: MathUnit
  onBack: () => void
  onComplete?: () => void
}

/**
 * 數學單元練習引擎 (MathPractice)
 * 提供漸進式題庫作答、KaTeX 數學公式即時渲染、逐步詳解展開、提示系統與錯誤收集。
 */
export const MathPractice: React.FC<Props> = ({ unit, onBack, onComplete }) => {
  const { t, locale } = useI18n()
  const copy = (zhHant: string, en: string) => locale === 'en' ? en : zhHant
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [fillInput, setFillInput] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showScratchpad, setShowScratchpad] = useState(false)
  const [honestyLabel, setHonestyLabel] = useState<boolean | null>(null)

  const questions = unit.questions
  const currentQ: MathQuestion | undefined = questions[currentIndex]
  const isDiscriminantDrill = unit.concepts?.some((c) => c.includes('判別式') || c.toLowerCase().includes('discriminant')) ?? false

  function handleCheckAnswer() {
    if (!currentQ || submitted) return
    if (currentQ.type === 'choice' && selectedOption === null) return
    if (currentQ.type === 'fill' && !fillInput.trim()) return

    let correct = false
    if (currentQ.type === 'choice') {
      correct = selectedOption === currentQ.answer
    } else if (currentQ.type === 'fill') {
      const parsedUser = parseFloat(fillInput.trim())
      const targetAns = typeof currentQ.answer === 'number' ? currentQ.answer : parseFloat(String(currentQ.answer))
      if (!isNaN(parsedUser) && !isNaN(targetAns)) {
        correct = Math.abs(parsedUser - targetAns) < 0.01
      } else {
        correct = fillInput.trim().toLowerCase() === String(currentQ.answer).trim().toLowerCase()
      }
    }

    setIsCorrect(correct)
    if (correct) {
      playCorrectSound()
    }
    setSubmitted(true)
    recordMathAnswer(currentQ.id, correct, 5)
  }

  function handleNext() {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1)
      setSelectedOption(null)
      setFillInput('')
      setSubmitted(false)
      setIsCorrect(false)
      setShowHint(false)
      setHonestyLabel(null)
    } else {
      onComplete?.()
    }
  }

  function handlePracticeKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    // Character shortcuts only apply while the practice region itself has focus.
    // Native controls, editable fields and global/modal controls keep their own keys.
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing || e.repeat) return
    const k = e.key.toLowerCase()
    if (k === 'a' || k === '1') {
      if (!submitted && currentQ?.options && currentQ.options.length > 0) setSelectedOption(0)
    } else if (k === 'b' || k === '2') {
      if (!submitted && currentQ?.options && currentQ.options.length > 1) setSelectedOption(1)
    } else if (k === 'c' || k === '3') {
      if (!submitted && currentQ?.options && currentQ.options.length > 2) setSelectedOption(2)
    } else if (k === 'd' || k === '4') {
      if (!submitted && currentQ?.options && currentQ.options.length > 3) setSelectedOption(3)
    } else if (k === 'enter' || k === ' ') {
      e.preventDefault()
      if (!submitted) {
        handleCheckAnswer()
      } else {
        handleNext()
      }
    } else if (k === 'h') {
      setShowHint((prev) => !prev)
    }
  }

  if (!currentQ) {
    return (
      <div className="math-practice-empty">
        <h3>{copy('此單元目前無練習題', 'This unit has no practice questions yet')}</h3>
        <button type="button" className="btn-primary" onClick={onBack}>
          {copy('返回今日學習', 'Back to today')}
        </button>
      </div>
    )
  }

  const isLastQuestion = currentIndex + 1 >= questions.length

  return (
    <div
      className="math-practice-shell"
      role="region"
      aria-label={unit.title}
      aria-keyshortcuts="A B C D 1 2 3 4 Enter Space H"
      tabIndex={0}
      onKeyDown={handlePracticeKeyDown}
    >
      <div className="practice-top-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button type="button" className="btn-back" onClick={onBack}>
          ← {copy('返回單元', 'Back to unit')}
        </button>
        <div className="practice-progress-pill">
          {copy('第', 'Question')} <strong>{currentIndex + 1}</strong> / {questions.length} {locale === 'en' ? '' : '題'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <div className="practice-unit-tag">{unit.title}</div>
          <button
            type="button"
            className="pill-btn"
            style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}
            onClick={(event) => { event.currentTarget.focus(); setShowScratchpad(!showScratchpad) }}
            aria-expanded={showScratchpad}
            aria-haspopup="dialog"
            aria-controls={showScratchpad ? 'math-practice-scratchpad' : undefined}
          >
            ✏️ {copy('草稿紙', 'Scratchpad')}
          </button>
        </div>
      </div>

      <Scratchpad id="math-practice-scratchpad" isOpen={showScratchpad} onClose={() => setShowScratchpad(false)} />

      <div className="practice-card">
        <div className="question-header">
          <span className="diff-badge">{copy('難度', 'Difficulty')} ★{currentQ.difficulty}</span>
          <span className="strand-tag">{currentQ.title}</span>
        </div>

        <div className="question-body">
          <MathFormula math={currentQ.question} block={false} />
        </div>

        {/* 作答區 */}
        <div className="answer-section">
          {currentQ.type === 'choice' && currentQ.options && (
            <div className="options-grid">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx
                let optClass = 'option-btn'
                if (isSelected) optClass += ' selected'
                if (submitted) {
                  if (idx === currentQ.answer) optClass += ' correct-opt'
                  else if (isSelected && !isCorrect) optClass += ' wrong-opt'
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    className={optClass}
                    onClick={() => !submitted && setSelectedOption(idx)}
                    aria-pressed={isSelected}
                    disabled={submitted}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                    <span className="opt-text">
                      <MathFormula math={opt} />
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {currentQ.type === 'fill' && (
            <div className="fill-input-group">
              <label className="practice-answer-label" htmlFor="math-practice-answer">
                {t('math.practice.answerLabel')}
              </label>
              <input
                id="math-practice-answer"
                type="text"
                value={fillInput}
                onChange={(e) => setFillInput(e.target.value)}
                placeholder={t('math.practice.answerPlaceholder')}
                disabled={submitted}
                className="fill-text-input"
                aria-invalid={submitted && !isCorrect}
                aria-errormessage={submitted && !isCorrect ? 'math-practice-grade' : undefined}
                aria-describedby={submitted ? 'math-practice-grade' : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !submitted) handleCheckAnswer()
                }}
              />
            </div>
          )}
        </div>

        {/* 提示與檢查按鈕 */}
        <div className="action-buttons-row">
          {currentQ.hint && !submitted && (
            <button
              type="button"
              className="btn-hint-toggle"
              onClick={() => setShowHint(!showHint)}
              aria-expanded={showHint}
              aria-controls={showHint ? 'math-practice-hint' : undefined}
            >
              {showHint ? copy('隱藏提示', 'Hide hint') : copy('💡 提示', '💡 Hint')}
            </button>
          )}

          {!submitted ? (
            <button
              type="button"
              className="btn-primary btn-submit-answer"
              onClick={handleCheckAnswer}
              disabled={
                currentQ.type === 'choice'
                  ? selectedOption === null
                  : fillInput.trim() === ''
              }
            >
              {copy('確認答案', 'Check answer')}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary btn-next-question"
              onClick={handleNext}
            >
              {isLastQuestion ? copy('完成練習 🎉', 'Finish practice 🎉') : copy('下一題 →', 'Next question →')}
            </button>
          )}
        </div>

        {/* 提示面板 */}
        {showHint && currentQ.hint && !submitted && (
          <div id="math-practice-hint" className="hint-card">
            <strong>{copy('解題靈感：', 'Hint:')}</strong>
            <MathFormula math={currentQ.hint} />
          </div>
        )}

        {/* 解析區 */}
        {submitted && (
          <div className={`solution-card ${isCorrect ? 'sol-correct' : 'sol-wrong'}`}>
            <div id="math-practice-grade" className="solution-status" role="status" aria-live="polite" aria-atomic="true">
              {isCorrect ? copy('✅ 答對了！+5 XP', '✅ Correct! +5 XP') : copy('❌ 答錯了，已自動收入錯題本', '❌ Incorrect. Added to the error vault.')}
            </div>
            <div className="solution-content">
              <strong>{copy('【逐步詳解】', 'Step-by-step solution')}</strong>
              <SolutionFigure subject="math" key={currentQ.id} q={currentQ} given={selectedOption ?? fillInput} />
              <MathFormula math={currentQ.solution} block={true} />
            </div>
            {currentQ.competency && (
              <div className="competency-note">
                <span>{copy('108 課綱核心素養：', 'Curriculum competency: ')}{currentQ.competency}</span>
              </div>
            )}
            {submitted && isDiscriminantDrill && (
              <div className="honesty-labels">
                <strong>{copy('誠實練習標籤（判別式專用）', 'Honesty labels (discriminant practice)')}</strong>
                <div className="honesty-options">
                  <label>
                    <input
                      type="checkbox"
                      checked={honestyLabel === true}
                      onChange={() => setHonestyLabel(true)}
                    />{' '}
                    {copy('我獨立完成，未偷看答案或提示', 'I solved independently without viewing answers or hints')}
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={honestyLabel === false}
                      onChange={() => setHonestyLabel(false)}
                    />{' '}
                    {copy('我使用了提示或參考', 'I used hints or references')}
                  </label>
                </div>
                {honestyLabel !== null && (
                  <div className="honesty-note">
                    {copy('感謝誠實回報！這有助於真實追蹤學習進度。', 'Thank you for reporting honestly. This helps track real learning progress.')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
