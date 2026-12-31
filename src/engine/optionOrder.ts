// 固定依題號輪換顯示位置。判分及答後回饋仍讀取題庫原索引。
export function optionOrder(id: string, count: number): number[] {
  let seed = 0
  for (const char of id) seed = (31 * seed + char.charCodeAt(0)) >>> 0
  return Array.from({ length: count }, (_, slot) => (slot + seed + count - 1) % count)
}

export function orderedOptions(id: string, options: string[]) {
  return optionOrder(id, options.length).map(index => ({ index, text: options[index] }))
}
