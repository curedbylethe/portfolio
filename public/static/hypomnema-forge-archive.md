Question: Can Hypomnema preserve useful, independently readable GitHub history in Git without changing source history or mistaking incomplete retrieval for deletion?
Target: Hypomnema (proposed, local workspace empty, no verified owner/repository or Git revision)
Sources: josegonzalez/python-github-backup@9814d64457031420ef5e16d35b68329c59e29390, git-bug/git-bug@890105628b776b45c226852c292981493d37c1d4, GitHub REST 2026-03-10, Git 2.56.1, F3 v4.0
Status: current
Issues:

# Hypomnema · Research for v0.1.0

19 December 2026 · Research slug `hypomnema-forge-archive` · Recommendations for evaluation. No product decisions have been committed.

## Decision

**Build a local history of what GitHub exposed at each successful observation.** A first run can recover old closed conversations that remain accessible. Subsequent runs can preserve observed edits. Someone who edits twice between runs can leave only the second edit visible. A deleted comment may never be seen. No choice of Git storage fixes this.

**Use a separate private bare Git repository per source, with one independent branch named `forge-history`.** Keep the proposed readable tree, manifest and schemas. Drop the origin directory layer for one source. A source-repository orphan branch protects ancestry but travels with `git push --all`. A custom ref still travels with `git push --mirror`. A separate object store addresses both hazards and supports `--repo` without a clone. The price is real. A source clone will lack the archive. Back it up separately and show its location every time.

**Ship GitHub.com REST, one Go executable named `git-forge` and installed Git.** Make authentication optional for small public archives. Start with current issues and PRs in all states, conversations, submitted reviews, inline comments, labels and milestones. Include incremental collection, explicit full reconciliation, offline verification and browsing from day one. Make patch capture a separate opt-in if its validation passes. Defer event replay, restoration, AI services, binary attachments and other providers.

Three tests determine whether this is useful.

1. Disconnect GitHub. Can a reader locate PR 42, its discussion, inline anchors, reported disposition and known gaps using ordinary Git?
2. Interrupt retrieval or race two writers. Does the old archive remain readable with all its original checkpoints?
3. Mirror the source repository. Can any archive object leave with it? With independent storage and no alternates, the source has no such objects.

## Findings

**Evidence key.** *Verified* identifies specified behavior or inspected source. *Observed* identifies the bounded tests below. *Inferred* covers recommendations, budgets and expected trade-offs. *Unknown* marks claims that need testing. Links to living documentation describe the material consulted on the research date. Only the two source inspections below are pinned to immutable commits. The workspace contained no implementation, prior matching report or Git identity to evaluate.

### 1. What already solves part of the problem

