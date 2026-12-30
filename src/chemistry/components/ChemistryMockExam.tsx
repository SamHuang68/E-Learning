import { SolutionFigure } from '../../components/ConceptFigure'
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  CHEMISTRY_MOCK_EXAMS,
  type ChemistryMockExam as ChemistryMockExamType,
} from '../data/mockExams'
import { type ChemistryStrand, type ChemistryQuestion, chemistryStrandMessageKey } from '../data/curriculum'
import { MathFormula } from '../../math/components/MathFormula'
import {
  loadChemistryProgress,
  saveChemistryProgress,
  type ChemistryProgressState,
} from '../utils/chemistryStorage'
import { useI18n } from '../../i18n/i18n'
import { localizeChemistryMockExam } from '../locale/content'

type Props = {
  onSaveScore: (examId: string, score: number) => void
  onNavigateVault?: () => void
}

/** 化學五大領域圖標與診斷建議；顯示名稱走 i18n taxonomy keys */
const STRAND_CONFIG: Record<
  ChemistryStrand,
  { icon: string; advice: string; adviceEn: string }
> = {
  matter_structure: {
    icon: '🔬',
    advice: '加強同分異構物路易斯結構、孤對電子數、分子極性與分子間作用力（氫鍵/凡得瓦力）判讀。',
    adviceEn: 'Review Lewis structures, lone pairs, molecular polarity, isomers, and intermolecular forces.',
  },
  reactions: {
    icon: '⚗️',
    advice: '熟練反應質量守恆定律、限量試劑判斷與標準狀況 (STP: 0°C, 1atm) 氣體莫耳體積 22.4 L/mol 換算。',
    adviceEn: 'Practise mass conservation, limiting reagents, and gas-molar-volume conversions at STP.',
  },
  equilibrium_kinetics: {
    icon: '⏱️',
    advice: '熟練初速率法聯立推導反應級數、勒沙特列平衡移動原則與平衡常數 K 運算。',
    adviceEn: 'Practise initial-rate derivations, equilibrium constants, and Le Chatelier shifts.',
  },
  electrochemistry: {
    icon: '🔋',
    advice: '複習酸鹼緩衝溶液 pH 計算 (Henderson-Hasselbalch)、指示劑變色區間與電池能斯特電位分析。',
    adviceEn: 'Review buffer pH, indicator ranges, cell potentials, and Nernst-equation reasoning.',
  },
  organic: {
    icon: '🌿',
    advice: '掌握酯化與加成反應機構、官能基性質鑑別與綠色化學 12 原則原子經濟性評估。',
    adviceEn: 'Review esterification, addition, functional-group tests, and atom economy.',
  },
}

/**
 * 判斷學生化學作答是否正確 (支援單選 choice、多選 multi-choice 與填充 fill)
 */
function checkIsQuestionCorrect(
  question: ChemistryQuestion,
  userAnswer: any,
): boolean {
  if (userAnswer === undefined || userAnswer === null || userAnswer === '') {
    return false
  }

  // 多選題判定
  if (question.type === 'multi-choice' || Array.isArray(question.answer)) {
    const targetArr: string[] = (
      Array.isArray(question.answer) ? question.answer : [question.answer]
    )
      .map((item) => {
        if (typeof item === 'number') return String.fromCharCode(65 + item)
        return String(item).trim().toUpperCase()
      })
      .sort()

    const userArr: string[] = (
      Array.isArray(userAnswer) ? userAnswer : [userAnswer]
    )
      .map((item) => {
        if (typeof item === 'number') return String.fromCharCode(65 + item)
        return String(item).trim().toUpperCase()
      })
      .sort()

    if (targetArr.length !== userArr.length) return false
    return targetArr.every((val, idx) => val === userArr[idx])
  }

  // 填充題判定 (支援數值誤差與字串比對)
  if (question.type === 'fill') {
    const userStr = String(userAnswer).trim()
    const targetStr = String(question.answer).trim()
    const parsedUser = parseFloat(userStr)
    const parsedTarget = parseFloat(targetStr)
    if (!isNaN(parsedUser) && !isNaN(parsedTarget)) {
      return Math.abs(parsedUser - parsedTarget) < 0.05
    }
    return userStr.toLowerCase() === targetStr.toLowerCase()
  }

  // 單選題判定 (數字 index vs 字母 'A'/'B'/'C'/'D')
  if (typeof question.answer === 'number') {
    if (typeof userAnswer === 'number') return userAnswer === question.answer
    if (typeof userAnswer === 'string') {
      const letterIdx = userAnswer.trim().toUpperCase().charCodeAt(0) - 65
      return (
        userAnswer.trim() === String(question.answer) ||
        letterIdx === question.answer
      )
    }
  }

  if (typeof question.answer === 'string') {
    const targetTrimmed = question.answer.trim().toUpperCase()
    if (typeof userAnswer === 'number') {
      const userLetter = String.fromCharCode(65 + userAnswer)
      return (
        targetTrimmed === userLetter || targetTrimmed === String(userAnswer)
      )
    }
    if (typeof userAnswer === 'string') {
      return targetTrimmed === userAnswer.trim().toUpperCase()
    }
  }

  return false
}

