/** Integer tick indices avoid accumulated 0.1 mL error losing numbered graduations. */
export function vesselScaleMarks(
  capacityMl: number,
  stepMl: number,
  labelEveryMl: number,
  reverse = false,
) {
  if (![capacityMl, stepMl, labelEveryMl].every((n) => Number.isFinite(n) && n > 0)) return []
  const count = Math.floor(capacityMl / stepMl + 1e-8)
  if (count > 10000) return []
  return Array.from({ length: count + (reverse ? 1 : 0) }, (_, index) => {
    const tick = index + (reverse ? 0 : 1)
    const volume = Number((tick * stepMl).toFixed(8))
    const ratio = volume / labelEveryMl
    return {
      volume,
      labelled: Math.abs(ratio - Math.round(ratio)) < 1e-8,
      fraction: reverse ? volume / capacityMl : 1 - volume / capacityMl,
    }
  })
}
