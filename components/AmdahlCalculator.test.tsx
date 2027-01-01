import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { expect, it } from 'vitest'
import { AmdahlCalculator } from './AmdahlCalculator'

const suiteInput = () => screen.getByLabelText(/Suite duration \(seconds\)/i)
const testInput = () => screen.getByLabelText(/Test duration \(seconds\)/i)
const reductionInput = () => screen.getByLabelText(/Test time removed \(%\)/i)

it('renders useful defaults in static markup and calculates the default result', () => {
  const staticHtml = renderToString(<AmdahlCalculator figureLabel="FIG. 04" />)
  expect(staticHtml).toContain('254.641 s')
  expect(staticHtml).toContain('value="267.871"')

  render(<AmdahlCalculator figureLabel="FIG. 04" />)

  expect(screen.getByText('FIG. 04')).toBeTruthy()
  expect(suiteInput()).toHaveProperty('value', '267.871')
  expect(testInput()).toHaveProperty('value', '13.88')
  expect(Number((reductionInput() as HTMLInputElement).value)).toBeCloseTo(95.317, 3)

  expect(screen.getByText('Estimated new suite duration')).toBeTruthy()
  expect(screen.getByText('254.641 s')).toBeTruthy()
  expect(screen.getByText('Absolute seconds saved')).toBeTruthy()
  expect(screen.getByText('13.23 s')).toBeTruthy()
  expect(screen.getByText('Relative time saved')).toBeTruthy()
  expect(screen.getByText('4.94%')).toBeTruthy()

  const maximum = screen.getByText('Theoretical maximum saved').parentElement
  expect(maximum?.textContent).toContain('13.88 s')
  expect(maximum?.textContent).toContain('5.18%')

  expect(screen.getByText(/does not overlap other work/i)).toBeTruthy()
  expect(screen.getByText(/other work stays unchanged/i)).toBeTruthy()

  const bar = screen.getByRole('img', { name: /Whole-suite bar/i })
  expect(bar.getAttribute('aria-label')).toContain('254.641 s')
  expect(bar.getAttribute('aria-label')).toContain('13.23 s')
  expect(parseFloat((bar.children[0] as HTMLElement).style.width)).toBeCloseTo(95.061, 3)
  expect(parseFloat((bar.children[1] as HTMLElement).style.width)).toBeCloseTo(4.939, 3)
})

it('accepts numeric props and an optional figure label', () => {
  render(
    <AmdahlCalculator
      suiteSeconds={100}
      testSeconds={20}
      reductionPercent={50}
      figureLabel="FIG. 99"
    />
  )

  expect(screen.getByText('FIG. 99')).toBeTruthy()
  expect(suiteInput()).toHaveProperty('value', '100')
  expect(testInput()).toHaveProperty('value', '20')
  expect(reductionInput()).toHaveProperty('value', '50')
  expect(screen.getByText('90 s')).toBeTruthy()
  expect(screen.getByText('10 s')).toBeTruthy()
  expect(screen.getByText('10.00%')).toBeTruthy()
  expect(screen.getByText('20 s')).toBeTruthy()
  expect(screen.getByText('(20.00%)')).toBeTruthy()
})

it('recalculates valid edits and hides stale results while an input is invalid', () => {
  render(<AmdahlCalculator />)

  fireEvent.change(reductionInput(), { target: { value: '50' } })
  expect(screen.getByText('260.931 s')).toBeTruthy()
  expect(screen.getByText('6.94 s')).toBeTruthy()

  fireEvent.change(testInput(), { target: { value: '300' } })
  expect(screen.getByText(/cannot exceed suite duration/i)).toBeTruthy()
  expect(testInput().getAttribute('aria-invalid')).toBe('true')
  expect(screen.queryByText('Estimated new suite duration')).toBeNull()
  expect(screen.queryByRole('img', { name: /Whole-suite bar/i })).toBeNull()

  fireEvent.change(testInput(), { target: { value: '' } })
  expect(screen.getByText(/Enter the test duration/i)).toBeTruthy()
  expect(screen.queryByText('Estimated new suite duration')).toBeNull()

  fireEvent.change(testInput(), { target: { value: '-1' } })
  expect(screen.getByText(/cannot be negative/i)).toBeTruthy()

  fireEvent.change(testInput(), { target: { value: '13.88' } })
  fireEvent.change(reductionInput(), { target: { value: '101' } })
  expect(screen.getByText(/cannot exceed 100%/i)).toBeTruthy()
  expect(screen.queryByText('Estimated new suite duration')).toBeNull()

  fireEvent.change(reductionInput(), { target: { value: 'Infinity' } })
  expect(screen.getByText(/finite number/i)).toBeTruthy()
  expect(reductionInput().getAttribute('aria-invalid')).toBe('true')
})

it('resets edited and invalid values to the prop defaults from the keyboard-operable button', () => {
  render(<AmdahlCalculator suiteSeconds={100} testSeconds={20} reductionPercent={50} />)

  fireEvent.change(suiteInput(), { target: { value: '' } })
  fireEvent.change(testInput(), { target: { value: '999' } })
  fireEvent.change(reductionInput(), { target: { value: '-5' } })
  expect(screen.queryByText('Estimated new suite duration')).toBeNull()

  const resetButton = screen.getByRole('button', { name: /Reset to defaults/i })
  resetButton.focus()
  expect(document.activeElement).toBe(resetButton)
  fireEvent.click(resetButton)

  expect(suiteInput()).toHaveProperty('value', '100')
  expect(testInput()).toHaveProperty('value', '20')
  expect(reductionInput()).toHaveProperty('value', '50')
  expect(screen.getByText('90 s')).toBeTruthy()
})

it.each([
  [10, 0, 100, ['10 s', '0 s', '0.00%', '0 s (0.00%)']],
  [10, 10, 100, ['0 s', '10 s', '100.00%', '10 s (100.00%)']],
  [10, 5, 0, ['10 s', '0 s', '0.00%', '5 s (50.00%)']],
  [0.5, 0.2, 25, ['0.45 s', '0.05 s', '10.00%', '0.2 s (40.00%)']],
] as const)(
  'models %s seconds with %s seconds reduced by %s percent',
  (suite, test, percent, expected) => {
    const { container } = render(
      <AmdahlCalculator suiteSeconds={suite} testSeconds={test} reductionPercent={percent} />
    )
    expect([...container.querySelectorAll('dd')].map((node) => node.textContent)).toEqual(expected)
  }
)

it.each(['', '0', '-3', 'NaN', 'Infinity', '0x10'])('rejects invalid suite input %s', (value) => {
  render(<AmdahlCalculator />)
  fireEvent.change(suiteInput(), { target: { value } })
  expect(suiteInput().getAttribute('aria-invalid')).toBe('true')
  expect(screen.queryByRole('img')).toBeNull()
})
