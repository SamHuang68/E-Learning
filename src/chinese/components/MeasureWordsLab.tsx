import { orderedOptions } from '../../engine/optionOrder'
import { ProblemPlate } from '../../components/ProblemPlate'
import { AnswerPair } from '../../components/ReadingFigure'
import React, { useState } from 'react'
import { CHINESE_SUPPORT_EN, MEASURE_WORDS, type MeasureWordItem } from '../data/measureWords'
import { playCorrectSound, playWrongSound } from '../../engine/audioSynthesizer'
import { useI18n } from '../../i18n/i18n'
import { localizeChineseData } from '../teachingCopy'

interface Props {
  onEarnXp: (amount: number) => void
}

export const MeasureWordsLab: React.FC<Props> = ({ onEarnXp }) => {
  const { t, locale } = useI18n()
  const [selectedMwIdx, setSelectedMwIdx] = useState(0)
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({})
  const [submittedQuiz, setSubmittedQuiz] = useState<Record<string, boolean>>({})

  const activeItem: MeasureWordItem = MEASURE_WORDS[selectedMwIdx % MEASURE_WORDS.length]
  const localizedItem = localizeChineseData(activeItem, locale, CHINESE_SUPPORT_EN)

  function speakChinese(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-TW'
    utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }

  function handleAnswerQuiz(optIdx: number) {
    if (submittedQuiz[activeItem.id]) return
    setSelectedQuizAnswers((prev) => ({ ...prev, [activeItem.id]: optIdx }))
    setSubmittedQuiz((prev) => ({ ...prev, [activeItem.id]: true }))

    if (optIdx === activeItem.quiz.correctIndex) {
      onEarnXp(15)
      playCorrectSound()
    } else {
      playWrongSound()
    }
  }

  return (
    <div className="math-lab measure-words-lab" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
      {/* 標頭 */}
      <div className="lab-header" style={{ marginBottom: '0.8rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.2rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>🔢</span> {locale === 'en' ? 'Mandarin Classifier and Measure-Word Lab' : '華語量詞精準搭配實驗室 (Classifiers & Measure Words Lab)'}
          </h3>
          <p className="lab-desc" style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.4 }}>
            {locale === 'en'
              ? 'Learn how shape and usage determine natural classifier pairings such as 一張桌子, 一把椅子, and 一條褲子.'
              : '「一張桌子」？「一把椅子」？「一條褲子」？名詞形狀與量詞的自然搭配法則一網打盡！'}
          </p>
          <p className="section-subtext" style={{ margin: '0.35rem 0 0', fontSize: '0.74rem' }}>
            <span lang={locale}>{t('zh.measure.honesty')}</span>
          </p>
        </div>
      </div>

      {/* 膠囊選擇列 */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
        {MEASURE_WORDS.map((item, idx) => (
          <button aria-pressed={selectedMwIdx === idx}
            key={item.id}
            type="button"
            className={`pill-btn ${selectedMwIdx === idx ? 'active' : ''}`}
            onClick={() => setSelectedMwIdx(idx)}
          >
            一「{item.classifierZh}」... (<span lang="zh-Latn">{item.pinyin}</span>)
          </button>
        ))}
      </div>

      {/* 雙欄佈局 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '0.8rem' }}>
        {/* 左側：量詞特徵與名詞清單 */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '2.2rem', color: '#f59e0b' }}>
                一{activeItem.classifierZh}
              </h2>
              <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                <span lang="zh-Latn">{activeItem.pinyin}</span> · {activeItem.bopomofo}
              </span>
            </div>
            <span lang={locale === 'en' ? 'en' : 'ja'} style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '999px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', fontWeight: 700 }}>
              {localizedItem.categoryJa}
            </span>
          </div>

          <div style={{ background: 'var(--surface-soft)', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--line)' }}>
            <span lang={locale === 'en' ? 'en' : 'ja'} style={{ fontSize: '0.7rem', color: 'var(--muted)', display: 'block' }}>{locale === 'en' ? 'Usage rule:' : '使い分けのルール：'}</span>
            <div lang={locale === 'en' ? 'en' : 'ja'} style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>{localizedItem.usageRuleJa}</div>
          </div>

          <span lang={locale === 'en' ? 'en' : 'ja'} style={{ fontSize: '0.72rem', color: 'var(--muted)', fontWeight: 700, marginTop: '0.2rem' }}>
            {locale === 'en' ? 'Common noun pairings:' : '代表的な名詞の組み合わせ：'}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {localizedItem.matchedNouns.map((noun, nIdx) => (
              <div
                key={nIdx}
                style={{
                  background: 'var(--surface-soft)',
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  padding: '0.5rem 0.7rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.88rem', color: '#f59e0b' }}>{noun.samplePhraseZh}</strong>
                  <span style={{ fontSize: '0.72rem', color: 'var(--muted)', marginLeft: '0.4rem' }}>
                    ({noun.nounZh} · <span lang={locale === 'en' ? 'en' : 'ja'}>{noun.meaningJa}</span>)
                  </span>
                </div>
                <button aria-label={locale === 'en' ? `Read aloud: ${noun.samplePhraseZh}` : `朗讀：${noun.samplePhraseZh}`}
                  type="button"
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}
                  onClick={() => speakChinese(noun.samplePhraseZh)}
                >
                  🔊
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：量詞秒殺測驗 */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div>
            <span style={{ fontSize: '0.74rem', color: '#10b981', fontWeight: 700, display: 'block' }}>
              {locale === 'en' ? '🎯 Three-second classifier challenge' : '🎯 3秒量詞快答挑戰 (Quick Measure Word Quiz)'}
            </span>
            <div lang={locale === 'en' ? 'en' : 'ja'} style={{ margin: '0.4rem 0', fontSize: '0.76rem', color: 'var(--muted)' }}>
              {locale === 'en' ? 'Choose the most natural classifier for this noun:' : '次の名詞に最も適した量詞を選んでください：'}
            </div>
            <h3 style={{ margin: '0.2rem 0', fontSize: '1.2rem', color: 'var(--text)' }}>
              一 [ ? ] {activeItem.quiz.nounZh}
            </h3>
            <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>(<span lang={locale === 'en' ? 'en' : 'ja'}>{localizedItem.quiz.meaningJa}</span>)</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.4rem' }}>
            {orderedOptions(activeItem.id, activeItem.quiz.options).map(({ text: opt, index: optIdx }) => {
              const isPicked = selectedQuizAnswers[activeItem.id] === optIdx
              const isCorrect = optIdx === activeItem.quiz.correctIndex
              const isDone = submittedQuiz[activeItem.id]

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
                    padding: '0.8rem 0.5rem',
                    textAlign: 'center',
                    borderRadius: '8px',
                    border: `1px solid ${border}`,
                    background: bg,
                    cursor: isDone ? 'default' : 'pointer',
                  }}
                  onClick={() => handleAnswerQuiz(optIdx)}
                >
                  <h4 style={{ margin: 0, fontSize: '1.3rem' }}>{opt}</h4>
                </button>
              )
            })}
          </div>

          {submittedQuiz[activeItem.id] && <><ProblemPlate code={'zh:'+activeItem.id} label={activeItem.quiz.nounZh} /><AnswerPair given={activeItem.quiz.options[selectedQuizAnswers[activeItem.id]]} answer={activeItem.quiz.options[activeItem.quiz.correctIndex]} /></>}
          {submittedQuiz[activeItem.id] && (
            <div style={{ background: 'var(--surface-soft)', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--line)', fontSize: '0.76rem', color: 'var(--muted)', lineHeight: 1.45 }}>
              <p style={{ margin: 0 }}>
                💡 <strong>{locale === 'en' ? 'Explanation: ' : '解説：'}</strong><span lang={locale === 'en' ? 'en' : 'ja'}>{localizedItem.quiz.explanationJa}</span>
              </p>
              {localizedItem.quiz.explanationZh ? (
                <p style={{ margin: '0.35rem 0 0' }}>{localizedItem.quiz.explanationZh}</p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
