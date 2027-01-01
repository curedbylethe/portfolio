import { readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { GoTestCumulative } from './GoTestFigures'

it('plots every reported change in execution order, without substituting the package time', () => {
  const rows = readFileSync('public/static/internal-runs-timings.csv', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
  expect(rows).toHaveLength(91)
  render(<GoTestCumulative />)
  const chart = screen.getByRole('img', { name: /Cumulative test time/ })
  const steps = chart.querySelector('path')!.getAttribute('d')!.split(/ H/)
  expect(steps).toHaveLength(rows.length)
  let sum = 0
  rows.forEach((row, index) => {
    const [ordinal, , before, after, change, total] = row.split(',')
    expect(Number(ordinal)).toBe(index + 1)
    const delta = Math.round(Number(after) * 100) - Math.round(Number(before) * 100)
    sum += delta
    expect(Number(change)).toBe(delta / 100)
    expect(Number(total)).toBe(sum / 100)
    // The chart has 16 pixels per second with the zero line at y = 192.
    const [order, height] = steps[index].replace(/^M/, '').split(/ V?/)
    expect(Number(order)).toBe(index + 1)
    expect((192 - Number(height)) / 16).toBeCloseTo(sum / 100, 8)
  })
  expect(sum).toBe(-147)
  expect(chart.textContent).toContain('35 · +10.29s')
  expect(chart.textContent).toContain('−2.94s')
  expect(chart.textContent).toContain('91 · −1.47s')
})