| Evidence | What it establishes | Consequence for Hypomnema |
|---|---|---|
| [Joey Hess’s github-backup](https://github-backup.branchable.com/README/) | Documents a `github` branch with directories for forks, Haskell serialization, and repeated issue and comment downloads. | Branch history already exists as a design. The useful improvement is interoperable records with explicit incremental coverage. |
| [GitHub Archive Action](https://github.com/marketplace/actions/github-archive-action) and [GH Archive](https://www.gharchive.org/) | The Action records events in SQLite on an orphan branch. GH Archive collects the public event stream. | Events can preserve transitions between polls. Neither stream establishes a complete baseline for a private repo. An always-on collector conflicts with standalone use. |
| [gh2md](https://github.com/mattduck/gh2md) | Exports readable Markdown in one file or per issue. | For a one-time reading copy, use it. A durable importer also needs identity, typed relationships and evidence of failed collection. |
| [GitHub backup guidance](https://docs.github.com/en/repositories/archiving-a-github-repository/backing-up-a-repository) | Git mirroring covers Git data. Migration archives exclude items such as Discussions, packages and LFS objects. GitHub documents no supported restore path for those archives. | Back up source refs and LFS separately. Keep recovery promises limited to offline access to captured forge records. |
| [GitLab’s GitHub importer](https://docs.gitlab.com/user/project/import/github/) and [GitLab project export](https://docs.gitlab.com/user/project/settings/import_export/) | Native migration understands fork branches, attachments and review dismissals. Dismissal actor and reason depend on events. Export has merge request diff history limitations. | Prefer a native importer for an immediate move. Preserve original anchors and provenance independently for audit. |
| [Kalliamvakou et al., MSR 2014](https://doi.org/10.1145/2597073.2597074) | Historical study found cases where GitHub did not mark integrated work as merged. | Keep provider state and reported merge SHA. Do not equate closed with rejected or infer integration from a patch. The paper does not establish a current error rate. |

**Verified in source.** Two examples directly affect the design.

- [josegonzalez/python-github-backup@9814d64457031420ef5e16d35b68329c59e29390:github_backup/github_backup.py#L2410-L2426](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/github_backup/github_backup.py#L2410-L2426) separates checkpoints. [Review backfill](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/github_backup/github_backup.py#L3071-L3090) handles reviews enabled after earlier PR backups. [Write and error handling](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/github_backup/github_backup.py#L3300-L3315) withholds review progress on error. [Tests](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/tests/test_pull_reviews.py#L65-L105) exercise stale checkpoints. Apply this lesson to each newly enabled family. Publish the entire set of validated files and cursors together.
- [git-bug/git-bug@890105628b776b45c226852c292981493d37c1d4:bridge/github/import.go#L401-L445](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/bridge/github/import.go#L401-L445) resolves GitHub comments and individual edits by ID and skips deleted edits. [Tests](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/bridge/github/import_test.go#L112-L142) cover deleted editions. Its [feature matrix](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/doc/feature-matrix.md#L38-L44) excludes PRs. Visible edit import is feasible. A distributed, writable issue tracker brings conflict and identity machinery unnecessary for one-way capture.

[Python project license](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/LICENSE.txt#L1-L9) is MIT. [git-bug licensing](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/README.md#L215-L217) is GPLv3 or later. These are behavioral comparisons. No code, tests or schemas were copied or executed. Other projects were evaluated from documentation, without resolving code revisions or reuse rights. Review licenses before any adaptation.

### 2. What GitHub actually exposes

**Verified specification.** Pin [REST version](https://docs.github.com/en/rest/about-the-rest-api/api-versions) `2026-03-10` and record it per run. Apply the following paths under `/repos/{owner}/{repo}`. Use JSON with raw Markdown bodies except where indicated. Ask for repository metadata, issues and pull requests read access for the selected repository. Check [endpoint permissions](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps) and exercise each requested family. A successful repository lookup alone proves little about the others.

| Family and primary source | Baseline | Incremental behavior and limits |
|---|---|---|
| [Repository](https://docs.github.com/en/rest/repos/repos#get-a-repository) | Read repository ID, full name, visibility and enabled features. | Resolve again before publishing. Abort on identity mismatch. Flag changes in visibility or read scope. |
| [Issues](https://docs.github.com/en/rest/issues/issues#list-repository-issues) | `/issues?state=all` includes PRs marked by `pull_request`. Save shared fields once. | `since` means updated **after** the timestamp. Overlap the boundary. The PR row carries an issue ID. |
| [PRs](https://docs.github.com/en/rest/pulls/pulls) | Get `/pulls/{number}` for each identified PR. Cross-check membership with `/pulls?state=all` on full runs. | The list supports sorting, with no documented `since`. Refresh changed PRs and those implicated by new comments. Revisit all on reconciliation. A pre-merge `merge_commit_sha` can represent a test merge. |
| [Issue comments](https://docs.github.com/en/rest/issues/comments#list-issue-comments-for-a-repository) | `/issues/comments` includes ordinary PR conversations. | Independent `since`. Resolve the parent from its issue URL against known repository identity. |
| [Inline comments](https://docs.github.com/en/rest/pulls/comments#list-review-comments-in-a-repository) | `/pulls/comments` spans PRs. Keep path, hunk, side, line range, original positions and commit IDs, reply and review IDs. | Independent `since`. An obsolete position can be null. Preserve original coordinates without guessing a line on today’s branch. |
| [Reviews](https://docs.github.com/en/rest/pulls/reviews#list-reviews-for-a-pull-request) | `/pulls/{number}/reviews` is paginated per PR. Preserve state including dismissed, body, actor, commit and submission time. | No documented repository-wide review cursor. Refresh affected parents and reconcile every PR periodically. Exclude [private pending reviews](https://docs.github.com/en/pull-requests/get-started/reviewing-pull-requests-quickstart) and their comments. Resolve ambiguous visibility before including content. |
| [Labels](https://docs.github.com/en/rest/issues/labels#list-labels-for-a-repository) and [milestones](https://docs.github.com/en/rest/issues/milestones#list-milestones) | `/labels` and `/milestones?state=all`. Store definitions separately, including returned archival or closed state. | Re-list both. No documented updated-since filter. Use IDs for assignments so renames do not rewrite every record. |
| [Timeline](https://docs.github.com/en/rest/issues/timeline) and [issue events](https://docs.github.com/en/rest/using-the-rest-api/issue-event-types) | Per-item timeline can expose transfers, force pushes and label changes. | Defer or explicitly budget another page chain per item. Snapshot fields alone lose transitions. |

**History boundary.** GitHub documents an [edit retention limit](https://docs.github.com/en/communities/moderating-comments-and-conversations/tracking-changes-in-a-comment) of the original and the latest 99 edits for covered items. Revision contents can be removed. [GraphQL edits](https://docs.github.com/en/graphql/reference/users#usercontentedit) can add available history and [review threads](https://docs.github.com/en/graphql/reference/pulls#pullrequestreviewthread) add resolution and outdated status. REST replies alone cannot establish resolution. The general [Events API](https://docs.github.com/en/rest/activity/events) caps its timeline at 300 events within 30 days. That cap does not describe the issue timeline. [Search](https://docs.github.com/en/rest/search/search) caps results at 1,000 and can return incomplete results. Neither is a safe baseline.

**Why REST first.** GraphQL can batch nested selections, attractive for review-heavy repositories. Each [connection](https://docs.github.com/en/graphql/guides/using-pagination-in-the-graphql-api) needs independent pagination, and [resource limits](https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api) permit partial data with errors, even HTTP 200 failures. Patch acquisition would still need another path. Revisit GraphQL if measured review fan-out blocks the target size or thread resolution becomes mandatory.


### 3. PR patches are evidence with a narrower guarantee

**Verified and observed.** The [PR endpoint](https://docs.github.com/en/rest/pulls/pulls#get-a-pull-request) describes patch retrieval but its displayed media list showed diff and omitted patch. One live request with `Accept: application/vnd.github.patch` worked. The separate lists cap [PR commits at 250](https://docs.github.com/en/rest/pulls/pulls#list-commits-on-a-pull-request) and [PR files at 3,000](https://docs.github.com/en/rest/pulls/pulls#list-pull-requests-files). Those caps and [display limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) do not establish a patch byte limit. A [mailbox patch series](https://git-scm.com/docs/git-format-patch) and a net diff represent different things.

**Recommendation.** Keep patches out of the default profile. If enabled, collect for the initial PR population and whenever base or head changes. Read metadata before and after the patch, compare repository, PR, base and head IDs, and retry a race within a limit. Require success status, expected media, complete transport and a recognizable payload within a documented byte budget. Record the exact bytes, requested media, observation time, both SHAs, length and digest. Keep a distinct outcome for a legitimate empty comparison only if independently confirmed. Never substitute an HTML login page, JSON error, net diff or a synthetic local patch.

Treat the selected profile as binding. A failed requested patch blocks that run. An explicit metadata-only run can proceed with patch coverage marked excluded or stale. Preserve the last successful artifact against its original SHAs. Validate associations before displaying it. Even stable endpoints can change between checks. Claim only that the server returned these bytes. An old force-pushed head, binary payload, merge topology or deleted fork may remain unrecoverable. A SHA in JSON does not retain a Git object. Do not fetch fork refs or apply patches automatically.

### 4. Representation and discovery

**Inferred design.** One independently cloneable archive per provider instance and repository ID. The root manifest supplies the namespace. One PR occupies one directory, including its issue-like conversation. Example paths use display numbers for lookup and immutable native IDs for children.

```text
README.md
manifest.json
schemas/1/manifest.json
schemas/1/record.json
labels/311.json
milestones/51.json
issues/17/record.json
issues/17/README.md
issues/17/comments/201.json
pulls/42/record.json
pulls/42/README.md
pulls/42/comments/202.json
pulls/42/reviews/303.json
pulls/42/review-comments/404.json
pulls/42/change.patch                 (only if captured)
```

| Candidate | Strength | Cost and disposition |
|---|---|---|
| [JSON](https://www.rfc-editor.org/rfc/rfc8259) per record | Standard parsers, precise nulls and typed nesting, small diffs and direct Git paths. | Many files. Use deterministic pretty JSON, UTF-8, LF and one final newline. Store bodies exactly as decoded strings. |
| [JSON Lines](https://jsonlines.org/) | Streaming export, useful for bulk discovery. | An edit changes a whole file blob. Sorting and duplicate event semantics complicate updates. Derive a compact listing on demand. Avoid duplicating all bodies. |
| [YAML](https://yaml.org/spec/1.2.2/) | Human-friendly multiline text. | Scalar resolution, aliases, quoting and round trips need stricter rules. Extra parser for a Go CLI. |
| [Markdown with frontmatter](https://jekyllrb.com/docs/front-matter/) | Natural rendering for one title and body. | Delimiters, embedded HTML, comments and nullable review anchors need conventions. Generate limited navigation pages instead. |
| Git blobs, trees and commits | Stable objects, path lookup, reuse of identical bytes and optional [pack deltas](https://git-scm.com/docs/gitformat-pack). | Private object formats, one ref per item or notes on source commits complicate browse and transport. Use ordinary files in one tree. Issues need no code commit. |
| Patches | Independent text artifact for review. | Can duplicate source and expose author addresses. Preserve bytes separately with the limits above. |

**Schema contract.** Ship versioned [JSON Schema 2020-12](https://json-schema.org/draft/2020-12) documents, examples and field meanings in the archive. One record schema can discriminate by `kind`. Embed supported definitions in the reader or validate their expected version and content. Never fetch arbitrary schema URLs. Check relationships in Go beyond structural schema checks. Reject unsupported major versions on write. Additive fields need a preservation rule for older writers. Fail closed if a rewrite would discard fields.

- Each record needs a typed native ID, parent identity where applicable, display number, provider URL, actor ID and observed login when available, times, state, raw Markdown, and typed links. Preserve a null actor and distinguish missing, null and empty. Encode native IDs as decimal or opaque **strings**. Avoid float conversion, duplicate keys and lossy invalid UTF-8 handling in [Go JSON decoding](https://pkg.go.dev/encoding/json). Sort unordered sets by ID. Preserve ordered sequences.
- Put GitHub-specific facts such as the issue ID of a PR, merge fields, draft flag, review anchors and review disposition under documented provider fields. Keep source timestamps separate from observation time. Do not rewrite every record with a fresh fetch timestamp. Record collection windows in the manifest and preserve change history via Git.
- Prefer an explicit field inventory over a second raw response dump. Omit volatile avatar URLs, permission blocks, transient mergeability computations, request headers and signed download URLs from metadata. Bodies may themselves contain secrets. Dropped API fields cannot be recovered offline. Document this loss and test the mapping against additive API changes.
- The root README explains what was captured, limitations and lookup paths. Generate a short per-item page with escaped title, state, quoted body and relative links to its children. The body duplication buys readable prose. No duplicated comment transcripts by default. Keep generated pages deterministic, strip active rendering from previews, avoid embedded remote images, and mark archived content as untrusted input for both people and agents.
- Start discovery with stable paths, field names and [`git grep` on a tree](https://git-scm.com/docs/git-grep). A record ID, title or SHA should lead directly to its source. For machine readers, enumerate `*/record.json` and follow typed relationships. Add a derived, body-free JSONL catalog only after timing real searches. No vector database, embeddings, model calls or background service.

For example, with `A` pointing at the printed bare archive directory, these are proposed offline operations using Git alone.

```sh
git --git-dir="$A" show forge-history:README.md
git --git-dir="$A" show forge-history:pulls/42/record.json
git --git-dir="$A" grep -n -i -F 'race condition' forge-history -- '*.json'
git --git-dir="$A" log -p forge-history -- pulls/42/reviews/303.json
```

**Manifest example, abbreviated and illustrative.** This example shows why “sync succeeded” requires qualification. A review scan visited only affected parents and one older comment remains unconfirmed. A full record would cover every configured family.

```json
{
  "format_version": 1,
  "origin": {"provider":"github","instance":"github.com","repository_id":"123","slug":"acme/widget"},
  "api_version": "2026-03-10",
  "run": {"mode":"incremental","start":"2026-12-19T10:00:00Z","end":"2026-12-19T10:01:00Z"},
  "coverage": {
    "issue_comments": {"mode":"since","from":"2026-12-18T09:55:00Z","checkpoint":"2026-12-19T10:00:00Z","pages":2,"seen":113,"stored":652},
    "reviews": {"mode":"affected_parents","parents_scanned":3,"known_parents":250,"last_full":"2026-12-12T10:00:00Z"},
    "patches": {"mode":"excluded"}
  },
  "unconfirmed": ["issues/17/comments/201.json"],
  "limitations": ["non_atomic_remote_scan","no_edit_backfill","no_thread_resolution"]
}
```

Also include producer version, declared filters, actor or access class without secrets, effective media, prior successful full scans, unique counts, known exclusions and artifact metadata. Keep unconfirmed records visibly marked until observed again. A delta must not mark untouched records missing. Record actual scanned parents or an equivalent reproducible set. A changed checkpoint warrants a manifest-only commit even with unchanged payloads. If the full candidate tree is identical, skip the commit. The tree already commits to its file contents. Separate per-file checksums become useful for non-Git exports such as [BagIt](https://www.rfc-editor.org/rfc/rfc8493).

### 5. Safe Git publication

**Verified mechanism, inferred design.** An orphan root means no source parents. It does not impose a confidentiality boundary.

| Destination | Consequence |
|---|---|
| Source `refs/heads/forge-history` | Best ordinary branch browsing. Included in [`push --all`](https://git-scm.com/docs/git-push), can collide with an existing branch and can be checked out in a [linked worktree](https://git-scm.com/docs/git-worktree). |
| Source `refs/forge/history` | Avoids ordinary branch pushes. [Mirror push](https://git-scm.com/docs/git-push) and [bundle --all](https://git-scm.com/docs/git-bundle) still include it. Ordinary clones need extra ref handling. Source hooks and objects are shared. |
| Separate bare archive, `refs/heads/forge-history` | Protects against accidental publication by source Git commands. Can be browsed with Git, cloned separately or bundled intentionally. Needs a known path, independent retention and separate backup. Recommended. |

1. Read source remote configuration only. Create the archive outside the checkout and its Git directory, in owner-private application data. No remotes, object alternates, linked worktrees or shared object stores. Set the bare repository’s HEAD to its own archive branch at initialization. Reject unrelated destinations and symbolic archive refs. Use an archive-specific identity. Do not inherit personal commit email by accident.
2. Run installed Git with explicit paths, controlled environment, empty templates and disabled hooks for the tool-owned archive. Inherited [Git environment overrides](https://git-scm.com/docs/git-init) can redirect writes. [Reference transaction hooks](https://git-scm.com/docs/githooks#_reference_transaction) can run even for plumbing commands. Clear inherited Git config, object, worktree and index overrides. Use fixed path components from validated IDs, regular blobs only and no shell interpolation. Never use titles, label names or patch paths as filesystem instructions.
3. Stage response data privately. Validate the entire selected snapshot before making any commit. Batch [`hash-object -w --no-filters --stdin-paths`](https://git-scm.com/docs/git-hash-object) over generated safe paths. Reuse unchanged subtree IDs and build changed trees bottom-up with [`mktree -z --batch`](https://git-scm.com/docs/git-mktree). Read via [`cat-file --batch`](https://git-scm.com/docs/git-cat-file). A temporary `GIT_INDEX_FILE` with [`read-tree`](https://git-scm.com/docs/git-read-tree), `update-index --index-info` and `write-tree` is viable if path updates prove simpler. Never use checkout, stash or the user’s index.
4. Validate the staged tree, then [`commit-tree`](https://git-scm.com/docs/git-commit-tree) with no parent initially and only the prior archive tip subsequently. Use [`update-ref --no-deref`](https://git-scm.com/docs/git-update-ref) against the exact old tip, or an empty expected value for creation. Read all inputs from that pinned old tip. On conflict, discard the candidate and restart from the winning tip. Never silently force. The ref move publishes content, manifest and cursors together. A crash can leave private unreachable objects. It need not expose an incomplete snapshot.
5. Keep network publication absent in v0.1.0. Explain that sharing a branch or bundle shares earlier revisions, potentially including deleted secrets, personal data and patches. Removing a file at the tip leaves older copies. [GitHub’s removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository) describes the difficulty of removing copies from clones. A later sharing feature needs an explicit destination and scope, and a separate reviewed export for redaction. Local file permissions do not encrypt backups.


### 6. Synchronization and proof of coverage

**Inferred protocol.** Aim for repeatable convergence when the source becomes quiet. Each commit is locally atomic. GitHub does not provide a documented shared snapshot token across these endpoints.

1. **Bind the source.** Resolve one GitHub.com repository, check its ID against the manifest and record the access context without credentials. A different principal, new family, changed filter, version or unexpectedly reduced visibility needs explicit validation and a fresh baseline for affected data. A token can lose scope without changing the user. Prior success is no guarantee.
2. **Choose the window.** Before fetching page one, record a conservative start using the server’s response date where credible. For each incremental stream, request from its previous successful start minus overlap, for example five minutes initially. That interval is a tunable hypothesis. Never advance to the maximum timestamp seen or the local completion time. Reject clock anomalies or fall back to a full scan. Overlap handles equal seconds and some delayed visibility. It cannot guarantee delivery.
3. **Traverse.** Request up to 100 items per page where supported. Follow the [`Link` header’s next relation](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) until exhausted. Validate host, HTTPS and repository scope, including permitted numeric-ID routes. Reject repeated links, malformed continuations, failed decoding, truncated bodies and inconsistent IDs. Deduplicate identical overlaps by native key. Re-read conflicting versions or abort. Treat a full final page with ambiguous pagination as suspect. Keep the prior archive intact.
4. **Join.** Union changed issue rows, conversation parents and inline parents. Hydrate missing parents and changed PRs. Refresh their submitted reviews and relevant patches. A child absent from its parent’s last fetch may have changed independently. Explicitly classify unavailable external references, such as a removed fork, without inventing actors. A broken required local relationship fails validation.
5. **Reconcile.** On initial and full runs traverse every selected collection, including reviews on closed PRs. Cross-check PR membership, compare compatible child counts where available, and investigate unexpected drops. Re-read changes from the start boundary to reduce races. If evidence conflicts, repeat affected scans within a bound or stop. Gate unusually large drops for review even after HTTP 200. A successful delta reports exactly which parents were revisited. Show the last full scan age and recommend scheduled full scans to callers. No scheduler is required.
6. **Commit once.** Check required coverage, schemas, identities, paths, relationships, derived pages and artifact associations. Any incomplete required traversal aborts the entire run. Keep the previous tip and checkpoints. Return a redacted diagnostic with failing family and retry guidance. With no successful prior capture, report no snapshot. Failure logs stay outside the archive. Private staging can be discarded. A clean retry is simpler than persisted resume for the first release.

**Deletion and transfer rules.** Default to retention. The observations below concern an existing archived record.

| Observation | Action |
|---|---|
| Missing in a delta | No state change. |
| Timeout, rate limit, malformed page, rejected redirect, inconsistent count, 401, 403, 404, or partial GraphQL data | Stop a required retrieval. Never delete or advance checkpoints. A [private resource can return 404](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api). |
| Absent after an otherwise validated full enumeration | Carry the prior bytes forward. Mark last-known and unconfirmed, with evidence and date. Probe individually where practical. Unexpected unexplained inconsistencies block the run. |
| Specific [Get an issue](https://docs.github.com/en/rest/issues/issues#get-an-issue) returns 410 with confirmed repository read access | GitHub documents this case for a deleted issue. If supported, store a separate provider deletion observation from a deliberate reconciliation probe. Keep the record. Never generalize 410 to unrelated endpoints or turn a failed list into a deletion. |
| Point lookup redirects after transfer | Resolve identity before following. Store a provenance link if verified, retain the old record and do not silently begin collecting another repository. |

**Rate handling.** Follow GitHub’s [rate documentation](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) and [REST best practices](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api). Start serially. Inspect remaining quota and reset. On rate-limited 403 or 429 respect `Retry-After`, then exhausted-quota reset when applicable. Otherwise wait at least a minute for a secondary limit, use increasing delays with jitter and cap retries. Do not retry permission failures as throttling. Bound retries on transport and 5xx failures. Allow cancellation during waits. Never send tokens to an arbitrary redirect target. Use read-only credentials supplied outside arguments. Do not commit credentials, headers, raw URLs containing secrets or token-dependent caches.

An authorized conditional GET returning 304 can save primary quota. Only reuse a validated body for the exact URL, media type, API version and visibility context. Revalidate each page independently. A page-one 304 says nothing about page two. Skip persistent HTTP caching initially if the archive lacks a safe page mapping.

**Illustrative lower bounds.** Let `P` be the PR count. Let `B` equal one repository lookup plus the page counts for issues including PRs, conversation comments, inline comments, labels and milestones, at least one request per collection. A baseline with individual PR detail and one review page per PR costs `B + 2P`. Add `ceil(P/100)` for a nonempty PR list cross-check, another repository check, overflow review pages, catch-up passes and retries. Patches with a second metadata check add `2P`. These are models, with no measured throughput guarantee.

| Input | B | Core before cross-checks | With guarded patches |
|---|---:|---:|---:|
| 1,000 items including 250 PRs, 3,000 conversation comments, 500 inline, 50 labels, 5 milestones | 48 | 548 | 1,048 |
| 20,000 items including 10,000 PRs, 50,000 conversation comments, 50,000 inline, 50 labels, 5 milestones | 1,203 | 21,203 | 41,203 |

Unauthenticated public access normally allows 60 requests per hour per IP. A personal token typically shares 5,000 per hour with other activity. Even the small example exceeds one anonymous window. The larger one needs at least five full personal-token budgets for core and nine with patches. Before committing to individual detail requests, compare the paged PR list with the field inventory. If it contains everything needed, replace `P` detail calls with list pages for metadata-only full runs. Review pages remain the main cost. Large archives may justify validated local resume later.

**What verify can establish.** Run [`git fsck --full`](https://git-scm.com/docs/git-fsck) in the independent store and check the selected tip’s manifest, supported schema, branch ancestry, unique identities, paths, counts, parent links, external-reference exceptions, patch digests and generated navigation. Treat dangling objects from interrupted writes separately from corruption. Print integrity and coverage separately. Valid data can be stale or unconfirmed. Compare remote state only during collection. Even a clean scan cannot prove every historical event was accessible. Git object integrity alone cannot establish authorship or detect wholesale replacement without a trusted external tip.

### 7. Identity, provider boundaries and migration

**Verified constraints.** [Repository transfers](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) can preserve redirects until someone reuses the original location. [Issue transfers](https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/transferring-an-issue-to-another-repository) may change associations. [GraphQL node ID formats](https://docs.github.com/en/graphql/guides/migrating-graphql-global-node-ids) have changed. [GitLab IDs and IIDs](https://docs.gitlab.com/api/rest/#id-vs-iid) distinguish persistent IDs from project-local numbers. [GitLab discussions](https://docs.gitlab.com/api/discussions/) group notes, and [merge request diffs](https://docs.gitlab.com/api/merge_requests/#list-merge-request-diffs) can flag oversized changes. [Gitea](https://docs.gitea.com/development/api-usage/) and [Forgejo](https://forgejo.org/docs/latest/user/api/usage/) share page and limit parameters, Link headers and instance OpenAPI documents. Test installed versions before assuming identical semantics.

**Recommendation.** Key records by provider, canonical instance, repository native ID, kind and native record ID. Add parent scope if a future provider only guarantees parent-local uniqueness. Save both GitHub IDs on a PR, its opaque node ID as an alias, and its number as a locator. A different ID at an occupied path is a conflict. Retain prior slugs for a verified same-ID rename. On same slug with a new ID refuse to merge. Cross-provider moves create a new archive and explicit provenance mapping. Never merge by matching title, number, login, timestamp or commit alone. Moving the archive itself needs only a complete clone or self-contained bundle of its history, then offline verification. Test that independently of re-import to a forge.

**Standards.** [Friendly Forge Format v4](https://f3.forgefriends.org/) is the closest exchange candidate. It defines a JSON hierarchy, assets and VCS storage. Its [review schema](https://f3.forgefriends.org/schemas/index.html#review) enumerates four states without GitHub’s [dismissed state](https://docs.github.com/en/rest/pulls/reviews#dismiss-a-review-for-a-pull-request). Its [compliance matrix](https://f3.forgefriends.org/compliance.html) names several target forges. Do a field-by-field round trip before claiming compatibility. A later exporter should list unsupported fields and losses. [ForgeFed](https://forgefed.org/spec/) covers federation messages. It supplies terminology but does not establish checkpoint or archive integrity rules.

Use a concrete GitHub collector in Go. Keep its URLs, DTOs, rate logic and cursors together. Pass validated records, observed coverage and artifact bytes to storage code that knows nothing about HTTP. Keep the common envelope small and provider details explicit. Extract shared operations when a second adapter demonstrates them. Avoid a plugin runtime, universal review enum, or generic timestamp cursor.

### 8. CLI and distribution

Keep `git-forge` on PATH and identify Hypomnema in `git forge --version`. [Leleat/git-forge](https://github.com/Leleat/git-forge) already uses the same invocation, and [another package](https://docs.rs/crate/git-forge/0.1.0) uses the name. Document checks for an existing executable and Git alias. Never overwrite another installation silently. The distribution assumption is one Go binary plus the Git installation required for `git forge`. No `gh`, database, daemon, container or model runtime.

| Proposed invocation | Semantics |
|---|---|
| `git forge archive` | First full capture. Use `origin` only if unambiguous and supported. Show resolved source, private destination and scope. On an existing archive explain how to sync. Never reset it. |
| `git forge archive --remote upstream` | Read that remote’s fetch URL. Parse supported SSH and HTTPS forms without contacting the Git remote or running remote helpers. Reject unsupported hosts. |
| `git forge archive --repo owner/repository` | Explicit GitHub.com source, valid outside a checkout. Mutually exclusive with `--remote`. |
| `git forge sync` | Update an existing archive using its stored profile. Allow the same source selectors on subsequent commands. Add `sync --full` for reconciliation and backfill. |
| `git forge status` | Offline source, archive path, tip, last success, last full scan per family, excluded or stale coverage and unconfirmed counts. |
| `git forge verify` | Offline checks with nonzero exit on integrity failure or unsupported version. Show limitations even when checks pass. |

A small default locator can use a normalized first-known host and slug under private user data solely to find an archive. Confirm its stored ID before every online update. Print the absolute location. Permit explicit local archive selection for moved archives and disconnected inspection, for example `--archive-dir`. Reject ambiguity and unsafe destinations. A slug change must never silently fork history during sync. Keep publication outside all commands.


### 9. Focused experiments

**Observed, 19 December 2026.** Experiments ran outside the workspace. The only ref written was a scratch tree ref. No user repository or global Git configuration changed. No external project code was executed.

**A. One live public PR.** Three anonymous GETs used the same API version. To reproduce, run in an empty scratch directory. Inspect only the selected fields from the two JSON responses. The third request writes an inert patch.

```sh
base=https://api.github.com/repos/octocat/Hello-World
version='X-GitHub-Api-Version: 2026-03-10'
curl -q -fsS -H "$version" -H 'Accept: application/vnd.github+json' "$base/issues/1"
curl -q -fsS -H "$version" -H 'Accept: application/vnd.github+json' "$base/pulls/1"
curl -q -fsS -D - -H "$version" -H 'Accept: application/vnd.github.patch' "$base/pulls/1" -o sample.patch
wc -c sample.patch
git apply --stat <sample.patch
```

[Issue 1](https://api.github.com/repos/octocat/Hello-World/issues/1) returned ID `872858` and a PR marker. [PR 1](https://api.github.com/repos/octocat/Hello-World/pulls/1) returned ID `140900`. The number and node ID matched. Both reported 2,500 ordinary comments, and the PR reported 61 inline comments and one commit. Patch negotiation returned HTTP 200, selected version `2026-03-10`, media type `application/vnd.github.patch`, 782 bytes and one changed file. The mailbox header matched head `7044a8a032e85b6ab611033b2ac8af7ce85805b2`. Only statistics were read. One small closed PR cannot establish patch completeness, comment visibility, private access or behavior on large diffs.

**B. Git compare-and-swap.** Darwin arm64, Git 2.56.1, empty bare scratch store, no system or global Git configuration. The following reproduces the tree-only probe with explicit shell variable braces.

```sh
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_ATTR_NOSYSTEM=1
git init -q --bare --template= archive.git
cd archive.git
a=$(git mktree </dev/null)
b=$(printf 'one\n' | git hash-object -w --stdin)
c=$(printf '100644 blob %s\trecord.json\0' "$b" | git mktree -z)
r=refs/forge/test
git update-ref --no-deref "$r" "$a" ''
git update-ref --no-deref "$r" "$c" "$a"
if git update-ref --no-deref "$r" "$a" "$a"; then exit 1; fi
test "$(git rev-parse "$r")" = "$c"
test ! -e index
git show "${r}:record.json"
git fsck --full --no-dangling
```

Git rejected the stale writer with `cannot lock ref` and the expected and actual tree IDs. Reading the ref printed `one`. No index appeared. The object check passed. The file contained only a marker. This tests old-value validation on a non-branch ref. Commit publication, hook isolation, crash recovery and invariance of a dirty source checkout still require integration tests.

**C. Pagination counterexample.** Python list simulation with page size two. Use `first = list("ABCD")[:2]`. If A is updated and moves to the end, `first + list("BCDA")[2:]` gives ABDA. C is missed and A repeats. If A disappears and E enters, `first + list("BCDE")[2:]` gives ABDE. Four unique IDs, matching count, C still missing. Assertions confirmed both. This demonstrates a property of mutable offset pagination. It does not measure frequency on GitHub. Even perfect retry logic needs periodic reconciliation and retention.

**D. Process cost.** Darwin arm64, Git 2.56.1. Generated 300 local tiny files with numeric string IDs 0 through 299 and body `hello`. In Python, timed three rounds with `time.monotonic()`. Compared concatenating 300 `git --git-dir=archive.git hash-object --no-filters --stdin` calls with one `git --git-dir=archive.git hash-object --no-filters --stdin-paths` receiving the same ordered newline-delimited paths. Asserted byte-identical OID output each round. Medians were 2,733.7 ms and 13.6 ms. These measurements include Python and process startup, exclude object writes and network time, and concern one host. They support batching before adopting a Git library.

## Rejected or already tried

- **Mirror plus a Markdown dump** is sufficient for occasional offline reading. It lacks typed associations, coverage and safe incremental checkpoints. Use existing tools if those are unnecessary.
- **An in-source orphan branch by default** is convenient for publishing. It conflicts with strict isolation from source-wide pushes. A custom ref narrows that risk and complicates retrieval.
- **Delete absent rows after a successful scan** fails the pagination counterexample. A smaller result can also reflect access loss.
- **Parent timestamp as a universal cursor** lacks a documented child-update guarantee and misses initial backfill of newly selected families. Re-fetch independent streams.
- **Complete history, automatic restore and automatic publication** exceed what the evidence supports. A local archive can preserve material the host subsequently removes.
- **Store every API response, all generated prose and a search database** increases duplication, privacy exposure and change noise. Keep one canonical record, a narrow readable view and a rebuildable discovery path.

## Reopen when

- If carrying an archive in every source clone becomes essential, evaluate explicit publication to a reviewed destination with its own retention policy.
- If a representative baseline spans multiple quota windows, measure list-only PR retrieval, GraphQL review batching and resumable private staging. Resume data must be revalidated and must never move committed cursors.
- If real searches or directory browsing become slow, measure a compact catalog and deterministic sharding before changing the layout.
- If preserving intermediate edits or decisions becomes a requirement, add a separate event and edit capture profile. Report gaps in availability and retention.
- If a second provider is funded, run a field-level F3 round trip and compare native pagination, review and transfer semantics before sharing interfaces.

## Open questions

1. **Archive portability.** Does a separate Git archive meet the intended meaning of “within Git”? It maximizes publication safety but adds a second backup responsibility.
2. **Target size and freshness.** What PR count and full reconciliation interval must a normal token support? This controls review strategy and whether restart-only staging is practical.
3. **Patch contract.** Is a recorded server response enough, or must users be able to reconstruct a specific code tree? The second goal needs retained source objects and a different storage budget.
4. **Visibility and retention.** Which private data, historic edits and identity fields may be retained? What is the removal process for secrets or personal information already present in Git history?
5. **Unknown API edge cases.** Test disabled issues with PRs enabled, archived labels, deleted users and forks, transfer redirects, draft reviews, permission reductions returning HTTP 200, and large, empty, binary or force-pushed patches. Do not promise those cases before testing.

### Roadmap and candidate issues for v0.1.0

These are unfiled candidates in dependency order. Use the research slug above once a target repository has a verified identity.

| Stage | Deliverable | Acceptance evidence |
|---|---|---|
| 1. Define the archive contract | Field inventory, typed identities, versioned schemas, example tree, scope limits and CLI naming checks. | A fixture containing one issue and one PR with both IDs, an inline reply, a dismissed review, a null actor and a renamed label remains understandable without Hypomnema. Large IDs survive round trips. |
| 2. Prove isolated storage | Local archive creation, batched plumbing, old-tip check, offline status and verification. | Check dirty source files, index bytes, HEAD, refs and config before and after. Inject interruption, hostile inherited Git variables, symbolic ref and concurrent writers. Verify no archive ref or object reaches a source-only mirror. |
| 3. Capture a full baseline | GitHub.com REST with pinned version, independent page chains, read-only credentials, all core families and private staging. | Test multiple pages, closed items, review pagination, malformed continuation, auth failures, 429, 5xx, truncated JSON, cancellation and parent conflicts. A failed required page leaves the previous tip and checkpoints unchanged. |
| 4. Add incremental reconciliation | Overlapping stream windows, affected PR refresh, `sync --full` and explicit unconfirmed state. | Simulate equal timestamps, edits to old comments, late arrivals, a missed review dismissal, a permission drop, name reuse and both pagination counterexamples. After source quiescence full reconciliation converges without erasing prior observations. |
| 5. Validate usability and cost | Deterministic README pages, offline search, integrity and coverage summaries, release binaries and help. | Clone only the archive offline. Find a discussion and prior edit, detect a corrupted link and explain stale coverage. Compare list versus detail fields and count requests on representative repositories. Verify `git forge --version` resolves to Hypomnema. |
| 6. Gate optional patches | Add opt-in capture only after validating identity checks, coverage states and failure behavior. | Exercise a moving head, binary, empty, oversized and unavailable response. A failed patch profile never advances the tip. If this gate fails, release metadata-only with explicit exclusions. |

**Release criterion.** A user can preserve and inspect a known GitHub conversation offline, understand what the tool missed, repeat synchronization safely and retain control over disclosure. No implementation, published archive, filed issue or upstream change forms part of this research.

