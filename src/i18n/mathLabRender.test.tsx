import { loadCalculusCopy } from './calculusCopy'
import { describe, it, expect, vi, afterEach, beforeAll } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createHash } from 'node:crypto'
import { BlocksLab } from '../math/labs/BlocksLab'
import { CoordinateLab } from '../math/labs/CoordinateLab'
import { FractionLab } from '../math/labs/FractionLab'
import { MultiplicationLab } from '../math/labs/MultiplicationLab'
import { PythagorasLab } from '../math/labs/PythagorasLab'
import { UnitCircleLab } from '../math/labs/UnitCircleLab'
import { AlgebraTilesLab } from '../math/diagrams/AlgebraTilesLab'
import { BalanceScaleSolver } from '../math/diagrams/BalanceScaleSolver'
import { BarModelSolver } from '../math/diagrams/BarModelSolver'
import { GeometricProofsLab } from '../math/diagrams/GeometricProofsLab'
import { MatrixTransformLab } from '../math/diagrams/MatrixTransformLab'
import { UI_LOCALE_KEY } from './locale'

const state = vi.hoisted(() => ({ values: [] as unknown[], index: 0 }))
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>()
  return { ...actual, useState: (initial: unknown) => actual.useState(
    state.index < state.values.length ? state.values[state.index++] : initial,
  ) }
})
beforeAll(() => loadCalculusCopy())
afterEach(() => vi.unstubAllGlobals())
const components = { BlocksLab, CoordinateLab, FractionLab, MultiplicationLab, PythagorasLab, UnitCircleLab, AlgebraTilesLab, BalanceScaleSolver, BarModelSolver, GeometricProofsLab, MatrixTransformLab }
type Scenario = { name: string; component: keyof typeof components; values?: unknown[] }
const scenarios: Scenario[] = [
  ...Object.keys(components).map(component => ({ name: component, component: component as keyof typeof components })),
  { name: 'BlocksLab empty', component: 'BlocksLab', values: [0, 0, 42, 0] },
  { name: 'BlocksLab match', component: 'BlocksLab', values: [4, 2, 42, 2] },
  { name: 'BlocksLab excess', component: 'BlocksLab', values: [9, 19, 42, 0] },
  { name: 'FractionLab improper', component: 'FractionLab', values: [9, 4] },
  { name: 'CoordinateLab falling', component: 'CoordinateLab', values: ['linear', -2, -3] },
  { name: 'CoordinateLab horizontal', component: 'CoordinateLab', values: ['linear', 0, 2] },
  { name: 'CoordinateLab quadratic up', component: 'CoordinateLab', values: ['quadratic', 1, 0, 2, 3, -1] },
  { name: 'CoordinateLab quadratic down', component: 'CoordinateLab', values: ['quadratic', 1, 0, -2, -3, 1] },
  { name: 'MultiplicationLab selected', component: 'MultiplicationLab', values: [3, 4] },
  { name: 'MultiplicationLab quiz', component: 'MultiplicationLab', values: [null, null, true] },
  { name: 'MultiplicationLab correct', component: 'MultiplicationLab', values: [null, null, true, 7, 8, '56', 1, 'correct'] },
  ...[0, 90, 135, 225, 315].map(angle => ({ name: 'UnitCircleLab ' + angle, component: 'UnitCircleLab' as const, values: [angle] })),
  ...['tile-1', 'tile-2', 'tile-3'].map(id => ({ name: 'AlgebraTilesLab ' + id, component: 'AlgebraTilesLab' as const, values: [id] })),
  ...['bal-1', 'bal-2', 'bal-3'].map(id => ({ name: 'BalanceScaleSolver ' + id, component: 'BalanceScaleSolver' as const, values: [id] })),
  { name: 'BalanceScaleSolver solved', component: 'BalanceScaleSolver', values: ['bal-1', 1, 0, 0, 7, []] },
  ...['bar-sum-diff', 'bar-multiple'].flatMap(id => [1, 3].map(step => ({ name: 'BarModelSolver ' + id + ' step ' + step, component: 'BarModelSolver' as const, values: [id, step] }))),
  ...['proof-am-gm', 'proof-inscribed-angle'].map(id => ({ name: 'GeometricProofsLab ' + id, component: 'GeometricProofsLab' as const, values: [id, 0.5] })),
  ...['mat-shear', 'mat-scale', 'mat-rot-45', 'mat-reflect-y'].map(id => ({ name: 'MatrixTransformLab ' + id, component: 'MatrixTransformLab' as const, values: [id] })),
  { name: 'MatrixTransformLab flipped', component: 'MatrixTransformLab', values: ['mat-reflect-y', -1, 0, 0, 1] },
]
// P5 繁中靜態畫面 SHA-256，涵蓋公式排版、矩陣有向面積與單位圓軸上數值。
const baselines: Record<string, string> = {
  "BlocksLab": "db5e3855f756441964b3c005e43cbccd69cdd797e4fb9101ab5218be7574eb8f",
  "CoordinateLab": "28db0351b2a4285528ab92121b4fe15791ac8aa06607bc624c2761649876cd12",
  "FractionLab": "f162f08611cb9f787c998bc4133e46438d6078a66c9a99bf473d4b4d5d46ac5e",
  "MultiplicationLab": "355503bed0cefcf7e57cb064a515e529062c97ba77d19a223906fd76103a4bfe",
  "PythagorasLab": "2dc5fa6b9512a04280a5affb61f480598c2821518fc3bae9f3dc619920e5dd37",
  "UnitCircleLab": "c8de2c69dff49a9facb5d85222990a0ba2c96c5fb0c2d16f7658fed56f47059a",
  "AlgebraTilesLab": "c359288cf7524b305008766c845431ad7b5a5f2c67d121069d84688c6b93ca9d",
  "BalanceScaleSolver": "05341da782e094e83051caecb79b195b1cd4e696dd6309388025f557b90a891d",
  "BarModelSolver": "34264f48f5fe766d25fd2e297c96d93ef09b6c31f8f85d8b2fd912e7b554e344",
  "GeometricProofsLab": "f5d359c5696c9c450008bab1202dd5da9a37233adf9d465645cc5f1f97047766",
  "MatrixTransformLab": "3dadddf2d975a22aa15f928176aa57fecf81b9630cacead0308442f5b3a2e91e",
  "BlocksLab empty": "2c73047b82a0aadf352a8ed2885e8c1b9d793452d6d7ef8ea47b90574bd81e18",
  "BlocksLab match": "ce6f13ce753fb9d251975a13fbcefc7a7b895197ebe0272aca267720d319a280",
  "BlocksLab excess": "f676262dba77b3a9f74277a2fae0743f404031f75eb1d985373885dc1cb669f9",
  "FractionLab improper": "148f4df79fa7fc749a51cf6bb970108cf6bc215ff7539bb867405776119dfbcf",
  "CoordinateLab falling": "fad8aaa21898e2109bea82f64772042a5841513cde1224450af505e92802e0bc",
  "CoordinateLab horizontal": "f0b00b2b4743803c6cba199defa7fdf8382ba7101acb53a493a4aa3cc41a487d",
  "CoordinateLab quadratic up": "36f1b066d2abe1ce0537fc5de23424c636354312fbdd44a6401256111a0e60c2",
  "CoordinateLab quadratic down": "93671e5f81987e925ba242ecd40d9e5fb3a69350552e1cd6e21ac1d96c55e9ad",
  "MultiplicationLab selected": "5eb989cd0e37f1523b2cbc241184069b7f2524415a1a7a7b56dec676c23a5ecc",
  "MultiplicationLab quiz": "61838851ca90fe9f0a447c9f243a8c67f82c16a2d2f235425efa06e3c2267e7c",
  "MultiplicationLab correct": "934a80177f877f3d3bd9686d56c3fcf12d027525b6f2b6fd63842589f9e142c7",
  "UnitCircleLab 0": "105e8c4cfefd7ed2b39bd46ff91435db9173de41438b6d06aa7dbed7f7bf2e5a",
  "UnitCircleLab 90": "3d0edf1eaab4eb88660e694660612a2b6478403a67aeb75e6fbb01745e450e0b",
  "UnitCircleLab 135": "41d5cfefc0b2f10f4c42850288b29023a2df3ebcc43607cf4f235dbe8597488a",
  "UnitCircleLab 225": "d8f870e0a8219e8da975214bf06011a82acb00dcfe29b2b4221ba1659928a579",
  "UnitCircleLab 315": "7ebba0cc0bcb1f7fa394143b71064b67d42bdd6128d6c484de74d97d21e14716",
  "AlgebraTilesLab tile-1": "c359288cf7524b305008766c845431ad7b5a5f2c67d121069d84688c6b93ca9d",
  "AlgebraTilesLab tile-2": "8413e2f97a445d7b1ac2fab0505ded3dc0a358ad7bce343fe34b9678a5dc6256",
  "AlgebraTilesLab tile-3": "eed6db2a5cf1b4014a7184fef32b2415569bb25d55dd84c7dcded3e79d2e4e83",
  "BalanceScaleSolver bal-1": "05341da782e094e83051caecb79b195b1cd4e696dd6309388025f557b90a891d",
  "BalanceScaleSolver bal-2": "1a41263ed1bfb86e0b9a3512d5ad7171aef74b5ae32fd0867568f78517fe499d",
  "BalanceScaleSolver bal-3": "19a99e7cdc0b6666db808300316532be9f2629c3930fa44d9e196390bfc1ee70",
  "BalanceScaleSolver solved": "3a83344683856d16c1f23161d9d213e490134b71cbcd4f18203ac86275e7160c",
  "BarModelSolver bar-sum-diff step 1": "34264f48f5fe766d25fd2e297c96d93ef09b6c31f8f85d8b2fd912e7b554e344",
  "BarModelSolver bar-sum-diff step 3": "f7764d99b98f9873b33e26ce31043b75a8d8b6c719153f8fe726037a5725c60d",
  "BarModelSolver bar-multiple step 1": "fb553770a350b45904bdbcf3aa8fe49f3bc5543295f9a4dbd4ba8586eebcb142",
  "BarModelSolver bar-multiple step 3": "a685c0097184b569603466579146795d2c863afb0325bdc061d6b8936bab5858",
  "GeometricProofsLab proof-am-gm": "a099f33a6c1ea07d5849c4af4bc5fe7b2d016a9f6e98f03ae14ac270b99e5604",
  "GeometricProofsLab proof-inscribed-angle": "e5e01b41c0aef5347b101bae67b7c81a9d83738cbe6fedfaade45869b3ac78be",
  "MatrixTransformLab mat-shear": "3dadddf2d975a22aa15f928176aa57fecf81b9630cacead0308442f5b3a2e91e",
  "MatrixTransformLab mat-scale": "6b83aafc2bb5ecacf4a2aad48d8856bb2a2968f448df32794462c0bf2bc88e8a",
  "MatrixTransformLab mat-rot-45": "74c691c3a63c98f61f820d66fa48c695307162fe9c34aec4b52920ee10c51323",
  "MatrixTransformLab mat-reflect-y": "2cd5c3cb9c5d4a20653e057de1eabe560ca20c49d6a088db81dfd1a33135522c",
  "MatrixTransformLab flipped": "56caba120c04aec367d80373f585d22fc9dae14d3f38b371ee5863db87bc5e10"
}
const requiredZhText: Partial<Record<string, string[]>> = {
  'UnitCircleLab 90': ['未定義', '0.0000', '1.0000'],
  BlocksLab: ['3 條 (30)', '5 個 (5)'],
  'BlocksLab match': ['連續挑戰成功：2 次'],
  'FractionLab improper': ['假分數（可化為帶分數：2 又 1/4）'],
  'MultiplicationLab selected': ['意義：4 份，每份有 3 個（共連加 4 次 3）。'],
  'MultiplicationLab quiz': ['已連續答對：0 題'],
  PythagorasLab: ['直角三角形中：兩股平方和等於斜邊平方（', '）。', '）：'],
}
function render(scenario: Scenario, locale: 'en' | 'zh-Hant') {
  vi.stubGlobal('localStorage', { getItem: (key: string) => key === UI_LOCALE_KEY ? locale : null })
  state.values = scenario.values ?? []; state.index = 0
  return renderToStaticMarkup(createElement(components[scenario.component]))
}
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/
describe('數學教具實際畫面', () => {
  for (const scenario of scenarios) {
    it(scenario.name + ' 英文文字與屬性不含 CJK', () => {
      const html = render(scenario, 'en')
      expect(html).not.toMatch(CJK)
      expect(html).not.toContain('katex-error')
      expect(html.length).toBeGreaterThan(0)
    })
    it(scenario.name + ' 繁中畫面符合目前整合基準', () => {
      const html = render(scenario, 'zh-Hant')
      expect(html).not.toContain('katex-error')
      expect(html.replace(/<[^>]+>/g, '')).not.toMatch(/\$[^$]+\$/)
      for (const text of requiredZhText[scenario.name] ?? []) expect(html).toContain(text)
      expect(createHash('sha256').update(html).digest('hex')).toBe(baselines[scenario.name])
    })
  }
  it('錯誤答案回饋隨目前語系呈現', () => {
    const scenario: Scenario = { name: 'wrong', component: 'MultiplicationLab', values: [null, null, true, 7, 8, '50', 0, 'wrong'] }
    expect(render(scenario, 'en')).toContain('Not quite: 7 × 8 = 56')
    expect(render(scenario, 'en')).not.toMatch(CJK)
    expect(render(scenario, 'zh-Hant')).toContain('答錯囉！7 × 8 = 56')
  })
  it('已有推導紀錄在切換語言後仍重新翻譯', () => {
    const scenario: Scenario = { name: 'history', component: 'BalanceScaleSolver', values: ['bal-1', 1, 0, 0, 7, [
      { text: '兩邊同時減去 {v0} ➜ {v1}', values: [5, 'x = 7'] },
      { text: '兩邊各拿掉 1 個 x ➜ {v0}', values: ['2x + 2 = 10'] },
      { text: '兩邊同時除以 2 ➜ {v0}', values: ['x = 4'] },
    ]] }
    expect(render(scenario, 'en')).toContain('Subtract 5 from both sides ➜ x = 7')
    expect(render(scenario, 'en')).not.toMatch(CJK)
    expect(render(scenario, 'zh-Hant')).toContain('兩邊同時減去 5 ➜ x = 7')
  })
})
import { MathVisualHub, type DiagramTabId } from '../math/components/MathVisualHub'
it('單位圓旋轉一周回到正向水平軸', () => {
  const html = render({ name: '360°', component: 'UnitCircleLab', values: [360] }, 'zh-Hant')
  expect(html).toContain('360°')
  expect(html).not.toContain('-0.0000')
  expect(html).toContain('1.0000')
})

