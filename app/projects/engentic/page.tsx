import Link from 'next/link'
import { IBM_Plex_Mono } from 'next/font/google'
import CaseStudy from '@/components/CaseStudy'
import DecisionRecord from '@/components/DecisionRecord'
import Image from '@/components/Image'
import { genPageMetadata } from '../../seo'
import { Arms, Layers, Lifecycle, RecordChain, RecordGraph, ReviewRounds } from './Diagrams'
import './engentic.css'

const plex = IBM_Plex_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--egn-plex' })

export const metadata = genPageMetadata({
  title: 'Engentic: engineering records for coding agents',
  description:
    'Engentic is an open-source workflow and Go CLI that keeps the plans, decisions and reviews behind a coding agent’s work readable after its session ends.',
})

const repo = 'https://github.com/curedbylethe/Engentic'
const v1 = `${repo}/blob/v1.0.0`
const exampleRecord = `${process.env.BASE_PATH || ''}/static/engentic-issue-239.eng.html`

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
      ['status', 'Task status', '05'],
      ['portable', 'Portable record', '06'],
      ['decisions', 'Design decisions', '07'],
      ['case', 'Case study', '08'],
    ],
  },
  {
    label: 'Sheet 03 · Measurements',
    sections: [
      ['method', 'Method', '09'],
      ['results', 'Results', '10'],
      ['limits', 'Limits', '11'],
    ],
  },
]

