import '../學科內頁呈現.css'
import { localizeMathGrade, mathTeachingCopy } from '../i18n/mathTeachingCopy'
import React, { useState, useEffect, useMemo } from 'react'
import type { MathGradeId } from './data/curriculum'
import { ALL_MATH_GRADES, getGradeInfo } from './data/gradeStore'
import {
  loadMathProgress,
  saveMathProgress,
  type MathProgressState,
} from './utils/mathStorage'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { MathSidebar, type MathNavId } from './components/MathSidebar'
import { MathToday } from './components/MathToday'
import { MathPractice } from './components/MathPractice'
import { MathMockExam } from './components/MathMockExam'
import { MathErrorVault } from './components/MathErrorVault'
import { MathVisualHub } from './components/MathVisualHub'

// 實驗室教具
import { BlocksLab } from './labs/BlocksLab'
import { MultiplicationLab } from './labs/MultiplicationLab'
import { FractionLab } from './labs/FractionLab'
import { CoordinateLab } from './labs/CoordinateLab'
import { PythagorasLab } from './labs/PythagorasLab'
import { UnitCircleLab } from './labs/UnitCircleLab'
import { CalculusStudio } from './calculus/CalculusStudio'
import type { LangId } from '../utils/storage'
import { useI18n } from '../i18n/i18n'

type Props = {
  onBackHub: () => void
  onSwitchLang: (lang: LangId) => void
}

/**
 * 臺灣數學 108 課綱主應用程式外殼 (MathApp)
 * 涵蓋國小 1~6 年級、國中 7~9 年級、高中 10~12 年級完整架構。
 */
