import { useId } from 'react'
import type { ReactNode } from 'react'
import styles from './GoTestFigures.module.css'

function FigureShell({
  num,
  kind,
  title,
  caption,
  description,
  children,
}: {
  num: string
  kind: string
  title: string
  caption: string
  description: string
  children: ReactNode
}) {
  const uid = useId().replace(/:/g, '')
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const capId = `${uid}-cap`
  return (
    <figure
      className={`not-prose ${styles.figure}`}
      aria-labelledby={titleId}
      aria-describedby={`${descId} ${capId}`}
    >
      <div className={styles.head}>
        <p className={styles.eyebrow}>
          Fig. {num}
          {kind ? (
            <>
              {' '}
              <span aria-hidden="true">/</span> {kind}
            </>
          ) : null}
        </p>
        <p id={titleId} className={styles.heading}>
          {title}
        </p>
      </div>
      <p id={descId} className={styles.srOnly}>
        {description}
      </p>
      {children}
      <figcaption id={capId} className={styles.caption}>
        {caption}
      </figcaption>
    </figure>
  )
}

/* ---------------- FIG. 01 — measured comparison ---------------- */

type Measure = {
  name: string
  detail: string
  before: number
  after: number
  dec: number
  nested?: boolean
}

const MEASURES: Measure[] = [
  { name: 'internal/runs', detail: 'whole package', before: 77.626, after: 76.126, dec: 3 },
  {
    name: 'Rollover test',
    detail: 'inside internal/runs',
    before: 13.88,
    after: 0.65,
    dec: 2,
    nested: true,
  },
  { name: 'cmd/koryphos', detail: 'whole package', before: 170.252, after: 134.061, dec: 3 },
  {
    name: 'Whole suite',
    detail: 'wall time for all packages',
    before: 267.871,
    after: 234.974,
    dec: 3,
  },
]

function fmt(n: number, dec: number): string {
  return n.toFixed(dec)
}

export function GoTestComparison() {
  return (
    <FigureShell
      num="01"
      kind="Measured"
      title="How much shorter was each run?"
      caption="One warm pair with -race and -p 1. Each bar represents its own before time. The test sits inside the package and the packages inside the suite. The rows don’t add up."
      description="Four independent before-and-after bars. Internal runs package: 77.626 seconds before, 76.126 after, 1.500 seconds saved, a 1.9 percent reduction. The rollover test inside internal/runs: 13.88 seconds before, 0.65 after, 13.23 saved, 95.3 percent. Cmd koryphos: 170.252 before, 134.061 after, 36.191 saved, 21.3 percent. Whole suite wall time: 267.871 before, 234.974 after, 32.897 saved, 12.3 percent."
    >
      <div className={styles.legend} aria-hidden="true">
        <span>
          <span className={`${styles.swatch} ${styles.swatchSolid}`} /> time remaining
        </span>
        <span>
          <span className={`${styles.swatch} ${styles.swatchHatch}`} /> time saved
        </span>
      </div>
      <ol className={styles.measureList}>
        {MEASURES.map((m) => {
          const saved = m.before - m.after
          const savedPct = ((m.before - m.after) / m.before) * 100
          const remainPct = 100 - savedPct
          return (
            <li
              key={m.name}
              className={`${styles.measure} ${m.name === 'Whole suite' ? styles.measureSuite : ''}`}
            >
              <div className={styles.measureHead}>
                <span className={styles.measureName}>
                  {m.nested ? <span aria-hidden="true">↳ </span> : null}
                  {m.name}
                  <span className={styles.measureDetail}>{m.detail}</span>
                </span>
                <span className={styles.measureNums}>
                  {fmt(m.before, m.dec)}s to {fmt(m.after, m.dec)}s
                  <strong className={styles.pct}>
                    {' '}
                    {fmt(saved, m.dec)}s shorter ({savedPct.toFixed(1)}%)
                  </strong>
                </span>
              </div>
              <div className={styles.bar} aria-hidden="true">
                <span className={styles.segRemain} style={{ width: `${remainPct}%` }} />
                <span className={styles.segSaved} style={{ width: `${savedPct}%` }} />
              </div>
            </li>
          )
        })}
      </ol>
    </FigureShell>
  )
}

/* ---------------- FIG. 02 — per-package conditional map ---------------- */

