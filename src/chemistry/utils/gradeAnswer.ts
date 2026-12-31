import { matchesFill } from '../../engine/numericAnswer'
import type { ChemistryQuestion } from '../data/curriculum'

export type ChemistryResponse = number | number[] | string | null


export function gradeChemistryAnswer(question: ChemistryQuestion, response: ChemistryResponse): boolean {
  if (response === null || response === '' || (typeof response === 'string' && !response.trim())) return false

  if (question.type === 'multi-choice' || Array.isArray(question.answer)) {
    const letters = (values: Array<string | number>) => values
      .map(value => typeof value === 'number' ? String.fromCharCode(65 + value) : value.trim().toUpperCase())
      .sort()
    const expected = letters(Array.isArray(question.answer) ? question.answer : [question.answer])
    const actual = letters(Array.isArray(response) ? response : [response])
    return expected.length === actual.length && expected.every((value, index) => value === actual[index])
  }

  if (question.type === 'fill') {
    return matchesFill(response, question.answer, chemistryTolerance(question.id))
  }

  if (typeof response !== 'number') return false
  return typeof question.answer === 'number'
    ? response === question.answer
    : question.answer.trim().toUpperCase() === String.fromCharCode(65 + response)
      || question.answer.trim() === String(response)
}

// 微量溶解度和粒子數依題目的有效數字判斷，其他題維持原有容差。
export function chemistryTolerance(id: string): number {
  if (id === 'g12_u14_q1') return 0.000005
  if (id === 'g8_u4_q9') return 5e20
  return 0.05
}
