import { ReadingFigure } from '../../components/ReadingFigure'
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

const copyKeys = {
  vocab: {
    eyebrow: 'toeicPractice.vocabEyebrow',
    title: 'toeicPractice.vocabTitle',
  },
  listening: {
    eyebrow: 'toeicPractice.listeningEyebrow',
    title: 'toeicPractice.listeningTitle',
  },
  grammar: {
    eyebrow: 'toeicPractice.grammarEyebrow',
    title: 'toeicPractice.grammarTitle',
  },
} as const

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
  const { t, locale } = useI18n()
  const isEn = locale === 'en'
  const meta = {
    eyebrow: t(copyKeys[kind].eyebrow),
    title: t(copyKeys[kind].title),
    action: t('toeicPractice.markDone'),
  }
  const unitLabel = t('toeicPractice.unitLabel', { id: unit.id })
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
        {t('toeicPractice.flashCards')}
      </button>
      <button
        type="button"
        className={activeMode === 'quiz' ? 'active' : ''}
        aria-pressed={activeMode === 'quiz'}
        onClick={() => setActiveMode('quiz')}
      >
        {t('toeicPractice.practiceQuiz')}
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
          title={`${isReview ? t('toeicPractice.todayReview') : meta.title} · ${unitLabel}`}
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
        {t('toeicPractice.back')}
      </button>
      <p className="eyebrow">{meta.eyebrow}</p>
      <h1>
        {meta.title}
        <span>{unitLabel}</span>
      </h1>
      <p className="lede">
        {isReview
          ? t('toeicPractice.reviewLede')
          : kind === 'grammar'
          ? t('toeicPractice.grammarLede', { grammar: unit.grammar })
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
                {t('toeicPractice.prev')}
              </button>
              <button
                type="button"
                className="ghost"
                disabled={index >= total - 1}
                onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
              >
                {t('toeicPractice.next')}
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
            <ReadingFigure text={card.sentence} focus={card.head} />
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
            <p className="flash-scenario">{t('toeicPractice.scenarioPrefix')} {card.scenario}</p>
          </div>
        ) : (
          <div className="practice-empty">
            <strong>{t('toeicPractice.emptyTitle')}</strong>
            <p>
              {t('toeicPractice.emptyBody', { title: isEn ? unit.titleEn : unit.title })}
            </p>
          </div>
        )}

        {card && (
          <AudioLesson
            lessonId={`en:${certificateId}:${unit.id}:${kind}:${isReview ? 'review' : 'learn'}:${card.id}:${locale}`}
            title={t('toeicPractice.audioTitle')}
            segments={audioSegments}
          />
        )}

        <div className="flash-actions">
          {card && kind === 'listening' && (
            <SpeakButton
              lang="en"
              text={card.speakText ?? card.sentence}
              audioSrc={card.audio?.src}
              label={card.audio ? t('toeicPractice.playClip') : t('toeicPractice.playLine')}
            />
          )}
          {card && kind !== 'listening' && (
            <>
              <SpeakButton lang="en" text={card.head} label={t('toeicPractice.word')} />
              <SpeakButton
                lang="en"
                text={card.speakText ?? card.sentence}
                audioSrc={card.audio?.src}
                label={t('toeicPractice.sentence')}
              />
            </>
          )}
          {!card && (
            <SpeakButton lang="en" text={fallbackSpeak} label={t('toeicPractice.unitTitle')} />
          )}
          {card?.audio && (
            <span className="flash-sentence-zh">{t('toeicPractice.audioFilePrefix')} {card.audio.src}</span>
          )}
          <button
            type="button"
            className="primary-btn inline"
            disabled={!card}
            onClick={() => onProgress()}
          >
            {isReview ? t('toeicPractice.markReview') : meta.action}
          </button>
        </div>
      </div>
    </section>
  )
}