function Arrow() {
  return (
    <div className={styles.arrow} aria-hidden="true">
      <span className={styles.arrowLine} />
    </div>
  )
}

export function GoTestPipeline() {
  return (
    <FigureShell
      num="02"
      kind="Execution"
      title="What happens when you run go test?"
      caption="These are decisions for one package. Go can check for a cached pass before linking and again after linking."
      description="Go can reuse compiled packages from the build cache. A result hit ends in a cached pass. A miss or -count=1 continues to linking if needed and to a binary, instrumented under -race. Running it does init, an optional TestMain wrapping m.Run around the selected tests — a -run '^$' filter selects no ordinary test bodies — and any child process the test itself waits for. The race runtime normally sleeps at exit."
    >
      <div className={styles.flow}>
        <div className={styles.node}>
          <div className={styles.nodeTitle}>Source files and build inputs</div>
        </div>

        <Arrow />

        <div className={styles.cacheGrid}>
          <div className={styles.cachePanel}>
            <div className={styles.cacheTitle}>Build cache</div>
            <div className={styles.cacheTag}>reuse or compile</div>
          </div>
          <div className={styles.cachePanel}>
            <div className={styles.cacheTitle}>Result cache</div>
            <div className={styles.hitPass}>hit → replay pass</div>
          </div>
        </div>

        <Arrow />

        <div className={styles.node}>
          <div className={styles.nodeTitle}>
            No replay or <code>-count=1</code> → link if needed → binary{' '}
            <span className={styles.raceTag}>-race instrumentation</span>
          </div>
        </div>

        <Arrow />

        <div className={styles.execPanel}>
          <ol className={styles.execList}>
            <li>Package initialization</li>
            <li>
              <div className={styles.testMain}>
                <div className={styles.testMainLabel}>
                  Optional <code>TestMain</code> around <code>m.Run()</code>
                </div>
                <div className={styles.testMainInner}>
                  Selected tests can wait for child processes.
                </div>
                <div className={styles.stepNote}>
                  <code>{"-run='^$'"}</code> skips the test bodies.
                </div>
              </div>
            </li>
          </ol>
        </div>

        <Arrow />

        <div className={styles.node}>
          <div className={styles.nodeTitle}>
            Exit <span className={styles.raceTag}>-race exit sleep</span>
          </div>
        </div>
      </div>
    </FigureShell>
  )
}

/* ---------------- FIG. 03 — illustrative overlap timeline ---------------- */

function Lane({
  label,
  pct,
  dur,
  short,
}: {
  label: string
  pct: number
  dur: string
  short?: boolean
}) {
  return (
    <div className={styles.lane}>
      <span className={styles.laneLabel}>{label}</span>
      <span className={styles.track}>
        <span
          className={`${styles.waitBar} ${short ? styles.waitBarShort : ''}`}
          style={{ width: `${pct}%` }}
          aria-hidden="true"
        />
      </span>
      <span className={styles.durLabel}>{dur}</span>
    </div>
  )
}

export function GoTestOverlap() {
  return (
    <FigureShell
      num="03"
      kind="Example"
      title="Two tests start together"
      caption="Here B finishes at the one-second mark in both runs."
      description="First timeline: tests A and B each wait one second in parallel. Their waits add to two seconds but the wall clock is one second. Second timeline: A waits only 0.2 seconds while B still waits one second, and the wall clock is still one second because B finishes last."
    >
      <div className={styles.scenarios}>
        <section className={styles.scenario} aria-label="Both tests wait one second">
          <div className={styles.scenarioHead}>Before · Both wait a second</div>
          <div className={styles.plot}>
            <Lane label="A" pct={100} dur="1s" />
            <Lane label="B" pct={100} dur="1s" />
            <div className={styles.lane}>
              <span className={styles.laneLabel}>Wall</span>
              <span className={styles.track}>
                <span className={styles.wallBar} aria-hidden="true" />
              </span>
              <span className={styles.durLabel}>1s</span>
            </div>
            <div className={styles.axis} aria-hidden="true">
              <span className={styles.axisStart}>0</span>
              <span className={styles.axisMid}>0.5s</span>
              <span className={styles.axisEnd}>1s</span>
            </div>
          </div>
          <p className={styles.sumLine}>
            Sum of waits: 1s + 1s = <strong>2s</strong> · Wall clock: <strong>1s</strong>
          </p>
        </section>

        <section className={styles.scenario} aria-label="Test A shortened to 0.2 seconds">
          <div className={styles.scenarioHead}>After · Only A finishes sooner</div>
          <div className={styles.plot}>
            <Lane label="A" pct={20} dur="0.2s" short />
            <Lane label="B" pct={100} dur="1s" />
            <div className={styles.lane}>
              <span className={styles.laneLabel}>Wall</span>
              <span className={styles.track}>
                <span className={styles.wallBar} aria-hidden="true" />
              </span>
              <span className={styles.durLabel}>1s</span>
            </div>
            <div className={styles.axis} aria-hidden="true">
              <span className={styles.axisStart}>0</span>

              <span className={styles.axisMid}>0.5s</span>
              <span className={styles.axisEnd}>1s</span>
            </div>
          </div>
          <p className={styles.sumLine}>
            Sum of waits: 0.2s + 1s = <strong>1.2s</strong> · Wall clock: <strong>still 1s</strong>{' '}
            (B finishes last)
          </p>
        </section>
      </div>
    </FigureShell>
  )
}

