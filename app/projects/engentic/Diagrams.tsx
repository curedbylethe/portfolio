// Static figures for the Engentic dossier. Commands, fields and file names match v1.0.0.

const ring = [
  { name: 'Issue', code: '#N', note: 'symptom + reason' },
  { name: 'Research', code: 'RESEARCH/<slug>.md', note: 'only when uncertain' },
  { name: 'Plan', code: 'issue-N/STAGE-*.md', note: 'stages, gaps, questions' },
  { name: 'Commits', code: 'one per change', note: 'gate green each time' },
  { name: 'Pull request', code: 'Closes #N', note: 'goal, deviations' },
  { name: 'Review', code: 'REVIEW-<sha>.md', note: 'per reviewed head' },
  { name: 'Follow-ups', code: 'new issues #M', note: 'nothing silently dropped' },
]
const links = [
  'Issues: #N',
  'Research: <slug>',
  'BRANCH',
  'pushed branch',
  'reviewed head',
  'Follow-ups',
  'filed as #M',
]

const W = 980
const H = 560
const CX = W / 2
const CY = H / 2
const RX = 380
const RY = 205
const BW = 168
const BH = 58
const chamfer = (x: number, y: number, w: number, h: number, c = 9) =>
  `${x + c},${y} ${x + w},${y} ${x + w},${y + h - c} ${x + w - c},${y + h} ${x},${y + h} ${x},${y + c}`

const points = ring.map((_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / ring.length
  return { x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) }
})

export function RecordGraph() {
  return (
    <figure className="egn-figure egn-graph">
      <div className="egn-figure-head">
        <span>Fig. 01 / The record</span>
        <span>7 artifacts · 1 log</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-labelledby="egn-graph-title egn-graph-desc"
        className="egn-graph-svg"
      >
        <title id="egn-graph-title">The Engentic record as a linked cycle</title>
        <desc id="egn-graph-desc">
          An issue links to research, research to a plan, the plan to commits, commits to a pull
          request, the pull request to a review, the review to follow-up issues, and those back to
          new issues. A decision log in the center holds the choices made along the way and the task
          each one belongs to.
        </desc>
        <ellipse cx={CX} cy={CY} rx={RX} ry={RY} className="egn-orbit" />
        <ellipse
          cx={CX}
          cy={CY}
          rx={RX * 0.5}
          ry={RY * 0.5}
          className="egn-orbit egn-orbit-inner"
        />
        {points.map((p, i) => (
          <line key={`s${i}`} x1={CX} y1={CY} x2={p.x} y2={p.y} className="egn-spoke" />
        ))}
        {points.map((p, i) => {
          const q = points[(i + 1) % points.length]
          const mx = (p.x + q.x) / 2
          const my = (p.y + q.y) / 2
          // Push the label outward from the center so it clears the spokes.
          const k = 1.12
          return (
            <g key={`e${i}`}>
              <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="egn-edge" />
              <text
                x={CX + (mx - CX) * k}
                y={CY + (my - CY) * k}
                className="egn-edge-label"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {links[i]}
              </text>
            </g>
          )
        })}
        <g>
          <polygon points={chamfer(CX - 104, CY - 40, 208, 80, 12)} className="egn-hub" />
          <text x={CX} y={CY - 12} className="egn-hub-name" textAnchor="middle">
            DECISION LOG
          </text>
          <text x={CX} y={CY + 10} className="egn-hub-code" textAnchor="middle">
            D-1 … D-n · append-only
          </text>
          <text x={CX} y={CY + 26} className="egn-hub-code" textAnchor="middle">
            each entry names its task
          </text>
        </g>
        {points.map((p, i) => (
          <g key={`n${i}`}>
            <polygon points={chamfer(p.x - BW / 2, p.y - BH / 2, BW, BH)} className="egn-node" />
            <text x={p.x - BW / 2 + 10} y={p.y - 9} className="egn-node-index">
              {String(i + 1).padStart(2, '0')}
            </text>
            <text x={p.x - BW / 2 + 32} y={p.y - 7} className="egn-node-name">
              {ring[i].name.toUpperCase()}
            </text>
            <text x={p.x - BW / 2 + 10} y={p.y + 14} className="egn-node-code">
              {ring[i].code}
            </text>
          </g>
        ))}
      </svg>
      <ol className="egn-graph-legend" aria-label="Links in the record">
        {ring.map((node, i) => (
          <li key={node.name}>
            <span className="egn-mono">{String(i + 1).padStart(2, '0')}</span>
            <b>{node.name}</b>
            <span>{node.note}</span>
            <code>
              → {ring[(i + 1) % ring.length].name} via {links[i]}
            </code>
          </li>
        ))}
      </ol>
      <figcaption>
        Red labels are the fields, files or habits that connect one step to the next. The issue,
        pull request and follow-ups live on GitHub or Gitea. The plan, research, decisions and
        reviews are Markdown files in a folder outside the repository.
      </figcaption>
    </figure>
  )
}