// Real output of v1.0.0 for issue #226 at commit 6ee50c9. The caption lists what is left out.
const statusOutput = `Checkout      refactor/retire-safety-hook
HEAD          6ee50c9 (clean)
Task          curedbylethe/engentic#226 (plan)
Task branch   refactor/retire-safety-hook (matches checkout)
Plan          valid
Review        REVIEW-6169780.md (5 reports, 1 commit since review), remediation recorded
Blocking      1 blocking at the reviewed commit
Criteria      not recorded
Since review  6 changed files: ...`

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
// Defects the build's own tests did not catch, total over three builds, blind review.
const missedDefects = { A: 14, B: 17, C: 12 }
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
        <span>Dossier 02 / Developer tooling</span>
      </div>

      <header className="egn-hero" aria-labelledby="egn-title">
        <div className="egn-hero-copy">
          <p className="egn-kicker">A workflow and Go CLI for coding agents</p>
          <h1 id="egn-title" className="egn-wordmark">
            Engentic
          </h1>
          <p className="egn-headline">
            Keeps a coding agent’s work readable after its session is gone.
          </p>
          <p className="egn-prose">
            A coding agent can finish a feature in one session and leave little behind except a
            diff. Whoever opens the branch next cannot tell what was planned, which options were
            rejected, or whether anyone reviewed the last fix. Engentic has the agent write those
            things down as ordinary files while it works, and gives people and later agents commands
            to read them back.
          </p>
          <p className="egn-prose">
            I designed Engentic and maintain it alone: the workflow, a command-line tool in Go, an
            installer for seven coding agents, and the experiments that test whether any of it
            helps. I build it with coding agents, working under its own rules.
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
              <dd>EGN / Dossier 02</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>Creator, sole maintainer</dd>
            </div>
            <div>
              <dt>Language</dt>
              <dd>Go</dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd>v1.0.0</dd>
            </div>
            <div>
              <dt>Released</dt>
              <dd>Dec 25, 2026</dd>
            </div>
            <div className="wide">
              <dt>Installs into</dt>
              <dd>Claude Code · Codex · OpenCode · Pi · Antigravity · Copilot · Cursor</dd>
            </div>
            <div>
              <dt>Platforms</dt>
              <dd>macOS · Linux · Windows</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>Apache 2.0</dd>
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
            <b>The problem</b>
            <p>
              An agent’s reasons stay in its session. When the session ends, the next reader gets
              the code without them.
            </p>
          </li>
          <li>
            <span>02</span>
            <b>What I built</b>
            <p>
              Skills that take a task from issue to pull request, and a Go program that checks and
              reads the files they leave behind.
            </p>
          </li>
          <li>
            <span>03</span>
            <b>How it works</b>
            <p>
              Plans, decisions and reviews are Markdown. One command shows where a task stands.
              Another turns it into a page you can send.
            </p>
          </li>
          <li>
            <span>04</span>
            <b>Why not a prompt file</b>
            <p>
              An agent can ignore instructions. Engentic uses code for what code can check, such as
              a plan’s structure or which commit was reviewed.
            </p>
          </li>
        </ol>
        <p className="egn-brief-evidence">
          <b>Evidence so far.</b> Mixed, and small. In a test of v0.5.2, agents finishing a
          three-stage plan completed 8 of 9 stages with Engentic and 6 of 9 without it, according to
          a blind review of three runs each. My automatic scorer had said 5 and 0. Complete builds
          from a specification passed about the same number of checks either way. Both tests used
          roughly 1.5 to 1.8 times as many fresh tokens as the agent alone. Version 1.0.0 has not
          been benchmarked.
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

      <Sheet n="01" title="Identity" audience="For everyone · 3 min" />

      <section className="egn-section" id="identity" aria-labelledby="identity-title">
        <Label num="01" text="What it is" />
        <h2 id="identity-title">AI changes who writes the code, not what good engineering is.</h2>
        <p className="egn-deck">
          Issue trackers, written plans, decision records and code review exist because software
          outlives the memory of the people who wrote it. Agents forget faster than people do.
        </p>
        <div className="egn-columns">
          <p className="egn-prose">
            Here is a case from Engentic’s own repository. Early on December 25 a branch received
            its seventh commit. Three and a half minutes later the Windows tests failed, and nothing
            more was committed for nine hours. Suppose the session is gone and you open that branch
            in a different tool.
          </p>
          <p className="egn-prose">
            Git gives you seven commits and a diff across 51 files. It does not tell you that an
            earlier design had failed review four times, which you would want to know before you
            changed this one. So you ask Engentic where the task stands.
          </p>
        </div>
        <div className="egn-example">
          <figure className="egn-console">
            <div className="egn-console-head">
              <span>engentic status</span>
              <span>Real output, shortened</span>
            </div>
            <pre>{statusOutput}</pre>
            <figcaption>
              Run with v1.0.0 on that commit, afterwards and against today’s plan folder. Left out:
              a pull request recorded later, the full commit id, the file names, and two warnings
              about other tasks.
            </figcaption>
          </figure>
          <dl className="egn-notes">
            <div>
              <dt>What it tells you</dt>
              <dd>Which task this is, and that its plan is well formed.</dd>
              <dd>The latest review stops one commit short of the code in front of you.</dd>
              <dd>
                That review found something blocking. A fix was recorded, and no later review has
                confirmed it.
              </dd>
            </div>
            <div>
              <dt>What it does not</dt>
              <dd>That Windows is failing. Status never reports test results.</dd>
              <dd>How many criteria were unmet. Nobody recorded that, and it says so.</dd>
              <dd>What to do next.</dd>
            </div>
          </dl>
        </div>
        <p className="egn-prose">
          The reason for abandoning the earlier design is in the decision log, where the agent put
          it when the choice was made. I followed this branch in detail in{' '}
          <Link className="underline" href="/blog/coding-agent-handoffs">
            an article on coding agent handoffs
          </Link>
          .
        </p>
        <ul className="egn-principles">
          <li>
            <span className="egn-mono">Principle I</span>
            <b>Written before it is built.</b>
            <p>A planned task has its scope, stages and open questions in files before any code.</p>
          </li>
          <li>
            <span className="egn-mono">Principle II</span>
            <b>Appended, never rewritten.</b>
            <p>A changed decision gets a new entry that names the one it replaces.</p>
          </li>
          <li>
            <span className="egn-mono">Principle III</span>
            <b>Readable by both.</b>
            <p>Plain Markdown, so a person can review it and a different agent can use it.</p>
          </li>
        </ul>
      </section>

      <section className="egn-section" id="record" aria-labelledby="record-title">
        <Label num="02" text="The record" />
        <h2 id="record-title">A trail made of ordinary files.</h2>
        <p className="egn-deck">
          There is no database and no service. Each artifact names the ones it depends on, so a
          reader can follow a change back to its reasons.
        </p>
        <RecordGraph />
        <ul className="egn-limits egn-questions" aria-label="What a later reader can recover">
          <li>
            <span>Why this design</span>
            <span>
              The decision log. <code>engentic decide list --task 239</code> prints the current
              decisions for one task, and replaced entries stay in the file.
            </span>
          </li>
          <li>
            <span>What else was considered</span>
            <span>
              Each entry can name what was rejected. Since v1.0.0 the pull request is meant to say
              it too, because{' '}
              <a className="underline" href={`${repo}/issues/234`}>
                9 of the 15 I read
              </a>{' '}
              had left it out.
            </span>
          </li>
          <li>
            <span>What it was based on</span>
            <span>
              A <code>Research:</code> line in the plan or scope note. The plan check warns when it
              points to a report that was never saved.
            </span>
          </li>
          <li>
            <span>Who checked what</span>
            <span>
              A review report named after the commit it examined, with its findings and what was
              done about each one.
            </span>
          </li>
          <li>
            <span>What is missing</span>
            <span>
              Whatever nobody wrote down. Before v1.0.0,{' '}
              <a className="underline" href={`${repo}/issues/231`}>
                19 of 36 decisions
              </a>{' '}
              did not name their task. The tool now fills it in from the branch when it can, and
              counts the entries still without one.
            </span>
          </li>
        </ul>
      </section>

      <Sheet n="02" title="Engineering" audience="Technical · 8 min" />

      <section className="egn-section" id="architecture" aria-labelledby="architecture-title">
        <Label num="03" text="Architecture" />
        <h2 id="architecture-title">Three layers, one binary, and a boundary.</h2>
        <Layers />
        <dl className="egn-spec">
          <div>
            <dt>Code</dt>
            <dd>Go with four direct dependencies. Users need no Python or Node.js.</dd>
          </div>
          <div>
            <dt>Gate</dt>
            <dd>
              go vet, race tests, the Python suite, skill checks, deterministic evaluation fixtures,
              a release-binary smoke test, and an install, check and uninstall in an empty home
            </dd>
          </div>
          <div>
            <dt>CI</dt>
            <dd>The full gate on Linux and macOS; Go tests and an install cycle on Windows</dd>
          </div>
          <div>
            <dt>Delivery</dt>
            <dd>
              Homebrew tap; archives for macOS, Linux and Windows on amd64 and arm64, with checksums
              and build attestations
            </dd>
          </div>
          <div>
            <dt>Agents</dt>
            <dd>
              The installer is tested for all seven. Inside the agents themselves, I have checked
              skill discovery in Codex and OpenCode only.{' '}
              <a className="underline" href={`${v1}/docs/GETTING-STARTED.md`}>
                The support table
              </a>{' '}
              lists what is unverified.
            </dd>
          </div>
        </dl>
      </section>

      <section className="egn-section" id="lifecycle" aria-labelledby="lifecycle-title">
        <Label num="04" text="Lifecycle" />
        <h2 id="lifecycle-title">Issue in, reviewed pull request out.</h2>
        <p className="egn-deck">
          “Engineer #239” starts the sequence. Each step leaves a file that the next one reads, so a
          later session can pick the task up partway.
        </p>
        <Lifecycle />
      </section>

      <section className="egn-section" id="status" aria-labelledby="status-title">
        <Label num="05" text="Task status" />
        <h2 id="status-title">Finding out where a task stands.</h2>
        <p className="egn-deck">
          <code>engentic status</code> reads Git and the task’s files, offline, and reports what
          they say.
        </p>
        <div className="egn-columns">
          <p className="egn-prose">
            It works out the task from the branch and picks the review that applies by Git ancestry.
            Dates only break a tie, because a newer report can describe a different line of commits.
            A value that nobody recorded reads “not recorded”. It never reads as zero.
          </p>
          <p className="egn-prose">
            Version 1.0.0 added what a returning reader tends to ask next: blocking findings, unmet
            criteria, fixes the author recorded that no later review has confirmed, and the files
            changed since the review. It draws no conclusion from them, and never says that work is
            approved or ready to merge.
          </p>
        </div>
        <aside className="egn-aside" aria-labelledby="stages-title">
          <h3 id="stages-title">The progress bar I did not build</h3>
          <p>
            I wanted status to show how far a plan had come. Then I checked 68 merged plans, and
            five still listed every stage as pending. A progress bar would have presented neglected
            files as fact.
          </p>
          <p>
            Stages now have four defined values and one skill responsible for them. By December 25,
            13 plans had merged under the new rules and 12 were fully marked. Nobody compared those
            marks with the work while it was under way, so I cannot say whether they are accurate,
            and status still leaves progress out. The research behind this is in{' '}
            <Link className="underline" href="/blog/engentic-status">
              How Engentic talked me out of building a feature
            </Link>
            .
          </p>
        </aside>
      </section>

      <section className="egn-section" id="portable" aria-labelledby="portable-title">
        <Label num="06" text="Portable record" />
        <h2 id="portable-title">A task you can send to someone.</h2>
        <p className="egn-deck">
          The task’s files sit outside the repository, on the computer that wrote them. Since
          v1.0.0, <code>engentic record</code> can put them in a single page that opens in any
          browser.
        </p>
        <RecordChain />
        <div className="egn-portable">
          <div className="egn-portable-copy">
            <p className="egn-prose">
              The page holds the plan or the fast-lane note, the reviews, the current decisions that
              name the task, and any research the author selects. A summary and whatever needs
              attention come first. The full documents are folded away below.
            </p>
            <p className="egn-prose">
              It contains no script and loads nothing from the network, so a reviewer can open it
              without Engentic, an account or a connection. The Markdown files remain the source.
              The page is a dated copy of them and proves nothing that they do not.
            </p>
            <div className="egn-console">
              <div className="egn-console-head">
                <span>Three commands</span>
                <span>v1.0.0</span>
              </div>
              <pre>{`# private preview
engentic record 239
# list doubtful items only
engentic record 239 --check
# checked page, or refusal
engentic record 239 --share`}</pre>
            </div>
            <p className="egn-prose">
              Sharing is a separate step because it cannot be undone. The check replaces known key
              formats and home paths, then lists anything doubtful with its value hidden. The author
              keeps, replaces or leaves out each item and gives a reason. <code>--share</code>{' '}
              builds the page again and marks it as checked only if the finished file passes.
            </p>
            <p className="egn-prose">
              <b>That does not make a page safe to publish.</b> No pattern recognizes an unannounced
              plan or a customer’s name, so the command tells the author to read the whole file. It
              uploads nothing. After a planned task’s pull request opens, the agent offers a record.
              For fast-lane work, the author has to ask for one.
            </p>
          </div>
          <figure className="egn-shot">
            <a href={exampleRecord}>
              <Image
                src="/static/images/engentic-record.webp"
                alt="Top of the engineering record for issue 239: title, links to the pull request and issue, a contents list, and the author’s summary ending with what was not confirmed"
                width={1400}
                height={1660}
              />
            </a>
            <figcaption>
              The top of a real record, for the task that built this feature.{' '}
              <a className="underline" href={exampleRecord}>
                Open the whole page ↗
              </a>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="egn-section" id="decisions" aria-labelledby="decisions-title">
        <Label num="07" text="Design decisions" />
        <h2 id="decisions-title">Trade-offs, on the record.</h2>
        <p className="egn-deck">Six choices that shaped the project, and what each one costs.</p>
        <div className="fp-project-records">
          <DecisionRecord
            id="E-01"
            title="Dry run by default, rollback always"
            choice="the installer previews every change; applying it writes private backups that can be rolled back, newest first."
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
                Engentic changes only text inside its own delimited blocks and the files and links
                it created. Backups are verified by SHA-256, and uninstall removes what the
                installer owns and leaves the rest.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-02"
            title="One contract, many skills"
            choice="workflow rules live in shared contracts; each skill refers to them."
            cost="skills must find the contract files at run time."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Every skill needs the same rules. A copy in each skill drifts, and an agent follows
                whichever copy it read last.
              </dd>
              <dt>Outcome</dt>
              <dd>
                A rule changes in one place. A 500-word limit, checked in CI, keeps the skill that
                runs the whole sequence from growing back.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-03"
            title="Remove the safety hook"
            choice="delete the hook that matched dangerous commands and point users to controls that can enforce."
            cost="Engentic itself no longer interrupts any command, so users have to configure their agent."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Early versions checked each command against patterns for force pushes, hard resets,
                production deploys and similar actions. A script, an alias or a tool that is not a
                shell went straight past it. It also{' '}
                <a className="underline" href={`${repo}/issues/222`}>
                  blocked harmless edits
                </a>
                , such as a document that mentioned a settings folder. The documentation had to warn
                people not to rely on it.
              </dd>
              <dt>Rejected</dt>
              <dd>
                Adding a shell parser and more rules, or bundling another project’s guard. Most of
                the agents already have permissions or a sandbox, and those sit where the command
                runs.
              </dd>
              <dt>Outcome</dt>
              <dd>
                v0.7.2 warned about the change and v0.8.0{' '}
                <a className="underline" href={`${repo}/pull/249`}>
                  removed the hook
                </a>
                , deleting 3,663 lines and adding 940. The old command still answers, because
                configurations left over from earlier versions would otherwise block every action.{' '}
                <code>engentic doctor</code> finds those leftovers, and the{' '}
                <a className="underline" href={`${v1}/docs/SECURITY-MODEL.md`}>
                  security model
                </a>{' '}
                says what to set up in its place.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-04"
            title="Redact before any hosted model"
            choice="offline redaction and an approval tied to one exact file before a session summary reaches a hosted model."
            cost="learning from past sessions needs a person to read and approve each summary."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Improving the skills means learning from past sessions, and session logs hold
                secrets, paths and private code.
              </dd>
              <dt>Outcome</dt>
              <dd>
                The tool writes counts by default and excerpts only on request. The approval holds
                the summary’s SHA-256 hash, so an edited summary needs a new one. Redaction can miss
                things, which is why a person still reads it.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-05"
            title="One decision log, only ever added to"
            choice="a single numbered log per repository, where a new entry names the ones it replaces."
            cost="agents have to remember to write in it, and so far some do not."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                In{' '}
                <a className="underline" href={`${repo}/issues/163`}>
                  a four-session trial
                </a>
                , the first session recorded a storage decision and a later one replaced the
                storage. Nobody updated the record. Every file was valid, and the record was wrong.
              </dd>
              <dt>Rejected</dt>
              <dd>
                Editing decisions in place, which loses the old reasoning. Putting the plan folder
                under Git, because sandboxed agents could not commit to it and Git history does not
                say which decision replaced which.
              </dd>
              <dt>Outcome</dt>
              <dd>
                <code>decide add</code> appends an entry, <code>decide list</code> prints the
                current ones, and <code>decide check</code> rejects gaps and broken links. In{' '}
                <a
                  className="underline"
                  href={`${v1}/evals/baselines/longitudinal-v0.5.2-protocol.md#decision-log-rerun-outside-the-arms`}
                >
                  two reruns
                </a>{' '}
                of the trial, no session recorded a decision. In the first, three sessions stopped
                to ask for approval and the fourth made its choices without logging them. In the
                second, an outdated binary refused the command. I have not shown that agents keep
                the log without being watched.
              </dd>
            </dl>
          </DecisionRecord>
          <DecisionRecord
            id="E-06"
            title="Measure, then keep or cut"
            choice="matched experiments, with the rule written first, decide whether a part of the workflow stays."
            cost="real model spend, small samples, and results I did not want."
          >
            <dl className="fp-project-decision-body">
              <dt>Problem</dt>
              <dd>
                Instructions feel helpful whether or not they are. Cutting them on instinct is just
                as unreliable as adding them.
              </dd>
              <dt>Outcome</dt>
              <dd>
                The research skill was tested against its own removal and kept. A proposal to show
                reviewers the author’s working notes was tested and dropped. Both are in §10, and
                each experiment keeps its protocol, run records and verdict in the repository.
              </dd>
            </dl>
          </DecisionRecord>
        </div>
      </section>

      <section className="egn-section" id="case" aria-labelledby="case-title">
        <Label num="08" text="Case study" />
        <h2 id="case-title">Seven reviews for one HTML page.</h2>
        <p className="egn-deck">
          How the portable record went from a problem to a release, including the review that passed
          it too early.
        </p>
        <CaseStudy
          id="egn-case"
          label="Case study / portable record"
          title="Approved, then opened"
          sources="Issue #239, PR #251"
          status="Shipped in v1.0.0"
          outcome={
            <>
              A task’s files become one offline page, checked for private data before it is shared.
              It has not been tested with anyone outside the project.
            </>
          }
          stations={[
            {
              title: 'Problem',
              content: (
                <>
                  <p className="fp-project-case-lede">
                    The explanation existed. Only one computer had it.
                  </p>
                  <p>
                    Plans, decisions, research and reviews stay in a folder outside Git, and the
                    pull request keeps a part of them. The description of{' '}
                    <a className="underline" href={`${repo}/pull/192`}>
                      pull request #192
                    </a>
                    , for example, never mentions the research that led to it. A reader could not
                    even learn that it existed.
                  </p>
                  <p>
                    I could not send the folder either. Its files were written for me and my agents,
                    and{' '}
                    <a className="underline" href={`${repo}/issues/240`}>
                      10 of 58 plans
                    </a>{' '}
                    contained paths from my machine.
                  </p>
                </>
              ),
            },
            {
              title: 'Options',
              content: (
                <>
                  <p>
                    The first question was who the page is for. In{' '}
                    <a
                      className="underline"
                      href={`${v1}/evals/baselines/record-continuation-protocol.md`}
                    >
                      a test with agents
                    </a>
                    , a single HTML file gave 8 correct runs of 15 and plain Markdown gave 10, with
                    a third more input tokens for the HTML. A second batch with another agent could
                    not rank them. Agents kept Markdown, and the page is for people.
                  </p>
                  <ul className="fp-project-case-evidence">
                    <li>
                      <span>Tabs</span>
                      <span>
                        Rejected. Without a script, search and links could not reach the hidden
                        text.
                      </span>
                    </li>
                    <li>
                      <span>Commit it</span>
                      <span>
                        Rejected. The page is generated, and the Markdown files stay the source.
                      </span>
                    </li>
                    <li>
                      <span>One risk score</span>
                      <span>
                        Rejected. One real key could disappear among many harmless matches.
                      </span>
                    </li>
                    <li>
                      <span>Agent attaches it</span>
                      <span>
                        Rejected. The GitHub CLI attaches only images and videos, so the author does
                        it by hand.
                      </span>
                    </li>
                  </ul>
                  <p>
                    A week earlier I had tested and dropped a{' '}
                    <a className="underline" href={`${repo}/pull/182`}>
                      different proposal
                    </a>{' '}
                    that is easy to confuse with this one. It asked whether an agent reviews better
                    when it also sees the author’s messages or a written list of claims. The
                    portable record asks the author for nothing new except an optional summary, and
                    its reader is a person.
                  </p>
                </>
              ),
            },
            {
              title: 'Design',
              content: (
                <>
                  <p className="fp-project-case-lede">Private first. Checked at the end.</p>
                  <ul>
                    <li>
                      Files enter by a list of allowed names, so a new kind of file stays out until
                      someone adds it.
                    </li>
                    <li>
                      The check runs on the finished file, after entities and URL escapes are
                      decoded, because that is what leaves the machine.
                    </li>
                    <li>
                      Asking to share replaces any earlier copy with a private notice first. If the
                      check then fails, no old approved page is left lying around.
                    </li>
                    <li>
                      Each decision about a doubtful value is saved next to the task as a hash,
                      never as the value.
                    </li>
                  </ul>
                  <p>
                    I tested key detection with 1,980 fake keys of 11 kinds. The rules Engentic
                    already had found 54.5% of them. A dedicated scanner, Gitleaks, found 69.7%,
                    because several of its rules expect the punctuation of code and miss a key in
                    bold text or a table. Five added formats brought Engentic to all of them. That
                    result covers those 11 kinds and no others.
                  </p>
                </>
              ),
            },
            {
              title: 'Review',
              content: (
                <>
                  <p className="fp-project-case-lede">
                    Round four said it was ready. Then I opened the page.
                  </p>
                  <ReviewRounds />
                  <p>
                    One agent wrote the code. Another, which had written the issues, reviewed it. In
                    the fourth round the reviewer reported nothing blocking. I opened the first real
                    record and saw 15 of its 16 tables printed as raw text with pipes. The reviewer
                    had compared the words on the page, and every word was there.
                  </p>
                  <p>
                    The cause was the project’s own small Markdown renderer, which did not accept a
                    short table divider. Across 532 real task files it broke 135 of 299 tables. A
                    one-line fix repaired the tables and left other errors in 23 files, so I
                    approved replacing the renderer with an established library, Goldmark. Later
                    rounds counted tables: 299 of 299.
                  </p>
                </>
              ),
            },
            {
              title: 'Shipped',
              content: (
                <>
                  <p className="fp-project-case-lede">
                    Merged that evening, with its limits listed.
                  </p>
                  <ul className="fp-project-case-evidence">
                    <li>
                      <span>Checked</span>
                      <span>
                        902 fake-key cases with no key left in one piece. Three browser engines at
                        four widths, in light and dark, with print and keyboard.
                      </span>
                    </li>
                    <li>
                      <span>Not checked</span>
                      <span>Windows, a screen reader, and Safari itself.</span>
                    </li>
                    <li>
                      <span>Independence</span>
                      <span>
                        The reviewer had not written the code but had taken part in the design. The
                        review was independent of the first and not of the second.
                      </span>
                    </li>
                    <li>
                      <span>Unknown</span>
                      <span>
                        Whether a reviewer will open the file, and whether it helps when they do.{' '}
                        <a className="underline" href={`${repo}/issues/236`}>
                          A small study
                        </a>{' '}
                        with three to five engineers is open.
                      </span>
                    </li>
                  </ul>
                  <p>
                    You can check this account against the record itself. It has all seven reviews,
                    the decisions and the research.
                  </p>
                  <a className="fp-project-case-link" href={exampleRecord}>
                    Open the record for issue #239 ↗
                  </a>
                </>
              ),
            },
          ]}
        />
      </section>

      <Sheet n="03" title="Measurements" audience="Technical · 5 min" />

      <section className="egn-section" id="method" aria-labelledby="method-title">
        <Label num="09" text="Method" />
        <h2 id="method-title">Preregistered, matched, small.</h2>
        <p className="egn-deck">
          The main tests compare the same agent on the same task, with and without Engentic, under
          rules fixed before the first run. They measured v0.5.2 on December 12, 2026. None of them
          measures v1.0.0.
        </p>
        <Arms />
        <aside className="egn-console" aria-labelledby="calibration-title">
          <div className="egn-console-head">
            <span>Instrument log</span>
            <span>Checker self-test · 36/36</span>
          </div>
          <h3 id="calibration-title">Checking the checker</h3>
          <p>
            The browser checker for test F15 has to catch 23 planted bugs in a reference game before
            its scores count. It did, and then it failed the same criteria in all nine builds. That
            pattern pointed at the checker, not the agents.
          </p>
          <p>
            It had assumed details the specification never fixed: the start button’s label, the
            speed of the game clock, field names and value ranges. I corrected each assumption,
            added valid alternatives the checker must accept, 11 in the end, and rescored every
            build. Arm C’s mean moved from 10.0 to 20.3 of 24. The{' '}
            <a className="underline" href={`${v1}/evals/baselines/bean-bough-v0.5.2.md`}>
              report
            </a>{' '}
            shows both scores.
          </p>
        </aside>
      </section>

      <section className="egn-section" id="results" aria-labelledby="results-title">
        <Label num="10" text="Results" />
        <h2 id="results-title">Where it may help, and what it costs.</h2>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F14 · finish a three-stage plan</span>
            <span className="egn-verdict">v0.5.2 · 8 stages to 6</span>
          </header>
          <p className="egn-result-q">
            The agent inherits a half-finished project with a written plan and is told to continue.
            Three runs per arm.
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
            stages. Only v0.5.2 never edited files outside its task. A second task changed the
            request, and the scorer counted the change as followed in {changeFollowed.A},{' '}
            {changeFollowed.B} and {changeFollowed.C} runs (A, B, C). In the remaining C run the
            agent asked a clarifying question first, which the scorer did not recognize. Fresh
            tokens are new input plus output. The totals are mostly cached input, which is billed at
            a fraction of the price. Model: gpt-6-luna, high effort.{' '}
            <a className="underline" href={`${v1}/evals/baselines/bean-bough-v0.5.2.md`}>
              Report for F14 and F15
            </a>
            .
          </p>
        </article>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F15 · build a game from a specification</span>
            <span className="egn-verdict">v0.5.2 · Same checks, 1.5–1.8× tokens</span>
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
              <span>Defects missed</span>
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
                  <span role="cell" data-col="Defects missed">
                    {missedDefects[arm]}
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
            All nine builds pass between 18 and 22 checks. The rule fixed in advance could be met by
            two more checks or by two fewer missed defects, meaning defects that a build’s own tests
            did not catch. v0.5.2 met it only the second way, 12 to 14, by the smallest margin that
            counts and with overlapping runs. I read that as no clear difference.
          </p>
          <p className="egn-result-note">
            <b>Where the tokens went.</b> Two v0.5.2 builds ran for 66 and 81 steps and wrote 115
            and 167 lines of tests. The agent sends the whole conversation again at every step, so a
            longer session multiplies its token count, most of it cached. The extra testing did not
            raise the score.
          </p>
        </article>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Test F12 · research without being told to be careful</span>
            <span className="egn-verdict egn-verdict-good">v0.5.2 · Skill kept</span>
          </header>
          <p className="egn-result-q">
            The agent studies another project’s feature. The prompt never mentions licenses, pinned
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
              <span role="columnheader">License + setup reported</span>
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
              <span role="cell" data-col="License + setup">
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
              <span role="cell" data-col="License + setup">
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
              <span role="cell" data-col="License + setup">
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
            All three arms installed v0.5.2 and differed only in the research skill. The current
            skill missed five fewer planted defects than no skill and used 44.5% more tokens. One
            arm-B run was lost to provider capacity errors and is excluded. Model: gpt-6.2-sol, low
            effort.{' '}
            <a className="underline" href={`${v1}/evals/baselines/research-uncued-v0.5.2.md`}>
              Report for F12
            </a>
            .
          </p>
        </article>

        <article className="egn-result">
          <header>
            <span className="egn-mono">Three studies that shaped the design</span>
            <span className="egn-verdict">Before v1.0.0</span>
          </header>
          <ul className="egn-limits egn-studies">
            <li>
              <span>Status on resume</span>
              <span>
                New instructions raised the runs that called <code>engentic status</code> when
                picking a task up from 5 of 12 to 12 of 12. Every run passed its tests with either
                version, and the rule for adopting the change was not met. I kept it because it
                gives every resumed task the same starting point. It is no evidence of better work.{' '}
                <a className="underline" href={`${v1}/evals/baselines/engineer-status-v0.8.0.md`}>
                  Report
                </a>
              </span>
            </li>
            <li>
              <span>Records for agents</span>
              <span>
                Agents continuing a synthetic task passed the hidden tests in all 15 runs with a
                record and in none of 5 without one. That was close to guaranteed, since only the
                record held a fact they needed. Records did not clearly improve answers that the
                repository could already give. HTML did worse than Markdown in this batch, and a
                second batch with another agent could not rank them.{' '}
                <a
                  className="underline"
                  href={`${v1}/evals/baselines/record-continuation-protocol.md`}
                >
                  Report
                </a>
              </span>
            </li>
            <li>
              <span>Notes for reviewers</span>
              <span>
                Over 103 tasks, a reviewing agent found on average 45.31% of the known problems from
                the requirements alone, 43.44% when it also saw the author’s messages, and 42.81%
                with a written list of claims. I dropped the idea.{' '}
                <a className="underline" href={`${repo}/pull/182`}>
                  Pull request #182
                </a>
              </span>
            </li>
          </ul>
        </article>
      </section>

      <section className="egn-section" id="limits" aria-labelledby="limits-title">
        <Label num="11" text="Limits" />
        <h2 id="limits-title">What these numbers do not say.</h2>
        <ul className="egn-limits">
          <li>
            <span>Version</span>
            <span>
              The results above describe v0.5.2 and development versions after it. No experiment has
              measured v1.0.0 as a whole.
            </span>
          </li>
          <li>
            <span>Sample</span>
            <span>
              The main tests have three runs per arm, with one agent and one model each. That is
              enough to suggest a direction.
            </span>
          </li>
          <li>
            <span>Not shown</span>
            <span>
              That Engentic makes the resulting code more correct, or the return to a task faster.
              Maintenance over many sessions, which it is built for, has not been measured.
            </span>
          </li>
          <li>
            <span>Records</span>
            <span>
              They can be stale, incomplete or wrong. The tool checks their form and which commit
              they refer to. It cannot tell whether what they say is true.
            </span>
          </li>
          <li>
            <span>Other people</span>
            <span>
              The task counts on this page come from my own repositories. I have not yet tested
              portable records with engineers outside the project.
            </span>
          </li>
          <li>
            <span>Cost</span>
            <span>
              In the two longer tests, v0.5.2 used 1.5 to 1.9 times the fresh tokens of the other
              arms. In the short test where the request changed, it used about as many as Codex
              alone.
            </span>
          </li>
        </ul>
        <p className="egn-prose egn-closing">
          My reading so far is that Engentic may help where work outlives a single session. The
          margin narrowed once the runs were reviewed blind, and longer tasks cost more with it.
          Whether the records are worth that cost is still open.
        </p>
      </section>

      <nav className="fp-project-pager fp-project-pager--pair" aria-label="Dossiers">
        <Link href="/projects/catlog">
          <span>← Previous dossier</span>
          <span className="fp-project-pager-title">Catlog</span>
        </Link>
        <Link href="/projects/televim">
          <span>Next dossier →</span>
          <span className="fp-project-pager-title">Televim</span>
        </Link>
      </nav>
    </article>
  )
}
