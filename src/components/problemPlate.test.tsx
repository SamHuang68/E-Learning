import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { plates } from './plateDrawings'
import { ProblemPlate } from './ProblemPlate'
import { SolutionFigure } from './ConceptFigure'
import { MATH_GRADE_LIST } from '../math/data/gradeStore'
import { MOCK_EXAMS } from '../math/data/mockExams'
import { getAllPhysicsUnits } from '../physics/data/curriculum'
import { PHYSICS_MOCK_EXAMS } from '../physics/data/mockExams'
import { getAllChemistryUnits } from '../chemistry/data/curriculum'
import { CHEMISTRY_MOCK_EXAMS } from '../chemistry/data/mockExams'
import { CS_CURRICULUM } from '../cs/data/curriculum'
import { CS_MOCK_EXAMS } from '../cs/data/mockExams'
import { CALCULUS_PROBLEMS } from '../math/calculus/data/calculusProblems'
import { MEASURE_WORDS } from '../chinese/data/measureWords'
import { jaPracticeContent } from '../data/practiceContent'
import { toeicPracticeContent } from '../toeic/data/practiceContent'
import { enPlacementQuestions } from '../data/placement/en'
import { jaPlacementQuestions } from '../data/placement/ja'
import { enMockQuestions } from '../data/mock/en'
import { jaMockQuestions } from '../data/mock/ja'
import { sessionFromUnitPractice } from '../engine/exercises'

describe('專屬題圖與題庫對照', () => {
  it('逐題核對題號、圖解與作答資料', () => {
    const keys = new Set<string>()
    const groups = {
      math: [...MATH_GRADE_LIST.flatMap(g => g.units), ...Object.values(MOCK_EXAMS)],
      physics: [...getAllPhysicsUnits(), ...Object.values(PHYSICS_MOCK_EXAMS)],
      chemistry: [...getAllChemistryUnits(), ...Object.values(CHEMISTRY_MOCK_EXAMS)],
      cs: [...CS_CURRICULUM, ...Object.values(CS_MOCK_EXAMS)],
    }
    for (const subject of Object.keys(groups) as (keyof typeof groups)[]) {
      for (const unit of groups[subject]) for (const q of unit.questions) {
        const code = subject + ':' + q.id
        expect(keys.has(code), code).toBe(false)
        keys.add(code)
        const html = renderToStaticMarkup(<SolutionFigure q={q} subject={subject} />)
        expect(html.includes('data-plate="'+code+'"'), code).toBe(Object.hasOwn(plates, code))
        expect(html, code).not.toMatch(/(?:^|[>"])NaN[<"]|>undefined<|>Infinity</)
        if (q.options?.length) for (const choice of [q.answer].flat()) {
          const index = typeof choice === 'string' ? choice.charCodeAt(0)-65 : choice
          expect(q.options[index], code).toBeTruthy()
        }
      }
    }
    for (const q of CALCULUS_PROBLEMS) {
      keys.add('calc:'+q.id)
      if (q.options) expect(q.options[q.correctIndex!]).toBeTruthy()
    }
    for (const item of MEASURE_WORDS) {
      keys.add('zh:'+item.id)
      expect(item.quiz.options[item.quiz.correctIndex]).toBe(item.classifierZh)
    }
    for (const q of [...enPlacementQuestions,...jaPlacementQuestions,...enMockQuestions,...jaMockQuestions]) {
      keys.add(q.id.slice(0,2)+':'+q.id)
      expect(q.choices).toContain(q.answer)
    }
    for (const lang of ['ja','en'] as const) {
      for (const unit of Object.values(lang === 'ja' ? jaPracticeContent : toeicPracticeContent)) {
        for (const mode of ['vocab','grammar','listening','reading'] as const) {
          for (const ex of sessionFromUnitPractice(unit,mode,lang)) {
            keys.add(lang+':'+ex.card.id)
            expect(ex.answer.trim(), ex.id).toBeTruthy()
            if (ex.kind === 'orderWords') {
              expect(ex.choices?.slice().sort(),ex.id).toEqual(ex.answer.split(' ').sort())
            } else if (ex.choices) expect(ex.choices,ex.id).toContain(ex.answer)
          }
        }
      }
    }
    for (const code of Object.keys(plates)) {
      expect(keys.has(code), code).toBe(true)
      const svg = renderToStaticMarkup(<ProblemPlate code={code} label={code} />)
      expect(svg).toContain('role="img"')
      expect(svg).not.toMatch(/NaN|undefined|Infinity/)
    }
    expect(renderToStaticMarkup(<ProblemPlate code="unknown" label="" />)).toBe('')
  })
  it('俯視線圈上方的南極遠離時，電流逆時針、線圈向上受吸引', () => {
    const q = PHYSICS_MOCK_EXAMS.gsat.questions.find(x=>x.id==='mock_gsat_q4')!
    expect(q.options![Number(q.answer)]).toContain('逆時針，向上吸引力')
    expect(q.solution).toContain('逆時針')
  })
})
