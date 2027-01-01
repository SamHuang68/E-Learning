import { optionOrder } from '../../engine/optionOrder'
import type { CsQuestion } from './curriculum'

// 翻譯後只轉換一次。僅替換明確標示的選項，保留公式、暫存器與核心名稱。
export function presentCsQuestion(source: CsQuestion): CsQuestion {
  const { options, answer } = source
  if (!options?.length || typeof answer !== 'number') return source
  const order = optionOrder(source.id, options.length)
  const relabel = (text: string) => text.replace(
    /(選項\s*|\b(?:option|choice)\s+)([A-D])\b/gi,
    (match, prefix: string, letter: string) => {
      const slot = order.indexOf(letter.toUpperCase().charCodeAt(0) - 65)
      return slot < 0 ? match : prefix + String.fromCharCode(65 + slot)
    },
  )
  return {
    ...source,
    options: order.map(index => options[index]),
    answer: order.indexOf(answer),
    solution: source.solution.map(relabel),
    explanation: relabel(source.explanation),
  }
}