const layers = [
  {
    id: 'L1',
    name: 'Agent instructions',
    where: 'contracts/ · skills/ · rules/',
    role: 'Shared contracts define the workflow. Each skill covers one step of it.',
    force: 'Read by the model',
    level: 1,
  },
  {
    id: 'L2',
    name: 'Deterministic CLI',
    where: 'cmd/engentic · internal/',
    role: 'One Go binary checks plans and decisions, reports status and writes records.',
    force: 'Same input, same answer',
    level: 4,
  },
  {
    id: 'L3',
    name: 'Installer + adapters',
    where: 'internal/install · adapters/',
    role: 'Installs into seven coding agents. Dry run by default, private backups, rollback.',
    force: 'Changes only what it owns',
    level: 3,
  },
]

export function Layers() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 02 / Cross-section</span>
        <span>Enforcement · soft ▢ — ■ hard</span>
      </div>
      <ol className="egn-layers">
        {layers.map((l) => (
          <li key={l.id}>
            <span className="egn-layer-id">{l.id}</span>
            <div>
              <b>{l.name}</b>
              <code>{l.where}</code>
            </div>
            <p>{l.role}</p>
            <span className="egn-layer-force">
              <span className="egn-meter" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <i key={n} className={n <= l.level ? 'on' : undefined} />
                ))}
              </span>
              {l.force}
            </span>
          </li>
        ))}
      </ol>
      <div className="egn-outside">
        <span className="egn-mono">Outside Engentic</span>
        <p>
          <b>Stopping a dangerous command or an unreviewed merge.</b> That takes the agent’s own
          permissions, an operating-system sandbox, branch protection and CI. Engentic documents how
          to set them up and enforces none of them.
        </p>
      </div>
      <figcaption>
        A model can misread or skip an instruction, so anything that must hold every time belongs in
        the binary, where a test can pin it. Until v0.8.0 there was a fourth layer, a hook that
        tried to catch dangerous commands. Decision E-03 explains why I removed it.
      </figcaption>
    </figure>
  )
}

const stations = [
  ['Intake', 'engentic-issue', 'Symptom, reason, acceptance criteria.', 'instruction'],
  ['Research', 'engentic-research', 'Sources pinned to a revision.', 'instruction'],
  ['Plan', 'engentic-plan', 'Stages, gaps and open questions as files.', 'instruction'],
  ['Check', 'validate check-plan', 'A malformed plan stops here.', 'code'],
  ['Build', 'engentic-implement', 'One commit per coherent change.', 'instruction'],
  ['Review', 'engentic-review', 'A fresh context reads one exact commit.', 'instruction'],
  ['Merge', 'a person', 'No skill is allowed to do it.', 'person'],
] as const
const heldBy = { instruction: 'By instruction', code: 'By code', person: 'By a person' }

