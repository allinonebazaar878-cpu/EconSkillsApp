import React, { useState } from 'react'
import { calculateOLS } from '../utils/ols'
import Collapsible from './Collapsible'
import ScatterPlot from './ScatterPlot'

function fmt(n) {
  return Number.isInteger(n) ? n.toString() : n.toFixed(4)
}

export default function OLSResults({ pairs, wizardData = {} }) {
  const [expandedB0, setExpandedB0] = useState(false)
  const [expandedB1, setExpandedB1] = useState(false)
  const [expandedR2, setExpandedR2] = useState(false)

  const ols = calculateOLS(pairs)
  if (!ols) return null

  const { xBar, yBar, deviations, numerator, denominator, beta1, beta0, xs, ys, rSquared } = ols
  const { xVar = 'x', xUnit = 'units', yVar = 'y', yUnit = 'units' } = wizardData

  return (
    <div className="ols-results" id="ols-results">
      {/* PART 3A — OLS Formulas */}
      <Collapsible title="OLS Formulas">
        <div className="formula-box">
          <p className="formula">
            β̂₁ = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²
          </p>
          <p className="formula">
            β̂₀ = ȳ − β̂₁ · x̄
          </p>
          <p className="formula">
            R² = 1 − (SSE / SST)
          </p>
        </div>
      </Collapsible>

      {/* PART 3B — Step by Step Calculation */}
      <Collapsible title="Step by Step Calculation">
        {/* Step 1 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 1: Calculate x̄</h4>
          <p className="calc-formula">
            x̄ = ({xs.map((x, i) => <span key={i}>{i > 0 ? ' + ' : ''}{fmt(x)}</span>)}) / {pairs.length} = <strong>{fmt(xBar)}</strong>
          </p>
        </div>

        {/* Step 2 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 2: Calculate ȳ</h4>
          <p className="calc-formula">
            ȳ = ({ys.map((y, i) => <span key={i}>{i > 0 ? ' + ' : ''}{fmt(y)}</span>)}) / {pairs.length} = <strong>{fmt(yBar)}</strong>
          </p>
        </div>

        {/* Step 3 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 3: Deviations Table</h4>
          <div className="calc-table-wrapper">
            <table className="calc-table">
              <thead>
                <tr>
                  <th>xᵢ</th>
                  <th>yᵢ</th>
                  <th>(xᵢ − x̄)</th>
                  <th>(yᵢ − ȳ)</th>
                  <th>(xᵢ − x̄)(yᵢ − ȳ)</th>
                </tr>
              </thead>
              <tbody>
                {deviations.map((d, i) => (
                  <tr key={i}>
                    <td>{fmt(d.x)}</td>
                    <td>{fmt(d.y)}</td>
                    <td>{fmt(d.dx)}</td>
                    <td>{fmt(d.dy)}</td>
                    <td>{fmt(d.dxdy)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Step 4 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 4: Numerator</h4>
          <p className="calc-formula">
            Σ(xᵢ − x̄)(yᵢ − ȳ) = <strong>{fmt(numerator)}</strong>
          </p>
        </div>

        {/* Step 5 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 5: Denominator</h4>
          <div className="calc-table-wrapper">
            <table className="calc-table">
              <thead>
                <tr>
                  <th>(xᵢ − x̄)</th>
                  <th>(xᵢ − x̄)²</th>
                </tr>
              </thead>
              <tbody>
                {deviations.map((d, i) => (
                  <tr key={i}>
                    <td>{fmt(d.dx)}</td>
                    <td>{fmt(d.dx2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="calc-formula" style={{ marginTop: '12px' }}>
            Σ(xᵢ − x̄)² = <strong>{fmt(denominator)}</strong>
          </p>
        </div>

        {/* Step 6 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 6: Calculate β̂₁</h4>
          <p className="calc-formula">
            β̂₁ = {fmt(numerator)} / {fmt(denominator)} = <strong>{fmt(beta1)}</strong>
          </p>
        </div>

        {/* Step 7 */}
        <div className="calc-step">
          <h4 className="calc-step-title">Step 7: Calculate β̂₀</h4>
          <p className="calc-formula">
            β̂₀ = {fmt(yBar)} − {fmt(beta1)} × {fmt(xBar)} = <strong>{fmt(beta0)}</strong>
          </p>
        </div>
      </Collapsible>

      {/* PART 3C — Results */}
      <Collapsible title="What do your results mean?">
        <div style={{ fontSize: '0.85rem', color: '#888', marginBottom: '16px', letterSpacing: '0.2px' }}>
          x = {xVar} &middot; y = {yVar}
        </div>
        <div className="results-box">
          <div className="result-line" onClick={() => setExpandedB0(!expandedB0)} style={{ cursor: 'pointer', flexWrap: 'wrap' }}>
            <span className="result-badge">β̂₀ = {fmt(beta0)}</span>
            <span className="result-text" style={{ flex: 1 }}>
              With 0 {xVar}, the model predicts {yVar} = {fmt(beta0)} {yUnit}
            </span>
            <span style={{ color: '#717171', fontSize: '0.85rem', marginTop: '2px' }}>
              {expandedB0 ? '▼' : '▶'}
            </span>
            {expandedB0 && (
              <p className="explanation-text" style={{ flexBasis: '100%', marginTop: '2px' }}>
                β̂₀ = {fmt(beta0)} is what your model predicts for {yVar} when {xVar} = 0. But be careful — if nobody in your data actually has {xVar} = 0 (your data starts at {fmt(Math.min(...xs))}), this number has no real-world meaning. It just helps the line sit in the right position on the graph.
              </p>
            )}
          </div>
          <div className="result-line" onClick={() => setExpandedB1(!expandedB1)} style={{ cursor: 'pointer', flexWrap: 'wrap' }}>
            <span className="result-badge">β̂₁ = {fmt(beta1)}</span>
            <span className="result-text" style={{ flex: 1 }}>
              For every 1 extra {xUnit} of {xVar}, {yVar} goes {beta1 >= 0 ? 'up' : 'down'} by {fmt(Math.abs(beta1))} {yUnit}
            </span>
            <span style={{ color: '#717171', fontSize: '0.85rem', marginTop: '2px' }}>
              {expandedB1 ? '▼' : '▶'}
            </span>
            {expandedB1 && (
              <p className="explanation-text" style={{ flexBasis: '100%', marginTop: '2px' }}>
                For every 1 extra {xUnit} of {xVar}, {yVar} {beta1 >= 0 ? 'goes up' : 'goes down'} by {fmt(Math.abs(beta1))} {yUnit} on average. This means {xVar} has a {beta1 >= 0 ? 'positive' : 'negative'} effect on {yVar}.
              </p>
            )}
          </div>
          <div className="result-line" onClick={() => setExpandedR2(!expandedR2)} style={{ cursor: 'pointer', flexWrap: 'wrap' }}>
            <span className="result-badge">R² = {fmt(rSquared)}</span>
            <span className="result-text" style={{ flex: 1 }}>
              The model explains {(rSquared * 100).toFixed(1)}% of the variation in {yVar}.
            </span>
            <span style={{ color: '#717171', fontSize: '0.85rem', marginTop: '2px' }}>
              {expandedR2 ? '▼' : '▶'}
            </span>
            {expandedR2 && (
              <p className="explanation-text" style={{ flexBasis: '100%', marginTop: '2px' }}>
                R² = {fmt(rSquared)} means your model explains {(rSquared * 100).toFixed(1)}% of the variation in {yVar}. Out of all the reasons {yVar} differs across observations, {(rSquared * 100).toFixed(1)}% is explained by {xVar} alone. The remaining {(100 - rSquared * 100).toFixed(1)}% is unexplained — it lives in the error term û, caused by other factors not in your model such as luck, ability, or missing variables. The closer R² is to 1, the better your model fits the data.
              </p>
            )}
          </div>
        </div>
      </Collapsible>

      {/* PART 3D — Scatter Plot */}
      <div className="ols-section-block">
        <h3 className="ols-section-title">OLS Regression Graph</h3>
        <ScatterPlot
          pairs={pairs}
          beta0={beta0}
          beta1={beta1}
          xLabel={xVar}
          yLabel={yVar}
          xUnit={xUnit}
          yUnit={yUnit}
        />
      </div>
    </div>
  )
}
