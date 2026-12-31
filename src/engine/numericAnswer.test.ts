import { expect, it } from 'vitest'
import { matchesFill } from './numericAnswer'
import { orderedOptions } from './optionOrder'
import { MATH_GRADE_LIST } from '../math/data/gradeStore'
import { MOCK_EXAMS } from '../math/data/mockExams'
import { getAllPhysicsUnits } from '../physics/data/curriculum'
import { getAllChemistryUnits } from '../chemistry/data/curriculum'
import { gradeChemistryAnswer } from '../chemistry/utils/gradeAnswer'

it('填答須完整，接受等值小數、負號及科學記號', () => {
  for (const input of ['3abc','3/4','3.009','3e','3+1','3 kg','']) expect(matchesFill(input,3)).toBe(false)
  for (const input of ['3.0','+03','30e-1']) expect(matchesFill(input,3)).toBe(true)
  expect(matchesFill('−3',-3)).toBe(true)
  expect(matchesFill('1e-999',0)).toBe(false)
  const sun = getAllPhysicsUnits().flatMap(u=>u.questions).find(q=>q.id==='g10_u5_q1')!
  expect(matchesFill('36E25',sun.answer)).toBe(true)
  expect(matchesFill('3.6e26J',sun.answer)).toBe(false)
  expect(sun.question).not.toContain(String(sun.answer))
})

it('微量溶解度不可用零或錯誤數量級通過，化學複選題數吻合', () => {
  const questions = getAllChemistryUnits().flatMap(u=>u.questions)
  const salt = questions.find(q=>q.id==='g12_u14_q1')!
  for (const v of ['0','1e-5','0.001','0.0001x']) expect(gradeChemistryAnswer(salt,v)).toBe(false)
  expect(gradeChemistryAnswer(salt,'0.0001')).toBe(true)
  const battery = questions.find(q=>q.id==='g12_u16_q2')!
  expect(battery.answer).toHaveLength(4)
  expect(battery.question).toMatch(/4\s*項/)
})

it('數學練習及模考的選項重排保留原文、原索引，正解涵蓋四個位置', () => {
  const questions = [...MATH_GRADE_LIST.flatMap(g=>g.units.flatMap(u=>u.questions)),...Object.values(MOCK_EXAMS).flatMap(e=>e.questions)]
  const slots = new Set<number>()
  for(const q of questions) {
    if (!q.options) continue
    const ordered = orderedOptions(q.id,q.options)
    expect(ordered.map(o=>o.index).sort()).toEqual([0,1,2,3])
    for(const o of ordered) expect(o.text).toBe(q.options[o.index])
    const slot = ordered.findIndex(o=>o.index===q.answer)
    expect(slot).toBeGreaterThanOrEqual(0)
    slots.add(slot)
  }
  expect(slots.size).toBe(4)
})
