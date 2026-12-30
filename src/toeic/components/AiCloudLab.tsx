import { AnswerPair, ReadingFigure } from '../../components/ReadingFigure'
import React, { useState } from 'react'
import { AI_CLOUD_SCENARIOS, type AiCloudScenarioItem } from '../data/aiCloudDialogues'
import { useI18n } from '../../i18n/i18n'
import { playCorrectSound, playWrongSound } from '../../engine/audioSynthesizer'
import { useMemo } from 'react'
import { localizeToeicData, toeicSupportLang } from '../teachingCopy'

interface Props {
  onEarnXp: (amount: number) => void
  instructionLang?: 'zh' | 'ja'
}

export const AiCloudLab: React.FC<Props> = ({ onEarnXp, instructionLang = 'zh' }) => {
  const { locale } = useI18n()
  const supportLang = toeicSupportLang(locale, instructionLang)
  const isJa = supportLang === 'ja'
  const isEn = supportLang === 'en'
  const copy = (zh: string, ja: string, en: string) => isEn ? en : isJa ? ja : zh
  const scenarios = useMemo(
    () => AI_CLOUD_SCENARIOS.map((item) => localizeToeicData(item, locale, instructionLang)),
    [instructionLang, locale],
  )
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showScript, setShowScript] = useState(false)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({})

  const activeItem: AiCloudScenarioItem =
    scenarios[selectedIdx % scenarios.length]

  function speakAiCloudAudio(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = activeItem.targetAccent
    utterance.rate = 0.95
    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)
    setIsPlaying(true)
    window.speechSynthesis.speak(utterance)
  }

  function handleSelectOption(qId: string, optIdx: number, correctIdx: number) {
    if (submitted[qId]) return
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }))
    setSubmitted((prev) => ({ ...prev, [qId]: true }))

    if (optIdx === correctIdx) {
      onEarnXp(15)
      playCorrectSound()
    } else {
      playWrongSound()
    }
  }

  return (
    <div className="math-lab ai-cloud-lab" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
      {/* 標頭 */}
      <div className="lab-header" style={{ marginBottom: '0.8rem' }}>
        <div>
          <h3 style={{ margin: '0 0 0.2rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>🤖</span> {copy(
              'TOEIC 商務 AI 轉型與雲端資料中心聽力實驗室',
              'TOEIC AIトランスフォーメーション＆クラウド特訓',
              'TOEIC Business AI and Cloud Data-Centre Listening Lab',
            )}
          </h3>
          <p className="lab-desc" style={{ margin: 0, fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.4 }}>
            {copy(
              '多益高科技商務題型：企業自建本地端 AI 推論集群、GPU 加速器硬體、雲端 99.99% 正常運作保證！',
              '最先端IT・Part 3対話頻出！「オンプレミスAI推論（on-premise）・SLA稼働率保証（99.99% uptime）・フェイルオーバー冗長化」を完全制覇！',
              'Practise Part 3 technology dialogue about on-premises AI inference, GPU infrastructure, 99.99% uptime, and failover redundancy.',
            )}
          </p>
        </div>
      </div>

      {/* 場景切換膠囊 */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.8rem', flexWrap: 'wrap' }}>
        {scenarios.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`pill-btn ${selectedIdx === idx ? 'active' : ''}`}
            onClick={() => {
              setSelectedIdx(idx)
              setShowScript(false)
            }}
          >
            <span>{item.icon}</span> {isEn ? item.titleEn : isJa ? item.titleJa : item.title}
          </button>
        ))}
      </div>

      {/* 雙欄佈局 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.8rem' }}>
        {/* 左側：AI 對話播放 */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: isPlaying ? 'rgba(16, 185, 129, 0.2)' : 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>
            {isPlaying ? '⚡' : '🤖'}
          </div>

          <div>
            <span style={{ fontSize: '0.72rem', padding: '0.1rem 0.45rem', borderRadius: '999px', background: 'rgba(168, 85, 247, 0.15)', color: '#9333ea', fontWeight: 700 }}>
              {isEn ? activeItem.accentLabelEn : activeItem.accentLabel}
            </span>
            <h3 style={{ margin: '0.4rem 0 0.2rem', fontSize: '1.05rem' }}>{activeItem.dialogueRoles.chiefTechnologyOfficer}</h3>
            <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{activeItem.dialogueRoles.infrastructureArchitect}</span>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className="btn-primary"
              style={{
                padding: '0.6rem 1.4rem',
                borderRadius: '999px',
                background: isPlaying ? '#10b981' : 'linear-gradient(135deg, #9333ea, #7e22ce)',
              }}
              onClick={() => speakAiCloudAudio(activeItem.audioScript)}
            >
              {isPlaying ? copy('播放中…', '再生中…', 'Playing…') : copy('▶ 播放音檔', '▶ 音声を聴く', '▶ Play audio')}
            </button>
            <button
              type="button"
              className="pill-btn"
              onClick={() => setShowScript((prev) => !prev)}
            >
              {showScript ? copy('隱藏', '隠す', 'Hide') : copy('📝 逐字稿', '📝 スクリプト', '📝 Transcript')}
            </button>
          </div>

          {showScript && (
            <div style={{ background: 'var(--surface-soft)', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--line)', textAlign: 'left', fontSize: '0.78rem', lineHeight: 1.55, color: 'var(--text)', marginTop: '0.4rem', whiteSpace: 'pre-line' }}>
              {activeItem.audioScript}
              <ReadingFigure key={activeItem.audioScript} text={activeItem.audioScript} script />
            </div>
          )}

          <div style={{ marginTop: 'auto', background: 'var(--surface-soft)', padding: '0.6rem', borderRadius: '8px', border: '1px solid var(--line)', fontSize: '0.74rem', color: 'var(--muted)', textAlign: 'left', lineHeight: 1.45 }}>
            💡 <strong>{copy('TOEIC 高頻重點：', 'TOEIC 頻出ポイント：', 'Key TOEIC terms: ')}</strong>{activeItem.aiCloudKeywordsTipsJa}
          </div>
        </div>

        {/* 右側：實戰考題 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          {activeItem.questions.map((q, qIdx) => (
            <div key={q.id} style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: '12px', padding: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.72rem', padding: '0.1rem 0.45rem', borderRadius: '999px', background: 'rgba(168, 85, 247, 0.15)', color: '#9333ea', fontWeight: 700 }}>
                  Question {qIdx + 1}
                </span>
                <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{!isEn && isJa ? q.questionJa : q.question}</h4>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.35rem', marginTop: '0.6rem' }}>
                {q.options.map((opt, optIdx) => {
                  const isPicked = selectedAnswers[q.id] === optIdx
                  const isCorrect = optIdx === q.correctIndex
                  const isDone = submitted[q.id]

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
                      onClick={() => handleSelectOption(q.id, optIdx, q.correctIndex)}
                    >
                      <span style={{ fontSize: '0.82rem' }}>{opt}</span>
                      {isDone && isCorrect && <span style={{ color: '#10b981', fontWeight: 700 }}>{copy('✓ 正確 (+15 XP)', '✓ 正解 (+15 XP)', '✓ Correct (+15 XP)')}</span>}
                    </button>
                  )
                })}
              </div>

              {submitted[q.id] && (
                <div style={{ marginTop: '0.6rem', padding: '0.6rem', borderRadius: '8px', background: 'var(--surface-soft)', fontSize: '0.76rem', color: 'var(--muted)', lineHeight: 1.45 }}>
                  💡 <strong>{copy('解析：', '解説：', 'Explanation: ')}</strong> {isJa ? q.explanationJa : q.explanationZh}
                  <AnswerPair given={q.options[selectedAnswers[q.id]]} answer={q.options[q.correctIndex]} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
