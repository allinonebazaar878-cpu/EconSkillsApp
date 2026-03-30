import React, { useRef, useEffect, useState, useCallback } from 'react'

// Format axis tick values professionally: 130857 → 130.9K, 2500000 → 2.5M
function formatTick(v) {
  const abs = Math.abs(v)
  if (abs >= 1_000_000) return (v / 1_000_000).toFixed(1) + 'M'
  if (abs >= 1_000) return (v / 1_000).toFixed(1) + 'K'
  if (abs !== 0 && abs < 0.01) return v.toExponential(1)
  return v.toFixed(abs < 10 ? 2 : 1)
}

// Dot radius scales down gracefully with more data points
function dotRadius(n) {
  if (n <= 15) return 7
  if (n <= 30) return 5
  if (n <= 60) return 4
  return 3
}

// Format a value for the data table (more decimal places than axis ticks)
function formatCell(v) {
  const abs = Math.abs(v)
  if (abs >= 1_000_000) return (v / 1_000_000).toFixed(3) + 'M'
  if (abs >= 1_000) return (v / 1_000).toFixed(3) + 'K'
  if (abs !== 0 && abs < 0.001) return v.toExponential(3)
  return v.toFixed(4)
}

function drawChart(canvas, pairs, beta0, beta1, xLabel, yLabel, xUnit, yUnit) {
  if (!canvas || pairs.length < 2) return

  const ctx = canvas.getContext('2d')
  const dpr = window.devicePixelRatio || 1

  const rect = canvas.parentElement.getBoundingClientRect()
  const width = rect.width
  const height = Math.min(520, Math.max(380, width * 0.65))
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.width = width + 'px'
  canvas.style.height = height + 'px'
  ctx.scale(dpr, dpr)

  const xs = pairs.map((p) => p.x)
  const ys = pairs.map((p) => p.y)

  const xMin = Math.min(...xs)
  const xMax = Math.max(...xs)
  const xRange = xMax - xMin || 1
  const xPad = xRange * 0.12
  const x0 = xMin - xPad
  const x1 = xMax + xPad

  const lowestY = Math.min(...ys)
  const highestY = Math.max(...ys)
  const totalYRange = highestY - lowestY || 1
  const y0 = lowestY - 0.12 * totalYRange
  const y1 = highestY + 0.12 * totalYRange

  // Measure widest Y tick label for dynamic left padding
  const tickFont = '11px Inter, sans-serif'
  ctx.font = tickFont
  const yTicks = 6
  let maxLabelW = 0
  for (let i = 0; i <= yTicks; i++) {
    const v = y0 + ((y1 - y0) * i) / yTicks
    const w = ctx.measureText(formatTick(v)).width
    if (w > maxLabelW) maxLabelW = w
  }

  const pad = {
    top: 28,
    right: 36,
    bottom: 72,
    left: Math.max(maxLabelW + 36, 72),
  }

  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const toCanvasX = (x) => pad.left + ((x - x0) / (x1 - x0)) * plotW
  const toCanvasY = (y) => pad.top + plotH - ((y - y0) / (y1 - y0)) * plotH

  ctx.clearRect(0, 0, width, height)

  // Background
  ctx.fillStyle = '#fafafa'
  ctx.beginPath()
  ctx.roundRect(0, 0, width, height, 12)
  ctx.fill()

  // Grid lines
  const xTicks = 6
  ctx.strokeStyle = '#ebebeb'
  ctx.lineWidth = 1
  for (let i = 0; i <= xTicks; i++) {
    const cx = toCanvasX(x0 + ((x1 - x0) * i) / xTicks)
    ctx.beginPath()
    ctx.moveTo(cx, pad.top)
    ctx.lineTo(cx, pad.top + plotH)
    ctx.stroke()
  }
  for (let i = 0; i <= yTicks; i++) {
    const cy = toCanvasY(y0 + ((y1 - y0) * i) / yTicks)
    ctx.beginPath()
    ctx.moveTo(pad.left, cy)
    ctx.lineTo(pad.left + plotW, cy)
    ctx.stroke()
  }

  // Tick labels
  ctx.fillStyle = '#717171'
  ctx.font = tickFont
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  for (let i = 0; i <= xTicks; i++) {
    const v = x0 + ((x1 - x0) * i) / xTicks
    ctx.fillText(formatTick(v), toCanvasX(v), pad.top + plotH + 10)
  }
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= yTicks; i++) {
    const v = y0 + ((y1 - y0) * i) / yTicks
    ctx.fillText(formatTick(v), pad.left - 10, toCanvasY(v))
  }

  // Axis labels
  const displayXLabel = xUnit ? `${xLabel} (${xUnit})` : xLabel
  const displayYLabel = yUnit ? `${yLabel} (${yUnit})` : yLabel

  ctx.fillStyle = '#484848'
  ctx.font = '600 13px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(displayXLabel, pad.left + plotW / 2, height - 18)

  ctx.save()
  ctx.translate(16, pad.top + plotH / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(displayYLabel, 0, 0)
  ctx.restore()

  // Residual lines (drawn first, under dots)
  pairs.forEach((p) => {
    const predY = beta0 + beta1 * p.x
    const cx = toCanvasX(p.x)
    ctx.beginPath()
    ctx.moveTo(cx, toCanvasY(p.y))
    ctx.lineTo(cx, toCanvasY(predY))
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 1.5
    ctx.setLineDash([4, 4])
    ctx.stroke()
  })
  ctx.setLineDash([])

  // Regression line (clipped)
  ctx.save()
  ctx.beginPath()
  ctx.rect(pad.left, pad.top, plotW, plotH)
  ctx.clip()
  ctx.strokeStyle = '#FF385C'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(toCanvasX(x0), toCanvasY(beta0 + beta1 * x0))
  ctx.lineTo(toCanvasX(x1), toCanvasY(beta0 + beta1 * x1))
  ctx.stroke()
  ctx.restore()

  const n = pairs.length
  const rActual = dotRadius(n)
  const rPred = Math.max(rActual - 2, 2)

  // Predicted dots
  pairs.forEach((p) => {
    const cx = toCanvasX(p.x)
    const cyPred = toCanvasY(beta0 + beta1 * p.x)
    ctx.beginPath()
    ctx.arc(cx, cyPred, rPred, 0, Math.PI * 2)
    ctx.fillStyle = '#4b5563'
    ctx.fill()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.stroke()
  })

  // Actual dots
  pairs.forEach((p) => {
    const cx = toCanvasX(p.x)
    const cy = toCanvasY(p.y)
    ctx.beginPath()
    ctx.arc(cx, cy, rActual + 1.5, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(34, 34, 34, 0.10)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(cx, cy, rActual, 0, Math.PI * 2)
    ctx.fillStyle = '#222222'
    ctx.fill()
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.stroke()
  })

  // Legend
  const legX = pad.left + 16
  const legY = pad.top + 16
  ctx.fillStyle = 'rgba(255,255,255,0.90)'
  ctx.beginPath()
  ctx.roundRect(legX, legY, 150, 76, 8)
  ctx.fill()
  ctx.strokeStyle = '#e5e5e5'
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.font = '12px Inter, sans-serif'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  ctx.beginPath()
  ctx.arc(legX + 16, legY + 20, rActual, 0, Math.PI * 2)
  ctx.fillStyle = '#222222'
  ctx.fill()
  ctx.fillStyle = '#484848'
  ctx.fillText('Actual value y', legX + 30, legY + 20)

  ctx.beginPath()
  ctx.arc(legX + 16, legY + 40, rPred, 0, Math.PI * 2)
  ctx.fillStyle = '#4b5563'
  ctx.fill()
  ctx.fillStyle = '#484848'
  ctx.fillText('Predicted value ŷ', legX + 30, legY + 40)

  ctx.beginPath()
  ctx.moveTo(legX + 9, legY + 59)
  ctx.lineTo(legX + 23, legY + 59)
  ctx.strokeStyle = '#d1d5db'
  ctx.lineWidth = 1.5
  ctx.setLineDash([3, 3])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = '#484848'
  ctx.fillText('Residual û', legX + 30, legY + 59)
}

export default function ScatterPlot({ pairs, beta0, beta1, xLabel, yLabel, xUnit, yUnit }) {
  const canvasRef = useRef(null)
  const modalCanvasRef = useRef(null)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [tableOpen, setTableOpen] = useState(true)

  const args = [pairs, beta0, beta1, xLabel, yLabel, xUnit, yUnit]

  // Draw inline canvas
  useEffect(() => {
    drawChart(canvasRef.current, ...args)
  }, args) // eslint-disable-line react-hooks/exhaustive-deps

  // Draw modal canvas when it opens
  useEffect(() => {
    if (isExpanded && modalCanvasRef.current) {
      drawChart(modalCanvasRef.current, ...args)
    }
  }, [isExpanded]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on ESC
  useEffect(() => {
    if (!isExpanded) return
    const onKey = (e) => { if (e.key === 'Escape') setIsExpanded(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isExpanded])

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = isExpanded ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isExpanded])

  return (
    <>
      {/* ── Inline chart ── */}
      <div className="scatter-container" style={{ position: 'relative' }}>
        <canvas ref={canvasRef} id="ols-scatter-plot" />

        {/* Expand button */}
        <button
          onClick={() => setIsExpanded(true)}
          title="Expand graph"
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 32, height: 32, borderRadius: 8,
            background: 'rgba(255,255,255,0.92)', border: '1px solid #e5e5e5',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, color: '#484848', lineHeight: 1,
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#f0f0f0' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.92)' }}
        >
          ⛶
        </button>
      </div>

      {/* ── What does this graph show? ── */}
      <div style={{ marginTop: '24px', background: isOpen ? '#f7f7f7' : 'transparent', borderRadius: '12px', overflow: 'hidden', border: isOpen ? '1px solid #ebebeb' : 'none', transition: 'all 0.2s' }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{ width: '100%', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: '#222222', fontWeight: '600', fontSize: '1.1rem' }}
        >
          <span>What does this graph show?</span>
          <span style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
        </button>

        {isOpen && (
          <div style={{ padding: '0 24px 24px 24px', color: '#484848', fontSize: '1.05rem', lineHeight: '1.6' }}>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>🔴 Actual values y</h4>
              <p style={{ margin: 0 }}>Each black dot is a real data point from your dataset. It shows the actual observed value of y for a specific x. These are the real numbers you entered.</p>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>📈 The regression line</h4>
              <p style={{ margin: 0 }}>The coral pink line is the OLS regression line — the single best-fit straight line through all your data points. Its formula is ŷ = β̂₀ + β̂₁x. It minimizes the sum of squared residuals.</p>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>⚫ Predicted values ŷ</h4>
              <p style={{ margin: 0 }}>Each dark gray dot sits exactly on the regression line. It shows what the model expected y to be for that x. The closer it is to the black dot, the better the prediction.</p>
            </div>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>- - Residuals û</h4>
              <p style={{ margin: 0 }}>Each dashed vertical line is the residual û = y − ŷ. A long line means the model was far off. A short line means it predicted well. Above the line = positive residual, below = negative.</p>
            </div>
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>🔍 How to read the graph together</h4>
              <p style={{ margin: 0 }}>If most black dots are close to the pink line, your R² is high (good fit). If they are scattered far away, R² is low (poor fit). Click ⛶ to expand the graph and see a full data table.</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Expand modal ── */}
      {isExpanded && (
        <div
          onClick={() => setIsExpanded(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: 'rgba(0,0,0,0.72)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#ffffff', borderRadius: 20,
              width: '100%', maxWidth: 1100,
              maxHeight: '90vh', overflow: 'auto',
              padding: '28px 32px 32px',
              boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            }}
          >
            {/* Modal header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#222222' }}>
                OLS Regression Graph
              </h3>
              <button
                onClick={() => setIsExpanded(false)}
                style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: '#f0f0f0', border: 'none',
                  cursor: 'pointer', fontSize: 18, color: '#484848',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>

            {/* Modal canvas */}
            <div style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }}>
              <canvas ref={modalCanvasRef} style={{ display: 'block', width: '100%' }} />
            </div>

            {/* Data table */}
            <div style={{ marginTop: 28 }}>
              <button
                onClick={() => setTableOpen(!tableOpen)}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: '#f5f5f5', border: '1px solid #ebebeb', borderRadius: tableOpen ? '10px 10px 0 0' : 10,
                  padding: '12px 16px', cursor: 'pointer', marginBottom: 0,
                }}
              >
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#222222' }}>
                  Observation Data Table
                </h4>
                <span style={{ fontSize: 13, color: '#717171', transform: tableOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
              </button>
              {tableOpen && <div style={{ overflowX: 'auto', border: '1px solid #ebebeb', borderTop: 'none', borderRadius: '0 0 10px 10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                  <thead>
                    <tr style={{ background: '#f5f5f5' }}>
                      {['#', `x  (${xUnit || xLabel})`, `y  (${yUnit || yLabel})`, 'Predicted ŷ', 'Residual û = y − ŷ', 'û > 0 ?'].map((h) => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#484848', borderBottom: '2px solid #ebebeb', whiteSpace: 'nowrap' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map((p, i) => {
                      const yhat = beta0 + beta1 * p.x
                      const resid = p.y - yhat
                      const positive = resid >= 0
                      return (
                        <tr key={i} style={{ background: i % 2 === 0 ? '#ffffff' : '#fafafa' }}>
                          <td style={{ padding: '9px 14px', color: '#717171', borderBottom: '1px solid #f0f0f0' }}>{i + 1}</td>
                          <td style={{ padding: '9px 14px', fontWeight: 500, color: '#222222', borderBottom: '1px solid #f0f0f0' }}>{formatCell(p.x)}</td>
                          <td style={{ padding: '9px 14px', fontWeight: 500, color: '#222222', borderBottom: '1px solid #f0f0f0' }}>{formatCell(p.y)}</td>
                          <td style={{ padding: '9px 14px', color: '#4b5563', borderBottom: '1px solid #f0f0f0' }}>{formatCell(yhat)}</td>
                          <td style={{ padding: '9px 14px', fontWeight: 500, color: positive ? '#16a34a' : '#dc2626', borderBottom: '1px solid #f0f0f0' }}>
                            {positive ? '+' : ''}{formatCell(resid)}
                          </td>
                          <td style={{ padding: '9px 14px', borderBottom: '1px solid #f0f0f0', fontSize: '1.1rem' }}>
                            {positive ? '✓' : '✗'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>}
              {tableOpen && <p style={{ margin: '10px 0 0 0', fontSize: '0.85rem', color: '#717171' }}>
                Green residuals = actual y was above the regression line. Red residuals = actual y was below.
              </p>}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
