import { phPaperColor, phPaperReading } from './measurementLog.ts'

export type IndicatorId = 'universal-paper' | 'methyl-orange' | 'litmus' | 'phenolphthalein'
export const indicatorNames: Readonly<Record<IndicatorId, string>> = {
  'universal-paper': 'Universal pH Paper',
  'methyl-orange': 'Methyl Orange',
  litmus: 'Litmus',
  phenolphthalein: 'Phenolphthalein',
}
export type PhGroup = 'acidic' | 'neutral' | 'basic'
export const phGroup = (ph: number): PhGroup =>
  ph < 7 - 1e-6 ? 'acidic' : ph > 7 + 1e-6 ? 'basic' : 'neutral'
/** Schematic colors, not calibrated spectra. Sources and supported range: docs/LAB_03_INDICATORS.md. */
export function indicatorResult(id: IndicatorId, ph: number) {
  if (!Object.hasOwn(indicatorNames, id) || !Number.isFinite(ph) || ph < 0 || ph > 14) return null
  if (id === 'universal-paper')
    return {
      color: phPaperColor(ph),
      colorName: 'Chart color',
      explanation: `About pH ${phPaperReading(ph)}. Paper gives an estimate, not a precise meter reading.`,
    }
  if (id === 'methyl-orange')
    return ph < 3.1
      ? { color: '#c83a35', colorName: 'Red', explanation: 'Below about pH 3.1.' }
      : ph > 4.4
        ? {
            color: '#e9c83b',
            colorName: 'Yellow',
            explanation: 'Above about pH 4.4. Yellow can mean neutral or basic.',
          }
        : {
            color: '#e38632',
            colorName: 'Orange',
            explanation: 'In the transition range, about pH 3.1–4.4.',
          }
  if (id === 'litmus')
    return ph < 5
      ? { color: '#c83a5b', colorName: 'Red', explanation: 'Acidic range.' }
      : ph > 8
        ? { color: '#4864bd', colorName: 'Blue', explanation: 'Basic range.' }
        : {
            color: '#9471b2',
            colorName: 'Purple',
            explanation: 'In the broad transition range. Litmus does not give an exact pH.',
          }
  if (ph > 12)
    return {
      color: '#cde1f2',
      colorName: 'Outside this model’s range',
      explanation: 'This demonstration does not model phenolphthalein at very high pH.',
    }
  return ph < 8.2
    ? {
        color: '#cde1f2',
        colorName: 'Colorless',
        explanation: 'Below about pH 8.2. This cannot distinguish acidic from neutral.',
      }
    : {
        color: '#df579c',
        colorName: ph < 10 ? 'Pale Pink' : 'Pink',
        explanation: 'The color changes through about pH 8.2–10. It does not show an exact pH.',
      }
}