export function Lifecycle() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 03 / Mission sequence</span>
        <span>Entry: “Engineer #N”</span>
      </div>
      <ol className="egn-sequence">
        {stations.map(([name, cmd, note, by], i) => (
          <li key={name} className={i === 1 ? 'is-optional' : i === 6 ? 'is-human' : undefined}>
            <span className="egn-mono">T+{String(i).padStart(2, '0')}</span>
            <b>{name}</b>
            <code>{cmd}</code>
            <p>{note}</p>
            <span className={`egn-by is-${by}`}>{heldBy[by]}</span>
          </li>
        ))}
      </ol>
      <div className="egn-sequence-lanes">
        <p>
          <span className="egn-tag">Fast lane</span> <code>engentic-patch</code> takes small,
          bounded work with one scope note and one pull request. If the scope grows, the task moves
          to <b>Plan</b>.
        </p>
        <p>
          <span className="egn-tag egn-tag-signal">Ask first</span> A new dependency, an outside
          service, a license or security obligation, or an irreversible action needs a person’s
          approval. Reversible choices go ahead and are logged.
        </p>
      </div>
      <figcaption>
        Most of this sequence is instruction, and an agent can fail to follow it. The review runs
        before the pull request when the agent can start a fresh context. When it cannot, the pull
        request says that it still awaits review. The rule against merging is also an instruction,
        so protect the branch as well.
      </figcaption>
    </figure>
  )
}

const chain = [
  ['Task files', 'README · STAGE-* · DECISIONS', 'Markdown beside the plan. The source.'],
  ['Status', 'engentic status', 'Compares the files with the checkout.'],
  ['Review', 'REVIEW-<sha>.md', 'Findings about one exact commit.'],
  ['Record', 'engentic record', 'One private page made from the files.'],
  ['Share', 'the author', 'Reads all of it, then decides.'],
] as const

export function RecordChain() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 04 / From files to a page</span>
        <span>Offline until the last step</span>
      </div>
      <ol className="egn-sequence egn-sequence-chain">
        {chain.map(([name, cmd, note], i) => (
          <li key={name} className={i === 4 ? 'is-human' : undefined}>
            <span className="egn-mono">{String(i + 1).padStart(2, '0')}</span>
            <b>{name}</b>
            <code>{cmd}</code>
            <p>{note}</p>
          </li>
        ))}
      </ol>
    </figure>
  )
}

// Blocking findings per review round of #239, from the published record.
const rounds = [
  ['a7207bf', 6],
  ['0871c5b', 2],
  ['ab57365', 1],
  ['263f454', 7],
  ['2261e37', 4],
  ['fa41194', 1],
  ['a50ad0b', 0],
] as const

export function ReviewRounds() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Blocking findings by review round</span>
        <span>Issue #239 · December 25, 2026</span>
      </div>
      <ol className="egn-rounds">
        {rounds.map(([sha, n], i) => (
          <li key={sha} className={i === 3 ? 'is-mine' : undefined}>
            <span className="egn-rounds-bar">
              <b>{n}</b>
              <i style={{ height: `${n * 14}px` }} aria-hidden="true" />
            </span>
            <span className="egn-mono">
              <span className="sr-only">Round </span>
              {i + 1}
            </span>
            <code>{sha}</code>
          </li>
        ))}
      </ol>
      <figcaption>
        Round 4 first reported no blocking findings. The seven shown are the ones I found by opening
        the page.
      </figcaption>
    </figure>
  )
}

export function Arms() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 05 / Test rig</span>
        <span>Preregistered before spend</span>
      </div>
      <div className="egn-rig">
        <ul className="egn-rig-arms" aria-label="Arms">
          <li>
            <b>A</b>No Engentic
          </li>
          <li>
            <b>B</b>An earlier Engentic
          </li>
          <li>
            <b>C</b>Engentic v0.5.2
          </li>
        </ul>
        <div className="egn-rig-held">
          <span className="egn-mono">Held constant</span>
          <p>Task and prompt · Codex CLI 0.177.1 · model and effort · sandbox · scorer</p>
          <span className="egn-mono">Varies</span>
          <p>Only what Engentic installs</p>
        </div>
        <div className="egn-rig-out">
          <span className="egn-mono">Scored by</span>
          <p>
            Deterministic scripts and a browser checker, with a blind review beside them. Agent code
            runs sandboxed, offline.
          </p>
          <span className="egn-mono">Runs</span>
          <p>Three per arm. The decision rule is written down before any money is spent.</p>
        </div>
      </div>
    </figure>
  )
}
