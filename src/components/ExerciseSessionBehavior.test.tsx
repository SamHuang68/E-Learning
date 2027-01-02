// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ExerciseSession } from './ExerciseSession'
import type { Exercise } from '../engine/exercises'
import { saveUiLocale, type UiLocale } from '../i18n/locale'

vi.mock('../engine/audioSynthesizer', () => ({
  playCorrectSound: vi.fn(),
}))

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(async () => {
  if (root) {
    await act(async () => {
      root?.unmount()
    })
  }
  root = null
  host.remove()
})

async function mountSession(exercises: Exercise[], lang: 'ja' | 'en', locale: UiLocale = 'zh-Hant') {
  saveUiLocale(locale)
  await act(async () => {
    root?.render(
      <ExerciseSession
        title="測試練習"
        lang={lang}
        exercises={exercises}
        onComplete={vi.fn()}
        onExit={vi.fn()}
      />,
    )
  })
}

const sampleCard = {
  id: 'orange-1-p1',
  head: 'Self-intro',
  meaning: '自我介紹',
  sentence: 'I am a new employee in the sales department.',
  sentenceZh: '我是業務部的新進員工。',
  scenario: 'office',
  register: 'polite' as const,
}

describe('ExerciseSession DOM spoiler & localization behavior', () => {
  it.each(['meaningToHead', 'fillBlank', 'orderWords'] as const)('英文介面答前不從譯文洩漏整句 %s', async kind => {
    const sentence = sampleCard.sentence
    await mountSession([{
      id: 'original-' + kind, kind, difficultyTag: 'intro', tags: [kind],
      lang: 'en', card: { ...sampleCard, sentenceZh: sentence },
      prompt: 'I am a ___ employee in the sales department.',
      promptZh: sentence, choices: ['new', 'old'], answer: 'new',
    }], 'en', 'en')
    expect(host.querySelector('.flash-sentence-zh')).toBeNull()
    expect(host.textContent).not.toContain(sentence)
  })

  it('語域題呈現實際句子，改寫題只判讀右側句子', async () => {
    const sentence = 'Stop. → Would you mind pausing?'
    await mountSession([{
      id: 'tone', kind: 'registerPick', difficultyTag: 'intro', lang: 'en', prompt: 'Meeting',
      card: { ...sampleCard, sentence }, answer: 'Polite', choices: ['Neutral','Polite'],
    }], 'en')
    expect(host.textContent).toContain('Would you mind pausing?')
    expect(host.textContent).not.toContain('Stop.')
  })

  it('hides promptZh before answering on listenSelect and reveals it after answering', async () => {
    const ex: Exercise = {
      id: 'ex-listen-1',
      kind: 'listenSelect',
      card: sampleCard,
      lang: 'en',
      prompt: 'Listen and choose the meaning.',
      promptZh: sampleCard.sentenceZh,
      choices: ['自我介紹', '出差報帳'],
      answer: '自我介紹',
      speakText: sampleCard.sentence,
      difficultyTag: 'intro',
      tags: ['listenSelect'],
    }
    await mountSession([ex], 'en', 'zh-Hant')
    expect(host.textContent).not.toContain('我是業務部的新進員工。')
    expect(host.textContent).toContain('請點擊下方播放語音，再選出正確意思。')
    expect(host.textContent).not.toContain('Listen and choose the meaning.')

    const choiceBtn = [...host.querySelectorAll<HTMLButtonElement>('.choice-btn')].find((b) =>
      b.textContent?.includes('自我介紹'),
    )
    expect(choiceBtn).toBeDefined()
    await act(async () => {
      choiceBtn?.click()
    })
    expect(host.textContent).toContain('我是業務部的新進員工。')
  })

  it('preserves custom non-default listenSelect prompt text in zh-Hant mode', async () => {
    const ex: Exercise = {
      id: 'ex-listen-custom',
      kind: 'listenSelect',
      card: sampleCard,
      lang: 'en',
      prompt: 'Identify the speaker role.',
      promptZh: sampleCard.sentenceZh,
      choices: ['自我介紹', '出差報帳'],
      answer: '自我介紹',
      speakText: sampleCard.sentence,
      difficultyTag: 'intro',
      tags: ['listenSelect'],
    }
    await mountSession([ex], 'en', 'zh-Hant')
    expect(host.textContent).toContain('Identify the speaker role.')
    expect(host.textContent).not.toContain('我是業務部的新進員工。')
  })

  it('hides promptZh before answering on recognize and reveals it after answering', async () => {
    const ex: Exercise = {
      id: 'ex-rec-1',
      kind: 'recognize',
      card: {
        ...sampleCard,
        id: 'n5n4-1-v1',
        head: 'はじめまして',
        meaning: '初次見面（問候語）',
        sentence: 'はじめまして、田中です。',
        sentenceZh: '初次見面，我是田中。',
      },
      lang: 'ja',
      prompt: 'はじめまして',
      promptZh: '初次見面，我是田中。',
      choices: ['初次見面（問候語）', '再見'],
      answer: '初次見面（問候語）',
      speakText: 'はじめまして',
      difficultyTag: 'intro',
      tags: ['recognize'],
    }
    await mountSession([ex], 'ja', 'zh-Hant')
    expect(host.textContent).toContain('はじめまして')
    expect(host.querySelector('.answer-pair')).toBeNull()
    expect(host.textContent).not.toContain('初次見面，我是田中。')

    const choiceBtn = [...host.querySelectorAll<HTMLButtonElement>('.choice-btn')].find((b) =>
      b.textContent?.includes('初次見面（問候語）'),
    )
    await act(async () => {
      choiceBtn?.click()
    })
    expect(host.textContent).toContain('初次見面，我是田中。')
    expect(host.querySelector('.answer-pair')?.textContent).toContain(ex.answer)
  })
})
