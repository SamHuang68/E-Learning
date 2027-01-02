import { orderedOptions } from '../engine/optionOrder'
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
import { kanaPairs } from '../data/kana'
import { DOUBLE_PASSAGE_SETS } from '../toeic/data/doublePassages'
import { CHINESE_GRAMMAR_SIGNALS } from '../chinese/data/grammarSignals'
import { SYNONYM_ITEMS } from '../chinese/data/synonyms'
import { MEASURE_WORDS } from '../chinese/data/measureWords'
import { jaPracticeContent } from '../data/practiceContent'
import { toeicPracticeContent } from '../toeic/data/practiceContent'
import { enPlacementQuestions } from '../data/placement/en'
import { jaPlacementQuestions } from '../data/placement/ja'
import { enMockQuestions } from '../data/mock/en'
import { jaMockQuestions } from '../data/mock/ja'
import { sessionFromUnitPractice } from '../engine/exercises'

// 獨立依題幹計算。以科目和題號索引，避免調整章節順序後錯配。
function gcd(a: number, b: number): number { return b ? gcd(b, a%b) : a }
function round(x: number, places: number) { return Number(x.toFixed(places)) }
const expectedValues: Record<string, number> = {
  'math:g1-1-2': 4+5,
  'math:g1-2-2': 25+7,
  'math:g1-2-3': 30+20,
  'math:g2-1-1': 83-47,
  'math:g2-1-2': 52+39,
  'math:g2-1-3': Math.floor(245/100),
  'math:g2-2-2': 8*6,
  'math:g2-3-1': 100+28,
  'math:g3-1-2': 5*3+2,
  'math:g3-3-1': 8*5,
  'math:g3-3-2': 2*(6+4),
  'math:g3-3-3': 5**2,
  'math:g4-1-2': 2*6/3,
  'math:g4-2-1': 5.2-2.85,
  'math:g4-3-1': 180-65-45,
  'math:g5-1-1': gcd(24,36),
  'math:g5-1-2': 12*18/gcd(12,18),
  'math:g5-3-1': 20*15*10,
  'math:g5-3-2': 3**3,
  'math:g5-3-3': 2*(2*3+2*4+3*4),
  'math:g6-1-3': 1.5/0.5,
  'math:g6-2-1': 7*12/4,
  'math:g6-2-3': 6/3,
  'math:g6-3-1': 3.14*10**2,
  'math:g6-3-2': 2*3.14*5,
  'math:g6-3-3': 3.14*10**2/4,
  'math:g7-1-2': Math.abs(-7),
  'math:g7-1-3': -3-5,
  'math:g7-2-1': (7+15)/(6-4),
  'math:g7-2-2': (100-20)/4,
  'math:g7-2-3': (7-3)*2,
  'math:g8-1-1': (103+97)*(103-97),
  'math:g8-2-1': Math.hypot(5,12),
  'math:g8-2-3': Math.sqrt(100-36),
  'math:g9-1-1': 20*(3/2)**2,
  'math:g9-1-3': 9*2/3,
  'math:g9-2-1': 80/2,
  'math:g10-1-1': 2*Math.sqrt(9),
  'math:g10-2-1': [2,-5,3,-4,7].reduce((v,c)=>2*v+c,0),
  'math:g10-3-1': Math.log2(24*6/9),
  'math:g10-3-2': Math.log2(8)/Math.log2(4),
  'math:g10-3-3': Math.log2(8**2),
  'math:g11-1-1': Math.sqrt(25+64-2*5*8*0.5),
  'math:g11-1-2': 6/(2*Math.sin(Math.PI/6)),
  'math:g11-2-1': (3*2-2*3)/4,
  'math:g11-3-3': 0.2/0.4,
  'math:g12-1-1': 4/(1-0.5),
  'math:g12-2-1': 3*2**2-3,
  'math:g12-3-1': 3**3-3**2+3,
  'math:g12-3-2': -2*1,
  'math:g12-3-3': (4+2)*2/2,
  'math:elem-m-2': 5/6*3/10,
  'math:elem-m-3': 3.14*20**2,
  'math:elem-m-4': 15*24/60,
  'math:elem-m-6': 5*4*3,
  'math:cap-m-4': 12*2/3,
  'math:cap-m-5': 13-3**2,
  'math:cap-m-7': 8*(3/2)**2,
  'math:gsat-m-2': 2*6*Math.sin(Math.PI/6),
  'math:gsat-m-3': 1*2-2+2*2,
  'math:gsat-m-4': (12+Math.sqrt(144-108))/6,
  'math:gsat-m-5': 6/(1-1/3),
  'chemistry:g7_u1_q1': 20/(20+80)*100,
  'chemistry:g8_u4_q1': 36/18,
  'chemistry:g8_u4_q4': 0.5*22.4,
  'chemistry:g8_u4_q7': 2.7/27*133.5,
  'chemistry:g8_u4_q9': Number((11.2/44*6.02e23).toPrecision(3)),
  'chemistry:g10_u1_q3': 7/3*48/2,
  'chemistry:g10_u2_q3': (11-10.8)*100,
  'chemistry:g10_u3_q3': (5.4/18*2)/(4.6/46),
  'chemistry:g10_u4_q2': 2*50/250,
  'chemistry:g10_u5_q3': round(14+Math.log10((0.03-0.01)/0.4),1),
  'chemistry:g11_u7_q2': 16*2**2,
  'chemistry:g11_u8_q1': 3.6*1.86/(0.372*0.1),
  'chemistry:g11_u9_q3': round(4*1.28/Math.SQRT2,2),
  'chemistry:g11_u10_q2': 800*0.5**(60/15),
  'chemistry:g11_u11_q2': 2*Math.sqrt(0.25)/(1+2*Math.sqrt(0.25)),
  'chemistry:g12_u12_q1': -Math.log10(Math.sqrt(0.1*1e-5)),
  'chemistry:g12_u13_q1': 4.74+Math.log10(0.01/(0.02-0.01)),
  'chemistry:g12_u13_q3': 0.1*20/0.1,
  'chemistry:g12_u14_q1': Math.cbrt(4e-12/4),
  'chemistry:g12_u15_q1': 0.34-(-0.76),
  'chemistry:g12_u16_q1': round(9.65*1000/96500/2*63.5,2),
  'chemistry:gsat_q2': 13/65*22.4,
  'chemistry:ast_q2': 9.3+Math.log10(0.005/(0.01-0.005)),
  'physics:g10_u5_q1': 4e9*(3e8)**2,
}

