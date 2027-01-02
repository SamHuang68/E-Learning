import { Measure } from '../../components/LabFigure'
import React, { useState, useEffect, useRef } from 'react'
import { MATRIX_PRESETS, type MatrixTransformPreset } from '../data/diagramPresets'
import { MATRIX_PRESETS_EN } from '../data/diagramPresets.en'
import { useI18n } from '../../i18n/i18n'

/**
 * 二維矩陣空間線性變換畫布 (MatrixTransformLab)
 * 高中線性代數核心：將矩陣看作二維網格基底向量 i, j 的扭曲與變換，行列式 det(A) 代表面積放大率。
 */
export const MatrixTransformLab: React.FC = () => {
  const { locale } = useI18n()
  const copy = (zh: string, en: string) => locale === 'en' ? en : zh
  const presets = locale === 'en' ? MATRIX_PRESETS_EN : MATRIX_PRESETS
  const [selectedPresetId, setSelectedPresetId] = useState<string>(MATRIX_PRESETS[0].id)
  const [a, setA] = useState<number>(1)
  const [b, setB] = useState<number>(1)
  const [c, setC] = useState<number>(0)
  const [d, setD] = useState<number>(1)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  function applyPreset(p: MatrixTransformPreset) {
    setSelectedPresetId(p.id)
    setA(p.matrix[0][0])
    setB(p.matrix[0][1])
    setC(p.matrix[1][0])
    setD(p.matrix[1][1])
  }

  // 行列式 det(A) = ad - bc
  const det = Number((a * d - b * c).toFixed(3))

  // 在 Canvas 繪製線性變換網格
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const cx = width / 2
    const cy = height / 2
    const scale = 35 // 每個單位長度對應 35 像素

    ctx.clearRect(0, 0, width, height)

    // 1. 繪製變換後的二維坐標網格線
    const range = 6
    ctx.lineWidth = 1
    ctx.strokeStyle = '#e2e8f0'

    // 垂直網格線 (變換後)
    for (let gx = -range; gx <= range; gx++) {
      ctx.beginPath()
      for (let gy = -range; gy <= range; gy++) {
        const tx = gx * a + gy * b
        const ty = gx * c + gy * d
        const px = cx + tx * scale
        const py = cy - ty * scale
        if (gy === -range) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }

    // 水平網格線 (變換後)
    for (let gy = -range; gy <= range; gy++) {
      ctx.beginPath()
      for (let gx = -range; gx <= range; gx++) {
        const tx = gx * a + gy * b
        const ty = gx * c + gy * d
        const px = cx + tx * scale
        const py = cy - ty * scale
        if (gx === -range) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }

    // 2. 著色單位正方形變換後的平行四邊形 (det(A) 面積)
    const p0 = { x: cx, y: cy }
    const p1 = { x: cx + a * scale, y: cy - c * scale } // 變換後的 i_hat
    const p2 = { x: cx + (a + b) * scale, y: cy - (c + d) * scale }
    const p3 = { x: cx + b * scale, y: cy - d * scale } // 變換後的 j_hat

    ctx.fillStyle = det >= 0 ? 'rgba(59, 130, 246, 0.25)' : 'rgba(239, 68, 68, 0.25)'
    ctx.beginPath()
    ctx.moveTo(p0.x, p0.y)
    ctx.lineTo(p1.x, p1.y)
    ctx.lineTo(p2.x, p2.y)
    ctx.lineTo(p3.x, p3.y)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = det >= 0 ? '#2563eb' : '#dc2626'
    ctx.lineWidth = 2
    ctx.stroke()

    // 3. 繪製坐標主軸 X/Y
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, cy)
    ctx.lineTo(width, cy)
    ctx.moveTo(cx, 0)
    ctx.lineTo(cx, height)
    ctx.stroke()

    // 4. 繪製基底向量 i_hat (紅色) 與 j_hat (綠色)
    // i_hat 箭頭 (a, c)
    ctx.strokeStyle = '#ef4444'
    ctx.fillStyle = '#ef4444'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(p1.x, p1.y)
    ctx.stroke()

    // j_hat 箭頭 (b, d)
    ctx.strokeStyle = '#10b981'
    ctx.fillStyle = '#10b981'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(p3.x, p3.y)
    ctx.stroke()
  }, [a, b, c, d, det])

  return (
    <div className="matrix-transform-card">
      <div className="solver-top-bar">
        <div className="solver-title-block">
          <h3>{copy('🌀 2D 矩陣空間線性變換 (3Blue1Brown 幾何視覺化)', '🌀 2D Matrix Transformations (Geometric View)')}</h3>
          <p>{copy('矩陣不是一堆數字，而是「空間的拉伸、旋轉與剪切」！觀察基底向量與面積縮放比例。', 'Treat a matrix as a transformation of space: stretching, rotating, shearing, or reflecting basis vectors and areas.')}</p>
        </div>

        <div className="preset-tabs">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pill-btn ${p.id === selectedPresetId ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p.title.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="matrix-workspace-grid">
        {/* Canvas 畫布區 */}
        <div className="canvas-container">
          <div className="canvas-badges">
            <span className="badge-i">{copy('🔴 基底 ', '🔴 Basis ')}Aî = ({a}, {c})</span>
            <span className="badge-j">{copy('🟢 基底 ', '🟢 Basis ')}Aĵ = ({b}, {d})</span>
            <span className={`badge-det ${det < 0 ? 'flipped' : ''}`}>
              {copy('有向面積倍率 ', 'Signed area scale ')}det(A) = {det} {det < 0 ? copy('（空間手性翻轉）', '(orientation reversed)') : ''}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={440}
            height={360}
            className="matrix-canvas"
          />
        </div>

        {/* 矩陣參數控制滑桿 */}
        <div className="matrix-controls-panel">
          <div className="matrix-display-box">
            <h4>{copy('目前變換矩陣 A：', 'Current transformation matrix A:')}</h4>
            <div className="matrix-bracket">
              <span className="m-left">[</span>
              <div className="m-values">
                <div><span>{a}</span><span>{b}</span></div>
                <div><span>{c}</span><span>{d}</span></div>
              </div>
              <span className="m-right">]</span>
            </div>
          </div>

          <div className="sliders-stack">
            <div className="slider-row">
              <label>(Aî)<sub>x</sub> (a){copy('：', ': ')}{a}</label>
              <input
                type="range"
                aria-label={copy('矩陣係數 a，i 向量 x 分量', 'Matrix coefficient a, horizontal component of vector i')}
                aria-valuetext={`${a}`}
                min="-2"
                max="2"
                step="0.1"
                value={a}
                onChange={(e) => setA(parseFloat(e.target.value))}
              />
            </div>
            <div className="slider-row">
              <label>(Aĵ)<sub>x</sub> (b){copy('：', ': ')}{b}</label>
              <input
                type="range"
                aria-label={copy('矩陣係數 b，j 向量 x 分量', 'Matrix coefficient b, horizontal component of vector j')}
                aria-valuetext={`${b}`}
                min="-2"
                max="2"
                step="0.1"
                value={b}
                onChange={(e) => setB(parseFloat(e.target.value))}
              />
            </div>
            <div className="slider-row">
              <label>(Aî)<sub>y</sub> (c){copy('：', ': ')}{c}</label>
              <input
                type="range"
                aria-label={copy('矩陣係數 c，i 向量 y 分量', 'Matrix coefficient c, vertical component of vector i')}
                aria-valuetext={`${c}`}
                min="-2"
                max="2"
                step="0.1"
                value={c}
                onChange={(e) => setC(parseFloat(e.target.value))}
              />
            </div>
            <div className="slider-row">
              <label>(Aĵ)<sub>y</sub> (d){copy('：', ': ')}{d}</label>
              <input
                type="range"
                aria-label={copy('矩陣係數 d，j 向量 y 分量', 'Matrix coefficient d, vertical component of vector j')}
                aria-valuetext={`${d}`}
                min="-2"
                max="2"
                step="0.1"
                value={d}
                onChange={(e) => setD(parseFloat(e.target.value))}
              />
            </div>
          </div>

          <div className="det-insight-card">
            <h5>{copy('💡 行列式幾何意義：', '💡 Geometric meaning of the determinant:')}</h5>
            <p>
              {copy(
                `藍色著色區域為原本 1 × 1 的單位正方形，經過矩陣 A 變換後形成的平行四邊形。其面積恰好為 |det(A)| = |${det}|！`,
                `The shaded region is the parallelogram formed when matrix A transforms the original 1 × 1 unit square. Its area is exactly |det(A)| = |${det}|.`,
              )}
            </p>
          </div>
        </div>
      </div>
      <Measure name={copy('單位正方形的面積變化', 'Area scaling of a unit square')} rows={[['1',1],['|det|',Math.abs(det)]]} unit="" />
    </div>
  )
}