/**
 * 格式化時間 (秒數轉 MM:SS 或 HH:MM:SS)
 */
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

/**
 * 臺灣 108 課綱化學全真模擬考試系統 (ChemistryMockExam)
 */
export const ChemistryMockExam: React.FC<Props> = ({
  onSaveScore,
  onNavigateVault,
}) => {
  const { t, locale } = useI18n()
  const isEnglish = locale === 'en'
  const exams = useMemo(
    () => Object.values(CHEMISTRY_MOCK_EXAMS).map((item) => localizeChemistryMockExam(item, locale)),
    [locale],
  )
  const [selectedExamId, setSelectedExamId] = useState<string>(
    exams[0]?.id || 'exam_cap_chemistry',
  )
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false)
  const [isPaused, setIsPaused] = useState<boolean>(false)
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0)
  const [autoSubmittedNotice, setAutoSubmittedNotice] = useState<boolean>(false)
  const [syncedErrorCount, setSyncedErrorCount] = useState<number>(0)
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({})

  const exam: ChemistryMockExamType =
    exams.find((e) => e.id === selectedExamId) || exams[0]
  const initialSeconds = (exam.durationMinutes || 40) * 60
  const [timeLeft, setTimeLeft] = useState<number>(initialSeconds)

  const timerRef = useRef<number | null>(null)

  // 切換試卷時重置狀態與計時器
  useEffect(() => {
    setAnswers({})
    setFlaggedQuestions({})
    setIsSubmitted(false)
    setIsPaused(false)
    setAutoSubmittedNotice(false)
    setSyncedErrorCount(0)
    setTimeSpentSeconds(0)
    setTimeLeft((exam.durationMinutes || 40) * 60)
  }, [selectedExamId, exam.durationMinutes])

  // 滾動跳轉至指定題目卡片
  function scrollToQuestion(qId: string) {
    const el = document.getElementById(`chemistry-q-${qId}`)
    if (el) {
      el.focus({ preventScroll: true })
      el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' })
    }
  }

  // 交卷並計算成績，同時將錯題自動收入 LocalStorage 的 errorQuestions
  const handleCalculateScore = useCallback(
    (forceSubmit = false) => {
      if (isSubmitted && !forceSubmit) return

      let correctCount = 0
      const wrongIds: string[] = []
      const totalQuestions = exam.questions.length

      exam.questions.forEach((q) => {
        const isCorrect = checkIsQuestionCorrect(q, answers[q.id])
        if (isCorrect) {
          correctCount++
        } else {
          wrongIds.push(q.id)
        }
      })

      const percentage = Math.round(
        (correctCount / Math.max(1, totalQuestions)) * 100,
      )
      const finalScore = Math.min(100, percentage)

      // 自動同步寫入 LocalStorage 的 errorQuestions 錯題本
      try {
        const currentProg: ChemistryProgressState = loadChemistryProgress()
        const errorSet = new Set(currentProg.errorQuestions)
        const completedSet = new Set(currentProg.completedQuestions)

        exam.questions.forEach((q) => {
          const isOk = checkIsQuestionCorrect(q, answers[q.id])
          if (isOk) {
            completedSet.add(q.id)
          } else {
            errorSet.add(q.id)
          }
        })

        const updatedProgress: ChemistryProgressState = {
          ...currentProg,
          errorQuestions: Array.from(errorSet),
          completedQuestions: Array.from(completedSet),
          examScores: {
            ...currentProg.examScores,
            [exam.id]: Math.max(currentProg.examScores[exam.id] ?? 0, finalScore),
          },
          xp: currentProg.xp + Math.round(finalScore / 2),
        }

        saveChemistryProgress(updatedProgress)
        setSyncedErrorCount(wrongIds.length)
      } catch {
        /* ignore storage err */
      }

      setIsSubmitted(true)
      setIsPaused(true)
      onSaveScore(exam.id, finalScore)
    },
    [isSubmitted, exam, answers, onSaveScore],
  )

  // 倒數計時器排程
  useEffect(() => {
    if (isSubmitted || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = window.setInterval(() => {
      setTimeSpentSeconds((prev) => prev + 1)
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          setAutoSubmittedNotice(true)
          handleCalculateScore(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isSubmitted, isPaused, handleCalculateScore])

  // 單選題點選處理
  function handleSelectOpt(qId: string, optIdx: number) {
    if (isSubmitted) return
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }))
  }

  // 多選題勾選切換
  function handleToggleMultiOpt(qId: string, optIdx: number) {
    if (isSubmitted) return
    const currentList: number[] = Array.isArray(answers[qId])
      ? [...answers[qId]]
      : []
    const idxInList = currentList.indexOf(optIdx)
    if (idxInList >= 0) {
      currentList.splice(idxInList, 1)
    } else {
      currentList.push(optIdx)
    }
    setAnswers((prev) => ({ ...prev, [qId]: currentList.sort() }))
  }

  // 填充題輸入處理
  function handleFillAnswer(qId: string, val: string) {
    if (isSubmitted) return
    setAnswers((prev) => ({ ...prev, [qId]: val }))
  }

  // 計時器暫停 / 繼續
  function handleTogglePause() {
    if (isSubmitted) return
    setIsPaused((prev) => !prev)
  }

  // 計時器重置
  function handleResetTimer() {
    if (isSubmitted) return
    setTimeLeft(initialSeconds)
    setTimeSpentSeconds(0)
    setIsPaused(false)
  }

  // 診斷報告統計 (各單元/領域答對率)
  const diagnosticReport = useMemo(() => {
    if (!isSubmitted) return null

    let correctTotal = 0
    const strandMap: Record<
      string,
      { total: number; correct: number; strand: ChemistryStrand }
    > = {}

    exam.questions.forEach((q) => {
      const isCorrect = checkIsQuestionCorrect(q, answers[q.id])
      if (isCorrect) correctTotal++

      const strand = q.strand || 'matter_structure'
      if (!strandMap[strand]) {
        strandMap[strand] = { total: 0, correct: 0, strand }
      }
      strandMap[strand].total += 1
      if (isCorrect) {
        strandMap[strand].correct += 1
      }
    })

    const percentage = Math.round(
      (correctTotal / Math.max(1, exam.questions.length)) * 100,
    )

    // 計算各考試類型對應級分或等級
    let gradeRating = ''
    if (exam.targetExam === 'CAP') {
      if (percentage >= 90) gradeRating = isEnglish ? 'A++ (Advanced Mastery)' : 'A++ (精熟頂級)'
      else if (percentage >= 80) gradeRating = isEnglish ? 'A+ (Strong Mastery)' : 'A+ (精熟優等)'
      else if (percentage >= 70) gradeRating = isEnglish ? 'A (Mastery)' : 'A (精熟基礎)'
      else if (percentage >= 60) gradeRating = isEnglish ? 'B++ (Upper Foundation)' : 'B++ (基礎前段)'
      else if (percentage >= 50) gradeRating = isEnglish ? 'B+ (Mid Foundation)' : 'B+ (基礎中段)'
      else if (percentage >= 40) gradeRating = isEnglish ? 'B (Developing Foundation)' : 'B (基礎後段)'
      else gradeRating = isEnglish ? 'C (Needs Review)' : 'C (待加強)'
    } else if (exam.targetExam === 'GSAT') {
      const gsatScale = Math.min(
        15,
        Math.max(1, Math.round((percentage / 100) * 15)),
      )
      const level =
        gsatScale >= 13
          ? isEnglish ? 'Top Benchmark' : '頂標'
          : gsatScale >= 11
            ? isEnglish ? 'Upper Benchmark' : '前標'
            : gsatScale >= 8
              ? isEnglish ? 'Average Benchmark' : '均標'
              : gsatScale >= 5
                ? isEnglish ? 'Lower Benchmark' : '後標'
                : isEnglish ? 'Base Benchmark' : '底標'
      gradeRating = isEnglish ? `${gsatScale} points (${level})` : `${gsatScale} 級分 (${level})`
    } else {
      const astScale = Math.min(
        60,
        Math.max(1, Math.round((percentage / 100) * 60)),
      )
      const level =
        astScale >= 50
          ? isEnglish ? 'Top Benchmark' : '頂標'
          : astScale >= 42
            ? isEnglish ? 'Upper Benchmark' : '前標'
            : astScale >= 30
              ? isEnglish ? 'Average Benchmark' : '均標'
              : astScale >= 20
                ? isEnglish ? 'Lower Benchmark' : '後標'
                : isEnglish ? 'Base Benchmark' : '底標'
      gradeRating = isEnglish ? `${astScale} points (${level})` : `${astScale} 級分 (${level})`
    }

    const strandList = Object.values(strandMap).map((item) => {
      const rate = Math.round((item.correct / item.total) * 100)
      const info = STRAND_CONFIG[item.strand] || {
        icon: '🧪',
        advice: '持續針對核心概念進行試題演練。',
        adviceEn: 'Continue practising questions that target the core concepts.',
      }
      return {
        strand: item.strand,
        name: t(chemistryStrandMessageKey(item.strand)),
        icon: info.icon,
        advice: isEnglish ? info.adviceEn : info.advice,
        total: item.total,
        correct: item.correct,
        rate,
      }
    })

    return {
      score: percentage,
      correctTotal,
      totalQuestions: exam.questions.length,
      gradeRating,
      strands: strandList,
    }
  }, [isSubmitted, exam, answers, t, isEnglish])

  // 已作答題數統計
  const answeredCount = useMemo(() => {
    return exam.questions.filter((q) => {
      const ans = answers[q.id]
      if (ans === undefined || ans === null || ans === '') return false
      if (Array.isArray(ans) && ans.length === 0) return false
      return true
    }).length
  }, [exam, answers])

  const isTimeUrgent = timeLeft <= 300 && !isSubmitted // 少於 5 分鐘

  return (
    <div
      className="math-mock-shell chemistry-mock-shell"
      lang={locale}
      style={{
        maxWidth: '920px',
        margin: '0 auto',
        padding: '0.5rem',
        boxSizing: 'border-box',
      }}
    >
      {/* 試卷切換標籤頁 */}
      <div
        className="mock-nav-tabs"
        style={{
          display: 'flex',
          gap: '0.4rem',
          flexWrap: 'wrap',
          marginBottom: '0.75rem',
          borderBottom: '2px solid var(--line)',
          paddingBottom: '0.4rem',
        }}
      >
        {exams.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className={`mock-tab ${selectedExamId === ex.id ? 'active' : ''}`}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              border: 'none',
              background:
                selectedExamId === ex.id ? '#059669' : 'var(--surface-subtle)',
              color: selectedExamId === ex.id ? '#ffffff' : 'var(--ink)',
              transition: 'all 0.2s ease',
            }}
            aria-pressed={selectedExamId === ex.id}
            onClick={() => setSelectedExamId(ex.id)}
          >
            {ex.title}
          </button>
        ))}
      </div>

      {/* 試卷介紹標題與倒數計時控制列 */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: '12px',
          padding: '0.75rem 1rem',
          marginBottom: '0.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.6rem',
        }}
      >
        <div>
          <h3
            style={{
              margin: '0 0 0.2rem 0',
              fontSize: '1.05rem',
              color: '#059669',
            }}
          >
            {exam.title} ({exam.targetExam})
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: '0.78rem',
              color: 'var(--muted)',
              wordBreak: 'break-word',
            }}
          >
            {exam.subtitle}
          </p>
        </div>

        {/* 倒數計時器模組 (Countdown Timer) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: isTimeUrgent ? '#fef2f2' : '#ecfdf5',
            border: `1px solid ${isTimeUrgent ? '#f87171' : '#a7f3d0'}`,
            borderRadius: '999px',
            padding: '0.3rem 0.75rem',
          }}
        >
          <span
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              color: isTimeUrgent ? '#dc2626' : '#047857',
            }}
          >
            ⏱️ {formatTime(timeLeft)}
          </span>

          {!isSubmitted && (
            <>
              <button
                type="button"
                aria-pressed={isPaused}
                onClick={handleTogglePause}
                title={isPaused
                  ? isEnglish ? 'Resume timer' : '繼續計時'
                  : isEnglish ? 'Pause timer' : '暫停計時'}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  fontSize: '0.75rem',
                  color: '#059669',
                }}
              >
                {isPaused
                  ? isEnglish ? '▶️ Resume' : '▶️ 繼續'
                  : isEnglish ? '⏸️ Pause' : '⏸️ 暫停'}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                title={isEnglish ? 'Reset timer' : '重設計時器'}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  fontSize: '0.75rem',
                  color: 'var(--muted)',
                }}
              >
                🔄 {isEnglish ? 'Reset' : '重設'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* 頂部題號導覽膠囊網格 (Capsule Navigation Grid) */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: '12px',
          padding: '0.6rem 0.85rem',
          marginBottom: '0.75rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.4rem',
            fontSize: '0.78rem',
            color: 'var(--muted)',
          }}
        >
          <span>
            📌 {isEnglish ? 'Question Navigator' : '題號導覽'} ({isEnglish ? 'answered' : '已答'}{' '}
            {answeredCount} / {exam.questions.length} {isEnglish ? 'questions' : '題'})
          </span>
          <span role="status" aria-atomic="true" style={{ fontWeight: 600 }}>
            {isSubmitted
              ? isEnglish ? 'Exam graded' : '考卷已批改完成'
              : isPaused
                ? isEnglish ? 'Timer paused' : '計時暫停中'
                : isEnglish ? 'Exam in progress' : '測驗進行中'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
          }}
        >
          {exam.questions.map((q, idx) => {
            const isAnswered =
              answers[q.id] !== undefined &&
              answers[q.id] !== null &&
              answers[q.id] !== '' &&
              (!Array.isArray(answers[q.id]) || answers[q.id].length > 0)
            const isCorrect =
              isSubmitted && checkIsQuestionCorrect(q, answers[q.id])

            let capsuleBg = 'var(--surface-subtle)'
            let capsuleColor = 'var(--ink)'
            let capsuleBorder = '1px solid var(--line)'

            if (isSubmitted) {
              if (isCorrect) {
                capsuleBg = '#10b981'
                capsuleColor = '#ffffff'
                capsuleBorder = '1px solid #059669'
              } else {
                capsuleBg = '#ef4444'
                capsuleColor = '#ffffff'
                capsuleBorder = '1px solid #dc2626'
              }
            } else if (isAnswered) {
              capsuleBg = '#059669'
              capsuleColor = '#ffffff'
              capsuleBorder = '1px solid #059669'
            }

            return (
              <button
                key={q.id}
                type="button"
                aria-controls={`chemistry-q-${q.id}`}
                aria-label={`第 ${idx + 1} 題，${isSubmitted ? (isCorrect ? '答對' : '答錯') : (isAnswered ? '已作答' : '尚未作答')}${flaggedQuestions[q.id] ? '，已標記' : ''}`}
                onClick={() => scrollToQuestion(q.id)}
                style={{
                  minWidth: '34px',
                  height: '30px',
                  borderRadius: '6px',
                  border: flaggedQuestions[q.id] && !isSubmitted ? '1.5px solid #f59e0b' : capsuleBorder,
                  background: flaggedQuestions[q.id] && !isSubmitted ? '#fef3c7' : capsuleBg,
                  color: flaggedQuestions[q.id] && !isSubmitted ? '#b45309' : capsuleColor,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 0.35rem',
                  transition: 'all 0.15s ease',
                  touchAction: 'manipulation',
                }}
              >
                {idx + 1}
                {flaggedQuestions[q.id] && !isSubmitted && ' 🚩'}
                {isSubmitted && (isCorrect ? ' ✓' : ' ✕')}
              </button>
            )
          })}
        </div>
      </div>

      {/* 自動交卷提示橫幅 */}
      {autoSubmittedNotice && (
        <div
          style={{
            background: '#fef3c7',
            border: '1px solid #f59e0b',
            color: '#92400e',
            borderRadius: '8px',
            padding: '0.6rem 0.85rem',
            marginBottom: '0.75rem',
            fontSize: '0.82rem',
          }}
        >
          ⏰ {isEnglish
            ? 'Time is up. The exam was submitted automatically and your chemistry diagnostic report is ready.'
            : '考試時間已截止！系統已自動為您交卷並產出化學診斷成績單。'}
        </div>
      )}

      {/* 交卷後：成績單與各單元答對率診斷卡片 */}
      {isSubmitted && diagnosticReport && (
        <div
          style={{
            background: 'var(--surface)',
            border: '2px solid #059669',
            borderRadius: '14px',
            padding: '1rem 1.2rem',
            marginBottom: '1rem',
            boxShadow: '0 4px 14px rgba(5, 150, 105, 0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              borderBottom: '1px solid var(--line)',
              paddingBottom: '0.6rem',
              marginBottom: '0.8rem',
              gap: '0.5rem',
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#059669' }}>
                📊 {exam.title} · {isEnglish ? 'Diagnostic Score Report' : '全真成績報告單'}
              </h3>
              <p
                style={{
                  margin: '0.2rem 0 0 0',
                  fontSize: '0.75rem',
                  color: 'var(--muted)',
                }}
              >
                {isEnglish ? 'Time used:' : '測驗耗時：'} {Math.floor(timeSpentSeconds / 60)}{' '}
                {isEnglish ? 'min' : '分'} {timeSpentSeconds % 60} {isEnglish ? 'sec' : '秒'} ｜{' '}
                {isEnglish ? 'Correct' : '答對'}{' '}
                {diagnosticReport.correctTotal} /{' '}
                {diagnosticReport.totalQuestions} {isEnglish ? 'questions' : '題'}
              </p>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '0.3rem',
                background: '#ecfdf5',
                padding: '0.4rem 0.8rem',
                borderRadius: '10px',
                border: '1px solid #a7f3d0',
              }}
            >
              <span
                style={{
                  fontSize: '1.8rem',
                  fontWeight: 900,
                  color: '#059669',
                  lineHeight: 1,
                }}
              >
                {diagnosticReport.score}
              </span>
              <span
                style={{
                  fontSize: '0.85rem',
                  color: '#047857',
                  fontWeight: 700,
                }}
              >
                {isEnglish ? 'Score' : '分'}
              </span>
              <span
                style={{
                  marginLeft: '0.4rem',
                  fontSize: '0.8rem',
                  background: '#059669',
                  color: '#fff',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '4px',
                  fontWeight: 700,
                }}
              >
                {diagnosticReport.gradeRating}
              </span>
            </div>
          </div>

          {/* 錯題自動收錄提示 */}
          <div
            style={{
              background: '#f0fdf4',
              border: '1px solid #86efac',
              borderRadius: '8px',
              padding: '0.5rem 0.8rem',
              marginBottom: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: '#166534',
            }}
          >
            <span>
              ✅ {isEnglish ? 'Automatically saved' : '已自動將'}{' '}
              <strong>{syncedErrorCount}</strong>{' '}
              {isEnglish
                ? 'incorrect answers to the local Error Vault.'
                : '題答錯題目寫入 LocalStorage 錯題筆記本 (errorQuestions)！'}
            </span>
            {onNavigateVault && (
              <button
                type="button"
                onClick={onNavigateVault}
                style={{
                  background: '#16a34a',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  padding: '0.25rem 0.55rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {isEnglish ? 'Open Error Vault' : '前往錯題本'} 📖
              </button>
            )}
          </div>

          {/* 各主軸領域掌握度診斷 */}
          <h4
            style={{
              margin: '0 0 0.5rem 0',
              fontSize: '0.9rem',
              color: 'var(--ink)',
            }}
          >
            🎯 {isEnglish
              ? 'Chemistry Strand Mastery and Review Guidance:'
              : '各化學主軸掌握度與備考診斷：'}
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '0.6rem',
              marginBottom: '0.8rem',
            }}
          >
            {diagnosticReport.strands.map((st) => (
              <div
                key={st.strand}
                style={{
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  padding: '0.6rem 0.8rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.3rem',
                  }}
                >
                  <span lang={locale} style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                    {st.icon} {st.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color:
                        st.rate >= 80
                          ? '#10b981'
                          : st.rate >= 50
                            ? '#059669'
                            : '#ef4444',
                    }}
                  >
                    {st.correct}/{st.total} {isEnglish ? 'correct' : '題'} ({st.rate}%)
                  </span>
                </div>

                {/* 掌握度長條圖 */}
                <div
                  style={{
                    height: '6px',
                    background: 'var(--line)',
                    borderRadius: '999px',
                    overflow: 'hidden',
                    marginBottom: '0.4rem',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${st.rate}%`,
                      background:
                        st.rate >= 80
                          ? '#10b981'
                          : st.rate >= 50
                            ? '#059669'
                            : '#ef4444',
                      borderRadius: '999px',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>

                <p
                  style={{
                    margin: 0,
                    fontSize: '0.74rem',
                    color: 'var(--muted)',
                    lineHeight: 1.4,
                  }}
                >
                  💡 {st.advice}
                </p>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              justifyContent: 'flex-end',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false)
                setAnswers({})
                setTimeSpentSeconds(0)
                setTimeLeft((exam.durationMinutes || 40) * 60)
                setIsPaused(false)
              }}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: '6px',
                border: '1px solid #059669',
                background: '#ecfdf5',
                color: '#059669',
                fontWeight: 700,
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              🔄 {isEnglish ? 'Retake This Exam' : '重新測驗此卷'}
            </button>
          </div>
        </div>
      )}

      {/* 題目清單列表 */}
      <div
        className="mock-questions-list"
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
      >
        {exam.questions.map((q, idx) => {
          const userAns = answers[q.id]
          const isCorrect =
            isSubmitted && checkIsQuestionCorrect(q, userAns)

          return (
            <div
              key={q.id}
              id={`chemistry-q-${q.id}`}
              className="practice-card mock-question-item"
              tabIndex={-1}
              role="group"
              aria-labelledby={`chemistry-question-${q.id}`}
              style={{
                background: 'var(--surface)',
                border: isSubmitted
                  ? isCorrect
                    ? '1.5px solid #10b981'
                    : '1.5px solid #ef4444'
                  : '1px solid var(--line)',
                borderRadius: '12px',
                padding: '0.85rem 1rem',
                boxSizing: 'border-box',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                minWidth: 0,
              }}
            >
              {/* 題號與領域徽章 */}
              <div
                className="question-header"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  marginBottom: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  className="q-badge"
                  style={{
                    background: '#059669',
                    color: '#fff',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {isEnglish ? `Question ${idx + 1}` : `第 ${idx + 1} 題`}
                </span>
                <span
                  lang={locale}
                  style={{
                    background: 'var(--surface-subtle)',
                    color: 'var(--muted)',
                    border: '1px solid var(--line)',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                  }}
                >
                  {STRAND_CONFIG[q.strand]?.icon}{' '}
                  {t(chemistryStrandMessageKey(q.strand))}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    color: 'var(--muted)',
                    marginLeft: 'auto',
                  }}
                >
                  {isEnglish ? 'Difficulty' : '難度'} {'★'.repeat(q.difficulty || 3)}
                  {'☆'.repeat(Math.max(0, 5 - (q.difficulty || 3)))}
                </span>

                {!isSubmitted && (
                  <button
                    type="button"
                    aria-pressed={Boolean(flaggedQuestions[q.id])}
                    onClick={() => setFlaggedQuestions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                    style={{
                      border: flaggedQuestions[q.id] ? '1px solid #f59e0b' : '1px solid var(--line)',
                      background: flaggedQuestions[q.id] ? '#fef3c7' : 'transparent',
                      color: flaggedQuestions[q.id] ? '#b45309' : 'var(--muted)',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      fontWeight: 600,
                      transition: 'all 0.15s ease',
                    }}
                    title={flaggedQuestions[q.id]
                      ? isEnglish ? 'Remove flag' : '點擊取消標記'
                      : isEnglish ? 'Flag this question for review' : '點擊標記此題為不確定'}
                  >
                    {flaggedQuestions[q.id]
                      ? isEnglish ? '🚩 Flagged' : '🚩 已標記'
                      : isEnglish ? '🏳️ Flag' : '🏳️ 標記'}
                  </button>
                )}
              </div>

              {/* 題目內文 */}
              <div
                id={`chemistry-question-${q.id}`}
                className="question-body"
                style={{
                  fontSize: '0.92rem',
                  lineHeight: 1.6,
                  marginBottom: '0.75rem',
                  color: 'var(--ink)',
                }}
              >
                <MathFormula math={q.question} />
              </div>

              {/* 單選題選項 */}
              {(!q.type || q.type === 'choice') && q.options && (
                <div
                  className="options-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr)',
                    gap: '0.45rem',
                    width: '100%',
                    boxSizing: 'border-box',
                  }}
                >
                  {q.options.map((opt, oIdx) => {
                    const isSelected = userAns === oIdx
                    let optBorder = '1px solid var(--line)'
                    let optBg = 'var(--surface)'
                    let optColor = 'var(--ink)'

                    if (isSelected) {
                      optBorder = '2px solid #059669'
                      optBg = '#ecfdf5'
                    }

                    if (isSubmitted) {
                      const letter = String.fromCharCode(65 + oIdx)
                      const isOptionTarget =
                        typeof q.answer === 'number'
                          ? q.answer === oIdx
                          : String(q.answer).trim().toUpperCase() === letter

                      if (isOptionTarget) {
                        optBorder = '2px solid #10b981'
                        optBg = '#ecfdf5'
                        optColor = '#065f46'
                      } else if (isSelected) {
                        optBorder = '2px solid #ef4444'
                        optBg = '#fef2f2'
                        optColor = '#991b1b'
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        className="option-btn"
                        aria-pressed={isSelected}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.6rem',
                          padding: '0.55rem 0.85rem',
                          borderRadius: '8px',
                          border: optBorder,
                          background: optBg,
                          color: optColor,
                          fontSize: '0.88rem',
                          textAlign: 'left',
                          cursor: isSubmitted ? 'default' : 'pointer',
                          touchAction: 'manipulation',
                          minWidth: 0,
                          width: '100%',
                          boxSizing: 'border-box',
                          wordBreak: 'break-word',
                          transition: 'all 0.15s ease',
                        }}
                        onClick={() => handleSelectOpt(q.id, oIdx)}
                      >
                        <span
                          className="opt-letter"
                          style={{
                            fontWeight: 700,
                            minWidth: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isSelected ? '#059669' : '#e2e8f0',
                            color: isSelected ? '#ffffff' : '#334155',
                            fontSize: '0.75rem',
                            flexShrink: 0,
                          }}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <div
                          className="opt-content"
                          style={{ minWidth: 0, flex: 1 }}
                        >
                          <MathFormula math={opt} />
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}

              {/* 多選題選項 */}
              {q.type === 'multi-choice' && q.options && (
                <div style={{ width: '100%' }}>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      color: '#059669',
                      marginBottom: '0.4rem',
                      fontWeight: 600,
                    }}
                  >
                    📌 {isEnglish ? 'Multiple-select question (choose every correct option)' : '多選題（可勾選多個正確選項）'}
                  </div>
                  <div
                    className="options-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr)',
                      gap: '0.45rem',
                    }}
                  >
                    {q.options.map((opt, oIdx) => {
                      const selectedList: number[] = Array.isArray(userAns)
                        ? userAns
                        : []
                      const isSelected = selectedList.includes(oIdx)

                      let optBorder = '1px solid var(--line)'
                      let optBg = 'var(--surface)'
                      let optColor = 'var(--ink)'

                      if (isSelected) {
                        optBorder = '2px solid #059669'
                        optBg = '#ecfdf5'
                      }

                      if (isSubmitted) {
                        const targetList = (
                          Array.isArray(q.answer) ? q.answer : [q.answer]
                        ).map((v) =>
                          typeof v === 'number'
                            ? v
                            : String(v).trim().toUpperCase().charCodeAt(0) - 65,
                        )

                        const isTarget = targetList.includes(oIdx)
                        if (isTarget) {
                          optBorder = '2px solid #10b981'
                          optBg = '#ecfdf5'
                          optColor = '#065f46'
                        } else if (isSelected) {
                          optBorder = '2px solid #ef4444'
                          optBg = '#fef2f2'
                          optColor = '#991b1b'
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          className="option-btn"
                          aria-pressed={isSelected}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.6rem',
                            padding: '0.55rem 0.85rem',
                            borderRadius: '8px',
                            border: optBorder,
                            background: optBg,
                            color: optColor,
                            fontSize: '0.88rem',
                            textAlign: 'left',
                            cursor: isSubmitted ? 'default' : 'pointer',
                            touchAction: 'manipulation',
                            minWidth: 0,
                            width: '100%',
                            boxSizing: 'border-box',
                            wordBreak: 'break-word',
                          }}
                          onClick={() => handleToggleMultiOpt(q.id, oIdx)}
                        >
                          <span
                            style={{
                              fontWeight: 700,
                              minWidth: '22px',
                              height: '22px',
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: isSelected ? '#059669' : '#e2e8f0',
                              color: isSelected ? '#ffffff' : '#334155',
                              fontSize: '0.75rem',
                              flexShrink: 0,
                            }}
                          >
                            {isSelected ? '☑' : '☐'}
                          </span>
                          <div
                            className="opt-content"
                            style={{ minWidth: 0, flex: 1 }}
                          >
                            <MathFormula math={opt} />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* 填充題輸入 */}
              {q.type === 'fill' && (
                <div style={{ marginTop: '0.5rem' }}>
                  <label
                    htmlFor={`chemistry-answer-${q.id}`}
                    style={{
                      display: 'block',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--muted)',
                      marginBottom: '0.3rem',
                    }}
                  >
                    {isEnglish ? 'Enter a number or exact answer:' : '請填入數值或精確答案：'}
                  </label>
                  <input
                    id={`chemistry-answer-${q.id}`}
                    type="text"
                    aria-invalid={isSubmitted && !isCorrect}
                    aria-errormessage={isSubmitted && !isCorrect ? `chemistry-answer-result-${q.id}` : undefined}
                    aria-describedby={`chemistry-question-${q.id}${isSubmitted ? ` chemistry-answer-result-${q.id}` : ''}`}
                    disabled={isSubmitted}
                    placeholder={isEnglish ? 'Enter a value (for example, 4.48)' : '請輸入數值 (例如: 4.48)'}
                    value={userAns ?? ''}
                    onChange={(e) => handleFillAnswer(q.id, e.target.value)}
                    style={{
                      width: '100%',
                      maxWidth: '300px',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '6px',
                      border: '1.5px solid var(--line)',
                      background: isSubmitted
                        ? 'var(--surface-subtle)'
                        : 'var(--surface)',
                      fontSize: '0.9rem',
                      color: 'var(--ink)',
                      boxSizing: 'border-box',
                    }}
                  />
                  {isSubmitted && (
                    <div
                      id={`chemistry-answer-result-${q.id}`}
                      style={{
                        marginTop: '0.35rem',
                        fontSize: '0.8rem',
                        color: isCorrect ? '#10b981' : '#ef4444',
                      }}
                    >
                      {isEnglish ? 'Correct answer:' : '標準答案：'} <strong>{String(q.answer)}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* 交卷後詳細解析卡片 */}
              {isSubmitted && (
                <div
                  className={`solution-card ${isCorrect ? 'sol-correct' : 'sol-wrong'}`}
                  style={{
                    marginTop: '0.75rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '8px',
                    background: isCorrect ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
                    fontSize: '0.85rem',
                    lineHeight: 1.55,
                    overflowWrap: 'break-word',
                    wordBreak: 'break-word',
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      color: isCorrect ? '#166534' : '#991b1b',
                      marginBottom: '0.35rem',
                    }}
                  >
                    {isCorrect
                      ? isEnglish ? '✓ Correct! Reasoning:' : '✓ 答對！解析推導：'
                      : isEnglish ? '❌ Incorrect. Step-by-step solution:' : '❌ 答錯！詳細步驟解析：'}
                  </div>
                  <div className="solution-content">
                    <SolutionFigure subject="chemistry" key={q.id} q={q} given={userAns} />
                    <MathFormula math={q.solution} />
                  </div>
                  {q.hint && (
                    <div
                      style={{
                        marginTop: '0.35rem',
                        fontSize: '0.78rem',
                        color: '#065f46',
                        background: '#e6fffa',
                        padding: '0.3rem 0.5rem',
                        borderRadius: '4px',
                      }}
                    >
                      💡 {isEnglish ? 'Quick hint:' : '秒殺提示：'} <MathFormula math={q.hint} />
                    </div>
                  )}
                  {q.competency && (
                    <div
                      style={{
                        marginTop: '0.4rem',
                        fontSize: '0.75rem',
                        color: 'var(--muted)',
                        borderTop: '1px dashed var(--line)',
                        paddingTop: '0.35rem',
                      }}
                    >
                      🎓 {isEnglish ? 'Curriculum competency:' : '課綱素養對應：'} {q.competency}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 底部交卷按鈕區 */}
      {!isSubmitted && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--line)',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
            {isEnglish ? 'Progress:' : '作答進度：'} {answeredCount} / {exam.questions.length}{' '}
            {isEnglish ? 'questions' : '題'}
            {answeredCount < exam.questions.length && (isEnglish ? ' (some questions are unanswered)' : ' (尚有未答題目)')}
          </span>

          <button
            type="button"
            className="btn-submit-answer"
            style={{
              background: '#059669',
              color: '#ffffff',
              border: 'none',
              padding: '0.6rem 1.4rem',
              borderRadius: '8px',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
              transition: 'all 0.2s ease',
            }}
            onClick={() => handleCalculateScore(false)}
          >
            {isEnglish ? 'Submit and Grade' : '交卷計算成績'} 📊
          </button>
        </div>
      )}
    </div>
  )
}
