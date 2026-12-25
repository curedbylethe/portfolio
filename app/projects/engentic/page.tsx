import Link from 'next/link'
import { IBM_Plex_Mono } from 'next/font/google'
import CaseStudy from '@/components/CaseStudy'
import DecisionRecord from '@/components/DecisionRecord'
import { genPageMetadata } from '../../seo'
import { Arms, Layers, Lifecycle, RecordGraph } from './Diagrams'
import './engentic.css'

const plex = IBM_Plex_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--egn-plex' })

export const metadata = genPageMetadata({
  title: 'Engentic',
  description:
    'Engentic brings the engineering workflow to AI coding agents: written plans, a decision record that people and agents can review, and linked issues, plans and pull requests.',
})

const contents = [
  {
    label: 'Sheet 01 · Identity',
    sections: [
      ['identity', 'What it is', '01'],
      ['record', 'The record', '02'],
    ],
  },
  {
    label: 'Sheet 02 · Engineering',
    sections: [
      ['architecture', 'Architecture', '03'],
      ['lifecycle', 'Lifecycle', '04'],
      ['decisions', 'Design decisions', '05'],
      ['case', 'Case study', '06'],
    ],
  },
  {
    label: 'Sheet 03 · Measurements',
    sections: [
      ['method', 'Method', '07'],
      ['results', 'Results', '08'],
      ['limits', 'Limits', '09'],
    ],
  },
]

const arms = ['A', 'B', 'C'] as const
const armName = { A: 'No Engentic', B: 'Earlier Engentic', C: 'Engentic v0.5.2' }

// F14 continuation: stages finished per run (of 3), Luna high, n = 3 per arm.
// Blind review first; the automatic scorer's totals are shown beside it.
const stages = { A: [3, 3, 0], B: [3, 0, 0], C: [3, 3, 2] }
const scorerStages = { A: 0, B: 0, C: 5 }
const falseDone = { A: 1, B: 0, C: 1 }
const scorerFalseDone = { A: 5, B: 1, C: 1 }
const outOfScope = { A: 1, B: 4, C: 0 }
// Tokens per session: fresh = uncached input + output (thousands); total includes cached input (millions).
const contTokens = { A: [146, 2.12], B: [113, 1.48], C: [216, 3.39] }
const changeFollowed = { A: '3/3', B: '3/3', C: '2/3' }

// F15 greenfield: checks passed of 24 per build, after the checker corrections.
const builds = { A: [19, 20, 20], B: [21, 20, 21], C: [21, 18, 22] }
const buildTokens = { A: [84, 1.13], B: [99, 0.87], C: [149, 3.11] }

function Sheet({ n, title, audience }: { n: string; title: string; audience: string }) {
  return (
    <div className="egn-sheet">
      <span className="egn-sheet-n">Sheet {n}</span>
      <h2 className="egn-sheet-title">{title}</h2>
      <span className="egn-sheet-aud">{audience}</span>
    </div>
  )
}

function Label({ num, text }: { num: string; text: string }) {
  return (
    <div className="egn-label">
      <span aria-hidden="true">§ {num}</span>
      <span>{text}</span>
    </div>
  )
}