export const MathApp: React.FC<Props> = ({ onBackHub, onSwitchLang }) => {
  const { t, locale } = useI18n()
  const [progress, setProgress] = useState<MathProgressState>(() => loadMathProgress())
  const [activeNav, setActiveNav] = useState<MathNavId>('today')
  const [activeLabId, setActiveLabId] = useState<string | null>(null)

  // 監聽進度更新事件
  useEffect(() => {
    const onUpdated = () => setProgress(loadMathProgress())
    window.addEventListener('math:progress-updated', onUpdated)
    return () => window.removeEventListener('math:progress-updated', onUpdated)
  }, [])

  const sourceGradeInfo = useMemo(() => getGradeInfo(progress.gradeId), [progress.gradeId])
  const gradeInfo = useMemo(
    () => localizeMathGrade(sourceGradeInfo, locale),
    [sourceGradeInfo, locale],
  )
  const currentUnit = useMemo(
    () => gradeInfo.units.find((unit) => unit.id === progress.unitId) ?? gradeInfo.units[0],
    [gradeInfo, progress.unitId],
  )

  function handleSelectGrade(gradeId: MathGradeId) {
    const next: MathProgressState = {
      ...progress,
      gradeId,
      unitId: 1,
    }
    saveMathProgress(next)
    setProgress(next)
    setActiveNav('today')
    setActiveLabId(null)
  }

  function handleSelectUnit(unitId: number) {
    const next: MathProgressState = {
      ...progress,
      unitId,
    }
    saveMathProgress(next)
    setProgress(next)
  }

  function handleOpenLab(labId: string) {
    setActiveLabId(labId)
    setActiveNav('labs')
  }

  function handleAwardXp(amount: number) {
    const next = {
      ...progress,
      xp: progress.xp + amount,
    }
    saveMathProgress(next)
    setProgress(next)
  }

  function renderLabContent() {
    switch (activeLabId) {
      case 'blocks':
        return <BlocksLab onXp={handleAwardXp} />
      case 'multiplication':
        return <MultiplicationLab onXp={handleAwardXp} />
      case 'fraction':
        return <FractionLab onXp={handleAwardXp} />
      case 'coordinate':
        return <CoordinateLab />
      case 'pythagoras':
        return <PythagorasLab />
      case 'unitcircle':
        return <UnitCircleLab />
      case 'calculus':
        return <CalculusStudio />
      default:
        // 預設依學段展示適合的教具
        if (gradeInfo.stage === 'elementary') {
          return <FractionLab onXp={handleAwardXp} />
        } else if (gradeInfo.stage === 'junior') {
          return <CoordinateLab />
        } else {
          return <CalculusStudio />
        }
    }
  }

  function renderMainContent() {
    if (activeNav === 'calculus') {
      return <CalculusStudio />
    }

    if (activeNav === 'practice') {
      return (
        <MathPractice
          key={currentUnit.key}
          unit={currentUnit}
          onBack={() => setActiveNav('today')}
          onComplete={() => setActiveNav('today')}
        />
      )
    }

    if (activeNav === 'mock') {
      return <MathMockExam onExit={() => setActiveNav('today')} />
    }

    if (activeNav === 'vault') {
      return <MathErrorVault onBack={() => setActiveNav('today')} />
    }

    if (activeNav === 'labs') {
      return (
        <div className="labs-container-wrapper">
          <div className="labs-sub-bar">
            <button
              type="button"
              className="btn-back"
              onClick={() => {
                setActiveNav('today')
                setActiveLabId(null)
              }}
            >
              ← {mathTeachingCopy(locale, '返回課程')}
            </button>
            <div className="lab-switcher-pills">
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'blocks' ? 'active' : ''}`}
                onClick={() => setActiveLabId('blocks')}
              >
                {mathTeachingCopy(locale, '十進位積木')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'multiplication' ? 'active' : ''}`}
                onClick={() => setActiveLabId('multiplication')}
              >
                {mathTeachingCopy(locale, '九九乘法')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'fraction' ? 'active' : ''}`}
                onClick={() => setActiveLabId('fraction')}
              >
                {mathTeachingCopy(locale, '分數圓盤')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'coordinate' ? 'active' : ''}`}
                onClick={() => setActiveLabId('coordinate')}
              >
                {mathTeachingCopy(locale, '坐標與函數')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'pythagoras' ? 'active' : ''}`}
                onClick={() => setActiveLabId('pythagoras')}
              >
                {mathTeachingCopy(locale, '畢氏定理')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'unitcircle' ? 'active' : ''}`}
                onClick={() => setActiveLabId('unitcircle')}
              >
                {mathTeachingCopy(locale, '三角單位圓')}
              </button>
              <button
                type="button"
                className={`pill-btn ${activeLabId === 'calculus' ? 'active' : ''}`}
                onClick={() => setActiveLabId('calculus')}
              >
                {mathTeachingCopy(locale, '微積分')}
              </button>
            </div>
          </div>
          {renderLabContent()}
        </div>
      )
    }

    if (activeNav === 'visual') {
      return <MathVisualHub onBack={() => setActiveNav('today')} />
    }

    return (
      <MathToday
        gradeInfo={gradeInfo}
        currentUnit={currentUnit}
        progress={progress}
        onSelectUnit={handleSelectUnit}
        onStartPractice={() => setActiveNav('practice')}
        onOpenLab={handleOpenLab}
        onOpenMock={() => setActiveNav('mock')}
        onOpenVault={() => setActiveNav('vault')}
        onOpenVisual={() => setActiveNav('visual')}
      />
    )
  }

  return (
    <main id="main-content" tabIndex={-1} className="app-shell math-shell learning-course">
      <MathSidebar
        activeNav={activeNav}
        onNav={setActiveNav}
        currentGradeId={progress.gradeId}
        onSelectGrade={handleSelectGrade}
        progress={progress}
        onBackHub={onBackHub}
        onSwitchLang={onSwitchLang}
      />

      <section className="content math-content">
        <Breadcrumbs
          items={[
            { label: t('math.brand'), onClick: () => setActiveNav('today') },
            { label: `${gradeInfo.name} (${gradeInfo.band})`, onClick: () => setActiveNav('today') },
            { label: t('chrome.unitN', { n: currentUnit.id, title: currentUnit.title }), active: activeNav === 'today' },
            ...(activeNav !== 'today'
              ? [
                  {
                    label:
                      activeNav === 'practice'
                        ? t('chrome.practiceBank')
                        : activeNav === 'mock'
                          ? t('chrome.mockTest')
                          : activeNav === 'vault'
                            ? t('chrome.vault')
                            : activeNav === 'visual'
                              ? t('chrome.visual')
                              : activeNav === 'calculus'
                                ? t('nav.calculusTopic')
                                : t('chrome.labs'),
                    active: true,
                  },
                ]
              : []),
          ]}
        />

        <header className="topbar">
          <div>
            <p className="eyebrow">
              {t('chrome.curriculum108')} · {gradeInfo.band} · {gradeInfo.nameEn}
            </p>
            <h1>{gradeInfo.name}</h1>
          </div>

          <div className="header-actions">
            {/* 年級下拉選單 */}
            <label className="unit-select" htmlFor="math-grade-select">
              <span>{t('chrome.chooseGrade')}</span>
              <select
                id="math-grade-select"
                value={progress.gradeId}
                onChange={(e) => handleSelectGrade(e.target.value as MathGradeId)}
              >
                {Object.values(ALL_MATH_GRADES).map((g) => (
                  <option key={g.id} value={g.id}>
                    {locale === 'en' ? g.nameEn : g.name} ({mathTeachingCopy(locale, g.band)})
                  </option>
                ))}
              </select>
            </label>

            {/* 單元下拉選單 */}
            <label className="unit-select" htmlFor="math-unit-select">
              <span>{t('chrome.unit')}</span>
              <select
                id="math-unit-select"
                value={progress.unitId}
                onChange={(e) => handleSelectUnit(Number(e.target.value))}
              >
                {gradeInfo.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {t('chrome.unitN', { n: u.id, title: u.title })}
                  </option>
                ))}
              </select>
            </label>

            <div className="xp">
              <span>★</span>
              <strong>{progress.xp} XP</strong>
            </div>
          </div>
        </header>

        {renderMainContent()}

        <footer className="math-footer">
          <span>{mathTeachingCopy(locale, '臺灣 K-12 數學練習 · 十二個年級各有教學題，不是完整課綱，也不是會考或學測分數')}</span>
          <span>{mathTeachingCopy(locale, '進度儲存於本機 · 支援離線學習')}</span>
        </footer>
      </section>
    </main>
  )
}
export default MathApp
