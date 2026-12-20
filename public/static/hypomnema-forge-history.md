Question: How can Hypomnema safely keep a portable forge-history branch in the source repository, and which remaining fidelity and cost assumptions survive testing?
Target: Hypomnema (empty local workspace, no verified owner/repository or Git revision)
Sources: hypomnema-forge-archive, GitHub REST 2026-03-10, Git 2.56.1, cli/cli, jqlang/jq, git/git
Status: current
Issues:

# Hypomnema · Shipping an in-repository archive

Focused follow-up · 19 December 2026 · Slug `hypomnema-forge-history`

## Decision

**Keep the archive on `refs/heads/forge-history` in the source repository.** Its first commit has no parents. Every subsequent commit has exactly one archive parent. This decision supersedes the [earlier report](hypomnema-forge-archive.md) on storage, standalone operation, publication and related acceptance tests. The earlier document remains intact.

The product can guarantee that **Hypomnema never initiates publication during collection**. It cannot guarantee that a user’s other Git commands, mirror jobs, hooks or backups will never publish this branch. Treat the first local write as a disclosure decision. Traveling with the repository requires someone to share the branch. Once shared, ordinary full clones can receive its history.

| v0.1.0 decision | Reason |
|---|---|
| Use paged PR summaries for full scans. Fetch individual details selectively. | All common fields matched across 11 comparisons. Detail-only fields include merge actor and statistics. |
| Detect capped collections and restart comment enumeration with overlapping time windows. | Two repositories ended with a valid-looking last page that missed months of comments. |
| Keep mandatory metadata collection atomic. Preserve old records on absence. | Permissions and moving pagination prevent reliable deletion inference. |
| Use one conditional ref transaction, with checks while prepared. | Competing writes serialized. A stale writer failed safely. A symbolic ref could still be overwritten. |
| Require deliberate sharing through ordinary Git. Do not install hooks or edit push configuration. | Existing controls have important bypasses and changing defaults affects unrelated workflows. |
| Keep compact Markdown navigation by default. | Full sampled conversation text improved reading but grew a packed tree by 47% and duplicated search hits. |
| Keep patches out of the default profile. | A tested deletion patch carried reverse data for an 11 MB executable. |

**Evidence.** Observed results come from public anonymous GETs and isolated local experiments on Darwin arm64. Verified behavior comes from linked specifications. Recommendations and request budgets are inferences. API rows and documentation can change. PR numbers identify live resources, not immutable source revisions. No provider code was copied or run. No product files, branches, commits, pushes or global settings were created or changed.

## Findings

### 1. What a PR list can replace

**Observed.** For each repository, request `GET /repos/{owner}/{repo}/pulls?state=all&per_page=100` with `X-GitHub-Api-Version: 2026-03-10`. Read the first and advertised last page. For the first examples of open, closed unmerged, merged and draft states available in those samples, compare each top-level value against `GET /repos/{owner}/{repo}/pulls/{number}`. Use JSON object equality, including nested fields.

