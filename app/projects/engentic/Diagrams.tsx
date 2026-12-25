// Static figures for the Engentic dossier. Every label is a real field or command Engentic writes or runs.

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
        <span>7 artefacts · 1 log</span>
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
          new issues. A decision log in the centre is read first and appended last by every step.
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
          // Push the label outward from the centre so it clears the spokes.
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
            read first · appended last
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
        Each artefact names the one before it, so the trail walks both ways: from a line of code to
        the decision behind it, or from an issue to everything it caused. Labels are the actual
        fields Engentic writes.
      </figcaption>
    </figure>
  )
}

const layers = [
  {
    id: 'L1',
    name: 'Agent instructions',
    where: 'contracts/ · skills/ · rules/',
    role: 'Shared contracts define the lifecycle; 13 skills only sequence it.',
    force: 'Read by the model',
    level: 1,
  },
  {
    id: 'L2',
    name: 'Deterministic CLI',
    where: 'cmd/engentic · internal/',
    role: 'One Go binary: validate, init, audit, session, review dispatch, repo-map.',
    force: 'Same input, same verdict',
    level: 4,
  },
  {
    id: 'L3',
    name: 'Installer + adapters',
    where: 'internal/install · adapters/',
    role: 'Seven coding agents. Dry run by default, SHA-256 backups, newest-first rollback.',
    force: 'Owns only its own files',
    level: 3,
  },
  {
    id: 'L4',
    name: 'Guardrail hooks',
    where: 'hooks/ · optional',
    role: 'Pre-tool hooks stop accidental irreversible commands.',
    force: 'Speedbump, not a boundary',
    level: 2,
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
      <figcaption>
        Instructions persuade; the binary decides. Anything that must hold every time moves down a
        layer into code that a test can pin.
      </figcaption>
    </figure>
  )
}

const stations = [
  ['Intake', '/file-issue', 'Symptom, reason, user story, priority.'],
  ['Research', '/research-feature', 'Only on real uncertainty. Pinned to a revision.'],
  ['Plan', '/plan-from-issue', 'Stages, gaps and open questions as files.'],
  ['Check', 'validate check-plan', 'Deterministic. A broken plan stops here.'],
  ['Build', '/implement-from-plan', 'Waves of stages. One commit per change, gate green.'],
  ['Review', '/review-plan', 'Fresh context. At most two fix rounds.'],
  ['Merge', 'a person', 'Never automated.'],
] as const

export function Lifecycle() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 03 / Mission sequence</span>
        <span>Entry: “Engineer #N”</span>
      </div>
      <ol className="egn-sequence">
        {stations.map(([name, cmd, note], i) => (
          <li key={name} className={i === 1 ? 'is-optional' : i === 6 ? 'is-human' : undefined}>
            <span className="egn-mono">T+{String(i).padStart(2, '0')}</span>
            <b>{name}</b>
            <code>{cmd}</code>
            <p>{note}</p>
          </li>
        ))}
      </ol>
      <div className="egn-sequence-lanes">
        <p>
          <span className="egn-tag">Fast lane</span> <code>/quick-task</code> takes work whose files
          can all be named before editing: one scope note, one pass, one pull request. If scope
          grows, it escalates to <b>Plan</b>.
        </p>
        <p>
          <span className="egn-tag egn-tag-signal">Hard stop</span> Security, migrations, public
          contracts and irreversible actions stop and ask a person, whatever the plan says.
        </p>
      </div>
      <figcaption>
        One sentence starts the whole sequence. Each station leaves a file that the next one reads,
        so a later session can resume at the right station.
      </figcaption>
    </figure>
  )
}

export function Arms() {
  return (
    <figure className="egn-figure">
      <div className="egn-figure-head">
        <span>Fig. 04 / Test rig</span>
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
          <p>3 per arm. The decision rule is written down before any money is spent.</p>
        </div>
      </div>
    </figure>
  )
}
