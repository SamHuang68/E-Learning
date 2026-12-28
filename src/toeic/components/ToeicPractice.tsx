import { useEffect, useState } from 'react'
import { SpeakButton } from '../../components/SpeakButton'
import { AudioLesson } from '../../components/AudioLesson'
import type { AudioLessonSegment } from '../../utils/audioLessonTypes'
import { ExerciseSession } from '../../components/ExerciseSession'
import { itemKey } from '../../data/contentPack'
import {
  REGISTER_LABELS,
  type SpeakableCard,
  type UnitPractice,
} from '../../data/practiceTypes'
import {
  cardsToExercises,
  sessionFromUnitPractice,
  type UnitPracticeKind,
} from '../../engine/exercises'
import {
  applyExerciseSessionResult,
  type ExerciseSessionResult,
} from '../../engine/sessionResults'
import type { ToeicUnit } from '../data/certificates'
import { getToeicPractice } from '../data/practiceContent'
import { useI18n } from '../../i18n/i18n'
import { localizeToeicPractice } from '../teachingCopy'

type Props = {
  kind: 'vocab' | 'listening' | 'grammar'
  certificateId: string
  unit: ToeicUnit
  mode?: 'learn' | 'quiz'
  reviewIds?: string[]
  onBack: () => void
  onProgress: (delta?: number) => void
}

const copy = {
  vocab: {
    eyebrow: { zh: '單字練習', en: 'VOCABULARY' },
    title: { zh: '核心單字', en: 'Word Practice' },
    action: { zh: '標記完成 +XP', en: 'Mark done +XP' },
  },
  listening: {
    eyebrow: { zh: '聽力練習', en: 'LISTENING' },
    title: { zh: '聽力跟讀', en: 'Listen & Repeat' },
    action: { zh: '標記完成 +XP', en: 'Mark done +XP' },
  },
  grammar: {
    eyebrow: { zh: '文法語域', en: 'GRAMMAR' },
    title: { zh: '商務禮貌句型', en: 'Polite Patterns' },
    action: { zh: '標記完成 +XP', en: 'Mark done +XP' },
  },
}

function cardsForKind(
  kind: Props['kind'],
  pack: ReturnType<typeof getToeicPractice>,
): SpeakableCard[] {
  if (!pack) return []
  if (kind === 'vocab') return pack.vocab
  if (kind === 'listening') return pack.passage
  return pack.grammar
}

function allCards(pack: UnitPractice | null): SpeakableCard[] {
  if (!pack) return []
  return [...pack.vocab, ...pack.passage, ...pack.grammar]
}

function reviewFilter(cards: SpeakableCard[], reviewIds?: string[]): SpeakableCard[] {
  if (!reviewIds) return cards
  const wanted = new Set(reviewIds)
  return cards.filter((card) => wanted.has(card.id) || wanted.has(itemKey('en', card.id)))
}

function filterPack(pack: UnitPractice | null, reviewIds?: string[]): UnitPractice | null {
  if (!pack || !reviewIds) return pack
  return {
    vocab: reviewFilter(pack.vocab, reviewIds),
    passage: reviewFilter(pack.passage, reviewIds),
    grammar: reviewFilter(pack.grammar, reviewIds),
  }
}

