Question: How should Hypomnema preserve continuous project history when a forge repository changes or splits?
Target: curedbylethe/hypomnema@188e4ed34a8e9d102667156110576f671d314a6d
Sources: curedbylethe/hypomnema@188e4ed34a8e9d102667156110576f671d314a6d, git-bug/git-bug@890105628b776b45c226852c292981493d37c1d4, josegonzalez/python-github-backup@9814d64457031420ef5e16d35b68329c59e29390, F3 v4, Git 2.56.1
Status: current
Issues: curedbylethe/hypomnema#15 curedbylethe/hypomnema#16 curedbylethe/hypomnema#17

# Hypomnema v0.2.0 · Project continuity

20 December 2026 · Research proposal · project-continuity-v020

## Decision

**Keep the old archive intact. Give an independent repository its own v1 archive branch in the same Git repository.** Discover and inspect these branches together offline. Let the operator choose which one to refresh. Keep ordinary single-source use unchanged. Ship GitHub.com capture only.

This recommendation assumes that one full clone with several browsable branches satisfies “travels with the project”. It does cost an extra ref per history. If a single explicit ref must carry everything, choose the alternative below before building. Neither scheme can recover data never captured.

**Poros cutover**

1. Before detachment, identify where the conversations live. PRs opened against upstream belong to that base repository. Capturing the fork alone can miss them. Inventory representative URLs and compare base repositories, numbers and native IDs against the archive. A whole upstream archive may be inappropriate or prohibitively expensive. Document missing scope.
2. While authorized, run a final full sync (initial archive if absent). Review exclusions, unconfirmed records and actual transcripts. Record the full ref, tip, repository ID, slug, owner, audience and capture time. Verify offline and restore a self-contained [Git bundle](https://git-scm.com/docs/git-bundle) of the explicit archive ref into a disposable repository. Compare tip and sample PRs. Keep that copy private.
3. Check identity and history after relocation. For retained ID and intact records, resume the same branch, authorize a reviewed owner/visibility change and reconcile fully. For a replacement, bring the old ref unchanged into the destination clone and baseline the replacement separately. If IDs persist but numbering or records reset, pause and investigate before collecting. Preserve the pre-move bundle.
4. Review the entire reachable history of each branch for disclosure. Transfer only approved refs manually. Verify the expected set and OIDs in a fresh full clone with the forge unavailable. If audiences differ, keep restricted history in a private copy. A public clone then carries only the authorized subset.

[GitHub detachment](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/detaching-a-fork) warns of metadata loss and describes possible Support-assisted retention. [Transfer](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository) carries discussions and preserves fork association. Reusing the old path can break redirects. Neither procedure is proof of native ID continuity. [PR endpoints](https://docs.github.com/en/rest/pulls/pulls#list-pull-requests) are repository scoped. No live Poros migration was performed.

## Findings

### Verified implementation

Source shorthand below expands each path to curedbylethe/hypomnema@188e4ed34a8e9d102667156110576f671d314a6d:<path>#Lx-Ly ([release tree](https://github.com/curedbylethe/hypomnema/tree/188e4ed34a8e9d102667156110576f671d314a6d)). The later checkout changes only ProjectMem. Target license Apache-2.0.

| Case | Release behavior and evidence |
|---|---|
| Relocated checkout or transport | Offline reads prefer an explicit ref, then local forge-history, then compatible tracking history. Sync loads that snapshot before selecting the network source. A clone that never fetched the branch can appear uninitialized. See internal/gitstore/inspect.go#L86-L129 and cmd/git-forge/main.go#L500-L518, #L610-L644. |
| Source URL change | GitHub remote or explicit repo, default origin, prior slug fallback on missing origin. An unsupported origin can require explicit repo and mismatch consent. That consent addresses URL selection only. Metadata redirects are bounded and checked. See internal/github/source.go#L135-L225 and internal/github/client.go#L613-L659. |
| Rename, transfer, replacement | Same ID rename accumulates aliases. Owner or visibility change needs consent. Different provider, instance or repository ID stops even with consent or full sync. Preflight runs before seeding prior data. Postflight rechecks ID. Owner/visibility consent also covers drift during the run, so consider tightening this. See internal/github/collect.go#L194-L338, #L1247-L1280 and internal/github/sync.go#L10-L17. |
| Import or second baseline | Archive refuses an existing selected tip. Publish checks the expected parent when supplied, independently checks origin and additive fields, then conditionally updates the ref. Snapshot import cannot rebind the archive. See internal/gitstore/ownership.go#L288-L319 and internal/gitstore/publish.go#L119-L155, #L201-L222. |
| Lost item or transferred issue | Full reconciliation retains uncertain records. A 301 probe can mark a transfer without importing its destination. Delta reviews cover affected parents. Neither behavior establishes equivalence across repos. See docs/github-sync.md#L38-L57 and internal/github/adversarial_test.go#L453-L516. |
| Multiple remotes | Tracking tips named forge-history are candidates for the same linear history. Divergence blocks writes. The ancestry check validates one root, linear parents, endpoint manifests and separation from source HEAD. It does not authenticate every intermediate snapshot. See internal/gitstore/ownership.go#L152-L212, #L253-L286 and internal/gitstore/inspect.go#L145-L203. |

**Why changing one guard is unsafe.** One manifest scopes access, run, coverage, uncertainty and origin (internal/archive/types.go#L5-L14, #L73-L87). Both repositories can have pulls/42/record.json, unrelated reviews and the same label IDs (internal/archive/paths.go#L53-L75). Delta seeding and timestamp filters can silently skip older destination data. Full reconciliation can probe the wrong project. Retained-path checks skip vanished paths (internal/archive/snapshot.go#L401-L416). Moving files around bypasses that comparison unless mapped explicitly.

### Observed in isolated experiments

macOS arm64, Go 1.27.5, Git 2.56.1. Exported the tag with git archive. Used private temporary directories, local Git transports, fixtures and loopback mocks. No real API writes. The sandbox denied loopback initially. The following focused rerun passed all five tests.

```sh
go test -count=1 -v -run 'Test(AdversarialRenameTransferAndNameReuse|StoreOriginMismatchReauthAndAdditiveFieldLoss|PortabilityRemoteDiscoveryDivergenceAndPushRisks|E2EPortabilityCloneContinuationAndIncidentRehearsal|AdversarialAmbiguousDisappearance410And301Transfer)$' ./internal/github ./internal/gitstore ./cmd/git-forge
```

The rename test explicitly tries changed ID with owner consent (internal/github/adversarial_test.go#L616-L659). The clone test exercises same-source continuation (cmd/git-forge/e2e_test.go#L385-L455).

**Collision experiment.** Reproduce only inside an empty scratch export with an isolated home. Copy internal/archive/testdata/v1_baseline to second. In second/manifest.json only, replace 1234567890123456789 with 2234567890123456789. Initialize empty Git repos one and two with main unborn. Build with `go build -o forge ./cmd/git-forge`.

```sh
./forge snapshot import --repo-dir one --from internal/archive/testdata/v1_baseline --acknowledge-disclosure
./forge snapshot import --repo-dir one --from second --allow-owner-change
# Expected failure above. Continue with the independent repository.
./forge snapshot import --repo-dir two --from second --acknowledge-disclosure
git -C one fetch ../two refs/heads/forge-history:refs/heads/forge-history-new
git clone --no-local -b forge-history one copy
./forge verify --repo-dir copy
./forge verify --repo-dir copy --ref refs/remotes/origin/forge-history-new
./forge inspect --repo-dir copy --ref refs/remotes/origin/forge-history-new list
./forge status --repo-dir copy --ref refs/remotes/origin/forge-history-new
git -C copy show origin/forge-history-new:README.md
```

Observed `archive origin mismatch` at the second import. Both cloned tips passed integrity with separate IDs and roots (0cf4aca and 7d9d39e). The second listed issue 17 and PR 42. Plain Git displayed the catalog. This synthetic case intentionally duplicates content. It proves independent storage and offline readability, without exercising two live writers or imported discussion semantics.

**Reproduced status defect.** The last status selected repository 2234567890123456789 but reported in_sync and the first archive’s local and remote tips (0cf4aca). Status computes topology before applying the override (internal/gitstore/inspect.go#L132-L218). Treat explicit verify plus OID comparison as the current check. A successful default verify covers only its selection.

### Evidence carried forward

- The original hypomnema-forge-archive §§1, 7 identified the scoped identity tuple and separate archives. Its private external store lost to hypomnema-forge-history §§4–6 and D-1. Retain the latter’s deliberate sharing and one writer per history. Both reports predate implementation.
- [Storage PR](https://github.com/curedbylethe/hypomnema/pull/2), plan 1 stages 01–05 and independent reviews c2e85fc, 30d0976, 3722eb8 establish the strict tree, unknown-field checks and worktree protections. [Sync PR](https://github.com/curedbylethe/hypomnema/pull/6), plan 5, gap log and reviews 4f44f86, a9a40de, 7eca661 document source errors, exclusive timestamp boundaries, review backfills and parent validation. Preserve those fixes per archive.
- [UX and validation](https://github.com/curedbylethe/hypomnema/pull/13) and [release](https://github.com/curedbylethe/hypomnema/pull/14) already cover help, diagnostics, portability and packaging. ProjectMem plan, map, release records and decisions D-1–D-14 supersede early assumptions. Recorded Poros validation does not demonstrate a change of identity. The release tag and publication record supersede stale “untagged” notes.

The full offline gate `go test -race -count=1 ./... && go vet ./...` also passed on the scratch export.

### Prior art and standards

These are design comparisons. No code, schemas or text should be imported. Links to provider and Git manuals are living specifications reviewed on the report date. External implementations below use the original pinned research where indicated.

- [github-backup](https://github-backup.branchable.com/README/) collects fork directories in one Git branch. That is strong precedent for a single-ref alternative. Mutable names alone cannot distinguish slug reuse.
- [git-bug’s bridges](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/README.md#L119-L145) illustrate explicit selection. Its [feature matrix](https://github.com/git-bug/git-bug/blob/890105628b776b45c226852c292981493d37c1d4/doc/feature-matrix.md#L38-L44) limits the PR analogy. Avoid writable replication and GPLv3 code reuse. [python-github-backup](https://github.com/josegonzalez/python-github-backup/blob/9814d64457031420ef5e16d35b68329c59e29390/github_backup/github_backup.py#L3071-L3090) provides MIT-licensed precedent for review backfill. Keep checkpoints independent.
- [ForgeFed §3.3](https://forgefed.org/spec/#forks-and-migrations) models copying into a distinct actor. [F3 v4](https://f3.forgefriends.org/) offers exchange structure. Its [review states](https://f3.forgefriends.org/schemas/index.html#review) lack a direct equivalent for [GitHub dismissal](https://docs.github.com/en/rest/pulls/reviews#dismiss-a-review). Require loss reporting before claiming interchange.
- [GitLab IDs and IIDs](https://docs.gitlab.com/api/rest/#id-vs-iid) distinguish local locators. Its [GitHub importer](https://docs.gitlab.com/user/project/import/github/#known-issues) documents thread, attachment and reference limitations. Preserve both observations even after an import. A restored forge is a different representation.
- [Git clone](https://git-scm.com/docs/git-clone) supports ordinary tracking refs. Single-branch and restricted fetches can omit siblings. [Git push](https://git-scm.com/docs/git-push) supports explicit multiple refspecs and atomic updates where supported. Broad pushes increase exposure. No tool-initiated push is needed.

### Architecture and compatibility proposal

**Project membership is a human assertion.** Co-location of selected archive refs supplies a useful local grouping. It cannot prove lineage. Forks share commits, squashes change roots and mirrors can be independent communities. A project UUID adds allocation and split/merge policy without proving common ownership. Use a reviewed inventory of expected refs and OIDs for transport. A portable signed membership claim is a separate problem.

- Keep refs/heads/forge-history as the legacy default. Offer constrained sibling names such as refs/heads/forge-history-poros-new. A slash below the existing branch collides with that ref. Use short lowercase ASCII labels with a strict grammar, reject reserved names, collisions and arbitrary write destinations. Names are local handles. Check the manifest even if the name matches.
- Proposed interface, subject to CLI review. `git forge archive --archive-name poros-new --repo OWNER/REPO --acknowledge-disclosure` starts a fresh baseline. `git forge sync --archive-name poros-new` updates that selection only. `git forge status --all` inventories local and tracking candidates without contacting providers. Retain existing read-only `--ref`. No silent switching based on origin, no automatic fan-out. Bare commands retain legacy targeting and clearly report that scope. If only named histories exist, explain selection before initializing anything.
- Resolve a validated target once and carry it through ownership, reference discovery, snapshot load, status, push-risk checks, expected parent and conditional publication. Keep the GitHub collector and v1 renderer unchanged. Group tracking candidates by exact branch. Check ancestry and identity within each group. Unrelated or malformed candidates never become trusted by prefix. Report them. Reject ambiguity in the selected group. Avoid treating the old archive checked out as source code or permitting writes to a checked-out target.
- Keep one writer per selected history. Two remotes carrying the same archive are replicas. Two forges with separate discussions need independent captures, even when code is identical. Leave a retired source untouched. Both may stay active via separate invocations. Offline history continues across hosts that transport Git refs. Collecting new non-GitHub activity requires another adapter. An inaccessible old host must never block a new baseline.
- Logical record address is (provider, canonical instance, repository ID, kind, native ID), plus parent when provider scope requires it. Include archive ref and optionally tip for exact observations or duplicate captures. Keep PR provider.issue_id distinct, parent links local, numbers for lookup, aliases scoped to verified renames. No deduplication by SHA, title, dates, actor or number. A provenance link between histories is a user claim unless independently evidenced. Record cutover details in the operator inventory. Avoid fabricating record mappings.
- New branch starts with empty state. Never copy checkpoints, overlap windows in progress, access evidence, exclusions, uncertainty or aliases. Apply existing server-time and full reconciliation rules independently. Do not aggregate coverage into global completeness.
- No required format bump, no rewrite, no new v1 paths or generated index in the tree. Preserve old schemas, deterministic transcripts, unknown fields or fail closed. v0.1.0 reads siblings with explicit refs as tested, cannot target their writes, and has incomplete status and risk reporting. Older default collection still addresses the original branch. Upgrade writers first. Inventory should show full refs, OIDs, IDs, aliases, visibility, freshness and coverage. Plain Git fallback uses `git branch -a --list '*forge-history*'` then `git show <ref>:README.md` and `git log <ref> -- pulls/42/record.json`.

## Rejected or already tried

| Alternative | Benefit and deciding cost |
|---|---|
| Documentation and separate clones only | Enough for a one-time frozen backup. The experiment shows a manual route today. Repeat writes require careful ref mapping and the status defect obscures mistakes. |
| Rebind current manifest or add a replacement alias | Breaks provenance and checkpoint assumptions. Even starting empty hides old PRs from tip browsing. |
| Rotate snapshot at cutover and retain ancestors only | One branch and minimal new storage. Requires commit-aware historical lookup and explicit boundary validation. Cannot update both histories naturally. |
| One v2 tree containing complete v1 subtrees | Best for guaranteed single-ref transfer and a common landing page. Couples disclosure, serialization, validation and concurrent updates. Every writer needs new format support. |
| Separate permanent project registry, origin states and migration command | Adds mutable coordination for facts already represented by branch presence and operator choice. Reconsider when proof of membership or repeatable mappings are required. |

**If single-ref transport wins**, version the root envelope separately. On explicit opt-in, append one child of the validated v1 tip, embed the prior tree unchanged under a stable safe key and add a fresh source subtree. Keep tree-relative schemas and transcripts. Validate unique keys, manifest binding, paths, cross-tree isolation, unknown data and untouched subtree OIDs. Support mixed v1 root and v2 tip in ancestry checks. Require old clients to reject v2 writes. Keep the old tip addressable by a reviewed ref or bundle. Never downgrade by discarding siblings. Prototype memory and verification costs first.

## Reopen when

- A required downstream workflow fetches one ref, or operators repeatedly omit archives. Reconsider the v2 envelope or a versioned inventory with missing-member checks.
- A second provider has real fixtures and funding. Test live pagination, transferred records, scoped IDs, discussion graphs and F3 round trips before generalizing APIs.
- Large captures repeatedly fail across quota windows. The original follow-up §3 modeled 5,635 requests for cli/cli, including 4,976 review calls. This was an estimate. Measure current workloads first. Resume only from private validated staging bound to the exact parent, source and access profile.
- Users need missing code context or moderation history. Reassess bounded patch capture, edit history and resolved threads independently. Keep GraphQL batching conditional on measured fan-out.

## Open questions

Poros’s actual post-detachment ID, preserved records, upstream PR scope and intended audience remain unknown. No live transfer, cross-provider import, partial clone recovery or multi-writer benchmark was attempted. A clone alone cannot detect an omitted branch without an expected inventory. If users need tamper evidence, ancestry and local integrity checks alone cannot supply it.

### Prioritized roadmap and acceptance gates

Unfiled candidates for curedbylethe/hypomnema, research slug project-continuity-v020. Each stage depends on the preceding acceptance gate except release maintenance.

1. **P0 · Correct offline selection and inventory.** Reproduce the mixed status case first. Each row must derive identity, local and tracking OIDs, divergence, warnings and coverage from its own selection. Include remote-only, stale, malformed, missing and divergent candidates. Never describe a divergent set as fully verified. Keep existing single-archive JSON compatible.
2. **P0 · Support bounded named archive writes.** Extend ownership and push-risk checks before enabling writes. Test same slug/new ID, different slug/new ID, unchanged ID rename and authorized transfer, same numbers with different bodies, an older destination clock and independent full scans. No overrides may rebind a selected archive. Confirm the other tip and all old bytes remain unchanged. Reject hostile names, symbolic refs, worktree collisions, hook rejection, cancellation, stale parents and locks. Check source HEAD, index, config, hooks and dirty files unchanged.
3. **P0 · Prove continuity and document cutover.** Start from a released v1 fixture with additive fields. Exercise two active GitHub mocks, then remove the first. Restore both via full clone and bundle. Compare expected tips and read both PRs via CLI and Git alone. Demonstrate omitted-ref detection against the inventory and safe legacy behavior. Confirm no automatic publication. Update README, contract, storage, decisions, sync and user guides. Run race tests and vet plus platform CI.
4. **P0 for publishing · Repair release targeting separately.** ProjectMem records a manually completed release. The tagged publish job still invokes gh release create without checkout or explicit repository (.github/workflows/release.yml#L83-L93). Specify the repository and validate artifact selection and targeting without creating a real release.
5. **P1 if time permits.** Add cross-archive item search with qualified results, machine-readable inventory comparison and clearer wrong-source hints. Bind owner/visibility consent to the reviewed transition and abort unexpected postflight drift. Test private-to-public changes explicitly.
6. **Deferred.** Automated restoration, cross-source deduplication, lifecycle administration, concurrent merge, alternate collectors, patches, resumable staging and richer review history. None is needed to preserve and continue two independent GitHub histories.

No implementation, tracker writes or project decisions were made.

