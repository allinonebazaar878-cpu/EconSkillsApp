import React, { useRef, useEffect, useState } from 'react'

export default function ScatterPlot({ pairs, beta0, beta1, xLabel, yLabel, xUnit, yUnit }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || pairs.length < 2) return

    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1

    // Responsive sizing
    const rect = canvas.parentElement.getBoundingClientRect()
    const width = rect.width
    const height = Math.min(400, width * 0.6)
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.scale(dpr, dpr)

    // Padding
    const pad = { top: 24, right: 32, bottom: 64, left: 72 }
    const plotW = width - pad.left - pad.right
    const plotH = height - pad.top - pad.bottom

    // Data ranges with some margin
    const xs = pairs.map((p) => p.x)
    const ys = pairs.map((p) => p.y)
    
    // X axis boundaries
    const xMin = Math.min(...xs)
    const xMax = Math.max(...xs)
    const xRange = xMax - xMin || 1
    const xPad = xRange * 0.12
    const x0 = xMin - xPad
    const x1 = xMax + xPad

    // Y axis boundaries
    const lowestY = Math.min(...ys)
    const highestY = Math.max(...ys)
    const totalYRange = highestY - lowestY || 1
    const y0 = lowestY - 0.10 * totalYRange
    const y1 = highestY + 0.10 * totalYRange

    const toCanvasX = (x) => pad.left + ((x - x0) / (x1 - x0)) * plotW
    const toCanvasY = (y) => pad.top + plotH - ((y - y0) / (y1 - y0)) * plotH

    // Clear
    ctx.clearRect(0, 0, width, height)

    // Background
    ctx.fillStyle = '#fafafa'
    ctx.beginPath()
    ctx.roundRect(0, 0, width, height, 12)
    ctx.fill()

    // Grid lines
    ctx.strokeStyle = '#ebebeb'
    ctx.lineWidth = 1
    const xTicks = 5
    const yTicks = 5
    for (let i = 0; i <= xTicks; i++) {
      const v = x0 + ((x1 - x0) * i) / xTicks
      const cx = toCanvasX(v)
      ctx.beginPath()
      ctx.moveTo(cx, pad.top)
      ctx.lineTo(cx, pad.top + plotH)
      ctx.stroke()
    }
    for (let i = 0; i <= yTicks; i++) {
      const v = y0 + ((y1 - y0) * i) / yTicks
      const cy = toCanvasY(v)
      ctx.beginPath()
      ctx.moveTo(pad.left, cy)
      ctx.lineTo(pad.left + plotW, cy)
      ctx.stroke()
    }

    // Tick labels
    ctx.fillStyle = '#717171'
    ctx.font = '11px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let i = 0; i <= xTicks; i++) {
      const v = x0 + ((x1 - x0) * i) / xTicks
      ctx.fillText(v.toFixed(1), toCanvasX(v), pad.top + plotH + 18)
    }
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    for (let i = 0; i <= yTicks; i++) {
      const v = y0 + ((y1 - y0) * i) / yTicks
      ctx.fillText(v.toFixed(1), pad.left - 8, toCanvasY(v))
    }

    // Axis labels
    const displayXLabel = xUnit ? `${xLabel} (${xUnit})` : xLabel
    const displayYLabel = yUnit ? `${yLabel} (${yUnit})` : yLabel

    ctx.fillStyle = '#484848'
    ctx.font = '600 13px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(displayXLabel, pad.left + plotW / 2, height - 14)

    ctx.save()
    ctx.translate(16, pad.top + plotH / 2)
    ctx.rotate(-Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(displayYLabel, 0, 0)
    ctx.restore()

    // Residual lines
    pairs.forEach((p) => {
      const predY = beta0 + beta1 * p.x
      const cx = toCanvasX(p.x)
      const cyActual = toCanvasY(p.y)
      const cyPred = toCanvasY(predY)

      ctx.beginPath()
      ctx.moveTo(cx, cyActual)
      ctx.lineTo(cx, cyPred)
      ctx.strokeStyle = '#d1d5db'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 4])
      ctx.stroke()
    })
    ctx.setLineDash([])

    // Regression line
    const lineX0 = x0
    const lineX1 = x1
    const lineY0 = beta0 + beta1 * lineX0
    const lineY1val = beta0 + beta1 * lineX1
    
    ctx.save()
    ctx.beginPath()
    ctx.rect(pad.left, pad.top, plotW, plotH)
    ctx.clip()
    
    ctx.strokeStyle = '#FF385C'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.moveTo(toCanvasX(lineX0), toCanvasY(lineY0))
    ctx.lineTo(toCanvasX(lineX1), toCanvasY(lineY1val))
    ctx.stroke()
    
    ctx.restore()

    // Predicted dots
    pairs.forEach((p) => {
      const predY = beta0 + beta1 * p.x
      const cx = toCanvasX(p.x)
      const cyPred = toCanvasY(predY)
      
      ctx.beginPath()
      ctx.arc(cx, cyPred, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#4b5563'
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    })

    // Data points
    pairs.forEach((p) => {
      const cx = toCanvasX(p.x)
      const cy = toCanvasY(p.y)
      // Shadow
      ctx.beginPath()
      ctx.arc(cx, cy, 8, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(34, 34, 34, 0.12)'
      ctx.fill()
      // Dot
      ctx.beginPath()
      ctx.arc(cx, cy, 7, 0, Math.PI * 2)
      ctx.fillStyle = '#222222'
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.5
      ctx.stroke()
    })

    // Legend
    const legX = pad.left + 16
    const legY = pad.top + 16
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
    ctx.beginPath()
    ctx.roundRect(legX, legY, 140, 76, 8)
    ctx.fill()
    ctx.strokeStyle = '#ebebeb'
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.fillStyle = '#484848'
    ctx.font = '12px Inter, sans-serif'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'

    // 1. Black dot (Actual)
    ctx.beginPath()
    ctx.arc(legX + 16, legY + 20, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#222222'
    ctx.fill()
    ctx.fillText('Actual value y', legX + 30, legY + 20)

    // 2. Dark gray dot (Predicted)
    ctx.beginPath()
    ctx.arc(legX + 16, legY + 38, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#4b5563'
    ctx.fill()
    ctx.fillText('Predicted value ŷ', legX + 30, legY + 38)

    // 3. Dashed line (Residual)
    ctx.beginPath()
    ctx.moveTo(legX + 10, legY + 56)
    ctx.lineTo(legX + 22, legY + 56)
    ctx.strokeStyle = '#d1d5db'
    ctx.lineWidth = 1.5
    ctx.setLineDash([3, 3])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillText('Residual û', legX + 30, legY + 56)
  }, [pairs, beta0, beta1, xLabel, yLabel, xUnit, yUnit])

  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="scatter-container">
      <canvas ref={canvasRef} id="ols-scatter-plot" />
      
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
              <p style={{ margin: 0 }}>Each black dot is a real data point from your dataset. It shows the actual observed value of y for a specific x. These are the real numbers you entered. For example if a student studied 4 hours and scored 60 on the exam, there is a black dot at x = 4, y = 60.</p>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>📈 The regression line</h4>
              <p style={{ margin: 0 }}>The coral pink line is the OLS regression line. It is the single best straight line that fits all your data points at once. It does not pass through every dot — instead it minimizes the sum of the squared vertical distances between each dot and the line. This is why the method is called Ordinary Least Squares — it finds the line that makes the sum of squared residuals as small as possible. The formula for this line is ŷ = β̂₀ + β̂₁x. Every point on this line is a predicted value of y for a given x.</p>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>⚫ Predicted values ŷ</h4>
              <p style={{ margin: 0 }}>Each dark gray dot is the predicted value of y for a specific x in your data. It sits exactly on the regression line. It shows what the model expected y to be for that x. Compare it to the black dot above or below it — if they are close together the model predicted well for that data point.</p>
            </div>
            
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>- - Residuals û</h4>
              <p style={{ margin: 0 }}>Each dashed vertical line connects a black dot (actual y) to a dark gray dot (predicted ŷ). This gap is the residual û = y − ŷ. A long dashed line means the model was far off for that data point. A short dashed line means the model predicted well. If the black dot is above the dark gray dot the residual is positive. If it is below the residual is negative.</p>
            </div>
            
            <div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '1.05rem', fontWeight: '600' }}>🔍 How to read the graph together</h4>
              <p style={{ margin: 0 }}>Look at where the black dots are relative to the coral pink line. If most dots are close to the line your model fits the data well and your R² will be high. If the dots are scattered far from the line your model does not fit well and your R² will be low. The dashed lines give you a visual sense of how large the residuals are for each observation.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
