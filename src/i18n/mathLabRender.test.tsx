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
// fresh-main 整合後的 zh-Hant 實際畫面 SHA-256；保留 main 行為與候選在地化。
const baselines: Record<string, string> = {
  "BlocksLab": "db5e3855f756441964b3c005e43cbccd69cdd797e4fb9101ab5218be7574eb8f",
  "CoordinateLab": "28db0351b2a4285528ab92121b4fe15791ac8aa06607bc624c2761649876cd12",
  "FractionLab": "f162f08611cb9f787c998bc4133e46438d6078a66c9a99bf473d4b4d5d46ac5e",
  "MultiplicationLab": "355503bed0cefcf7e57cb064a515e529062c97ba77d19a223906fd76103a4bfe",
  "PythagorasLab": "2dc5fa6b9512a04280a5affb61f480598c2821518fc3bae9f3dc619920e5dd37",
  "UnitCircleLab": "ed2017497b85641ff4e643167acd429c5f21e45e0a1f6d1b0f3def20bf2abbf3",
  "AlgebraTilesLab": "f40957507a8a20a369d80b62f7d2956a3100ddb6f657a7b0c44012eaf60acbe1",
  "BalanceScaleSolver": "05341da782e094e83051caecb79b195b1cd4e696dd6309388025f557b90a891d",
  "BarModelSolver": "e389082fd73bd0702acc8ccaf9d2c35b5bbb638730eb6f89dd6e61c21d1c6c19",
  "GeometricProofsLab": "931406e03578287bcc32d477dbafe3ce8fa54c1102e41ff139dd36f61a77a558",
  "MatrixTransformLab": "b451dcfe92159e9e55c77ac8b40fca716c49d475a2e18b9e14bfc1017666ecb9",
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
  "UnitCircleLab 0": "542428d63cbeadb1b96e70fbf7af07a037a119d40d49108f0f34f1975cc458dc",
  "UnitCircleLab 90": "87369cce3e80fca96d0540a9441c12c6e285e367f64786bcce7f472b7a816d12",
  "UnitCircleLab 135": "660f1a7f191e24adcb41091b29b86c296a6b9b2fbb32382530005b23b93de8d2",
  "UnitCircleLab 225": "9fff6d84b57d4048db80bdd6026be4d61abb2b182b0d31b1c05d48473b40fa71",
  "UnitCircleLab 315": "79d85d1645ec1abfd159b27270ab2a914a1dd45d31928eab72a4ac5e6cbe5916",
  "AlgebraTilesLab tile-1": "f40957507a8a20a369d80b62f7d2956a3100ddb6f657a7b0c44012eaf60acbe1",
  "AlgebraTilesLab tile-2": "455acc363758977437960c46d3be7dfc12167eac91d8b0c40c01c019e5ec8e9c",
  "AlgebraTilesLab tile-3": "fd61d04f79e984e72929dff918751a276bebd0e98ced6937744b59d09f0af5ae",
  "BalanceScaleSolver bal-1": "05341da782e094e83051caecb79b195b1cd4e696dd6309388025f557b90a891d",
  "BalanceScaleSolver bal-2": "1a41263ed1bfb86e0b9a3512d5ad7171aef74b5ae32fd0867568f78517fe499d",
  "BalanceScaleSolver bal-3": "19a99e7cdc0b6666db808300316532be9f2629c3930fa44d9e196390bfc1ee70",
  "BalanceScaleSolver solved": "3a83344683856d16c1f23161d9d213e490134b71cbcd4f18203ac86275e7160c",
  "BarModelSolver bar-sum-diff step 1": "e389082fd73bd0702acc8ccaf9d2c35b5bbb638730eb6f89dd6e61c21d1c6c19",
  "BarModelSolver bar-sum-diff step 3": "870efac11b01f3b589546ec2500ac3e488083bbc17db033d068934dd14b95cc3",
  "BarModelSolver bar-multiple step 1": "dcd12af87f19a07a1737fc9cac86ce4e3d5eca645eafc1319a5a37f69606e4c1",
  "BarModelSolver bar-multiple step 3": "2c01cda015937b99a368c6000ca255a5bd8d6e44ef36becf5752ad7823aee713",
  "GeometricProofsLab proof-am-gm": "8602bef75c12f98964cb52b760eff18c31493c0d48839dc6974166408b0022d2",
  "GeometricProofsLab proof-inscribed-angle": "e559e8b7b34ca9e166a50524fe4149bba784c37cfa269b669c94902e8cddd42d",
  "MatrixTransformLab mat-shear": "b451dcfe92159e9e55c77ac8b40fca716c49d475a2e18b9e14bfc1017666ecb9",
  "MatrixTransformLab mat-scale": "850ff6452c1322d0e1f312c8fe31b5b15e4f5e6e6e14203cc410ebce0791be99",
  "MatrixTransformLab mat-rot-45": "84d96197c4ec8a6c4c48f2e439de3007e63f831ee2eb6236bb754e0c3dc64c49",
  "MatrixTransformLab mat-reflect-y": "a3a8021da8a7f78ca20303404f23dec556ae02f78c47c8edefab9558c9d6691d",
  "MatrixTransformLab flipped": "8835b456aaed9ecbd3c91ec22803e8c20fc20861f9f880959478d2390a798c24"
}
const requiredZhText: Partial<Record<string, string[]>> = {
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
const hubBaselines: Record<string, string> = {
  "balance": "137f1b269de4626ae4f2d1b4d44515f60cc57d84e632588d598ed2c4d0573314",
  "bar": "0763bd6a9f5a9dd6dee2a56a6d76d359c2dbde65dbfe1f363f833cd04d40487f",
  "tiles": "31e36cf82a1ef5636ed7b19a456ec3438b7fcaaa2a8b1d86673dd8bd8586fad3",
  "matrix": "44864d5e4f9226121aa7b90097f52471d466b8deb3e7c38c31e87a1217da6eec",
  "riemann": "ce29565d2f7bc7035ee93a3c6139829a6cad6ed0bd69490ebf20643472eb308d",
  "proofs": "4a122f1dd3134e74a6c522c080f0b703ee07ebedc0912b72b13a2c0631f8c80f"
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
