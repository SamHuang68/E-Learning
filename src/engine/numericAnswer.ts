function parseDecimal(value: string): number {
  // 整串須為十進位數或科學記號，拒絕未計算的算式與尾綴。
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)) return NaN
  const parsed = Number(value)
  if (parsed === 0 && /[1-9]/.test(value.split(/[eE]/)[0])) return NaN
  return Number.isFinite(parsed) ? parsed : NaN
}

export function matchesFill(value: unknown, answer: unknown, tolerance = 0): boolean {
  if (typeof value !== 'string' && typeof value !== 'number') return false
  const input = String(value).trim().replace(/^−/, '-')
  const expected = String(answer).trim()
  if (!input) return false
  const target = parseDecimal(expected)
  if (!Number.isFinite(target)) return input.toLowerCase() === expected.toLowerCase()
  const actual = parseDecimal(input)
  if (!Number.isFinite(actual)) return false
  return actual === target || Math.abs(actual - target) < tolerance
}