export function ToeicPractice({
  kind,
  certificateId,
  unit,
  mode,
  reviewIds,
  onBack,
  onProgress,
}: Props) {
  const { locale } = useI18n()
  const isEn = locale === 'en'
  const meta = {
    eyebrow: isEn ? copy[kind].eyebrow.en : copy[kind].eyebrow.zh,
    title: isEn ? copy[kind].title.en : copy[kind].title.zh,
    action: isEn ? copy[kind].action.en : copy[kind].action.zh,
  }
  const pack = localizeToeicPractice(
    getToeicPractice(certificateId, unit.id),
    locale,
  )
  const isReview = Boolean(reviewIds)
  const sourceCards = isReview ? allCards(pack) : cardsForKind(kind, pack)
  const cards = reviewFilter(sourceCards, reviewIds)
  const filteredPack = filterPack(pack, reviewIds)
  const [index, setIndex] = useState(0)
  const [activeMode, setActiveMode] = useState<'learn' | 'quiz'>(
    mode ?? (cards.length > 0 ? 'quiz' : 'learn'),
  )

  useEffect(() => {
    setIndex(0)
    setActiveMode(mode ?? (cards.length > 0 ? 'quiz' : 'learn'))
  }, [cards.length, certificateId, kind, mode, unit.id])

  const card = cards[index]
  const total = cards.length
  const fallbackSpeak = unit.titleEn
  const explanationLang = locale === 'en' ? 'en-US' : 'zh-TW'
  const audioSegments: AudioLessonSegment[] = card ? [
    { id: 'sentence', text: card.speakText ?? card.sentence, lang: 'en-US', kind: 'example', audioSrc: card.audio?.src },
    { id: 'meaning', text: card.meaning, lang: explanationLang, kind: 'explanation' },
    ...(card.sentenceZh && card.sentenceZh !== card.sentence ? [{ id: 'translation', text: card.sentenceZh, lang: explanationLang, kind: 'explanation' } as AudioLessonSegment] : []),
    { id: 'scenario', text: card.scenario, lang: 'en-US', kind: 'explanation' },
    { id: 'register', text: REGISTER_LABELS[card.register].en, lang: 'en-US', kind: 'explanation' },
  ] : []
  const exercises = isReview
    ? cardsToExercises(cards, 'en', allCards(pack))
    : sessionFromUnitPractice(
        filteredPack,
        (kind === 'listening' ? 'listening' : kind) as UnitPracticeKind,
        'en',
      )

  const modeTabs = (
    <div className="mode-tabs">
      <button
        type="button"
        className={activeMode === 'learn' ? 'active' : ''}
        aria-pressed={activeMode === 'learn'}
        onClick={() => setActiveMode('learn')}
      >
        {isEn ? 'Flash cards' : '認識閃卡'}
      </button>
      <button
        type="button"
        className={activeMode === 'quiz' ? 'active' : ''}
        aria-pressed={activeMode === 'quiz'}
        onClick={() => setActiveMode('quiz')}
      >
        {isEn ? 'Practice quiz' : '答題練習'}
      </button>
    </div>
  )

  function handleQuizComplete(result: ExerciseSessionResult) {
    const saved = applyExerciseSessionResult(result, {
      track: 'en',
      kind,
      review: isReview,
    })
    onProgress(saved.correctCards)
    onBack()
  }

  if (activeMode === 'quiz') {
    return (
      <>
        {modeTabs}
        <ExerciseSession
          title={`${isReview ? (isEn ? 'Today Review' : '今日複習') : meta.title} · Unit ${unit.id}`}
          lang="en"
          exercises={exercises}
          onComplete={handleQuizComplete}
          onExit={onBack}
        />
      </>
    )
  }

  return (
    <section className="practice-view">
      <button type="button" className="ghost back" onClick={onBack}>
        {isEn ? '← Back' : '← 返回'}
      </button>
      <p className="eyebrow">{meta.eyebrow}</p>
      <h1>
        {meta.title}
        <span>Unit {unit.id}</span>
      </h1>
      <p className="lede">
        {isReview
          ? isEn
            ? 'Review due and new SRS cards for today.'
            : '複習今日到期與新排程的 SRS 卡片。'
          : kind === 'grammar'
          ? isEn
            ? `${unit.grammar} · scenario & business politeness`
            : `${unit.grammar} · 情境與商務禮貌語域`
          : isEn
          ? unit.titleEn
          : unit.title}
      </p>

      {modeTabs}

      <div className="practice-card">
        {total > 0 && (
          <div className="practice-nav">
            <span>
              {index + 1} / {total}
            </span>
            <div className="nav-btns">
              <button
                type="button"
                className="ghost"
                disabled={index <= 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                {isEn ? '← Prev' : '← 上一題'}
              </button>
              <button
                type="button"
                className="ghost"
                disabled={index >= total - 1}
                onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
              >
                {isEn ? 'Next →' : '下一題 →'}
              </button>
            </div>
          </div>
        )}

        {card ? (
          <div className="flash-face" role="status" aria-live="polite" aria-atomic="true">
            <strong lang="en">{card.head}</strong>
            {(card.reading || card.meaning) && (
              <span className="flash-meaning" lang={locale}>
                {[card.reading, card.meaning].filter(Boolean).join(' · ')}
              </span>
            )}
            <p lang="en">{card.sentence}</p>
            {card.sentenceZh && card.sentenceZh !== card.sentence && (
              <span className="flash-sentence-zh" lang={locale === 'en' ? 'en' : 'zh-Hant'}>{card.sentenceZh}</span>
            )}
            <div className="flash-meta">
              <span className="scenario-chip">{card.scenario}</span>
              <span
                className="register-chip"
                data-register={card.register}
              >
                {REGISTER_LABELS[card.register].en}
              </span>
            </div>
            <p className="flash-scenario">{isEn ? 'Scenario:' : '情境：'} {card.scenario}</p>
          </div>
        ) : (
          <div className="practice-empty">
            <strong>{isEn ? 'Content coming soon' : '內容建置中'}</strong>
            <p>
              {isEn
                ? `Practice cards for “${unit.titleEn}” are not ready yet. You can still hear the unit title.`
                : `「${unit.title}」的練習卡尚未完成，仍可先聆聽單元標題發音。`}
            </p>
          </div>
        )}

        {card && (
          <AudioLesson
            lessonId={`en:${certificateId}:${unit.id}:${kind}:${isReview ? 'review' : 'learn'}:${card.id}:${locale}`}
            title={locale === 'en' ? 'Audio lesson' : '語音教學'}
            segments={audioSegments}
          />
        )}

        <div className="flash-actions">
          {card && kind === 'listening' && (
            <SpeakButton
              lang="en"
              text={card.speakText ?? card.sentence}
              audioSrc={card.audio?.src}
              label={card.audio ? (isEn ? 'Play clip' : '播放音檔') : (isEn ? 'Play line' : '播放例句')}
            />
          )}
          {card && kind !== 'listening' && (
            <>
              <SpeakButton lang="en" text={card.head} label={isEn ? 'Word' : '單字'} />
              <SpeakButton
                lang="en"
                text={card.speakText ?? card.sentence}
                audioSrc={card.audio?.src}
                label={isEn ? 'Sentence' : '例句'}
              />
            </>
          )}
          {!card && (
            <SpeakButton lang="en" text={fallbackSpeak} label={isEn ? 'Unit title' : '單元標題'} />
          )}
          {card?.audio && (
            <span className="flash-sentence-zh">Audio: {card.audio.src}</span>
          )}
          <button
            type="button"
            className="primary-btn inline"
            disabled={!card}
            onClick={() => onProgress()}
          >
            {isReview ? (isEn ? 'Mark review +XP' : '標記複習 +XP') : meta.action}
          </button>
        </div>
      </div>
    </section>
  )
}
