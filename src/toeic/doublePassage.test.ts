import { describe, it, expect } from 'vitest'
import { DOUBLE_PASSAGE_SETS } from './data/doublePassages'

describe('TOEIC Double Passage Reading Integrity Tests', () => {
  it('貨款由數量與單價推得，週末處理費獨立計算', () => {
    const { passage1, passage2, questions } = DOUBLE_PASSAGE_SETS[0]
    const answer = (id: string) => {
      const q = questions.find(item => item.id === id)!
      return q.options[q.correctIndex]
    }
    const price = Number(passage1.content.match(/\$(\d+) per chair/)?.[1])
    const count = Number(passage2.content.match(/(\d+) executive chairs/)?.[1])
    expect(price * count).toBe(5500)
    expect(answer('dp-q6')).toBe('Over $5,000')
    expect(passage1.content).toContain('even when freight is free')
    expect(passage2.content).toContain('Saturday')
    expect(answer('dp-q1')).toBe('$150')
    expect(answer('dp-q3')).toBe('Yes, but weekend handling is billed separately')
    expect(answer('dp-q7')).toContain('receiving the final shipment')
  })

  it('contains structured double passage reading sets with cross-referencing questions', () => {
    expect(DOUBLE_PASSAGE_SETS.length).toBeGreaterThanOrEqual(1)
    DOUBLE_PASSAGE_SETS.forEach((set) => {
      expect(set.id).toBeTruthy()
      expect(set.title).toBeTruthy()
      expect(set.titleJa).toBeTruthy()
      expect(set.passage1.content).toBeTruthy()
      expect(set.passage2.content).toBeTruthy()
      expect(set.questions.length).toBeGreaterThan(0)
      set.questions.forEach((q) => {
        expect(q.id).toBeTruthy()
        expect(q.question).toBeTruthy()
        expect(q.options.length).toBe(4)
        expect(q.correctIndex).toBeGreaterThanOrEqual(0)
        expect(q.correctIndex).toBeLessThan(4)
        expect(q.clueLocation).toBeTruthy()
        expect(q.explanationZh).toBeTruthy()
        expect(q.explanationJa).toBeTruthy()
      })
      expect(set.synonymMatches.length).toBeGreaterThan(0)
    })
  })
})
