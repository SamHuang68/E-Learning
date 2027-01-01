import { expect, it } from 'vitest'
import { localizeCsQuestion } from '../../i18n/csTeachingCopy'
import { CS_CURRICULUM } from './curriculum'
import { CS_MOCK_EXAMS } from './mockExams'
import { presentCsQuestion } from './presentQuestion'

it('雙語練習與模考保留正解內容、解題引用和技術符號', () => {
  const questions = [...CS_CURRICULUM, ...Object.values(CS_MOCK_EXAMS)].flatMap(unit => unit.questions)
  const counts = [0, 0, 0, 0]
  for (const original of questions) {
    const before = structuredClone(original)
    const zh = presentCsQuestion(original)
    counts[Number(zh.answer)]++
    for (const source of [original, localizeCsQuestion('en', original)]) {
      const shown = presentCsQuestion(source)
      expect(shown.answer).toBe(zh.answer)
      expect(shown.options![Number(shown.answer)]).toBe(source.options![Number(source.answer)])
      expect([...shown.options!].sort()).toEqual([...source.options!].sort())
      for (const step of [...shown.solution, shown.explanation]) {
        for (const ref of step.matchAll(/選項\s*([A-D])/g)) {
          expect(ref[1].charCodeAt(0) - 65).toBe(shown.answer)
        }
      }
    }
    expect(original).toEqual(before)
  }
  expect(questions).toHaveLength(120)
  expect(Math.min(...counts)).toBeGreaterThan(20)
  const example = presentCsQuestion({ ...questions[0], solution: ['核心 A、B+ 樹、C_n、L1-D'] })
  expect(example.solution[0]).toBe('核心 A、B+ 樹、C_n、L1-D')
})
