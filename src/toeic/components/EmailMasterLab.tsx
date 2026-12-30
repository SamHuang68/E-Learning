import { ReadingFigure, AnswerPair } from '../../components/ReadingFigure'
import React, { useState } from 'react'
import { EMAIL_TEMPLATES, type EmailTemplateItem } from '../data/emailTemplates'
import { playCorrectSound, playWrongSound } from '../../engine/audioSynthesizer'
import { useMemo } from 'react'
import { useI18n } from '../../i18n/i18n'
import { localizeToeicData, toeicSupportLang } from '../teachingCopy'

interface Props {
  onEarnXp: (amount: number) => void
  instructionLang?: 'zh' | 'ja'
}

export const EmailMasterLab: React.FC<Props> = ({ onEarnXp, instructionLang = 'zh' }) => {
  const { locale } = useI18n()
  const supportLang = toeicSupportLang(locale, instructionLang)
  const isJa = supportLang === 'ja'
  const isEn = supportLang === 'en'
  const copy = (zh: string, ja: string, en: string) => isEn ? en : isJa ? ja : zh
  const templates = useMemo(
    () => EMAIL_TEMPLATES.map((item) => localizeToeicData(item, locale, instructionLang)),
    [instructionLang, locale],
  )
  const [selectedEmailIdx, setSelectedEmailIdx] = useState(0)
  const [styleMode, setStyleMode] = useState<'formal' | 'semiFormal'>('formal')
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({})
  const [submittedQuiz, setSubmittedQuiz] = useState<Record<string, boolean>>({})

  const activeEmail: EmailTemplateItem =
    templates[selectedEmailIdx % templates.length]

  function speakEnglish(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }

  function handleSelectQuiz(optIdx: number) {
    if (submittedQuiz[activeEmail.id]) return
    setSelectedQuizAnswers((prev) => ({ ...prev, [activeEmail.id]: optIdx }))
    setSubmittedQuiz((prev) => ({ ...prev, [activeEmail.id]: true }))

    if (optIdx === activeEmail.quiz.correctIndex) {
      onEarnXp(15)
      playCorrectSound()
    } else {
      playWrongSound()
    }
  }

  return (
    <div className="math-lab email-master-lab" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
      {/* 標頭 */}
      <div className="lab-header" style={{ marginBottom: '0.8rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.2rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>✉️</span> {copy('TOEIC 商務電子郵件經典句型與寫作實驗室', 'TOEIC ビジネスメール・文体変換ラボ', 'TOEIC Business-Email Style and Writing Lab')}
          </h3>
          <p className="lab-desc" style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.4 }}>
            {copy(
              '訓練 Part 7 高頻詢價、道歉補償、會議邀請等商務電郵，掌握正式 (Formal) 與半正式 (Semi-formal) 語氣切換！',
              'Part 7読解の最重要テーマ！フォーマル（公式・対顧客）とセミフォーマル（社内・同僚）の文体変換と頻出構文を習得！',
              'Practise high-frequency Part 7 inquiry and apology emails while comparing formal client-facing style with semi-formal internal style.',
            )}
          </p>
        </div>
      </div>

      {/* 類別切換膠囊 */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
        {templates.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`pill-btn ${selectedEmailIdx === idx ? 'active' : ''}`}
            onClick={() => setSelectedEmailIdx(idx)}
          >
            {isJa ? item.titleJa : item.title}
          </button>
        ))}
      </div>

      {/* 雙欄佈局 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.8rem' }}>
        {/* 左側：電郵本體與語氣轉換 */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', padding: '0.1rem 0.45rem', borderRadius: '999px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontWeight: 700 }}>
              {activeEmail.category} Email
            </span>

            {/* 語氣切換器 */}
            <div style={{ display: 'flex', gap: '0.2rem', background: 'var(--surface-soft)', padding: '0.15rem', borderRadius: '999px' }}>
              <button
                type="button"
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.2rem 0.6rem',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: styleMode === 'formal' ? '#38bdf8' : 'transparent',
                  color: styleMode === 'formal' ? '#fff' : 'var(--muted)',
                }}
                onClick={() => setStyleMode('formal')}
              >
                {copy('Formal（對外／客戶）', 'Formal（社外・顧客向け）', 'Formal (external/client)')}
              </button>
              <button
                type="button"
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.2rem 0.6rem',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: styleMode === 'semiFormal' ? '#f59e0b' : 'transparent',
                  color: styleMode === 'semiFormal' ? '#fff' : 'var(--muted)',
                }}
                onClick={() => setStyleMode('semiFormal')}
              >
                {copy('Semi-formal（社內／同事）', 'Semi-formal（社内・同僚向け）', 'Semi-formal (internal/colleague)')}
              </button>
            </div>
          </div>

          <div style={{ background: 'var(--surface-soft)', padding: '0.5rem 0.7rem', borderRadius: '8px', border: '1px solid var(--line)' }}>
            <span style={{ fontSize: '0.68rem', color: 'var(--muted)', display: 'block' }}>{copy('主旨：', '件名：', 'Subject:')}</span>
            <strong style={{ fontSize: '0.82rem', color: 'var(--text)' }}>
              {isJa ? activeEmail.subjectLineJa : activeEmail.subjectLine}
            </strong>
          </div>

          {/* 郵件內容 */}
          <div style={{ background: 'var(--surface-soft)', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--line)', whiteSpace: 'pre-line', fontSize: '0.82rem', lineHeight: 1.55 }}>
            {styleMode === 'formal' ? activeEmail.formalBody : activeEmail.semiFormalBody}
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ alignSelf: 'flex-start', padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
            onClick={() => speakEnglish(styleMode === 'formal' ? activeEmail.formalBody : activeEmail.semiFormalBody)}
          >
            🔊 {copy('朗讀全文', '全文を読み上げる', 'Listen to email')}
          </button>
        </div>

        {/* 右側：必背句型與段落填空測驗 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {/* 必背句型 */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.74rem', color: '#38bdf8', fontWeight: 700 }}>
              📌 {copy('Part 7 核心必背句型：', 'Part 7 必須キーフレーズ：', 'Essential Part 7 phrases:')}
            </span>
            <ReadingFigure script text={styleMode === 'formal' ? activeEmail.formalBody : activeEmail.semiFormalBody} />
            {activeEmail.keyPhrases.map((kp, kIdx) => (
              <div key={kIdx} style={{ background: 'var(--surface-soft)', padding: '0.5rem 0.65rem', borderRadius: '8px', border: '1px solid var(--line)' }}>
                <strong style={{ fontSize: '0.82rem', color: '#38bdf8', display: 'block' }}>{kp.phraseEn}</strong>
                <span style={{ fontSize: '0.74rem', color: 'var(--text)', display: 'block', margin: '0.1rem 0' }}>
                  {isJa ? kp.phraseJa : kp.phraseZh}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>💡 {kp.purposeJa}</span>
              </div>
            ))}
          </div>

          {/* 實戰測驗 */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 700, display: 'block' }}>
                🎯 {copy('電郵句型速答實戰：', '句型判定チャレンジ：', 'Email phrase challenge:')}
              </span>
              <h4 style={{ margin: '0.3rem 0 0.5rem', fontSize: '0.88rem' }}>
                {isJa ? activeEmail.quiz.questionJa : activeEmail.quiz.questionZh}
              </h4>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.35rem' }}>
              {activeEmail.quiz.options.map((opt, optIdx) => {
                const isPicked = selectedQuizAnswers[activeEmail.id] === optIdx
                const isCorrect = optIdx === activeEmail.quiz.correctIndex
                const isDone = submittedQuiz[activeEmail.id]

                let border = 'var(--line)'
                let bg = 'var(--surface-soft)'
                if (isDone) {
                  if (isCorrect) {
                    border = '#10b981'
                    bg = 'rgba(16, 185, 129, 0.15)'
                  } else if (isPicked) {
                    border = '#ef4444'
                    bg = 'rgba(239, 68, 68, 0.15)'
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    className="practice-card"
                    style={{
                      padding: '0.55rem 0.8rem',
                      borderRadius: '8px',
                      border: `1px solid ${border}`,
                      background: bg,
                      textAlign: 'left',
                      cursor: isDone ? 'default' : 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                    onClick={() => handleSelectQuiz(optIdx)}
                  >
                    <span style={{ fontSize: '0.82rem' }}>{opt}</span>
                    {isDone && isCorrect && <span style={{ color: '#10b981', fontWeight: 700 }}>✓ {copy('答對', '正解', 'Correct')} (+15 XP)</span>}
                  </button>
                )
              })}
            </div>

            {submittedQuiz[activeEmail.id] && <AnswerPair given={activeEmail.quiz.options[selectedQuizAnswers[activeEmail.id]]} answer={activeEmail.quiz.options[activeEmail.quiz.correctIndex]} />}
            {submittedQuiz[activeEmail.id] && (
              <div style={{ marginTop: '0.4rem', padding: '0.6rem', borderRadius: '8px', background: 'var(--surface-soft)', fontSize: '0.76rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                💡 <strong>{copy('解析：', '解説：', 'Explanation:')}</strong>{activeEmail.quiz.clueExplanationJa}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
