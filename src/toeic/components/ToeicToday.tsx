import { Measure } from '../../components/LabFigure'
import type { CSSProperties } from 'react'
import type { ToeicCertificate, ToeicUnit } from '../data/certificates'
import type { ToeicProgress } from '../../utils/storage'
import { speakEnglish } from '../../utils/speech'
import { useI18n } from '../../i18n/i18n'
import { localizeToeicCertificate } from '../teachingCopy'

type Props = {
  cert: ToeicCertificate
  unit: ToeicUnit
  progress: ToeicProgress
  onOpenPhonics: () => void
  onOpenBuilder: () => void
  onStartVocab: () => void
  onStartListening: () => void
  onStartGrammar: () => void
  onStartReview: () => void
  onStartMock: () => void
  onStartPlacement?: () => void
  onSelectUnit: (id: number) => void
  dueCount: number
  streak: number
  dailyDone: number
  dailyGoal: number
}

export function ToeicToday({
  cert,
  unit,
  progress,
  onOpenPhonics,
  onOpenBuilder,
  onStartVocab,
  onStartListening,
  onStartGrammar,
  onStartReview,
  onStartMock,
  onStartPlacement,
  onSelectUnit,
  dueCount,
  streak,
  dailyDone,
  dailyGoal,
}: Props) {
  const { t, locale } = useI18n()
  const displayCert = localizeToeicCertificate(cert, locale)
  const srsGuideUrl = `${import.meta.env.BASE_URL}srs-review.html`
  const vocabPct = Math.round((progress.vocabDone / unit.words) * 100)
  const listenPct = Math.round((progress.listeningDone / unit.listening) * 100)
  const grammarPct = progress.grammarStarted ? 40 : 0
  const overall = Math.round((vocabPct + listenPct + grammarPct) / 3)
  const ringDeg = Math.round((overall / 100) * 360)

  return (
    <section className="study-section course-today">
      <section
        className="unit-banner"
        style={{ '--unit-color': cert.color } as CSSProperties}
      >
        <div>
          <span className="unit-pill">
            {locale === 'en' ? cert.nameEn : cert.name} · {cert.scoreMin}–{cert.scoreMax} · Unit {unit.id}
          </span>
          <h2>{unit.titleEn}</h2>
          <p>{displayCert.audience}</p>
          <div className="banner-actions">
            <button
              type="button"
              onClick={() => {
                speakEnglish(unit.titleEn)
                onStartVocab()
              }}
            >
              {t('todayView.start')}
            </button>
            <span>
              {t('toeicToday.meta', { words: unit.words, listening: unit.listening })}
            </span>
          </div>
        </div>
        <div className="toeic-cert-visual" aria-hidden="true">
          <div style={{ background: cert.colorSoft, borderColor: cert.color }}>
            <strong style={{ color: cert.color }}>{cert.nameEn}</strong>
            <span>
              {cert.scoreMin}–{cert.scoreMax}
            </span>
          </div>
        </div>
        <div
          className="progress-ring"
          style={{ '--progress': `${ringDeg}deg` } as CSSProperties}
        >
          <div>
            <strong>{overall}%</strong>
            <small>{t('todayView.unitProgress')}</small>
          </div>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <p className="eyebrow">{t('toeicToday.planEyebrow')}</p>
          <h2>{t('todayView.planTitle')}</h2>
        </div>
        <span>{t('toeicToday.planMeta')}</span>
      </div>

      <div className="task-grid">
        <button type="button" onClick={onStartVocab}>
          <i>V</i>
          <span>{t('toeicToday.task01')}</span>
          <h3>{locale === 'en' ? unit.titleEn : unit.title}</h3>
          <p>
            {t('toeicToday.vocabWords', { done: progress.vocabDone, total: unit.words })}
          </p>
          <b>{t('todayView.go')}</b>
        </button>
        <button type="button" onClick={onStartListening}>
          <i>♪</i>
          <span>{t('toeicToday.task02')}</span>
          <h3>{t('en.nav.listening')}</h3>
          <p>
            {t('toeicToday.listeningItems', { done: progress.listeningDone, total: unit.listening })}
          </p>
          <b>{t('todayView.go')}</b>
        </button>
        <button type="button" onClick={onStartGrammar}>
          <i>G</i>
          <span>{t('toeicToday.task03')}</span>
          <h3>{t('toeicToday.grammarTitle', { grammar: unit.grammar })}</h3>
          <p>
            {progress.grammarStarted
              ? t('toeicToday.grammarIn')
              : t('toeicToday.grammarNew')}
          </p>
          <b>{t('todayView.go')}</b>
        </button>
      </div>

      <div className="course-support-grid">
        <div className="daily-review">
          <div>
            <p className="eyebrow">{t('toeicToday.srsEyebrow')}</p>
            <h2>
              {t('todayView.streak', { streak, done: dailyDone, goal: dailyGoal })}
            </h2>
            <span>
              {t('todayView.due', { count: dueCount })}
            </span>
          </div>
          <div className="daily-review-actions">
            <button
              type="button"
              className="primary-btn inline"
              disabled={dueCount <= 0}
              onClick={onStartReview}
            >
              {t('todayView.review')}
            </button>
            <a
              className="srs-guide-link"
              href={srsGuideUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={t('todayView.srsGuideAria')}
            >
              {t('todayView.srsGuide')}
            </a>
            <span className="srs-guide-mobile-note">{t('todayView.srsMobile')}</span>
          </div>
        </div>

        {cert.id === 'orange' && (
          <div className="daily-review">
            <div>
              <p className="eyebrow">{t('toeicToday.foundationEyebrow')}</p>
              <h2>{t('en.foundationTitle')}</h2>
              <span>{t('en.foundationBody')}</span>
            </div>
            <button
              type="button"
              className="primary-btn inline"
              onClick={onOpenPhonics}
            >
              {t('en.phonicsCta')}
            </button>
          </div>
        )}
      </div>

      <div className="result-panel">
        <div>
          <strong>{overall}%</strong>
          <span>{t('todayView.complete', { id: unit.id })}</span>
        </div>
        <ul>
          <li>
            {t('todayView.vocabMastery', { done: progress.vocabDone, total: unit.words })}
          </li>
          <li>
            {t('toeicToday.listeningMastery', { done: progress.listeningDone, total: unit.listening })}
          </li>
          <li>
            {t('toeicToday.grammarLabel')}
            {progress.grammarStarted ? t('todayView.inProgress') : t('todayView.notStarted')}
          </li>
        </ul>
        <p>{displayCert.audience}</p>
        <button type="button" className="text-link" onClick={onOpenBuilder}>
          {t('todayView.builder')}
        </button>
        {onStartPlacement && (
          <button type="button" className="text-link" onClick={onStartPlacement}>
            {t('todayView.placement')}
          </button>
        )}
      </div>

      <button type="button" className="unit-test-card" onClick={onStartMock}>
        <span>{t('toeicToday.checkpointEyebrow')}</span>
        <div>
          <strong>{t('todayView.mockTitle')}</strong>
          <small>{t('toeicToday.mockMeta')}</small>
        </div>
        <b>{t('todayView.startTest')}</b>
      </button>

      <Measure name={['本單元完成比例', 'Unit completion']} rows={[[['單字','Vocabulary'],vocabPct],[['聽力','Listening'],listenPct]]} unit="%" />
      <div className="unit-map">
        <h3>{displayCert.mapTitle}</h3>
        <p>{displayCert.mapDesc}</p>
        <div>
          {cert.units.map((u) => (
            <button
              key={u.id}
              type="button"
              className={u.id === unit.id ? 'active' : ''}
              onClick={() => onSelectUnit(u.id)}
            >
              {u.id}
              <small>{locale === 'en' ? u.titleEn : u.title}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