/* ---------------- FIG. 05 — one warm pair, in execution order ---------------- */

// Cumulative centiseconds from /static/internal-runs-timings.csv, sorted by ordinal.
// Keep the small numeric series inline so the figure needs no client-side fetch.
const cumulative = [
  84, 129, 146, 150, 152, 149, 147, 142, 134, 132, 132, 132, 132, 132, 132, 132, 125, 67, 72, 57,
  -9, 39, 50, 314, 497, 623, 859, 937, 956, 956, 1004, 1004, 1027, 1027, 1029, -294, -293, -293,
  -290, -281, -240, -238, -235, -232, -197, -219, -230, -227, -222, -231, -250, -268, -285, -299,
  -304, -306, -299, -139, -167, -167, -169, -169, -162, -158, -153, -149, -149, -139, -133, -110,
  -98, -133, -114, -111, -131, -128, -128, -128, -143, -146, -146, -147, -147, -147, -147, -147,
  -147, -147, -147, -147, -147,
]

const x = (test: number) => `${((test - 1) / 90) * 100}%`
const y = (centiseconds: number) => ((1200 - centiseconds) * 16) / 100
const level = (test: number) => y(cumulative[test - 1])
const seconds = (test: number) => {
  const value = cumulative[test - 1]
  return `${value < 0 ? '−' : '+'}${(Math.abs(value) / 100).toFixed(2)}s`
}

// Step only when a test finishes. Stretch the time series horizontally, keeping
// text, strokes and point sizes independent of the available column width.
function steps(first: number, last: number) {
  let path = `M${first} ${level(first)}`
  for (let test = first + 1; test <= last; test++) path += ` H${test} V${level(test)}`
  return path
}

