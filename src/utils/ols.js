/**
 * OLS (Ordinary Least Squares) calculation utilities.
 * All functions operate on an array of { x, y } pair objects.
 */

export function mean(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

export function calculateOLS(pairs) {
  const n = pairs.length
  if (n < 2) return null

  const xs = pairs.map((p) => p.x)
  const ys = pairs.map((p) => p.y)
  const xBar = mean(xs)
  const yBar = mean(ys)

  // Deviations and products
  const deviations = pairs.map((p) => {
    const dx = p.x - xBar
    const dy = p.y - yBar
    return { x: p.x, y: p.y, dx, dy, dxdy: dx * dy, dx2: dx * dx }
  })

  const numerator = deviations.reduce((sum, d) => sum + d.dxdy, 0)
  const denominator = deviations.reduce((sum, d) => sum + d.dx2, 0)

  const beta1 = denominator !== 0 ? numerator / denominator : 0
  const beta0 = yBar - beta1 * xBar

  const SST = deviations.reduce((sum, d) => sum + d.dy * d.dy, 0)
  const SSE = pairs.reduce((sum, p) => {
    const yPred = beta0 + beta1 * p.x
    const err = p.y - yPred
    return sum + err * err
  }, 0)
  const rSquared = SST !== 0 ? 1 - (SSE / SST) : 0

  return {
    n,
    xs,
    ys,
    xBar,
    yBar,
    deviations,
    numerator,
    denominator,
    beta1,
    beta0,
    rSquared,
    SST,
    SSE
  }
}
