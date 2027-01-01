'use client'

import { useId, useState, useSyncExternalStore } from 'react'
import styles from './AmdahlCalculator.module.css'

export interface AmdahlCalculatorProps {
  suiteSeconds?: number
  testSeconds?: number
  reductionPercent?: number
  figureLabel?: string
}

const DEFAULT_SUITE_SECONDS = 267.871
const DEFAULT_TEST_SECONDS = 13.88
const DEFAULT_REDUCTION_PERCENT = 100 * (1 - 0.65 / 13.88)

const subscribe = () => () => {}
const fields = ['Suite duration (seconds)', 'Test duration (seconds)', 'Test time removed (%)']

function formatSeconds(value: number) {
  if (value > 0 && value < 0.001) return `${Number(value.toPrecision(3))} s`
  return `${Number(value.toFixed(3))} s`
}

function formatPercent(value: number) {
  return value > 0 && value < 0.01 ? '<0.01%' : `${value.toFixed(2)}%`
}

function validate(text: string, index: number, suite: number) {
  const value = Number(text)
  if (!text.trim())
    return [
      'Enter the suite duration.',
      'Enter the test duration.',
      'Enter the percentage removed.',
    ][index]
  if (!Number.isFinite(value)) return 'Enter a finite number.'
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(text.trim()))
    return 'Enter a decimal number.'
  if (index === 0 && value <= 0) return 'Suite duration must be greater than zero.'
  if (value < 0) return 'This value cannot be negative.'
  if (index === 1 && suite > 0 && value > suite)
    return 'Test duration cannot exceed suite duration.'
  if (index === 2 && value > 100) return 'Time removed cannot exceed 100%.'
}

export function AmdahlCalculator({
  suiteSeconds = DEFAULT_SUITE_SECONDS,
  testSeconds = DEFAULT_TEST_SECONDS,
  reductionPercent = Number(DEFAULT_REDUCTION_PERCENT.toFixed(3)),
  figureLabel,
}: AmdahlCalculatorProps) {
  const defaults = [suiteSeconds, testSeconds, reductionPercent].map(String)
  const [values, setValues] = useState(defaults)
  const baseId = useId()
  // Keep the server-rendered example readable but inert until inputs can update the result.
  const interactive = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const [suiteValue, testValue, reduction] = values.map(Number)
  const errors = values.map((value, index) => validate(value, index, suiteValue))
  const valid = !errors.some(Boolean)
  const savedSeconds = testValue * (reduction / 100)
  const newSuiteSeconds = suiteValue - savedSeconds
  const maximumSavedPercent = (testValue / suiteValue) * 100
  const relativeSavedPercent = maximumSavedPercent * (reduction / 100)

  return (
    <section className={`${styles.root} not-prose`} aria-label="Amdahl calculator">
      <div className={styles.header}>
        <div className={styles.headingGroup}>
          {figureLabel ? <p className={styles.figureLabel}>{figureLabel}</p> : null}
          <p className={styles.title}>How much time would you save?</p>
        </div>
        <button
          className={styles.resetButton}
          type="button"
          disabled={!interactive}
          onClick={() => setValues(defaults)}
        >
          Reset to defaults
        </button>
      </div>

      <p className={styles.assumption}>
        The test does not overlap other work. All other work stays unchanged.
      </p>
      <noscript>These are the starting values. Enable JavaScript to try your own timings.</noscript>
      <div className={styles.fields}>
        {fields.map((label, index) => {
          const id = `${baseId}-${index}`
          const error = errors[index]
          return (
            <div key={id} className={styles.field}>
              <label className={styles.label} htmlFor={id}>
                {label}
              </label>
              <input
                id={id}
                className={styles.input}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                disabled={!interactive}
                value={values[index]}
                aria-invalid={!!error}
                aria-describedby={error ? id + '-error' : undefined}
                onChange={(event) =>
                  setValues(values.map((value, i) => (i === index ? event.target.value : value)))
                }
              />
              {error && (
                <p className={styles.error} id={id + '-error'} role="alert">
                  {error}
                </p>
              )}
            </div>
          )
        })}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {valid ? (
          <div className={styles.results}>
            <dl className={styles.resultList}>
              <div className={styles.result}>
                <dt className={styles.resultLabel}>Estimated new suite duration</dt>
                <dd className={styles.resultValue}>{formatSeconds(newSuiteSeconds)}</dd>
              </div>
              <div className={styles.result}>
                <dt className={styles.resultLabel}>Absolute seconds saved</dt>
                <dd className={styles.resultValue}>{formatSeconds(savedSeconds)}</dd>
              </div>
              <div className={styles.result}>
                <dt className={styles.resultLabel}>Relative time saved</dt>
                <dd className={styles.resultValue}>{formatPercent(relativeSavedPercent)}</dd>
              </div>
              <div className={styles.result}>
                <dt className={styles.resultLabel}>Theoretical maximum saved</dt>
                <dd className={styles.resultValue}>
                  <span>{formatSeconds(testValue)}</span> ({formatPercent(maximumSavedPercent)})
                </dd>
              </div>
            </dl>

            <div className={styles.barGroup}>
              <div className={styles.scale} aria-hidden="true">
                <span>0 s</span>
                <span>{formatSeconds(suiteValue)}</span>
              </div>
              <div
                className={styles.bar}
                role="img"
                aria-label={`Whole-suite bar, linear from 0 to ${formatSeconds(suiteValue)}: solid portion is the estimated new suite duration of ${formatSeconds(newSuiteSeconds)}. The hatched portion is saved time of ${formatSeconds(savedSeconds)}.`}
              >
                <span
                  className={styles.remainingSegment}
                  style={{ width: `${100 - relativeSavedPercent}%` }}
                  aria-hidden="true"
                />
                <span
                  className={styles.savedSegment}
                  style={{ width: `${relativeSavedPercent}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
            <div className={styles.legend}>
              The solid bar shows the estimated time left. Hatching shows the time saved.
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
