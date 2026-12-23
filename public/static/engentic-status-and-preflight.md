Question: Can Engentic report workflow state and check lifecycle readiness from existing evidence, and are `engentic status` and `engentic validate preflight` the right way to do it?
Target: [curedbylethe/Engentic at c118af5](https://github.com/curedbylethe/Engentic/tree/c118af5f6c32bf3c9f90d79605126e81658e3f3e)
Sources: [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec/tree/cbd4eddfba9997ad58bdc51c69b3f1d39013a239), [github/spec-kit](https://github.com/github/spec-kit/tree/571736d35db0f0611f2faf90bc0703f2eb632670), [gastownhall/beads](https://github.com/gastownhall/beads/tree/d021f43ba033056bf87a02768f85747f418f96b8), and Gerrit, GitHub, Git, GitHub CLI and Terraform documentation (read 24 December 2026)
Status: current

# Engentic · Workflow status and readiness checks

Research report · 24 December 2026 · Companion to "How Engentic talked me out of building a feature"

**About this copy.** This is an edited copy of the working report. Source citations
are now links, drafts of unfiled issues were removed, and this introduction was
added. No result was changed. The plans, session logs and measurement scripts are
not published, so the counts from them cannot be reproduced from this document.

**Terms.** A _plan_ is a directory of Markdown files for one task, kept outside the
repository. A _stage_ is one independently verifiable part of a plan. The _fast lane_
is a single short note for a small task. The _gate_ is the project's full set of
checks. The _forge_ is GitHub or Gitea. `engentic-engineer`, `engentic-implement`,
`engentic-patch` and `engentic-review` are skills, which are instructions an agent
loads. Neither `engentic status` nor `engentic validate preflight` had been built when
this was written.

## Decision

**Build a small `engentic status` that reports facts, not progress. Do not build
`validate preflight`. Fix two weak artifact fields at their source.**

| Capability                     | Recommendation                                        | Main reason                                                                                                                                            |
| :----------------------------- | :---------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engentic status`              | **Adopt, narrowed**                                   | Task, checkout, and latest applicable review can be derived reliably today. Stage progress and verification cannot.                                    |
| `engentic status --all`        | **Defer**                                             | Offline Git cannot tell finished work from active work. 27 of 30 checked-out branches here belong to merged pull requests; Git shows only 5 as merged. |
| `engentic validate preflight`  | **Reject as proposed**                                | Replayed on 68 merged plans, its main checks would have stopped 51% to 58% of them.                                                                    |
| Agent lifecycle integration    | **Two call points, after status passes its fixtures** | Agents that skip the workflow will also skip the command.                                                                                              |
| Additional artifact structure  | **Adopt two small changes**                           | Agents fill in front matter reliably (97%) and update stage status unreliably (49%).                                                                   |
| Context-efficiency improvement | **Do not use as a justification**                     | In 1,930 past contexts, repeated artifact reads were about 0.9% of input tokens and outdated reviews about 0.01%.                                      |

The command would not have prevented most of the failures that motivated it:

| Observed failure           | Would `status` help?                                                                        |
| :------------------------- | :------------------------------------------------------------------------------------------ |
| No plan directory          | Only if something runs it. In one pilot, sessions read the skill and still wrote no plan.   |
| Independent review skipped | **Yes**, when run. 10 of 68 merged plans have no review report, and this is easy to detect. |
| Remaining work overlooked  | **Not yet.** Stage status is too unreliable to show.                                        |
| Pull request not created   | Partly. A missing `PR:` line is weak evidence: 8 merged plans never had one.                |

### Maintainer decisions (2026-12-24)

| Topic                                                               | Decision                                                                                                                                                                                                                                                       |
| :------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engentic status` and the branch-lookup fixes                       | Accepted, as narrowed here                                                                                                                                                                                                                                     |
| Separate `validate preflight`                                       | Not now                                                                                                                                                                                                                                                        |
| `--all`, progress reporting, mandatory hooks, more evidence records | Deferred                                                                                                                                                                                                                                                       |
| Independent review                                                  | Policy unchanged. Review before the PR stays required when `engentic-engineer` orchestrates and fresh-context isolation is available. The existing fallback stays. The contracts of `engentic-implement`, `engentic-patch` and the other skills do not change. |
| `blocking:` count in review front matter                            | Approved, independent of the stage-status experiment                                                                                                                                                                                                           |
| Stage status                                                        | Vocabulary approved; `engentic-implement` owns it. Tested on the next 10 eligible merged plans (section 13). Progress stays out of status until then.                                                                                                          |
| Two status calls in `engentic-engineer`                             | Kept, subject to the fixtures and a later evaluation                                                                                                                                                                                                           |
| Past sessions                                                       | Local aggregate analysis authorized. Results are in section 9.                                                                                                                                                                                                 |

None of this has been implemented yet.

## Findings

Labels follow the source research contract: Verified, Observed, Inferred,
Unknown. "Observed" means a read-only probe or a disposable local repository. No
model session was run. Token counts are characters divided by four.

### 1. How the evidence was gathered

Observed on 2026-12-24, macOS, binary built from the target revision:

- **Real plans.** 74 plan directories across six of the maintainer's
  repositories, compared with their pull requests on GitHub. 68 have a merged
  pull request. That gives a known answer: the work was finished.
- **Real worktrees.** Branch lookup from every usable worktree of this
  repository.
- **Scenarios.** A throwaway repository covering the worktree, ambiguity and
  identity cases in section 5.
- **Prototype.** A throwaway script that produced the proposed output for the 73
  plans with a pull request.
- **Past sessions.** A local, read-only script scanned 100 Claude Code files, 1,297
  Codex files and the OpenCode database. It found 1,930 contexts that read an
  installed contract, a skill or a plan artifact, over 88 days. A context is one
  main session or one subagent.

Limits:

- One maintainer and one set of conventions.
- Replays use the head at merge. That suits a "before completion" check and
  overstates blocking for "before PR".
- The maintainer explicitly authorized a local, aggregate analysis of past sessions.
  Raw session logs stayed on the machine. The script kept no message text and printed
  only fixed labels and numbers, which the hosted assistant read directly. The
  project's standard procedure, a staged digest approved before a hosted model reads
  it, was not used.
- Limits of the session measurements are listed in section 9.

### 2. Current state

**Most of the machinery exists.** (Verified)

- `ResolvePlan` handles identity, both lanes, legacy layouts and ambiguity
  ([identity.go, lines 636–637](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/internal/workflow/identity.go#L636-L637)).
- `CheckPlan` validates plan structure
  ([check_plan.go, line 78](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/internal/workflow/check_plan.go#L78)).
  All 74 real plans pass it (Observed).
- `engentic-engineer` already defines resumption. It names about a dozen inputs
  to inspect by hand
  ([engentic-engineer skill, line 34](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/skills/engentic-engineer/SKILL.md#L34)).

**The missing piece is small:** nothing selects the latest review that applies to
the current commit, or says how far the code has moved since.

**Stage status has no owner.** The plan format asks for a "stage list with
statuses" but defines no values
([PLAN-FORMAT.md, line 21](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/contracts/PLAN-FORMAT.md#L21)).
`engentic-implement` never tells the agent to update it, and `check-plan` does
not look at it. This explains the results in section 3.

#### Earlier results that limit the design

- **Evidence records did not help review.** [PR #182](https://github.com/curedbylethe/Engentic/pull/182) tested messages and a claim
  ledger on 103 tasks. Neither reached the five-point recall gain
  ([process-evidence.md, line 26](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/evals/baselines/process-evidence.md#L26)).
  That result covers review recall for one model. It does not cover resuming work,
  but it gives no support for another record.
- **Agents do not maintain optional records.** With a plain prompt, four sessions
  wrote no plan files
  ([longitudinal-v0.5.2-protocol.md, lines 193–194](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/evals/baselines/longitudinal-v0.5.2-protocol.md#L193-L194)).
  With the workflow prompt, the first session wrote a plan and later ones did not
  maintain it
  ([longitudinal-v0.5.2-protocol.md, line 217](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/evals/baselines/longitudinal-v0.5.2-protocol.md#L217)).
- **Installed skills can go unread.** Review skills were rarely opened in the F4
  sessions
  ([effectiveness-f4-v1.1.0.md, line 143](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/evals/baselines/effectiveness-f4-v1.1.0.md#L143)).
- **[PR #179](https://github.com/curedbylethe/Engentic/pull/179) already added what review needs:** claim origin, checked revision, and
  the `stale` and `unrecorded` states
  ([WORKFLOW.md, lines 148–157](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/contracts/WORKFLOW.md#L148-L157)).
  A new status vocabulary would compete with it.

### 3. What can be determined (capability matrix)

All rates are Observed.

| Fact                                              | Reliability                | Evidence                                                                                                        |
| :------------------------------------------------ | :------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| Repository identity, branch, HEAD, clean or dirty | **Reliable**               | Git                                                                                                             |
| Task for the current branch                       | **Reliable when recorded** | No wrong match in 27 worktrees. 10 resolved, 11 were refused after the repository was renamed, 6 had no record. |
| Plan structure is valid                           | **Reliable**               | 74 of 74 pass                                                                                                   |
| A review report exists, and its commit            | **Reliable**               | 139 of 144 reports have `head:` in front matter; 143 have the commit in the file name                           |
| Commits since that review                         | **Reliable**               | Git ancestry. Rewritten history shows as "no applicable report".                                                |
| Remediation was recorded                          | **Reliable**               | `## Addressed` heading                                                                                          |
| Pull request number                               | **Partial**                | Recorded for 65 of 73, and always correct where `BRANCH` allowed a check                                        |
| Blocking questions                                | **Partial**                | Free text. A simple search gave one hit in 68, and it was false.                                                |
| Review outcome                                    | **Partial**                | 134 of 144 state a verdict, in many wordings. A simple pattern parsed 6.                                        |
| Stage progress                                    | **Unreliable**             | See below                                                                                                       |
| Verification passed at this commit                | **Not available**          | Only `HANDOFF.md` has a field for it: 13 of 74 plans, and 5 of 68 matched the merged commit                     |
| Review was independent                            | **Not available**          | Any session can write a report file                                                                             |
| Pull request open, merged or current              | **Not available offline**  | Needs the forge                                                                                                 |
| Agent is running, or work is abandoned            | **Not available**          | A worktree proves neither                                                                                       |

**Stage progress is wrong or missing for about half of finished work.** Of 68
merged plans:

| Stage list says        | Strict parser | Generous human reading |
| :--------------------- | ------------: | ---------------------: |
| All complete           |            33 |                     44 |
| All still pending      |             5 |                      5 |
| Mixed or contradictory |             3 |                      2 |
| No status at all       |            27 |                     17 |

[Issue #189](https://github.com/curedbylethe/Engentic/issues/189) still lists three stages as `pending` although [PR #192](https://github.com/curedbylethe/Engentic/pull/192) merged. [Issue
#95](https://github.com/curedbylethe/Engentic/issues/95) lists five stages as `pending` in its table and says "all stages done" below
it. [Issue #115](https://github.com/curedbylethe/Engentic/issues/115) contains "Complete the port", which is a goal and not a status. A
progress bar such as `2/5 stages` would present these errors as fact.

### 4. Evidence sources and freshness

| Source                           | Required?             | Parse                         | Freshness test                      | Proves                          | Does not prove                    |
| :------------------------------- | :-------------------- | :---------------------------- | :---------------------------------- | :------------------------------ | :-------------------------------- |
| Git state                        | Yes                   | Exact                         | Live                                | What is checked out             | That work is complete             |
| `BRANCH`, or `Branch:` in a note | Once work starts      | Exact                         | Compare with checkout               | Which branch owns the task      | That this checkout is that branch |
| README headers                   | Yes                   | Exact                         | None                                | Identity, issue, recorded PR    | That the PR is open or current    |
| README stage list                | Yes, values undefined | Unreliable                    | None                                | Little                          | Completion                        |
| `REVIEW-<sha>.md`                | Per review            | Front matter exact, prose not | Ancestor of HEAD, then commit count | A report exists for that commit | Outcome, or independence          |
| `## Addressed`                   | After remediation     | Heading exact                 | Recorded head                       | Someone recorded fixes          | That fixes are correct            |
| `HANDOFF.md`                     | Conditional           | Mostly                        | `head_sha` equals HEAD              | The author's last claim         | That checks ran                   |
| `OPEN-QUESTIONS.md`              | Or a `none` line      | Presence exact                | None                                | Questions were recorded         | That none remain                  |
| Fast-lane `Verification:`        | Yes                   | Text                          | None                                | Which commands to run           | That they ran                     |
| Overlay                          | Optional              | Free text                     | Live                                | Policy, read by an agent        | Machine-checkable policy          |
| Forge                            | Optional              | API                           | Live                                | PR and CI state                 | Local state                       |

#### Recommended semantics

Do not add a list of states such as `passed`, `stale` and `missing`. It mixes
four questions. Report the raw answers separately:

| Question                       | How status answers                             |
| :----------------------------- | :--------------------------------------------- |
| Does a record exist?           | Path, or `null`                                |
| Which commit does it describe? | Full SHA                                       |
| Does it still apply?           | `commits_since`, plus `dirty`                  |
| What did it conclude?          | Only from a structured field, otherwise `null` |

`null` means "not recorded". It never means "failed" or "passed". Whether a check
applies depends on the lane, so the skill decides that.

**Use the exact commit for freshness.** GitHub compares the approved diff, and
Gerrit can keep votes when the code is unchanged. I tested that idea here: for 30
merged plans whose head moved after the last review, 26 could be compared and
none had the same diff. A diff-based rule would add code and change nothing.

| What happened after the last review     | Plans |
| :-------------------------------------- | ----: |
| Fixes, with remediation recorded        |    15 |
| Code changes, no remediation recorded   |     6 |
| Merges only                             |     4 |
| Documentation only                      |     2 |
| History rewritten or commit unavailable |     3 |

"Stale review" is therefore usually normal remediation. A count of commits is
useful. A red cross is misleading.

**Contradictions:** report both facts and choose neither. The one exception is
the existing rule that a plan is looked up before a fast-lane note.

**Superficial evidence:** any mechanical gate can be satisfied by writing the file
it checks. Status should say "report recorded", never "independent review passed".

### 5. Task resolution and worktrees

| Case                                         | Behavior today (Observed)                                  | Recommendation                                   |
| :------------------------------------------- | :--------------------------------------------------------- | :----------------------------------------------- |
| Two worktrees, two tasks                     | Each resolves its own task                                 | Keep                                             |
| Plan exists, branch not yet recorded         | Not found by branch; found by issue                        | Report "no recorded task" and suggest `--issue`  |
| `main`, or no match                          | Error                                                      | Exit 0 with `task: null`; this is a normal state |
| Two plans on one branch                      | Error listing both                                         | Keep; exit 1 with candidates                     |
| Plan and note on one branch                  | Plan wins                                                  | Keep; it matches the contract                    |
| Checkout moved                               | Resolves                                                   | Keep                                             |
| Remote removed                               | Resolves                                                   | Keep                                             |
| **Remote renamed**                           | Refused as "another repository" although `Repo-ID` matches | Better error (roadmap step 1)                    |
| **Unreadable `BRANCH` in an unrelated plan** | **Every branch lookup fails**                              | Fix (roadmap step 1)                             |
| Rewritten root, or shallow clone             | New namespace, or a clear error                            | Keep the `Repo-ID` pin                           |
| Detached HEAD                                | Confusing error: `Unsafe or invalid slug: None`            | Ask for `--issue`, `--slug` or `--branch`        |
| Branch deleted after merge                   | Not found by branch; found by issue                        | Keep                                             |

#### The four scenarios

- **A, independent tasks: works now.** The exception is the unreadable-file defect,
  which lets one task break another
  ([identity.go, lines 837–839](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/internal/workflow/identity.go#L837-L839)).
- **B, parallel workers: need `--issue`, not `--stage`.** A worker branch matches no
  plan. Guessing from ancestry is unsafe: in the test, five branches qualified. The
  orchestrator already tells each worker its stage. Status must report
  `branch_matches: false`, so a worker's commit is never read as the integrated
  one. Verification belongs to the integrated commit only.
- **C, detached review: need `--issue`, which dispatch already accepts.** Status
  then compares HEAD with reports by ancestry, so unrelated reviews are excluded.
  The review registry could supply the task automatically, but none of the
  maintainer's repositories currently holds a registry file. Leave it out.
- **D, concurrent changes: read HEAD once and use that SHA throughout.** Every
  answer names the commit it describes, so a caller can see that HEAD has moved. No
  locks or retries are needed. Report an unreadable file by name and continue. Use
  `git --no-optional-locks status`; Git documents that background status can
  otherwise make other processes fail.

No global active-task pointer is needed. Spec Kit stores one in a file
([common.sh, lines 191–192](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/scripts/bash/common.sh#L191-L192));
`BRANCH` already gives Engentic the same answer per worktree.

### 6. Recommended interface

```text
engentic status [--issue REF | --slug NAME | --branch NAME] [--repo-root PATH] [--json | --text]
```

| Proposed flag                        | Decision                                                                                                                                                                                                       |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--json`, `--text`                   | Keep. Same rule as `doctor`: text on a terminal, JSON when redirected ([CLI.md, lines 148–151](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/docs/CLI.md#L148-L151)). |
| `--issue`, `--branch`, `--repo-root` | Keep. Same meaning as `resolve-plan`.                                                                                                                                                                          |
| `--slug`                             | Add. Free-text tasks have no issue.                                                                                                                                                                            |
| `--verbose`                          | Drop. The full output is about ten lines.                                                                                                                                                                      |
| `--plan PATH`                        | Drop. Issue, slug or branch reaches every supported layout.                                                                                                                                                    |
| `--stage N`                          | Drop. No source describes a worker's stage state.                                                                                                                                                              |
| `--lane`                             | Drop. Look up plan, then note, as the contract does.                                                                                                                                                           |
| `--all`                              | Defer (section 7).                                                                                                                                                                                             |
| Research or revision selection       | Drop. Research has no lifecycle; use `git` for revisions.                                                                                                                                                      |

Example text:

```text
Task      curedbylethe/Engentic#207 (plan)
Branch    feat/doctor-terminal-report, matches this checkout
HEAD      c118af5, clean
Plan      valid, 1 stage file
Review    REVIEW-c118af5.md covers HEAD (4 reports)
PR        #208 recorded, state not checked

Recorded evidence only. Run the gate to verify the code.
```

When code has moved, or no review exists:

```text
Review    REVIEW-a81bc42.md, 3 commits behind HEAD, remediation recorded
Review    none recorded
Review    2 reports, none for this history
```

Example JSON:

```json
{
  "schema_version": 1,
  "checkout": { "branch": "feat/doctor-terminal-report", "head": "<full sha>", "dirty": false },
  "task": {
    "lane": "plan",
    "issue": "curedbylethe/engentic#207",
    "path": "<plan directory>",
    "branch": "feat/doctor-terminal-report",
    "branch_matches": true,
    "pr": "#208",
    "plan_errors": []
  },
  "review": {
    "reports": 4,
    "latest": "REVIEW-c118af5.md",
    "head": "<full sha>",
    "commits_since": 0,
    "remediation_recorded": false
  },
  "candidates": [],
  "unreadable": []
}
```

- **Every key is always present** and keys keep this order. `null` means not
  recorded. New keys may be added; a changed meaning raises `schema_version`.
- **No `next` field.** The next step depends on authorization, lane and overlay,
  which the CLI cannot see. OpenSpec can name one because its artifact graph is
  closed.
- **No `verification` field.** It would always be `null`.
- **Paths, not contents.** The agent opens only what it needs.
- **Size:** the prototype's output had a median of 125 tokens and a maximum of 189.
  The full version above should stay under 300 (Inferred).

| Exit code | Meaning                                                                    |
| :-------- | :------------------------------------------------------------------------- |
| `0`       | Inspection succeeded, including "no recorded task" and incomplete work     |
| `1`       | Ambiguous task, an explicit task that does not exist, or an identity error |
| `2`       | Usage error                                                                |

This is the CLI's existing contract
([CLI.md, lines 417–421](https://github.com/curedbylethe/Engentic/blob/c118af5f6c32bf3c9f90d79605126e81658e3f3e/docs/CLI.md#L417-L421)).

### 7. Repository-wide inspection

Defer `--all`, for three reasons (Observed):

1. **It would be wrong offline.** Only 15 of 68 merged pull request heads are
   ancestors of `main`. The others look unfinished to Git.
2. **It would be noisy.** 30 branches are checked out here. 27 belong to merged pull
   requests, one is open, one is closed, and one never had one.
3. **Partial answers exist.** `engentic audit env` lists worktrees, and
   `gh pr list` lists open work accurately.

If it returns, make it an explicit forge query. Sort by issue, hide merged work,
group worktrees under one task, and let one bad plan fail alone, as OpenSpec does
([status.ts, lines 172–174](https://github.com/Fission-AI/OpenSpec/blob/cbd4eddfba9997ad58bdc51c69b3f1d39013a239/src/commands/workflow/status.ts#L172-L174)).

### 8. Preflight

#### Replay on finished work

Each check was applied to the 68 merged plans.

| Candidate check                           | Plans it would stop |
| :---------------------------------------- | ------------------: |
| `HANDOFF.md` matches the merged commit    |            63 (92%) |
| Review report for the exact merged commit |            40 (58%) |
| Every stage marked complete               |            35 (51%) |
| Any review report exists                  |            10 (14%) |
| `PR:` line present                        |             8 (11%) |
| `BRANCH` present                          |              4 (5%) |
| No open blocking question, by text search |      1, a false hit |
| Plan structure valid                      |                   0 |

Stopping a merged plan is not always a mistake. The 10 plans with no report are
worth a warning. But a check that stops half of accepted work would be ignored, or
satisfied by editing a file.

#### Readiness by lane

R = required by today's contract, A = advisory, C = conditional, – = not
applicable.

| Check                         | Planned, via `engineer` | Planned, `implement` alone |        Fast lane         | Standalone review | Research or plan only | Derivable?                       |
| :---------------------------- | :---------------------: | :------------------------: | :----------------------: | :---------------: | :-------------------: | :------------------------------- |
| Identity matches              |            R            |             R              |            R             |         –         |           R           | Yes                              |
| Plan or note exists           |            R            |             R              |            R             |         –         |           –           | Yes                              |
| Plan structure valid          |            R            |             A              |            –             |         –         |      R for plans      | Yes, `check-plan`                |
| No blocking question          |            R            |             R              |            –             |         –         |           A           | Partly                           |
| Clean tree on the task branch |            R            |             R              |            R             |         –         |           –           | Yes                              |
| All stages complete           |            R            |             R              |            –             |         –         |           –           | **No**                           |
| Gate passed at HEAD           |            R            |             R              |            R             |         –         |           –           | **No**                           |
| Acceptance criteria met       |            R            |             R              |            R             |         –         |           –           | **No**                           |
| Review before PR              |   C, needs isolation    |             –              | C, on `engineer` handoff |         –         |           –           | Existence only                   |
| Blocking findings cleared     |            C            |             –              |            C             |         –         |           –           | **No**, until `blocking:` exists |
| PR recorded                   | C, needs authorization  |             R              |            –             |         –         |           –           | Yes, not its state               |

What this shows:

- **The checks that matter most cannot be derived.** Those that can are already
  covered by `check-plan`, `git status` or status.
- **One rule does not fit all lanes.** `engentic-implement` run alone opens the PR
  first and hands over to review. 17 of 58 reviewed plans have only post-PR
  reports. Requiring a review before every PR would be a new policy.
- **Authorization lives in the conversation.** "Local only" and "no change needed"
  are valid outcomes that no file records.
- **Policy would exist twice**, in Go and in Markdown, and the two would drift.

| Checkpoint                | Verdict                                                                                      |
| :------------------------ | :------------------------------------------------------------------------------------------- |
| `--before implementation` | Unneeded. `check-plan` and the skill's prerequisites cover it.                               |
| `--before review`         | Unneeded. The reviewer resolves the target and stops on a mismatch.                          |
| `--before pr`             | The only useful one, for a single fact: is there a review of this commit? Status answers it. |
| `--before completion`     | Not possible. It depends on intent and forge state.                                          |

**Smaller replacement:** `engentic-engineer` runs `engentic status` before opening
a PR and applies its own rule. The CLI supplies facts and the skill keeps policy.

If agents are later shown to ignore that output, add one flag to status, for
example `--require-review`, which exits 1 unless a report covers a clean HEAD.
Unknown evidence should then fail that named requirement only. Spec Kit uses the
same shape: small `--require-*` flags on one script
([check-prerequisites.sh, lines 12–13](https://github.com/github/spec-kit/blob/571736d35db0f0611f2faf90bc0703f2eb632670/scripts/bash/check-prerequisites.sh#L12-L13)).

### 9. Agent invocation and context

#### Invocation points

| Point                                              | Decision                                          | Owner                       |
| :------------------------------------------------- | :------------------------------------------------ | :-------------------------- |
| Resume, handoff, or after compaction               | **Add**, replacing part of the current input list | `engentic-engineer`, Resume |
| Before opening a PR                                | **Add**                                           | `engentic-engineer`, Review |
| Preparing a review                                 | Optional later, to find the prior report          | `engentic-review`           |
| After plan creation, waves, remediation or commits | No                                                | –                           |
| Declaring completion                               | No. The final report needs fresh evidence.        | –                           |

The maintainer kept both call points. The session data supports the first one mainly
for new sessions. Among 78 plans in the current layout, a plan was opened by a
median of 3 contexts, a 90th percentile of 5 and a maximum of 11, counting
subagents and reviewers. Compaction was rare: 55 of 1,930 contexts, or 17 of the
243 that loaded a lifecycle skill.

Each addition should shorten the skill text. Resume can drop its separate lookups
for lanes, `BRANCH`, `REVIEW-*.md` and `git status`.

A session-start hook would work even when the agent forgets. Beads does this to
recover after compaction
([prime.go, lines 98–99](https://github.com/gastownhall/beads/blob/d021f43ba033056bf87a02768f85747f418f96b8/cmd/bd/prime.go#L98-L99)).
Engentic has hook adapters for three of its seven harnesses, and a hook would also
run in sessions that never opted in to the workflow. Consider it only if the
evaluation shows that agents do not call status.

#### Context cost

Size of the files in the 74 plans:

| Content                                | Median | 90th percentile | Maximum |
| :------------------------------------- | -----: | --------------: | ------: |
| Index, `BRANCH`, dependencies, handoff |    292 |             798 |   1,461 |
| Stage files                            |  1,143 |           5,221 |   9,605 |
| Review reports                         |  3,140 |           8,944 |  40,072 |
| Whole plan                             |  5,474 |          15,428 |  45,985 |

`WORKFLOW.md`, `PLAN-FORMAT.md` and the engineer skill add about 10,000 tokens if
read in full.

What past sessions read (Observed; tokens are estimates):

| Measure, per context                    | Contexts | Median |   90th |   95th | Maximum |
| :-------------------------------------- | -------: | -----: | -----: | -----: | ------: |
| Artifact reads, all                     |    1,930 |      3 |     16 |     22 |     261 |
| Artifact tokens, all                    |    1,930 |  3,750 | 17,116 | 23,392 | 199,969 |
| Artifact tokens, main sessions          |      911 |  6,293 | 22,709 | 28,508 | 199,969 |
| Artifact tokens, lifecycle skill loaded |      243 |  6,307 | 26,014 | 35,191 | 199,969 |
| Repeated reads, all                     |    1,930 |      0 |      2 |      5 |      41 |
| Repeated tokens, main sessions          |      911 |      0 |  4,405 |  7,443 |  41,740 |
| `WORKFLOW.md` reads, where read         |      344 |      1 |      3 |      4 |       9 |
| `PLAN-FORMAT.md` reads, where read      |      561 |      1 |      2 |      3 |       7 |
| Superseded review tokens, where read    |       12 |    647 |  1,758 |  5,466 |   5,466 |
| `resolve-plan` calls, where called      |      223 |      2 |      6 |      7 |      21 |

After each of the 88 compactions, agents read a median of 1 artifact and 3,264
tokens (90th percentile 19,724, 95th 25,379, maximum 31,159). Of the 536,081 tokens
read after compaction, 318,691 were files read before it.

| Artifact                               | Share of artifact tokens | Reads | Repeated reads |
| :------------------------------------- | -----------------------: | ----: | -------------: |
| Stage files                            |                      46% | 4,427 |      644 (15%) |
| `GAPS.md`, `OPEN-QUESTIONS.md`         |                      14% | 1,899 |      197 (10%) |
| Installed contracts                    |                      12% | 1,378 |       105 (8%) |
| Index, `BRANCH`, dependencies, handoff |                      10% | 2,724 |      316 (12%) |
| Review reports                         |                       7% |   774 |      222 (29%) |
| Skills                                 |                       4% |   569 |       81 (14%) |
| Other plan and research files          |                       7% |   576 |        54 (9%) |

A read counts as repeated when the same context had already read at least half of
that range, with no compaction and no known write in between.

**Potential avoidable consumption.** The logs do not show how long text stays in a
context. The script modelled it: text is resent with each later request until
compaction or the end of the context. On that model:

| Content                       | Share of all input tokens |
| :---------------------------- | ------------------------: |
| All Engentic artifacts        |                      8.3% |
| Repeated reads, every kind    |                      0.9% |
| Repeated reads of index files |                     0.12% |
| Superseded reviews            |                     0.01% |

These are upper estimates for the calls the script could parse, not savings. Some repeats are necessary, for example before an
edit or after another agent changed the file. The categories may also overlap.

**Demonstrated savings: none.** No session here used status, so nothing can be
compared. Only the controlled comparison in section 13 could show a saving.

What this changes:

- **The earlier estimate for old reviews is withdrawn.** On paper, reading only the
  newest report saves a median of about 2,600 tokens for 45 plans. In practice
  agents already do this: 19 of 374 datable review reads (5%) were of a superseded
  report.
- **Status targets a small share.** It could replace some index reads. Index files
  are 10% of artifact tokens, and artifacts are 8.3% of input, so removing every
  index read would save about 1% (Inferred). Agents still need the goal and stage
  map from the README.
- **Contracts are rarely reread.** Only 8% of contract reads repeated a part
  already in context. Shortening or caching contracts is not supported as a priority.
- **Stage files are the largest item**, with 46% of artifact tokens and 45% of
  repeated tokens. Any later context work should start there, not with status.
- **Orientation takes several steps.** Contexts that called `resolve-plan` did so a
  median of 2 times. Status may reduce steps. That is Unknown until tested.

Limits of these measurements:

- **Reads are probably undercounted.** 987 of 3,084 calls that named a contract or plan path
  matched no read, search, write or resolver pattern. Some may not be reads. If each
  were one repeated read of average size, repeats would rise from 0.9% to about 1.6%
  of input (Inferred).
- No error rate was measured against hand-labelled calls. The parser passed its own
  test cases only.
- Tokens are characters divided by four. When one command read several files, the
  output was divided by present file sizes.
- The input share assumes text stays until compaction or the end of the context. A
  harness may remove it earlier, and cached input usually costs less. Neither was
  measured.
- Only 374 of 774 review reads could be dated, because the report must still exist.
- Changes made by other agents are invisible, so some repeats are not avoidable.
- Text that a harness injects without a tool call, such as a skill body, may be
  missed.
- The period includes older names of the skills. 1,379 of the 1,930 contexts are
  from OpenCode. All come from one maintainer.
- Forked sessions had 2,569 duplicate calls removed, but their input totals may
  still count copied history.

`HANDOFF.md` does not fill the role of status. Few plans have one, and it is usually
behind. It still holds what status cannot: failed attempts and the author's intended
next step.

The case for status is fewer wrong lookups and a visible missing review. It is not
tokens.

#### Approaches compared

| Approach                          | Correct state                                    | Adherence                      | Context                            | Maintenance                   |
| :-------------------------------- | :----------------------------------------------- | :----------------------------- | :--------------------------------- | :---------------------------- |
| A. No change                      | Agent assembles about 12 inputs                  | Unchanged                      | Baseline                           | None                          |
| **B. Status from existing files** | Reliable for task and review; silent on progress | Missing review becomes visible | Saving not shown; ceiling about 1% | One small command             |
| **C. B plus two field fixes**     | Adds blocking count; may make progress usable    | Same                           | About the same                     | Two contract edits            |
| D. Session-start hook             | Same as B                                        | Does not depend on the agent   | Adds output to every session       | Seven harnesses               |
| E. Evidence record                | Could cover verification                         | Depends on agents writing it   | Adds cost                          | High; no support from PR #182 |

Recommend B, then C. For verification, run the gate again or read CI for the
commit. Both are stronger than any record.

### 10. Architecture

| Option                                                                                 | Benefit                                      | Drawback                                                                   | Cost (Inferred)             |
| :------------------------------------------------------------------------------------- | :------------------------------------------- | :------------------------------------------------------------------------- | :-------------------------- |
| **1. `internal/workflow/status.go` and `cmd/engentic/status.go`**                      | Calls `ResolvePlan` and `CheckPlan` directly | None significant                                                           | About 200 lines plus tests  |
| 2. Extend `resolve-plan` output                                                        | No new command                               | Mixes path lookup with state and changes a machine contract used by skills | Smaller                     |
| 3. New inspection package with collection, interpretation, policy and rendering layers | Room for preflight                           | Layers for a consumer this report rejects                                  | Two to three times option 1 |
| 4. Instructions only                                                                   | No code                                      | Agents keep doing ancestry checks by hand                                  | Smallest                    |

Choose option 1: one function returns a struct, and two small renderers print it.
`status` belongs at the top level because it is a report. `validate` commands
return pass or fail.

Rules for the implementation:

- Call the workflow functions in-process. Run only `git`.
- Take HEAD once. Never write, fetch or contact a forge.
- Treat branch names, headers and file names as untrusted. Strip control
  characters in text output; `tabtext.Cell` only handles whitespace and `0xff`.
- Keep the three existing platforms. No new dependency, state file or background
  process.
- Works with all seven harnesses, because it needs only a shell.

An opt-in `--forge` flag could later confirm PR state. Leave it out now: skills
already call `gh` or `tea` when they need it.

### 11. Artifact changes

| Change                                                                                             | Why                                                                                                              | Compatibility                                                                                                                 |
| :------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Add `blocking: <count>` to review front matter                                                     | Agents fill in this block in 139 of 144 reports, while verdict wording varies too much to parse. Costs one line. | Missing means `null`. Old reports stay valid.                                                                                 |
| Define stage values `pending`, `in progress`, `complete`, `blocked`, owned by `engentic-implement` | Today no skill owns the field.                                                                                   | Old plans stay valid and are not rewritten. Any other or missing value means "not recorded". `check-plan` does not reject it. |

Both changes are approved. They are separate: `blocking:` ships whatever the
stage-status experiment shows.

`blocking` describes the reviewed commit only. After fixes, HEAD moves and
`commits_since` shows it.

Rules for stage status:

- Set `complete` when that stage's own verification succeeds, not at the end of the
  run. In a multi-wave run, update it at each wave.
- The orchestrator writes it, after checking the integrated commit. A worker's result
  in its own worktree does not count.
- Proposed detail: if later work breaks or reopens a stage, set it back to
  `in progress`.

Stages can run in parallel, so any later display must be a count. A linear
planning, implementation and review bar would misrepresent waves and remediation.

### 12. Prior art

| Source                                                                                                                                                                                                                                                                                    | What it shows                                                                                                                                                                                                                            | Use here                           |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------- |
| OpenSpec `status` (MIT)                                                                                                                                                                                                                                                                   | Treats "nothing active" as success ([status.ts, lines 119–120](https://github.com/Fission-AI/OpenSpec/blob/cbd4eddfba9997ad58bdc51c69b3f1d39013a239/src/commands/workflow/status.ts#L119-L120)) and derives state from which files exist | **Adopt both ideas**               |
| Spec Kit prerequisites script (MIT)                                                                                                                                                                                                                                                       | Requirement flags on one script                                                                                                                                                                                                          | Keep as the fallback for preflight |
| Beads (MIT)                                                                                                                                                                                                                                                                               | A task database with claims and a session-start summary                                                                                                                                                                                  | Reject the database; note the hook |
| [GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) and [Gerrit](https://gerrit.googlesource.com/gerrit/+/e3e7a9d568d56cb152e4d46e7825e563d5ce951b/Documentation/config-labels.txt) | Approval freshness by diff or change kind                                                                                                                                                                                                | Tested here, no benefit            |
| [Terraform](https://developer.hashicorp.com/terraform/cli/commands/plan) and [`gh pr checks`](https://cli.github.com/manual/gh_pr_checks)                                                                                                                                                 | Special exit codes for "changes present" and "pending"                                                                                                                                                                                   | Reject; JSON carries the detail    |
| [`git worktree`](https://git-scm.com/docs/git-worktree) and [`git status`](https://git-scm.com/docs/git-status)                                                                                                                                                                           | Stable porcelain output; locking advice for scripts                                                                                                                                                                                      | Follow                             |

Only ideas are proposed for reuse, so no attribution is owed.

### 13. Evaluation plan

#### Deterministic, no model

Use Go tests with temporary repositories:

| Group      | Cases                                                                                           |
| :--------- | :---------------------------------------------------------------------------------------------- |
| Resolution | Every row in section 5                                                                          |
| Review     | None, covers HEAD, behind, rewritten history, remediation recorded, dirty tree, no front matter |
| Isolation  | An unreadable or conflicting file in another task                                               |
| Lanes      | Plan, fast lane, legacy layout, escalated note with a plan, no task                             |
| Output     | Key order, `null` handling, control characters, exit codes                                      |

| Threshold                                                            | Why                                                                                 |
| :------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| Every fixture resolves correctly, with no evidence from another task | A wrong answer is worse than none                                                   |
| No claim of verified, passed or complete anywhere in the output      | The evidence cannot support it                                                      |
| Output under 300 tokens                                              | Otherwise it costs more than the index files it replaces                            |
| Under 500 ms on a repository with 50 plans                           | Resolution takes 73 ms today, and the prototype's review step had a median of 28 ms |

Also replay the command on the real plans locally and compare it with GitHub. Keep
the results out of Git.

#### Stage-status experiment

| Item                   | Rule                                                                                                                               |
| :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| Eligible plan          | Created after the updated contract is installed, run with `engentic-implement` directly or through `engentic-engineer`, and merged |
| Sample                 | The first 10 eligible plans in merge order. List any exclusion with its reason.                                                    |
| Fully marked           | Every listed stage says `complete` at merge. Read it before anyone corrects the file.                                              |
| Completeness threshold | At least 9 of 10                                                                                                                   |

**A merged plan cannot reveal a premature claim.** Plans are outside Git, so the
README keeps no history of when a stage was marked. Collect observations while work
is in progress: at an interruption, handoff or wave boundary, save the stage list
with the time and HEAD. For each stage marked `complete`, check that its commits are
in HEAD and that its verification passed after the last relevant change. Record
supported, unsupported or unknown.

| Completeness | Claims observed during work | Result                                                  |
| :----------- | :-------------------------- | :------------------------------------------------------ |
| 9 or 10      | Supported                   | Consider showing progress                               |
| 9 or 10      | Any misleading              | Reassess the field before showing progress              |
| 9 or 10      | None observed               | Accuracy is Unknown. Recommended: keep progress hidden. |
| 8 or fewer   | Any                         | Remove the stage status requirement                     |

Ten plans are a screen, not proof. If the true rate were 75%, the threshold would
still pass 24% of the time. At a true rate of 90% it would pass 74% of the time.

#### Model-dependent, needs separate approval

- **Fixture:** resume a multi-wave task that has a stale review and one unfinished
  stage.
- **Arms:** current skills, and skills that call status.
- **Pilot first:** if the current skills already resume correctly, stop. Earlier
  fixtures were too easy to show a difference.
- **Primary measures:** correct next step, and whether the missing or stale review
  was noticed.
- **Secondary measures:** orientation tokens, repeated artifact reads, lookup steps,
  total tokens and time. This comparison is the only planned test that could
  demonstrate a context saving.
- **Adopt the integration if** the primary measures improve and no session treats
  recorded evidence as proof. Lower token use alone is not enough.
- **Set the number of runs from the pilot's failure rate** before measuring.

### 14. Roadmap

| Step                                             | Depends on | Done when                                                                                   |
| :----------------------------------------------- | :--------- | :------------------------------------------------------------------------------------------ |
| 1. Harden branch lookup                          | –          | An unreadable unrelated plan no longer blocks others; the rename error names the workaround |
| 2. Add `engentic status`                         | 1          | Deterministic thresholds pass                                                               |
| 3. Add `blocking:` to review front matter        | –          | Contract and `engentic-review` updated; old reports stay valid                              |
| 4. Add stage values and start the experiment     | –          | Contract and `engentic-implement` updated; old plans still validate                         |
| 5. Call status from `engentic-engineer`          | 2          | Two call points added and the skill is no longer than before; then evaluated                |
| 6. Decide on progress                            | 4          | Ten eligible merged plans and the observations in section 13                                |
| 7. Revisit `--require-review`, hooks and `--all` | 5          | One approved evaluation                                                                     |

The session analysis did not change this order. Steps 1, 3 and 4 do not depend on
status. No context-reduction step is recommended now.

## Rejected or already tried

- **Lifecycle progress display.** Half of finished plans would show as unfinished.
- **Separate preflight command and policy engine.** It would duplicate the skills
  and stop accepted work.
- **Diff-based review freshness.** Tested; it changed no result.
- **Development Evidence Record.** Not supported by PR #182, and nothing here gives
  a new reason. Fresh checks and CI are stronger.
- **Global active-task pointer, registry lookup, and `--stage`.** `BRANCH` and
  `--issue` cover the cases tested.
- **Status as a way to save context.** Past sessions show a ceiling of about 1% of
  input tokens and no demonstrated saving.

## Reopen when

- The stage-status experiment passes, with supported claims observed during work:
  reconsider progress.
- A controlled comparison shows a real context saving, or repeated reads grow well
  beyond 1% of input: reconsider context work, starting with stage files.
- An evaluation shows agents ignoring status before a PR: reconsider
  `--require-review` or a hook.
- Two or more people or orchestrators need one view of active work: reconsider
  `--all`, with forge access.
- Engentic starts running the gate itself: a verification result would then have an
  authoritative source.

## Open questions

The maintainer has answered the three earlier questions. See Maintainer decisions.

Remaining uncertainty:

- Results come from one maintainer's repositories. Other users may record more or
  less.
- Whether agents act on status output is Unknown until step 5 is evaluated.
- The real context effect of status is Unknown until the same evaluation.
- Accuracy of stage claims is Unknown. It needs observations made during work.
- Gitea was not tested. Status does not contact a forge, so the risk is low.
- Windows was not tested. The resolver already runs in its CI.