const hubBaselines: Record<string, string> = {
  "balance": "137f1b269de4626ae4f2d1b4d44515f60cc57d84e632588d598ed2c4d0573314",
  "bar": "ea1d37e90de285c82b2bb01a955c12b95ae5fcd4b3ed52a1ffb5e7fbf6424f10",
  "tiles": "3f17e4287ddc1c6a9f9b5717ac116479bbb7ff1c804f698a3707c2a66518f9c3",
  "matrix": "3d6f20c9d667121388c4f3b3f0dfb509d679100fabc10d66c859aa4cd88572a9",
  "riemann": "1af265d66647128d6c5bbc3bb9a78b321d1d231e84f913970c0e5e7c67b3621e",
  "proofs": "a338281503a69c5e551c5b0d8abfb0d9f87159310d000cb7e0f34ab50ebdf124"
}
for (const tab of ['balance', 'bar', 'tiles', 'matrix', 'riemann', 'proofs'] as DiagramTabId[]) {
  for (const locale of ['en', 'zh-Hant'] as const) it('圖解中心 ' + tab + ' ' + locale, () => {
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === UI_LOCALE_KEY ? locale : null })
    state.values = []; state.index = 0
    const html = renderToStaticMarkup(createElement(MathVisualHub, { initialTab: tab, onBack: () => {} }))
    if (locale === 'en') expect(html).not.toMatch(CJK)
    else expect(createHash('sha256').update(html).digest('hex')).toBe(hubBaselines[tab])
  })
}