export function GoTestCumulative() {
  const uid = useId()
  return (
    <FigureShell
      num="05"
      kind="Execution order"
      title="Time lost and gained in internal/runs"
      caption="One warm pair with -race. Each step adds the new time for one top-level test and subtracts the old one. The 91 times add up to 76.15s before and 74.68s after."
      description="The horizontal axis follows the order of the 91 tests. Positive seconds mean the new code is behind. Negative seconds mean it is ahead."
    >
      <div className={styles.key} aria-hidden="true">
        <span>Cumulative difference in seconds</span>
        <span>+ behind · − ahead</span>
      </div>
      <div className={styles.chart}>
        <svg
          width="100%"
          height="310"
          role="img"
          aria-labelledby={`${uid}-plot`}
          aria-describedby={`${uid}-detail`}
        >
          <title id={`${uid}-plot`}>
            Cumulative test time, final candidate minus repeat baseline
          </title>
          <desc id={`${uid}-detail`}>
            The new code was 0.50 seconds behind after test 23 and 8.59 seconds behind after test
            27. It was 10.29 seconds behind after test 35, 2.94 seconds ahead after rollover at 36,
            and 1.47 seconds ahead after test 91.
          </desc>
          {[10, 5, 0, -5].map((tick) => (
            <g key={tick} transform={`translate(0 ${y(tick * 100)})`}>
              <line x2="100%" className={tick === 0 ? styles.zero : styles.gridLine} />
              <text x="-9" y="4" textAnchor="end">
                {tick > 0 ? '+' : tick < 0 ? '−' : ''}
                {Math.abs(tick)}
              </text>
            </g>
          ))}
          <svg
            width="100%"
            height="272"
            viewBox="1 0 90 272"
            preserveAspectRatio="none"
            overflow="visible"
          >
            <rect x="23.5" width="4" height="272" fill="currentColor" opacity="0.08" />
            <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d={steps(1, 91)} vectorEffect="non-scaling-stroke" />
              <g className={styles.highlight} strokeWidth="3">
                <path d={steps(23, 27)} vectorEffect="non-scaling-stroke" />
                <path d={steps(35, 36)} vectorEffect="non-scaling-stroke" />
              </g>
            </g>
          </svg>
          <g className={styles.mark}>
            {[23, 27, 35, 36, 91].map((test) => (
              <circle key={test} cx={x(test)} cy={level(test)} r="4" />
            ))}
          </g>
          <g className={styles.notes}>
            <text x={x(24)} dx="-8" y="91" textAnchor="end">
              24–27
            </text>
            <text x={x(24)} dx="-8" y="108" textAnchor="end">
              added
            </text>
            <text x={x(24)} dx="-8" y="125" textAnchor="end">
              8.09s
            </text>
            <text x={x(35)} dx="12" y={level(35) + 4}>
              35 · {seconds(35)}
            </text>
            <text x={x(36)} dx="10" y="115">
              36 · Rollover
            </text>
            <text x={x(36)} dx="10" y="133">
              saved 13.23s
            </text>
            <text x={x(36)} dx="-9" y={level(36) + 4} textAnchor="end">
              {seconds(36)}
            </text>
            <text x={x(91)} y={level(91) + 24} textAnchor="end">
              <tspan className={styles.endIndex}>91 · </tspan>
              {seconds(91)}
            </text>
          </g>
          {[1, 24, 36, 60, 91].map((test) => (
            <g key={test}>
              <line x1={x(test)} x2={x(test)} y1="272" y2="277" stroke="currentColor" />
              <text x={x(test)} y="294" textAnchor="middle">
                {test}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className={styles.axisTitle} aria-hidden="true">
        Test number in execution order
      </div>
    </FigureShell>
  )
}

/* ---------------- FIG. 06 — nested concurrency scopes ---------------- */

function Invocation({ n }: { n: number }) {
  return (
    <section className={styles.invocation} aria-label={`Terminal ${n}`}>
      <div className={styles.invHead}>
        Terminal {n}
        <br />
        <code>go test</code>
      </div>
      <ul className={styles.scopeList}>
        <li>
          <div className={styles.scopeItem}>
            <code>-p</code> builds and packages
          </div>
          <ul className={styles.scopeListInner}>
            <li>
              <div className={styles.scopeItem}>
                <strong>Package binary</strong>
              </div>
              <ul className={styles.scopeListInner}>
                <li className={styles.scopeItem}>
                  <code>-parallel</code> parallel tests
                </li>
                <li className={styles.scopeItem}>
                  <code>GOMAXPROCS</code> threads running Go code
                </li>
                <li className={`${styles.scopeItem} ${styles.gitStep}`}>Git child process</li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
    </section>
  )
}

export function GoTestConcurrency() {
  return (
    <FigureShell
      num="06"
      kind="Concurrency"
      title="Two terminals, one laptop"
      caption="Each command gets its own limits. Git started by a test doesn’t take another -p slot."
      description="Diagram: two terminal trees side by side. Each tree shows -p covering builds and packages, a package binary holding -parallel parallel tests and GOMAXPROCS as threads running Go code, and a Git child launched by a test outside the -p limit. Both trees converge on one shared CPU, memory and storage pool."
    >
      <div className={styles.invocations}>
        <Invocation n={1} />
        <Invocation n={2} />
      </div>
      <div className={styles.converge} aria-hidden="true" />
      <div className={styles.pool}>
        <div className={styles.poolTitle}>One machine</div>
        <ul className={styles.poolList}>
          <li>CPU</li>
          <li>memory</li>
          <li>storage</li>
        </ul>
      </div>
    </FigureShell>
  )
}