describe('專屬題圖與題庫對照', () => {
  it('平假名、片假名的同音字逐字雙向對照', () => {
    const hira = kanaPairs('hiragana')
    const kata = kanaPairs('katakana')
    expect(hira.size).toBe(71)
    expect(kata.size).toBe(71)
    for (const [h, k] of hira) {
      expect(kata.get(k)).toBe(h)
      expect(k.charCodeAt(0) - h.charCodeAt(0)).toBe(0x60)
    }
  })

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
        if (Object.hasOwn(expectedValues, code)) {
          expect(Number(q.answer), code).toBeCloseTo(expectedValues[code], 9)
        }
        const html = renderToStaticMarkup(<SolutionFigure q={q} subject={subject} />)
        expect(html.includes('data-plate="'+code+'"'), code).toBe(Object.hasOwn(plates, code))
        expect(html, code).not.toMatch(/(?:^|[>"])NaN[<"]|>undefined<|>Infinity</)
        if (subject === 'math' && q.options && typeof q.answer === 'number') {
          const slot = orderedOptions(q.id, q.options).findIndex(o => o.index === q.answer)
          const letter = String.fromCharCode(65 + slot)
          const feedback = renderToStaticMarkup(<SolutionFigure q={q} subject="math" given={q.answer} />)
          expect(feedback.split(letter + ' · ').length, code).toBeGreaterThanOrEqual(3)
        }
        if (q.options?.length) for (const choice of [q.answer].flat()) {
          const index = typeof choice === 'string' ? choice.charCodeAt(0)-65 : choice
          expect(q.options[index], code).toBeTruthy()
        }
      }
    }
    for (const code of Object.keys(expectedValues)) expect(keys.has(code), code).toBe(true)
    for (const q of CALCULUS_PROBLEMS) {
      keys.add('calc:'+q.id)
      if (q.options) expect(q.options[q.correctIndex!]).toBeTruthy()
    }
    for (const item of [...CHINESE_GRAMMAR_SIGNALS, ...SYNONYM_ITEMS]) {
      keys.add('zh:' + item.id)
      expect(plates['zh:' + item.id]).toBeDefined()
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
    for (const set of DOUBLE_PASSAGE_SETS) for (const q of set.questions) keys.add('en:'+q.id)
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

it('甲烷、氨、水的氫原子及孤電子對數符合分子式', () => {
  const svg = renderToStaticMarkup(<ProblemPlate code="chemistry:g11_u9_q2" label="分子形狀" />)
  const groups = svg.split('data-molecule="').slice(1)
  expect(groups).toHaveLength(3)
  for (const [i, id] of ['CH4', 'NH3', 'H2O'].entries()) {
    expect(groups[i].startsWith(id + '"')).toBe(true)
    expect(groups[i].match(/>H<\/text>/g)).toHaveLength(4 - i)
    expect(groups[i].match(/<circle /g) ?? []).toHaveLength(2 * i)
  }
})