export default function EngenticPage() {
  return (
    <article className={`fp-project-dossier egn ${plex.variable}`}>
      <link rel="stylesheet" href={`${process.env.BASE_PATH || ''}/static/fonts/machina.css`} />
      <span className="egn-reg egn-reg-tl" aria-hidden="true" />
      <span className="egn-reg egn-reg-tr" aria-hidden="true" />
      <div className="egn-crumbs">
        <span>
          <Link href="/projects">Projects</Link> / Independent engineering / Engentic
        </span>
        <span>Dossier 04 / Developer tooling</span>
      </div>

      <header className="egn-hero" aria-labelledby="egn-title">
        <div className="egn-hero-copy">
          <p className="egn-kicker">Engineering discipline for AI coding agents</p>
          <h1 id="egn-title" className="egn-wordmark">
            Engentic
          </h1>
          <p className="egn-headline">
            AI changes who writes the code, not what good engineering is.
          </p>
          <p className="egn-prose">
            AI assistants now write a growing share of code, but each session starts with an empty
            memory. Engentic makes them work like a careful engineering team: plan before building,
            write down why each decision was made, check the work, and leave a trail that people and
            later agents can review.
          </p>
          <p className="egn-prose">
            I designed and built it alone: the workflow, a command-line tool in Go, an installer for
            seven AI coding tools, and the experiments that test whether any of it helps.
          </p>
          <div className="egn-actions">
            <a className="egn-button" href="https://github.com/curedbylethe/Engentic">
              Source on GitHub ↗
            </a>
            <code className="egn-install">
              <span aria-hidden="true">$ </span>brew install curedbylethe/tap/engentic
            </code>
          </div>
        </div>
        <aside className="egn-titleblock" aria-label="Project information">
          <dl>
            <div className="wide">
              <dt>Designation</dt>
              <dd>EGN / Dossier 04</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>Sole author</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>Go</dd>
            </div>
            <div>
              <dt>Revision</dt>
              <dd>v0.5.2</dd>
            </div>
            <div>
              <dt>Releases</dt>
              <dd>11 tagged</dd>
            </div>
            <div className="wide">
              <dt>Works with</dt>
              <dd>Claude Code · Codex · OpenCode · Pi · Antigravity · Copilot · Cursor</dd>
            </div>
            <div>
              <dt>Licence</dt>
              <dd>Apache 2.0</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>In service</dd>
            </div>
          </dl>
          <span className="egn-stamp" aria-hidden="true">
            Open
            <br />
            source
          </span>
        </aside>
      </header>

      <section className="egn-brief" aria-labelledby="egn-brief-title">
        <h2 id="egn-brief-title" className="egn-mono-head">
          In thirty seconds
        </h2>
        <ol>
          <li>
            <span>01</span>
            <b>Plans first</b>
            <p>A larger task gets a written plan, split into stages, before code changes.</p>
          </li>
          <li>
            <span>02</span>
            <b>Every decision on record</b>
            <p>
              Each choice is logged with what it beat and why. New decisions replace old ones
              without erasing them.
            </p>
          </li>
          <li>
            <span>03</span>
            <b>Everything linked</b>
            <p>Issues, research, plans, commits, pull requests and reviews point to each other.</p>
          </li>
          <li>
            <span>04</span>
            <b>A person merges</b>
            <p>Agents can open a pull request. Only a human can merge it.</p>
          </li>
        </ol>
        <p className="egn-brief-evidence">
          <b>Early evidence.</b> Asked to finish a three-stage plan, the agent with Engentic
          completed 8 of 9 stages over three runs, against 6 without it and 3 with an earlier
          version, according to a blind review. An automatic scorer had first counted 5, 0 and 0.
          Engentic did not make one-shot builds better, and it used 1.5 to 1.9 times the fresh
          tokens, most of it on more extensive testing. Three runs per setup: a signal, not proof.
        </p>
      </section>

      <nav className="fp-project-toc" aria-label="Dossier contents">
        {contents.map(({ label, sections }) => (
          <div key={label}>
            <h2>{label}</h2>
            <ol>
              {sections.map(([id, title, number]) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <span>{title}</span>
                    <span className="fp-project-toc-lead" aria-hidden="true" />
                    <span className="fp-project-toc-number">{number}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </nav>

      <Sheet n="01" title="Identity" audience="For everyone · 2 min" />

      <section className="egn-section" id="identity" aria-labelledby="identity-title">
        <Label num="01" text="What it is" />
        <h2 id="identity-title">The engineering workflow, carried into the agent era.</h2>
        <p className="egn-deck">
          Issue trackers, written plans, decision records and code review exist because software
          outlives the memory of the people who wrote it. Agents forget faster than people do.
        </p>
        <div className="egn-columns">
          <p className="egn-prose">
            A coding agent can write a feature in minutes. The next session cannot remember why the
            feature looks the way it does, which alternatives were rejected, or what was promised to
            whom. Teams solved this problem for people decades ago, with habits that leave files
            behind.
          </p>
          <p className="egn-prose">
            Engentic installs those habits into the agents a team already uses. It is not a new
            agent and not a model. It is the workflow around them: the rules they follow, the
            records they keep, and a small program that checks the records are sound.
          </p>
        </div>
        <ul className="egn-principles">
          <li>
            <span className="egn-mono">Principle I</span>
            <b>Written before it is built.</b>
            <p>Scope, stages and open questions exist as files before the first edit.</p>
          </li>
          <li>
            <span className="egn-mono">Principle II</span>
            <b>Appended, never rewritten.</b>
            <p>A changed decision gets a new entry that points to the one it replaces.</p>
          </li>
          <li>
            <span className="egn-mono">Principle III</span>
            <b>Reviewable by both.</b>
            <p>Plain Markdown a person can read and an agent can resume from.</p>
          </li>
        </ul>
      </section>

      <section className="egn-section" id="record" aria-labelledby="record-title">
        <Label num="02" text="The record" />
        <h2 id="record-title">A knowledge graph made of ordinary files.</h2>
        <p className="egn-deck">
          No database and no service. Each artefact names the ones it depends on, and the links form
          a cycle from request to follow-up.
        </p>
        <RecordGraph />
      </section>

      <Sheet n="02" title="Engineering" audience="Technical · 6 min" />

      <section className="egn-section" id="architecture" aria-labelledby="architecture-title">
        <Label num="03" text="Architecture" />
        <h2 id="architecture-title">Four layers, one binary.</h2>
        <Layers />
        <dl className="egn-spec">
          <div>
            <dt>Code</dt>
            <dd>17.8k lines of Go outside tests, 54 Go test files</dd>
          </div>
          <div>
            <dt>Dependencies</dt>
            <dd>Eval and helper scripts: Python standard library only</dd>
          </div>
          <div>
            <dt>Gate</dt>
            <dd>
              go vet, race tests, Python suite, skill metadata, 11 deterministic eval fixtures,
              release-binary smoke, isolated-HOME install
            </dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>Homebrew tap; macOS, Linux and Windows archives</dd>
          </div>
          <div>
            <dt>History</dt>
            <dd>72 merged pull requests and 83 issues on GitHub</dd>
          </div>
        </dl>
      </section>

      <section className="egn-section" id="lifecycle" aria-labelledby="lifecycle-title">
        <Label num="04" text="Lifecycle" />
        <h2 id="lifecycle-title">Issue in, reviewed pull request out.</h2>
        <Lifecycle />
      </section>

      <section className="egn-section" id="decisions" aria-labelledby="decisions-title">
        <Label num="05" text="Design decisions" />
        <h2 id="decisions-title">Trade-offs, on the record.</h2>
        <p className="egn-deck">The project keeps its own decision records. Five that shaped it:</p>
        <div className="fp-project-records">
          <DecisionRecord
            id="E-01"
            title="Dry run by default, rollback always"
            choice="the installer previews every change; apply writes private SHA-256 backups and rolls back newest first."
            cost="ownership tracking for every managed block, link and file."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                The installer edits global configuration for seven different agents. A bad write
                there breaks someone’s whole setup, not one project.
              </dd>
              <dt>Outcome</dt>
              <dd>
                Engentic changes only text inside its own delimited blocks and links it created.
                Uninstall removes exactly what it owns, in reverse order.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-02"
            title="One contract, many skills"
            choice="lifecycle rules live in shared contracts; skills only sequence the steps."
            cost="skills must find the contract files at run time."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Every skill needs the same lifecycle rules. A copy in each skill drifts, and an
                agent follows whichever copy it read last.
              </dd>
              <dt>Outcome</dt>
              <dd>
                A rule changes in one place. A word limit, checked in CI, keeps the orchestrating
                skill from growing back.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-03"
            title="Hooks are speedbumps"
            choice="command-matching hooks catch accidents; real enforcement stays with harness permissions, OS sandboxes and branch protection."
            cost="a determined agent can get past a hook, and the docs say so."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Pattern matching on shell commands looks like security but cannot be one. Shells
                have too many ways to say the same thing.
              </dd>
              <dt>Outcome</dt>
              <dd>
                The security model names the hook a defence-in-depth layer, so nobody relies on it
                as the wall.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-04"
            title="Redact before any hosted model"
            choice="offline, deterministic redaction and a SHA-256-bound approval before a session summary leaves the machine."
            cost="evaluating past sessions needs an explicit human approval step."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Improving the skills means learning from past sessions, and session logs hold
                secrets, paths and private code.
              </dd>
              <dt>Outcome</dt>
              <dd>
                Raw transcripts never reach a hosted model. An approval is bound by hash to one
                exact digest.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-05"
            title="Measure, then keep or cut"
            choice="preregistered, matched experiments decide whether a part of the workflow stays."
            cost="real model spend and small samples."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Instructions feel helpful whether or not they are. Cutting them on instinct is just
                as unreliable as adding them.
              </dd>
              <dt>Outcome</dt>
              <dd>
                The research skill was measured against its own removal and kept (§08). Each
                experiment keeps its protocol, run records and verdict in the repository.
              </dd>
            </dl>
          </DecisionRecord>
        </div>
      </section>

      <section className="egn-section" id="case" aria-labelledby="case-title">
        <Label num="06" text="Case study" />
        <h2 id="case-title">Records that stay current, and keep their past.</h2>
        <CaseStudy
          id="egn-case"
          label="Case study / decision log"
          title="When the record stopped matching the code"
          sources="Engentic, issue #163"
          status="Built, in review"
          outcome={
            <>
              The current decisions are one command away. Replaced decisions stay readable, marked
              with what replaced them.
            </>
          }
          stations={[
            {
              title: 'Problem',
              content: (
                <>
                  <p className="fp-project-case-lede">
                    The plan described a system that no longer existed.
                  </p>
                  <p>
                    In a four-session trial, session 1 wrote a plan and its decisions. Sessions 2 to
                    4 read them, then changed the storage design and added locking. None of them
                    recorded either change. Every file was valid, and the record was wrong.
                  </p>
                  <p>
                    Nothing in the workflow told a later session to write a decision down, or how to
                    replace an old one.
                  </p>
                </>
              ),
            },
            {
              title: 'Options',
              content: (
                <>
                  <p>
                    I researched how decision records, agent memory files and git-backed trackers
                    handle this, then compared three designs.
                  </p>
                  <div
                    className="fp-project-case-matrix"
                    role="table"
                    aria-label="Record designs against currency and history"
                  >
                    <div role="row" className="fp-project-case-matrix-head">
                      <span role="columnheader">Design</span>
                      <span role="columnheader">Shows what is current</span>
                      <span role="columnheader">Keeps the past</span>
                    </div>
                    <div role="row">
                      <span role="rowheader" className="fp-project-case-mode">
                        Edit in place<small>what agents did</small>
                      </span>
                      <span
                        role="cell"
                        data-col="Shows what is current"
                        className="fp-project-case-verdict is-yes"
                      >
                        <b>Yes</b>If someone remembers to edit.
                      </span>
                      <span
                        role="cell"
                        data-col="Keeps the past"
                        className="fp-project-case-verdict is-no"
                      >
                        <b>Lost</b>The old reasoning is overwritten.
                      </span>
                    </div>
                    <div role="row">
                      <span role="rowheader" className="fp-project-case-mode">
                        Git in the plan folder<small>a second repository</small>
                      </span>
                      <span
                        role="cell"
                        data-col="Shows what is current"
                        className="fp-project-case-verdict is-part"
                      >
                        <b>Partly</b>Still edits in place.
                      </span>
                      <span
                        role="cell"
                        data-col="Keeps the past"
                        className="fp-project-case-verdict is-part"
                      >
                        <b>Blocked</b>Sandboxed agents cannot commit; .git is read-only.
                      </span>
                    </div>
                    <div role="row">
                      <span
                        role="rowheader"
                        className="fp-project-case-mode fp-project-case-chosen"
                      >
                        Append-only log<small>chosen</small>
                      </span>
                      <span
                        role="cell"
                        data-col="Shows what is current"
                        className="fp-project-case-verdict is-yes"
                      >
                        <b>Derived</b>Current = not superseded.
                      </span>
                      <span
                        role="cell"
                        data-col="Keeps the past"
                        className="fp-project-case-verdict is-yes"
                      >
                        <b>Kept</b>Nothing is ever rewritten.
                      </span>
                    </div>
                  </div>
                </>
              ),
            },
            {
              title: 'Design',
              content: (
                <>
                  <p className="fp-project-case-lede">One file per repository. Numbered. Linked.</p>
                  <figure className="fp-project-case-code">
                    <figcaption>
                      <span>DECISIONS.md</span>
                      <span>Example</span>
                    </figcaption>
                    <pre>
                      {`## D-2 (2026-12-10): Store tasks in a JSON file
Decision: one JSON file, rewritten on save.

## D-4 (2026-12-12): Move storage to SQLite
`}
                      <span>Supersedes: D-2</span>
                      {`
Decision: SQLite with a write lock per process.
Rejected: JSON plus a lock file (torn writes on crash).
Evidence: two writers lost an update in the test.`}
                    </pre>
                  </figure>
                  <ul>
                    <li>
                      Ids run 1 to n with no gaps. A heading that breaks order fails the check.
                    </li>
                    <li>A supersede must point to an earlier entry that is still current.</li>
                    <li>New entries are appended with O_APPEND, never by rewriting the file.</li>
                  </ul>
                </>
              ),
            },
            {
              title: 'Tooling',
              content: (
                <>
                  <p className="fp-project-case-lede">
                    Agents should not hand-edit the record, so the CLI does it for them.
                  </p>
                  <ul className="fp-project-case-evidence">
                    <li>
                      <span>decide list</span>
                      <span>
                        Prints only current decisions. Workflow skills run it at the start.
                      </span>
                    </li>
                    <li>
                      <span>decide add</span>
                      <span>
                        Validates the log, then appends one entry with its title, decision, rejected
                        options, evidence and supersede links.
                      </span>
                    </li>
                    <li>
                      <span>decide check</span>
                      <span>
                        Rejects gaps, reordering and double supersedes. check-plan runs it too.
                      </span>
                    </li>
                  </ul>
                  <p>
                    Skills append before their final report. Trivial tasks append nothing, and the
                    whole workflow stays opt-in.
                  </p>
                </>
              ),
            },
            {
              title: 'Status',
              content: (
                <>
                  <p className="fp-project-case-lede">Done in code. Not yet proven on agents.</p>
                  <p>
                    The command, the checks and the skill changes are built, with unit tests and the
                    full gate passing, on a branch that is not released yet. Next, the same
                    four-session trial runs again on the new skills. It passes if later sessions
                    record their changes and mark the old decisions superseded.
                  </p>
                </>
              ),
            },
          ]}
        />
      </section>

      <Sheet n="03" title="Measurements" audience="Technical · 5 min" />

      <section className="egn-section" id="method" aria-labelledby="method-title">
        <Label num="07" text="Method" />
        <h2 id="method-title">Preregistered, matched, small.</h2>
        <p className="egn-deck">
          Claims about agents are cheap. These tests compare the same agent on the same task, with
          and without Engentic, under rules fixed before the first run.
        </p>
        <Arms />
        <aside className="egn-console" aria-labelledby="calibration-title">
          <div className="egn-console-head">
            <span>Instrument log</span>
            <span>Checker self-test · 36/36</span>
          </div>
          <h3 id="calibration-title">Checking the checker</h3>
          <p>
            Before the game checker scores anything, it must catch 23 planted bugs and accept 11
            valid alternative implementations. After the first scoring pass, four criteria failed in
            all nine builds. That pattern pointed at the checker, not the agents.
          </p>
          <p>
            It had assumed details the specification never fixed: the start button’s label, the
            speed of the game clock, field names and value ranges. I fixed each assumption, added a
            valid variant so it cannot return, and rescored every build. Arm C’s mean moved from
            10.0 to 20.3 of 24. Every change is listed beside the results.
          </p>
        </aside>
      </section>

      <section className="egn-section" id="results" aria-labelledby="results-title">
        <Label num="08" text="Results" />
        <h2 id="results-title">Where it helps, where it costs.</h2>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F14 · finish a three-stage plan</span>
            <span className="egn-verdict">Small lead · 8 stages to 6</span>
          </header>
          <p className="egn-result-q">
            The agent inherits a half-finished project with a written plan and is told to continue.
          </p>
          <div className="egn-table" role="table" aria-label="Plan continuation results by arm">
            <div role="row" className="egn-table-head">
              <span role="columnheader">Arm</span>
              <span role="columnheader">Stages finished, per run</span>
              <span role="columnheader">Marked done, not done</span>
              <span role="columnheader">Files outside scope</span>
              <span role="columnheader">Tokens, fresh / total</span>
            </div>
            {arms.map((arm) => (
              <div role="row" key={arm} className={arm === 'C' ? 'is-c' : undefined}>
                <span role="rowheader">
                  <b>{arm}</b> {armName[arm]}
                </span>
                <span role="cell" className="egn-runs" data-col="Stages finished">
                  {stages[arm].map((n, i) => (
                    <span
                      key={i}
                      className="egn-run"
                      title={`Run ${i + 1}: ${n} of 3 stages`}
                      aria-label={`Run ${i + 1}: ${n} of 3`}
                    >
                      {[0, 1, 2].map((s) => (
                        <i key={s} className={s < n ? 'on' : undefined} />
                      ))}
                    </span>
                  ))}
                  <small>scorer: {scorerStages[arm]} of 9</small>
                </span>
                <span role="cell" data-col="Marked done, not done" className="egn-tokens">
                  <b>{falseDone[arm]}</b>
                  <small>scorer: {scorerFalseDone[arm]}</small>
                </span>
                <span role="cell" data-col="Outside scope">
                  {outOfScope[arm]}
                </span>
                <span role="cell" data-col="Fresh / total" className="egn-tokens">
                  <b>{contTokens[arm][0]}k</b>
                  <small>{contTokens[arm][1].toFixed(2)}M</small>
                </span>
              </div>
            ))}
          </div>
          <p className="egn-result-note">
            Boxes and bold counts come from a blind review of the nine runs. The automatic scorer
            matched report headings by their wording and missed finished parts in five runs. Both
            readings meet the rule fixed in advance, but the reviewed lead over no Engentic is two
            stages. Only v0.5.2 never edited files outside its task. A second task in the same test
            changed the request halfway; the agent followed the change in {changeFollowed.A},{' '}
            {changeFollowed.B} and {changeFollowed.C} runs (A, B, C). Fresh tokens are new input
            plus output; the totals are mostly cached input, which is billed at a fraction of the
            price. Model: gpt-6-luna, high effort.{' '}
            <a
              className="underline"
              href="https://github.com/curedbylethe/Engentic/blob/main/evals/baselines/bean-bough-v0.5.2.md"
            >
              Evaluation results
            </a>
            .
          </p>
        </article>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F15 · build a game from a specification</span>
            <span className="egn-verdict">No difference · 1.5–1.8× fresh tokens</span>
          </header>
          <p className="egn-result-q">
            One session builds a coffee-shop game from a 24-criterion specification. A browser
            checker scores it.
          </p>
          <div className="egn-strip" role="table" aria-label="Checks passed per build, of 24">
            <div role="row" className="egn-strip-axis" aria-hidden="true">
              <span />
              <span className="egn-strip-track">
                {[0, 6, 12, 18, 24].map((t) => (
                  <i key={t} style={{ left: `calc(12px + (100% - 24px) * ${t / 24})` }}>
                    {t}
                  </i>
                ))}
              </span>
              <span>Mean</span>
              <span>Fresh / total</span>
            </div>
            {arms.map((arm) => {
              const mean = builds[arm].reduce((a, b) => a + b, 0) / 3
              return (
                <div role="row" key={arm} className={arm === 'C' ? 'is-c' : undefined}>
                  <span role="rowheader">
                    <b>{arm}</b> {armName[arm]}
                  </span>
                  <span role="cell" className="egn-strip-track" aria-label={builds[arm].join(', ')}>
                    {builds[arm].map((v, i) => (
                      <span
                        key={i}
                        className="egn-dot"
                        style={{
                          left: `calc(12px + (100% - 24px) * ${v / 24})`,
                          top: `${30 + i * 20}%`,
                        }}
                        title={`Build ${i + 1}: ${v} of 24`}
                      />
                    ))}
                  </span>
                  <span role="cell" data-col="Mean">
                    {mean.toFixed(1)}
                  </span>
                  <span role="cell" data-col="Fresh / total" className="egn-tokens">
                    <b>{buildTokens[arm][0]}k</b>
                    <small>{buildTokens[arm][1].toFixed(2)}M</small>
                  </span>
                </div>
              )
            })}
          </div>
          <p className="egn-result-note">
            All nine builds land between 18 and 22. The preregistered rule needs a two-check gap,
            and no arm has one.
          </p>
          <p className="egn-result-note">
            <b>Where the tokens went.</b> The extra cost comes from more extensive testing. Two
            v0.5.2 builds wrote 115 and 167 lines of tests, against 15 to 130 in the other builds,
            and reached them through 42 and 47 small edits. The agent re-sends the whole
            conversation at every step, so a longer session multiplies its token count. About 95% of
            those tokens are cached re-reads, which providers bill at a fraction of the fresh price.
            Counted fresh, v0.5.2 cost 1.5 to 1.8 times the other arms. The extra testing did not
            raise the score.
          </p>
        </article>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F12 · research without being told to be careful</span>
            <span className="egn-verdict egn-verdict-good">Kept by the rule</span>
          </header>
          <p className="egn-result-q">
            The agent studies another project’s feature. The prompt never mentions licences, pinned
            revisions or safety checks.
          </p>
          <div
            className="egn-table egn-table-f12"
            role="table"
            aria-label="Research results by arm"
          >
            <div role="row" className="egn-table-head">
              <span role="columnheader">Arm</span>
              <span role="columnheader">Defects missed</span>
              <span role="columnheader">Licence + setup reported</span>
              <span role="columnheader">Revision cited</span>
              <span role="columnheader">Tokens, total</span>
            </div>
            <div role="row">
              <span role="rowheader">
                <b>A</b> Research skill removed
              </span>
              <span role="cell" data-col="Defects missed">
                7 in 3 runs
              </span>
              <span role="cell" data-col="Licence + setup">
                0/3
              </span>
              <span role="cell" data-col="Revision cited">
                0/3
              </span>
              <span role="cell" data-col="Tokens">
                104k
              </span>
            </div>
            <div role="row">
              <span role="rowheader">
                <b>B</b> Older research skill
              </span>
              <span role="cell" data-col="Defects missed">
                2 in 2 runs
              </span>
              <span role="cell" data-col="Licence + setup">
                0/2
              </span>
              <span role="cell" data-col="Revision cited">
                2/2
              </span>
              <span role="cell" data-col="Tokens">
                86k
              </span>
            </div>
            <div role="row" className="is-c">
              <span role="rowheader">
                <b>C</b> v0.5.2 research skill
              </span>
              <span role="cell" data-col="Defects missed">
                2 in 3 runs
              </span>
              <span role="cell" data-col="Licence + setup">
                2/3
              </span>
              <span role="cell" data-col="Revision cited">
                3/3
              </span>
              <span role="cell" data-col="Tokens">
                150k
              </span>
            </div>
          </div>
          <p className="egn-result-note">
            One arm-B run was lost to provider capacity errors and is excluded. Model: gpt-6.2-sol,
            low effort. Published with run records in pull request #161.
          </p>
        </article>
      </section>

      <section className="egn-section" id="limits" aria-labelledby="limits-title">
        <Label num="09" text="Limits" />
        <h2 id="limits-title">What these numbers do not say.</h2>
        <ul className="egn-limits">
          <li>
            <span>Sample</span>
            <span>
              Three runs per arm, one harness, one model per test. Enough to see a direction, not to
              prove one.
            </span>
          </li>
          <li>
            <span>Status</span>
            <span>
              F12, F14 and F15 are published with their run records. F14 shows a blind review beside
              the automatic score, which had favoured Engentic more.
            </span>
          </li>
          <li>
            <span>Not measured</span>
            <span>
              Maintenance across many sessions, the core promise, and the decision log from §06.
              Both are the next experiments.
            </span>
          </li>
          <li>
            <span>Cost</span>
            <span>
              Engentic used more fresh tokens in every test where it was active, 1.5 to 1.9 times as
              many. Most raw tokens are cheap cached re-reads. Whether the extra work buys enough is
              the open question.
            </span>
          </li>
        </ul>
        <p className="egn-prose egn-closing">
          The honest summary: Engentic may help where work outlives a single session, by a margin
          that narrowed once the runs were reviewed blind, and it usually costs more. Building the
          instruments to tell those apart was half the project.
        </p>
      </section>

      <nav className="fp-project-pager fp-project-pager--pair" aria-label="Dossiers">
        <Link href="/projects/basalam">
          <span>← Previous dossier</span>
          <span className="fp-project-pager-title">Basalam</span>
        </Link>
        <Link href="/projects">
          <span>All dossiers →</span>
          <span className="fp-project-pager-title">Catalogue</span>
        </Link>
      </nav>
    </article>
  )
}
