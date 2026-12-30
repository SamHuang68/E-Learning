import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MATH_GRADE_LIST } from '../math/data/gradeStore'
import { getAllPhysicsUnits } from '../physics/data/curriculum'
import { getAllChemistryUnits } from '../chemistry/data/curriculum'
import { CS_CURRICULUM } from '../cs/data/curriculum'
import { CS_TEXTBOOK_CHAPTERS } from '../cs/data/textbookData'
import { paths } from './chapterPaths'
import { SolutionFigure } from './ConceptFigure'
import { Orbit, Sampling } from './LabFigure'
import { ReadingFigure } from './ReadingFigure'

describe('教材插圖契約', () => {
  it('每個數理與計概單元都能找到對應示例', () => {
    const units = [...MATH_GRADE_LIST.flatMap(g=>g.units), ...getAllPhysicsUnits(), ...getAllChemistryUnits()]
    const keys = [...units.map(u=>u.key), ...CS_CURRICULUM.map(u=>'cs'+u.id.split('-')[2])]
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys.sort()).toEqual(Object.keys(paths).sort())
    for (const chapter of CS_TEXTBOOK_CHAPTERS) expect(paths['cs'+chapter.chapterNumber]).toHaveLength(3)
    for (const key of keys) expect(paths[key].every(Boolean)).toBe(true)
    expect(keys).toHaveLength(99)
  })
  it('實際數學題的圖解使用題目答案，保留使用者的文字', () => {
    const q = MATH_GRADE_LIST[0].units[0].questions[0]
    const html = renderToStaticMarkup(<SolutionFigure q={q} given={0}/>)
    expect(html).toContain('B · 4')
    expect(html.match(/<circle/g)).toHaveLength(7)
    const input = renderToStaticMarkup(<SolutionFigure q={{...q,options:undefined}} given="<b>3</b>"/>)
    expect(input).toContain('&lt;b&gt;3&lt;/b&gt;')
  })
  it('同步教材的分子電子域與取樣值',()=>{
    const html=renderToStaticMarkup(<Orbit bp={2} lp={2}/>)
    expect(html).toContain('AX2E2')
    expect(html.match(/<line /g)).toHaveLength(4)
    const sample=renderToStaticMarkup(<Sampling f={x=>x*x} x={1} b={2} n={4} h={1} area={false}/>)
    expect(sample).toContain('2.25')
  })
  it('語言圖解只標出句中的目標片語',()=>{
    const html=renderToStaticMarkup(<ReadingFigure text="We sent the file." focus="sent"/>)
    expect(html).toContain('class="focus-word">sent</span>')
  })
})