| [PR list contract](https://docs.github.com/en/rest/pulls/pulls#list-pull-requests) | Detail examples by number | Shared fields differing | Head repo null on first 100 |
|---|---|---:|---:|
| [cli/cli](https://api.github.com/repos/cli/cli/pulls?state=all&per_page=100) | [15389](https://api.github.com/repos/cli/cli/pulls/15389), 15386, 15381, 15357 | 0 | 3 |
| [jqlang/jq](https://api.github.com/repos/jqlang/jq/pulls?state=all&per_page=100) | [3862](https://api.github.com/repos/jqlang/jq/pulls/3862), 3860, 3852, 3842 | 0 | 9 |
| [git/git](https://api.github.com/repos/git/git/pulls?state=all&per_page=100) | [2530](https://api.github.com/repos/git/git/pulls/2530), 2526, 2525 | 0 | 1 |

All 11 detail responses added the same 12 keys.

- `merged`, `merged_by`, `comments`, `review_comments`, `commits`, `changed_files`, `additions`, `deletions`.
- `maintainer_can_modify`, `mergeable`, `mergeable_state`, `rebaseable`.

Lists carried IDs, body, title, labels, milestone, assignees, requested reviewers and teams, draft, state, `merged_at`, base and head metadata. Preserve `merged_at` as reported. Avoid manufacturing a provider-supplied `merged` flag or merge actor. Allow null fork metadata. Do not use volatile mergeability fields to trigger archive changes.

The first [issue](https://docs.github.com/en/rest/issues/issues#list-repository-issues) pages contained 47, 84 and 100 PR markers respectively. All 231 joined by number to a sampled PR row and carried ordinary comment counts. These counts can expose discrepancies after collection. They do not measure inline comments or prove complete visibility. In `git/git`, the embedded repository object had `has_issues=false` and `has_pull_requests=true`. The issues endpoint and ordinary PR comments still worked. **Never skip the shared issue endpoints solely because issues are disabled.**

**Decision.** Define the core schema against list fields. Join issue metadata and PR summaries by verified repository ID plus number, preserving both native IDs. On incremental runs, request detail for newly affected PRs instead of paging the entire list when cheaper. Project both paths into the same schema. Avoid adding fields opportunistically that later disappear after a list refresh. If merge actor becomes mandatory, budget an explicit detail request for merged PRs or validate an alternate source. The [detail endpoint](https://docs.github.com/en/rest/pulls/pulls#get-a-pull-request) remains useful for inconsistencies and patch guards. List equivalence is a sample result, not an API guarantee.

### 2. The last page can be incomplete

**Observed counterexample.** [GitHub pagination](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api) explains how to follow links. It does not guarantee that the last accessible offset spans every record. For [cli/cli](https://api.github.com/repos/cli/cli/issues/comments?per_page=100&page=300) and [git/git](https://api.github.com/repos/git/git/issues/comments?per_page=100&page=300), `/issues/comments?per_page=100` advertised page 300 as last. Page 300 returned 100 rows, no next link and only previous and first links. Page 301 returned HTTP 422 explaining the resource pagination limit. A reverse-order sample contained much newer rows.

| Repository | Default page 300 ended, UTC | Newest sampled creation, UTC | Updated-order page 300 ended, UTC | Overlapping follow-up |
|---|---|---|---|---|
| cli/cli | Oct 10 11:37:51 | Dec 19 14:04:16 | Oct 11 13:36:48 | 17 advertised pages, 11 rows on final page |
| git/git | Jul 25 01:16:01 | Dec 19 13:48:27 | Jul 25 01:16:04 | 25 advertised pages, 73 rows on final page |

All dates are in 2026. Reproduce on a public repository with the same API version using these query suffixes on `/issues/comments`.

```text
?per_page=100&page=300
?per_page=100&page=301
?per_page=100&sort=created&direction=desc
?per_page=100&sort=updated&direction=asc&page=300
?per_page=100&sort=updated&direction=asc&since=<last_updated_at_minus_5_seconds>
```

The last request used `2026-10-11T13:36:43Z` and `2026-07-25T01:15:59Z` respectively. First pages overlapped the preceding sample by one and four IDs. The new final pages reached Dec 19. The test read boundary samples and the new final pages. It did **not** traverse all intermediate pages or prove a complete historical export. A [community report](https://github.com/orgs/community/discussions/183392) describes a similar ceiling. Treat 30,000 as an observed warning threshold for this route, not a universal documented maximum.

**Recommended reader.**

1. For [ordinary](https://docs.github.com/en/rest/issues/comments#list-issue-comments-for-a-repository) and [inline](https://docs.github.com/en/rest/pulls/comments#list-review-comments-in-a-repository) comments, request updated ascending with explicit direction and maximum supported page size. Follow server next URLs intact after validating transport, instance and scope. The three issue lists actually returned `after` plus `page` and no last link. Synthesizing the next integer would drop the cursor.
2. Check order, required keys, page-chain cycles, distinct IDs, timestamp regressions and conflict versions. Stop on malformed or failed required pages. A full final page can legitimately contain exactly 100 items. Probe with an overlapping `since` window when the terminal page is full or the collection approaches a known ceiling. Compare against a recent descending sample as another warning signal.
3. Keep the intra-run window boundary separate from the durable checkpoint. Within one traversal, overlap the last observed update time and deduplicate by native ID. Require progress in covered time or IDs. If a new window has only known IDs, finishes below the cap and agrees with the recent sample, it can terminate. A saturated timestamp bucket with no safe advance, conflicting versions or continuing unexplained gaps must fail. Never advance one second just to escape a tie. Fall back to per-parent enumeration only if implemented and validated. Otherwise report unsupported coverage.
4. Save the **run start** with overlap for the next incremental run only after all required families validate. Re-read changes from the start boundary at the end of long runs. Full reconciliation still matters because mutable pages and visibility changes can omit records. Five seconds was a probe parameter, not a proven delay bound.
5. The same cutoff was not demonstrated for PR lists or inline comments. PR listings lack a documented `since`. Cross-check their ID set against issue markers and hydrate known missing numbers. If membership remains unresolved, fail the scan. A clean-looking last page alone must never authorize removal.

### 3. Cost of baseline and reconciliation

**Measured inputs, modeled totals.** All rows use page size 100. PR count is inferred from the last page number and its returned length. Issue page count is a planning proxy from the highest sampled issue number divided by 100, rounded up. Number gaps and transfers make this inexact. Comment page counts use last links plus the tested overlapping extension for the two capped feeds. Review cost assumes one [review request](https://docs.github.com/en/rest/pulls/reviews#list-reviews-for-a-pull-request) per PR including zero-review PRs. Additional review pages cost extra.

| Repository | PRs | Issue / PR pages | Ordinary / inline pages | List-based full | With every PR detail | With guarded patches for all |
|---|---:|---:|---:|---:|---:|---:|
| cli/cli | 4,976 | 154 / 50 | 317 / 134 | 5,635 | 10,611 | 20,563 |
| jqlang/jq | 1,386 | 39 / 14 | 172 / 18 | 1,633 | 3,019 | 5,791 |
| git/git | 2,204 | 26 / 23 | 325 / 44 | 2,626 | 4,830 | 9,238 |

The list-based estimate adds two repository identity checks, one labels page and one milestones page to the table inputs and one review request per PR. The other columns retain the PR list cross-check and add either one detail or two details plus one patch per PR. No retries, extra review pages, catch-up reads, time-window probes or access diagnostics are included. These are neither observed whole runs nor upper bounds.

**Implication.** Even after removing individual details, reviews consume about 88% of the `cli/cli` estimate. Its baseline alone exceeds a typical personal token’s [5,000 requests per hour](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). A full review reconciliation has the same fan-out. For a quiet delta, two repository checks, three one-page change streams and two catalogs cost roughly seven calls. Ten affected PRs add about 20 calls for detail and reviews. This deliberately leaves untouched reviews unverified. No documented guarantee says that a review edit or dismissal always advances a parent timestamp.

**v0.1.0.** Publish the coverage difference between delta and full. Revisit all reviews on full scans. Estimate outstanding calls after enumeration, show progress, honor primary resets, secondary limits, cancellation and bounded backoff per [GitHub guidance](https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api). A long run may wait across quota windows without publishing intermediate tips. Avoid a fixed wall-clock promise. If multi-window runs must survive process restarts, private resumable staging needs separate validation. Do not persist cursors alone. Defer GraphQL batching until measured review costs justify its independent nested pagination and error handling.


### 4. Permission loss and ambiguous disappearance

**Verified limits.** [Authentication errors](https://docs.github.com/en/rest/authentication/authenticating-to-the-rest-api) include 401, 403 and intentionally ambiguous 404 responses. GitHub’s [troubleshooting guide](https://docs.github.com/en/rest/using-the-rest-api/troubleshooting-the-rest-api) describes access-filtered results. `X-Accepted-GitHub-Permissions` states endpoint requirements, not the current grants. `X-GitHub-SSO` partial results are useful where applicable, especially across organizations. Absence of that header proves nothing. Neither successful HTTP status nor stable account ID proves unchanged access.

**Before and after collection.** Compare repository ID, owner ID, canonical name, visibility, feature flags, declared access class and requested families. Identify the requesting account where supported. Keep identity diagnostics local and credentials out of Git. Revalidate each family through actual reads. A new clone may lack the previous collector context. Require a baseline for newly requested families or materially changed access. Avoid treating changes in an account login alone as a repository change. [Disabling issues](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-issues) or [disabling PRs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-pull-requests) can hide retained data.

| Observation | Required response |
|---|---|
| A delta omits a known record | Leave it untouched. Absence carries no meaning. |
| Required request fails, coverage shrinks without explanation, or previous access cannot be reproduced | Abort the candidate. Keep old tip, bytes and checkpoints. Report affected family and evidence locally. No threshold makes a smaller loss safe. |
| A full scan misses one or more old IDs | Compare sets, repeat affected windows, then probe by ID where possible. If visible, repair and repeat the inconsistent traversal. An unresolved retrieval error blocks the run. If a valid enumeration cannot establish current visibility for a resource with no lookup, retain it as unconfirmed and cap the stated coverage. |
| Specific [Get an issue](https://docs.github.com/en/rest/issues/issues#get-an-issue) returns 410 with confirmed repository read access | Record provider-reported deletion only as an explicit reconciliation observation, preserving the old bytes. A generic 410, a 404 and a failed page never mean deletion. |
| Issue lookup returns 301 | Verify transfer destination independently. Link the provenance when established. Never pull an unrelated destination into this archive merely because a URL redirected. |
| Repository slug changes with identical repository and owner IDs | Retain old slug as alias after revalidation. Same slug with a different repository ID is a hard stop. |
| Owner or visibility changes, including same-ID transfer | Pause for explicit reauthorization of the association and audience before new collection or sharing. [GitHub can redirect Git pushes](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) until an old slug is reused. |

Record traversal mode, start and end, unique counts, recovered gaps, exclusions, unresolved IDs, review parents revisited and last full observation. Show integrity and freshness separately. Avoid a global `complete: true`. No experiment here involved private tokens, changed grants or live transfers. Silent omission of a previously unseen resource remains undetectable in general.

### 5. Atomic writes in an existing source repository

**Observed, Git 2.56.1, files ref backend.** A scratch non-bare repository had an unborn HEAD, an indexed file and different unstaged contents. Probes used only trees and temporary refs under `refs/forge/`. No branch or commit was created.

| Probe | Result |
|---|---|
| Five rounds, eight simultaneous `update-ref --no-deref` writes from the same expected tree to eight distinct trees | Exactly one winner per round. The resulting ref matched that writer. HEAD, index, config and working file bytes were unchanged. |
| Explicit transaction paused after `prepare: ok` | Explicit abort and EOF retained the original value and released the lock. Killing the subprocess with SIGKILL retained the original value **and left a lock file**. |
| Symbolic test ref resolving to the expected old tree | An ordinary conditional `--no-deref` update succeeded and replaced the symbolic ref itself. Its target stayed unchanged. During a separate prepared transaction, `symbolic-ref` still exposed the alias and a competing retarget failed to acquire the lock. |
| `git --git-dir=.git hash-object -w --stdin` with a controlled `GIT_OBJECT_DIRECTORY` | Git put the blob in the alternate scratch path. Reading with a clean environment could not find it. Explicit `--git-dir` alone is insufficient. |
| Command-scoped named `reference-transaction` hook with `core.hooksPath=/dev/null` | The marker hook ran three times. Disabling the event in this Git version suppressed it. A rejecting hook stopped an update with exit 128 and preserved the old value. |

**Reproduction outline.** Use an isolated `git init --template=` with system and global config disabled. Stage a marker then modify it. Generate old and new trees with `mktree` and `hash-object -w --stdin`. Initialize a scratch ref to the old tree. Race eight processes with the same old OID. For the interruption cases run `git update-ref --no-deref --stdin` and send the following lines, substituting tree IDs.

```text
start
update refs/forge/test NEW OLD
prepare
```

Read acknowledgments before aborting, closing stdin or terminating the child. Use distinct scratch refs after a hard kill. For the hook probe configure `-c hook.sample.event=reference-transaction` and `-c 'hook.sample.command=echo invoked >>hook.log'` on that scratch command only. This tests the ref mechanism, not branch-specific restrictions or real commit durability.

**Recommended transaction.**

1. **Establish trust and destination.** Require an existing source Git repository even for `--repo`. That flag identifies the API source, never an implicit destination elsewhere. Print the resolved local repository and canonical provider together. Reject a mismatch with an existing manifest. An explicit source different from the remote needs deliberate acknowledgment. Require a trusted Git executable and trusted repository administration. Git’s [security guidance](https://git-scm.com/docs/git#_security) warns that operating on untrusted repository configuration is unsafe. Treat archived content as untrusted even in an otherwise trusted checkout.
2. **Control subprocesses.** Before discovery reject ambiguous inherited repository redirects and build a clean, allowlisted child environment. Remove inherited Git path, object, alternate, namespace, index, replacement, config-injection, tracing, identity and executable overrides. Never pass API tokens to Git children. Resolve the common directory and worktree explicitly. Use argv, no shell. Preserve normal trusted repository policy and ownership checks. Use [`--no-replace-objects` and `--no-lazy-fetch`](https://git-scm.com/docs/git) for offline archive operations. Require predictable Git capabilities or stop with a compatibility error.
3. **Check ownership of the branch.** Reject symbolic, malformed, unrelated or ambiguous refs, including an unborn HEAD targeting the reserved name. Inspect [all linked worktrees](https://git-scm.com/docs/git-worktree) with `worktree list --porcelain -z`. Stop if any checks out `forge-history`. Check remote-tracking archive tips before creating a new root. Never replace an unrelated branch. Verify the manifest, prior tip, expected single-parent chain, source binding and independent root. An archive parent must never be the source HEAD.
4. **Validate before writing.** Collect in owner-private temporary storage outside the checkout. Validate all required responses and generate fixed safe paths, regular blobs and inert previews. Validate content before writing Git objects, because aborted objects can persist. Use `hash-object --no-filters` and `mktree` with exact bytes. Never use checkout, stash, user index, merge or a generic add. Verify the tree, then use [`commit-tree`](https://git-scm.com/docs/git-commit-tree) with an explicit identity and policy-compatible signing behavior. Keep the network phase outside ref locks.
5. **Publish exactly one ref locally.** Use [`git update-ref --no-deref --stdin`](https://git-scm.com/docs/git-update-ref) with explicit `start`, `create refs/heads/forge-history NEW` for initialization or `update refs/heads/forge-history NEW OLD` for sync, then `prepare`. Wait for acknowledgment. Recheck symbolic status and worktree occupancy while prepared. Abort on ambiguity. Send `commit` only after all checks pass. Never use partial batch updates. Confirm the result by reading the ref. A losing writer must rebase its *collection decision* on the winner’s manifest and repeat necessary retrieval, never force the stale tree.
6. **Recover conservatively.** On lost acknowledgment reread the ref and verify the candidate or a later descendant before classifying success. Stop on unresolved lock contention. Never auto-delete locks. A crash may leave unreachable objects, private staging or stale locks. No automatic pruning or history cleanup. Keep reference policy errors visible. [Config hooks](https://git-scm.com/docs/git-hook) can exist beside [filesystem hooks](https://git-scm.com/docs/githooks#_reference_transaction). Detect effective hooks, respect rejection and refuse unsupported side-effecting setups. Silently disabling policy is inappropriate. The event-wide disable observed here is version-sensitive.

**Limit of the guarantee.** Git serializes a ref update. It does not expose a documented global transaction covering every future worktree checkout, arbitrary concurrent config changes, external hooks, manual ref edits or aggressive pruning. Require no concurrent checkout of the archive branch or destructive maintenance. Recheck under lock and fail on detected conflict. Process interruption is distinct from machine power failure. Do not promise power-loss durability without backend and filesystem tests. For [partial clones](https://git-scm.com/docs/partial-clone), offline verification must walk the pinned archive with [`rev-list --objects --missing=print`](https://git-scm.com/docs/git-rev-list), reject missing objects or errors, check shallow boundaries and disclose borrowed objects. A clean general `fsck` alone does not establish a portable archive.

### 6. Publication safeguards that preserve portability

**Recommended user contract.** `archive` and `sync` make no Git network writes, install no hooks, edit no remote or push configuration and never set tracking implicitly. Before first write disclose that any future broad push or backup may include retained records and historical secrets. Acknowledge this separately from any decision to publish. Print an explicit higher-risk warning for mirror remotes, matching or wildcard pushes, multiple push destinations and an existing remote archive. Recheck in `status`. Avoid persisting sensitive URLs. Inspect effective settings, not just literal `.git/config` text.

| Control | Helps with | Cannot guarantee |
|---|---|---|
| Narrow source refspec, e.g. `refs/heads/main:refs/heads/main` | Selects only the intended branch in an ordinary push to a reviewed destination. | A branch already merged with archive history can carry it. Check mirror settings, tag following, push URLs and hook behavior separately. |
| `push.default=nothing` or narrow `remote.<name>.push` | Optional user-managed defaults. [Git precedence](https://git-scm.com/docs/git-push) puts explicit selection first, configured remote push next, default behavior last. | `nothing` does not override configured push refspecs. Explicit `--all` includes the archive. `--mirror` covers all refs. |
| Positive wildcard and negative `^refs/heads/forge-history` | Can exclude the named source from that specific [refspec set](https://git-scm.com/docs/git-push). | Cannot be appended to `--all`. A wildcard can publish other unintended branches. Renames, tags and reachable history bypass a name filter. |
| [Pre-push hook](https://git-scm.com/docs/githooks#_pre_push) | Optional operator-managed check of local and remote refs and outgoing object ancestry. Block aliases and descendants as well as direct updates. | `--no-verify`, another client, replacement hooks, another clone, local copies and bundles bypass it. Checking only the current archive tip misses older revisions. |
| [Server rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#restrict-creations) restricting creation **and** updates | Can stop unauthorized updates of this branch where supported. | Cannot stop alternative refs or keep data from the receiving server. [Receive-pack quarantine](https://git-scm.com/docs/git-receive-pack#_quarantine_environment) handles objects after arrival. |
| Hidden refs or fetch exclusions | Can change advertisement or what one client fetches. | No confidentiality boundary. [Git security caveats](https://git-scm.com/docs/git-push#_security) apply. A [bundle with all refs](https://git-scm.com/docs/git-bundle) also carries the archive. |

**Observed destination expansion.** In an isolated remote configuration, two `pushurl` entries plus an `insteadOf` rule produced two rewritten URLs from [`git remote get-url --push --all`](https://git-scm.com/docs/git-remote). A separate `pushInsteadOf` rule redirected a remote with only a fetch URL. No push was run. A remote name and its displayed fetch URL are insufficient consent.

**Intentional travel.** Keep sharing manual in v0.1.0. Document the exact refspec `refs/heads/forge-history:refs/heads/forge-history` for a reviewed, non-mirror destination. Before sharing check the resolved push URLs, current destination owner, visibility, access audience and **all archive history**. Never suggest force or mirroring as routine publication. A future dedicated publisher would need fresh explicit authorization bound to destination and reviewed tip, reject unexpected targets or divergence and avoid following extra refs. No additional CLI command is needed yet.

**Restore on a new clone.** A [normal clone](https://git-scm.com/docs/git-clone) generally gets `refs/remotes/origin/forge-history` when published. It usually has no local archive branch. Discover and validate that tracking tip, then continue its history on the first authorized local write. Do not create a second root. A sole compatible candidate can seed the local branch. If local and remote tips diverge, stop and show the conflict. A stale local tracking ref cannot prove remote freshness. A shallow, single-branch or restricted fetch may omit the archive. Explain explicit retrieval before initialization. A local filesystem clone can copy more objects than a ref-based transport. Keep a single designated writer across clones for v0.1.0.


### 7. Full transcripts versus compact navigation

**Observed benchmark.** Used 1,000 public comments grouped under 325 repository and parent-number pairs. The largest sample group had 29 comments. Each repository supplied the first 100 ordinary and first 100 inline comments. `cli/cli` and `git/git` also supplied ordinary page 300 and the newest 100 by creation. Groups are excerpts, not entire PR timelines. No raw comments appear in this report.

Both trees stored the same pretty-printed UTF-8 JSON files with kind, ID, login, timestamp and body. Both generated one page per parent with chronological author, date and relative links. The transcript variant appended each sampled body verbatim. It measures the added conversation text, excluding parent prose, submitted review summaries, patch data and safety escaping. The experiment did not render untrusted Markdown.

| Measure | Navigation | Transcript |
|---|---:|---:|
| Markdown bytes | 69,422 | 610,947 |
| Whole tree raw bytes | 742,002 | 1,283,527 |
| Single-tree pack bytes | 472,397 | 692,362 |
| All files matching `error` | 104 | 181 |
| JSON files matching `error` | 104 | 104 |
| Median grep, all files | 67.84 ms | 70.29 ms |
| Median grep, JSON only | 55.48 ms | 53.93 ms |
| Median grep, Markdown only | 31.79 ms | 35.04 ms |

**Method.** Built two tree objects via scratch Git index with `hash-object --no-filters`, `update-index --index-info` and `write-tree`. Sized each independently with `git pack-objects --threads=1 --revs --stdout`. Timed `git grep --threads=1 -lFi error TREE -- GLOB` from Python, alternating variants for 13 rounds, discarding the first and taking the median of 12. Timings include process startup and warm caches. The search used loose objects. No multi-revision repack or large-repository extrapolation was tested.

**Interpretation.** Packed size grew 46.6%, raw size 73.0%. The transcript created 77 extra matching Markdown files. Searching only Markdown located 77 conversation groups directly, a useful human benefit. The small latency difference does not establish a meaningful speed penalty. The evidence against default transcripts is duplicated sensitive content, larger packs and repeated work when comments change. The strongest argument for transcripts is reading a whole discussion without opening individual JSON files.

**Decision.** Keep readable parent prose and a chronological list of linked comments and review dispositions by default. Include typed links for replies and inline context. Point machine search at canonical JSON. Mark summary coverage clearly. Full transcripts are a sensible later generated view if user tests show that link navigation prevents offline reading. Avoid storing two authoritative representations. No search service or added format switch is justified by this benchmark.

### 8. Patches and source reconstruction

**Observed.** Compare `GET /pulls/{number}`, the same endpoint with `Accept: application/vnd.github.patch`, and `/pulls/{number}/files?per_page=100` under `/repos/cli/cli`. Count mailbox headers and `diff --git` sections, compare final mailbox SHA to the observed head, and inspect binary markers. No downloaded patch was applied or executed.

| Public example | Metadata | Patch response | Implication |
|---|---|---|---|
| [#15389](https://github.com/cli/cli/pull/15389) | 2 commits, 3 files | 3,515 bytes, 2 mailbox entries, 3 diff sections | Multiple messages are normal. A series and a net diff have different semantics. |
| [#15381](https://github.com/cli/cli/pull/15381) | 1 commit, 2 files, `head.repo=null` | 7,458 bytes, 1 message, 2 diff sections | Missing fork metadata did not prevent retrieval here. Do not equate null with proven deletion. |
| [#26](https://github.com/cli/cli/pull/26) | 1 commit, 2 files. The [file list](https://api.github.com/repos/cli/cli/pulls/26/files?per_page=100) omitted `patch` for the removed binary. | 7,765,016 bytes, 1 message, 2 diff sections. `GIT binary patch` with `literal 0` and `literal 11145972`. | The deletion includes a reverse literal for the former executable. File snippets cannot substitute for the patch. |

All three final mailbox SHAs matched the corresponding head in these samples. This does not establish a universal invariant. The binary result is particularly important for disclosure. A patch can retain content someone specifically removed from the source. GitHub’s [display limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits) are not reliable byte bounds for API patches.

**Decision.** The artifact contract is preservation of the observed server response. Keep it optional and separate from metadata. For each requested patch bracket the GET with fresh repository, PR, base and head checks, validate expected media and transport completion, bound bytes and record digest and capture context. Store only valid responses. Recheck previously captured artifacts when their source identity changes. A failed requested artifact blocks that profile’s publication. An explicit metadata-only run must label earlier artifacts with their original anchors and stale state. Never substitute an empty file for a failed response.

**Stronger requirement.** Reconstructing an exact source tree needs retained Git objects for the desired tree and all descendants. Reconstructing commit history also needs commit objects, parents and referenced roots. An SHA written in JSON does not make an otherwise unreachable object survive pruning. [Mail patches](https://git-scm.com/docs/git-format-patch) do not guarantee merge topology, exact committer metadata or signatures. A moving base, force push, inaccessible fork, merge-only change, LFS pointer or missing submodule repository can defeat replay. Base and head equality on two reads reduces race risk without proving an atomic observation. Do not add code-ref retention, LFS acquisition or replay to this MVP.

### 9. Retention and removal in shared Git storage

**Before capture.** Explain that the archive can retain old edits, usernames, author addresses, signed links, embedded credentials and deleted code. Exclude credentials, headers, private pending reviews and comments linked to them, irrelevant viewer-specific metadata and volatile URLs. Select only documented fields. Treat bodies as untrusted text. Escape navigation previews, suppress automatic remote resources and never execute archived commands. A field allowlist does not sanitize free text. Protect scratch data with owner-only permissions and remove it after use.

**Before sharing.** Inspect the entire reachable archive history, including generated pages and binary patches. An incremental tip can look harmless while its ancestors expose old material. New clones and old backups are separate copies. No archive branch ACL should be assumed to provide read isolation from other repository readers. If their audience is unsuitable, leave the branch unpublished and address any existing automatic mirror before capture.

**If sensitive data is found.**

1. Pause synchronization, publication and mirror jobs. Revoke or rotate exposed secrets first, following [GitHub removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Prevent reacquisition before resuming.
2. Inventory affected blobs, generated duplicates, patch artifacts and every ref reaching them. Include tags, remote-tracking refs, backups, forks and other clones. Deleting a record at the tip leaves earlier revisions intact.
3. For an unpublished archive, an operator may explicitly approve rebuilding a sanitized independent history or rewriting only affected archive history in a controlled maintenance copy. Preserve the source refs exactly and verify the replacement before changing the archive ref. If the same content is reachable from source history, archive-only removal cannot erase it. Escalate that separate source-history decision.
4. For an already shared archive, coordinate replacement with maintainers and clone owners. Old tips can be pushed back accidentally. Inventory cached views and PR references and contact provider support when appropriate. [Reflogs and garbage collection](https://git-scm.com/docs/git-gc) affect local retention. Never automate repository-wide expiry or `gc --prune=now` in an active source repository.
5. Verify the cleaned history and the exclusion policy before the next capture. Document which copies remain outside control. A distributed archive cannot guarantee recall.

**MVP boundary.** Deliver an incident runbook and safe exclusion behavior. No history-rewriting subcommand or promise of automatic secret detection. A redaction request and an ambiguous disappearance are distinct events. Neither should silently trigger destructive cleanup.

## Rejected or already tried

- Treating the first report’s separate store as a requirement conflicts with the chosen portability objective.
- Following links until no next page, without checking coverage, failed on two large public comment feeds.
- Fetching every PR individually buys fields outside the proposed core contract. It does not remove review fan-out.
- Relying on branch naming, a negative push refspec, one hook or a branch rule cannot enforce confidentiality.
- Disabling filesystem hooks alone failed the named-hook probe. Blindly overriding repository policy adds risk.
- Treating a patch as a lightweight or complete source backup failed the binary deletion example.

## Reopen when

- Reconsider detail calls if merge actor or code statistics become required fidelity fields.
- Reconsider review batching and resumable staging if target users routinely exceed one quota window or cannot tolerate restarts.
- Reconsider transcript storage after testing offline navigation with real users and measuring long, edited threads across packed history.
- Reconsider patch defaults only after agreeing a byte budget and retention policy and testing moving, empty, oversized and merge-heavy PRs.

## Open questions

The branch location is settled. Remaining risks concern what the first release can safely promise.

| Priority | Candidate issue and acceptance evidence |
|---|---|
| P0 | **Guard archive updates.** In an authorized integration fixture test actual orphan commits, simultaneous writers, checked-out branches in linked worktrees, stale locks, hook rejection, replacement refs, inherited path overrides, dirty indexes and missing archive objects. Source refs, worktree files, HEAD, config and index must remain unchanged. |
| P0 | **Prove coverage under truncation.** Replay a terminal full page without next, a 422 boundary, equal-second saturation, a cursor URL, changing page membership and reduced access. A validated overlapping continuation recovers the tail. Any irreconcilable required gap leaves tip and checkpoints unchanged. |
| P0 | **Make travel deliberate.** Test first capture, compatible remote-only tip, diverged clones, destination rewrites and broad push warnings. In separately authorized disposable Git remotes, verify intentional sharing, ordinary clone discovery and accidental publication cases. No automatic push or config mutation. |
| P1 | **Fix the PR field contract and cost model.** Test list and detail projections against the same schema with null forks and disabled issues. Measure a complete authenticated baseline and full reconciliation, including multi-page reviews and actual elapsed time. |
| P1 | **Validate reading and retention.** Locate a discussion and an inline reply offline. Check that generated content never activates remote resources. Rehearse an archive-only incident and verify source refs are untouched. |
| Conditional | **Gate patches.** Test changed anchors, invalid content, binary deletion, unavailable data, oversized bodies and legitimate empty changes. If unproven, ship metadata-only with explicit exclusions. |

These candidates are unfiled. No authenticated private-access tests, live transfers, actual branch writes, push tests, history rewrites or large end-to-end crawls were performed. The observed API samples, scratch object probes and calculated budgets support design decisions, not release certification.

