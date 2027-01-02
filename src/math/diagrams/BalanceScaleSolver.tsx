import { Measure } from '../../components/LabFigure'
import { BALANCE_STEP_TEMPLATES, useMathLabCopy } from '../../i18n/mathLabCopy'
import React, { useState } from 'react'
import { BALANCE_PRESETS, type BalanceEquationPreset } from '../data/diagramPresets'
import { BALANCE_PRESETS_EN } from '../data/diagramPresets.en'
import { useI18n } from '../../i18n/i18n'

/**
 * 天平平衡解題器 (BalanceScaleSolver)
 * 國小/國中代數啟蒙：透過等量公理（兩邊同時加減乘除）直觀化移項法則。
 */
export const BalanceScaleSolver: React.FC = () => {
  const ml = useMathLabCopy()
  const { locale } = useI18n()
  const copy = (zh: string, en: string) => locale === 'en' ? en : zh
  const presets = locale === 'en' ? BALANCE_PRESETS_EN : BALANCE_PRESETS
  const [selectedPresetId, setSelectedPresetId] = useState<string>(BALANCE_PRESETS[0].id)
  const preset = presets.find((p) => p.id === selectedPresetId) ?? presets[0]

  const [leftX, setLeftX] = useState<number>(preset.leftX)
  const [leftConst, setLeftConst] = useState<number>(preset.leftConst)
  const [rightX, setRightX] = useState<number>(preset.rightX)
  const [rightConst, setRightConst] = useState<number>(preset.rightConst)
  const [stepHistory, setStepHistory] = useState<Array<{ text: string; values: (string | number)[] }>>([])

  // 切換預設題
  function handleSelectPreset(p: BalanceEquationPreset) {
    setSelectedPresetId(p.id)
    setLeftX(p.leftX)
    setLeftConst(p.leftConst)
    setRightX(p.rightX)
    setRightConst(p.rightConst)
    setStepHistory([])
  }

  // 重設
  function handleReset() {
    setLeftX(preset.leftX)
    setLeftConst(preset.leftConst)
    setRightX(preset.rightX)
    setRightConst(preset.rightConst)
    setStepHistory([])
  }

  // 兩邊同時扣除常數
  function handleSubtractConst(val: number) {
    if (leftConst < val && rightConst < val) return
    const newLeftC = Math.max(0, leftConst - val)
    const newRightC = Math.max(0, rightConst - val)
    setLeftConst(newLeftC)
    setRightConst(newRightC)
    setStepHistory((prev) => [...prev, {
      text: BALANCE_STEP_TEMPLATES.subtractConstant,
      values: [val, formatEq(leftX, newLeftC, rightX, newRightC)],
    }])
  }

  // 兩邊同時扣除 X
  function handleSubtractX() {
    if (leftX <= 0 || rightX <= 0) return
    const newLeftX = leftX - 1
    const newRightX = rightX - 1
    setLeftX(newLeftX)
    setRightX(newRightX)
    setStepHistory((prev) => [...prev, {
      text: BALANCE_STEP_TEMPLATES.subtractVariable,
      values: [formatEq(newLeftX, leftConst, newRightX, rightConst)],
    }])
  }

  // 兩邊同時除以 2
  function handleDivideBy2() {
    if (leftX % 2 === 0 && leftConst % 2 === 0 && rightX % 2 === 0 && rightConst % 2 === 0) {
      const newLeftX = leftX / 2
      const newLeftC = leftConst / 2
      const newRightX = rightX / 2
      const newRightC = rightConst / 2
      setLeftX(newLeftX)
      setLeftConst(newLeftC)
      setRightX(newRightX)
      setRightConst(newRightC)
      setStepHistory((prev) => [...prev, {
        text: BALANCE_STEP_TEMPLATES.divideByTwo,
        values: [formatEq(newLeftX, newLeftC, newRightX, newRightC)],
      }])
    }
  }

  function formatEq(lx: number, lc: number, rx: number, rc: number): string {
    const leftPart = [lx > 0 ? (lx === 1 ? 'x' : `${lx}x`) : '', lc > 0 ? `${lc}` : '']
      .filter(Boolean)
      .join(' + ') || '0'
    const rightPart = [rx > 0 ? (rx === 1 ? 'x' : `${rx}x`) : '', rc > 0 ? `${rc}` : '']
      .filter(Boolean)
      .join(' + ') || '0'
    return `${leftPart} = ${rightPart}`
  }

  // 計算天平傾斜角度（代入 targetX 評估總重）
  const totalLeftWeight = leftX * preset.targetX + leftConst
  const totalRightWeight = rightX * preset.targetX + rightConst
  const weightDiff = totalRightWeight - totalLeftWeight
  const tiltAngle = Math.max(-12, Math.min(12, weightDiff * 1.5))
  const isSolved = leftX === 1 && leftConst === 0 && rightX === 0 && rightConst === preset.targetX

  return (
    <div className="balance-solver-card">
      <div className="solver-top-bar">
        <div className="solver-title-block">
          <h3>{copy('⚖️ 天平平衡與等量公理解題器', '⚖️ Balance Scale and Equality Solver')}</h3>
          <p>{copy('不講死板的移項變號！操作天平兩端「同加同減同除」，直觀感受代數平衡。', 'Apply the same addition, subtraction, or division to both pans and see why an equation stays balanced.')}</p>
        </div>

        <div className="preset-tabs">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pill-btn ${p.id === selectedPresetId ? 'active' : ''}`}
              onClick={() => handleSelectPreset(p)}
            >
              {p.title.split(locale === 'en' ? ':' : '：')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="solver-main-grid">
        {/* SVG 天平互動區 */}
        <div className="balance-visual-box">
          <div className="current-eq-badge">
            {copy('目前狀態：', 'Current state: ')}
            <strong>{formatEq(leftX, leftConst, rightX, rightConst)}</strong>
          </div>

          <svg viewBox="0 0 500 280" className="balance-svg">
            {/* 底座與立柱 */}
            <polygon points="250,260 210,275 290,275" fill="#475569" />
            <rect x="246" y="100" width="8" height="160" fill="#64748b" rx="4" />
            <circle cx="250" cy="100" r="10" fill="#334155" />

            {/* 動態計算支點位置 (半徑 180, 中心 250, 100) */}
            {(() => {
              const rad = (tiltAngle * Math.PI) / 180
              const leftPivotX = 250 - 180 * Math.cos(rad)
              const leftPivotY = 100 - 180 * Math.sin(rad)
              const rightPivotX = 250 + 180 * Math.cos(rad)
              const rightPivotY = 100 + 180 * Math.sin(rad)

              return (
                <>
                  {/* 旋轉橫梁 */}
                  <g transform={`rotate(${tiltAngle}, 250, 100)`}>
                    <rect x="50" y="96" width="400" height="8" rx="4" fill="#1e293b" />
                    <circle cx="70" cy="100" r="5" fill="#e2e8f0" />
                    <circle cx="430" cy="100" r="5" fill="#e2e8f0" />
                  </g>

                  {/* 左吊盤與物品 (重力垂直懸掛) */}
                  <g className="left-pan-assembly">
                    <line x1={leftPivotX} y1={leftPivotY} x2={leftPivotX - 30} y2={leftPivotY + 75} stroke="#94a3b8" strokeWidth="2" />
                    <line x1={leftPivotX} y1={leftPivotY} x2={leftPivotX + 30} y2={leftPivotY + 75} stroke="#94a3b8" strokeWidth="2" />
                    <path
                      d={`M ${leftPivotX - 40},${leftPivotY + 75} Q ${leftPivotX},${leftPivotY + 90} ${leftPivotX + 40},${leftPivotY + 75} Z`}
                      fill="#cbd5e1"
                      stroke="#64748b"
                      strokeWidth="2"
                    />

                    {/* 左盤物品 (X 箱子 與 砝碼) */}
                    {Array.from({ length: leftX }).map((_, i) => (
                      <rect
                        key={`lx-${i}`}
                        x={leftPivotX - 25 + i * 24}
                        y={leftPivotY + 75 - 28}
                        width="22"
                        height="26"
                        rx="4"
                        fill="#3b82f6"
                        stroke="#1d4ed8"
                        strokeWidth="2"
                      />
                    ))}
                    {Array.from({ length: Math.min(leftConst, 12) }).map((_, i) => (
                      <circle
                        key={`lc-${i}`}
                        cx={leftPivotX - 20 + (i % 5) * 10}
                        cy={leftPivotY + 75 - 35 - Math.floor(i / 5) * 11}
                        r="5"
                        fill="#f59e0b"
                        stroke="#d97706"
                      />
                    ))}
                    <text x={leftPivotX} y={leftPivotY + 105} textAnchor="middle" fontSize="12" fill="#334155" fontWeight="bold">
                      {copy('左盤:', 'Left pan:')} {leftX > 0 ? copy(`${leftX}個 x`, `${leftX} x`) : ''} {leftConst > 0 ? `+ ${leftConst}` : ''}
                    </text>
                  </g>

                  {/* 右吊盤與物品 (重力垂直懸掛) */}
                  <g className="right-pan-assembly">
                    <line x1={rightPivotX} y1={rightPivotY} x2={rightPivotX - 30} y2={rightPivotY + 75} stroke="#94a3b8" strokeWidth="2" />
                    <line x1={rightPivotX} y1={rightPivotY} x2={rightPivotX + 30} y2={rightPivotY + 75} stroke="#94a3b8" strokeWidth="2" />
                    <path
                      d={`M ${rightPivotX - 40},${rightPivotY + 75} Q ${rightPivotX},${rightPivotY + 90} ${rightPivotX + 40},${rightPivotY + 75} Z`}
                      fill="#cbd5e1"
                      stroke="#64748b"
                      strokeWidth="2"
                    />

                    {/* 右盤物品 */}
                    {Array.from({ length: rightX }).map((_, i) => (
                      <rect
                        key={`rx-${i}`}
                        x={rightPivotX - 25 + i * 24}
                        y={rightPivotY + 75 - 28}
                        width="22"
                        height="26"
                        rx="4"
                        fill="#3b82f6"
                        stroke="#1d4ed8"
                        strokeWidth="2"
                      />
                    ))}
                    {Array.from({ length: Math.min(rightConst, 15) }).map((_, i) => (
                      <circle
                        key={`rc-${i}`}
                        cx={rightPivotX - 20 + (i % 5) * 10}
                        cy={rightPivotY + 75 - 35 - Math.floor(i / 5) * 11}
                        r="5"
                        fill="#f59e0b"
                        stroke="#d97706"
                      />
                    ))}
                    <text x={rightPivotX} y={rightPivotY + 105} textAnchor="middle" fontSize="12" fill="#334155" fontWeight="bold">
                      {copy('右盤:', 'Right pan:')} {rightX > 0 ? copy(`${rightX}個 x`, `${rightX} x`) : ''} {rightConst > 0 ? `${rightConst}` : ''}
                    </text>
                  </g>
                </>
              )
            })()}
          </svg>

          {isSolved && (
            <div className="solved-banner">
              {copy('🎉 完美解出！未知數 ', '🎉 Solved! The unknown is ')}<strong>x = {preset.targetX}</strong>{copy('（天平維持水平平衡）', ' (the scale remains level).')}
            </div>
          )}
        </div>

        {/* 等量公理操作面板 */}
        <div className="balance-controls-panel">
          <h4>{copy('🛠️ 等量公理動作 (Equal Operations)', '🛠️ Equal Operations')}</h4>
          <p className="hint-text">{copy('💡 提示：', '💡 Hint: ')}{preset.hint}</p>

          <div className="action-buttons-stack">
            <button
              type="button"
              className="op-btn"
              onClick={() => handleSubtractConst(1)}
              disabled={leftConst < 1 || rightConst < 1}
            >
              {copy('兩邊同時 － 1 砝碼', 'Subtract 1 weight from both sides')}
            </button>
            <button
              type="button"
              className="op-btn"
              onClick={() => handleSubtractConst(preset.leftConst > 0 ? preset.leftConst : 2)}
              disabled={leftConst <= 0 || rightConst <= 0}
            >
              {copy('兩邊同時 － ', 'Subtract ')}{preset.leftConst > 0 ? preset.leftConst : 2}{copy(' 砝碼', ' weights from both sides')}
            </button>
            {rightX > 0 && (
              <button
                type="button"
                className="op-btn highlight"
                onClick={handleSubtractX}
                disabled={leftX < 1 || rightX < 1}
              >
                {copy('兩邊同時 － 1 個未知數箱子 x', 'Subtract one unknown box x from both sides')}
              </button>
            )}
            <button
              type="button"
              className="op-btn"
              onClick={handleDivideBy2}
              disabled={!(leftX % 2 === 0 && leftConst % 2 === 0 && rightConst % 2 === 0)}
            >
              {copy('兩邊同時 ÷ 2 (分兩半)', 'Divide both sides by 2')}
            </button>
            <button type="button" className="btn-reset" onClick={handleReset}>
              {copy('↺ 重設天平', '↺ Reset scale')}
            </button>
          </div>

          {/* 步驟歷程 */}
          <div className="steps-history-box">
            <h5>{copy('📜 推導步驟紀錄：', '📜 Derivation history:')}</h5>
            {stepHistory.length === 0 ? (
              <span className="empty-hint">{copy('尚未進行任何等量操作。', 'No equal operation has been applied yet.')}</span>
            ) : (
              <ol>
                {stepHistory.map((s, idx) => (
                  <li key={idx}>{ml(s.text, s.values)}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
      <Measure name={copy('天平兩側的重量', 'Weight on each side')} rows={[[copy('左側','Left'),totalLeftWeight],[copy('右側','Right'),totalRightWeight]]} unit="" />
    </div>
  )
}
