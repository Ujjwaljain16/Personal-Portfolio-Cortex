// GENERATED from agent-verified research; edit records with care.
// Every record cites commits/files/PRs (see `evidence`) and says how it was checked.
// Decisions come from ADRs, design docs and commit history; investigations need a
// measurement or a reproduced analysis. `provenance` says whether the reasoning was
// written down at the time ("recorded") or inferred from history ("reconstructed").

export type RecordKind = "decision" | "investigation";
export type RecordStatus = "adopted" | "superseded" | "reverted" | "partial" | "abandoned";
export type Verdict = "adopted" | "confirmed" | "partial" | "rejected" | "inconclusive";
export type EvidenceType = "commit" | "file" | "pr" | "issue" | "doc" | "benchmark" | "test" | "release";

export interface EvidenceLink {
    type: EvidenceType;
    label: string;
    /** Omitted when the source is not public (e.g. the private migrateDB repository). */
    href?: string;
    note: string;
}

export interface Alternative {
    option: string;
    whyNot: string;
}

export interface Measurement {
    label: string;
    value: string;
    source: string;
}

export interface EngineeringRecord {
    id: string;
    kind: RecordKind;
    project: string;
    /** Set when the project has a page under /projects. */
    projectId?: string;
    title: string;
    /** One or two plain sentences under the title: the surprise, or what it cost. Not a copy of the body. */
    summary: string;
    date: string; // YYYY-MM-DD, from the decisive commit / PR merge / document
    dateSource: string;
    provenance: "recorded" | "reconstructed";
    rationaleSource: "stated" | "inferred";
    origin: string;
    authors: string[];
    /** Strongest records, listed first. */
    featured: boolean;
    // decisions
    context?: string;
    decision?: string;
    alternatives?: Alternative[];
    consequences?: string;
    status?: RecordStatus;
    // investigations
    question?: string;
    method?: string;
    result?: string;
    measured?: boolean;
    numbers?: Measurement[];
    verdict?: Verdict;
    evidence: EvidenceLink[];
    /** What was opened or run to confirm the record. */
    verification: string;
}

export const records: EngineeringRecord[] = [
    {
        "id": "fuze-semantic-search-latency-series",
        "kind": "investigation",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Fewer database round trips cut search from 3.0 to 1.7 seconds",
        "summary": "Every search made about ten trips to a faraway database. Now it makes one. About 900 ms is still unexplained.",
        "date": "2026-10-14",
        "dateSource": "docs/perf/README.md as last updated in e6ff99e (2026-10-14); the round-trip commits cc04bd3 and e170404 are from 2026-10-13",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "question": "Why does a semantic search on the live Hugging Face Space take about 3 seconds, and how much of that can I remove in code?",
        "method": "I ran scripts/bench_live.py against the deployed Space from a machine in India, with 30 samples per endpoint: one baseline run, then eight more after successive changes. The p50 of GET /health/liveness, which never touches the database, served as the network floor. An opt-in X-Server-Timing header reports the server's total, embedding and database time plus the number of SQL statements. GET /health/readiness?timing=1 measures the Space's own round trip to the database and to Redis.",
        "result": "In the best run (run 6), semantic search p50 dropped from 3,026 to 1,661 ms (-45%) and p95 from 3,915 to 2,071 ms (-47%). The two runs after it gave 1,686 and 1,663 ms p50. Most of the work was getting from about 10 SQL statements per search down to 1: connections are only pinged after sitting idle, details are joined into the passage query, and the vector-search settings became database defaults. That matters because the Space is 213-228 ms from its database (Supabase, Singapore), so every statement pays for a round trip. Redis is only 2-3.5 ms away. In the best run, the median request of 1,661 ms spent 1,358 ms on the server, and 1,122 ms of that was waiting for the one remaining statement. That's about 900 ms longer than a trivial statement takes, yet Postgres runs the query in about 2 ms. So the 900 ms isn't query execution, and I don't have an explanation for it. It isn't the number of statements, the embedding (15 ms) or the amount of text coming back either. Trimming that from 60-140 KB to 41-54 KB left database time at 1,138 ms against 1,122 ms. Runs 5 and 6 used the same code and still differ by 172 ms (1,833 and 1,661 ms), so that's how big the run-to-run noise is. Moving the database closer to the Space is written up but deferred, and the Space's own region isn't documented.",
        "measured": true,
        "numbers": [
            {
                "label": "Semantic search p50, baseline / best run (6) / run 7 / latest run (8)",
                "value": "3,026 / 1,661 / 1,686 / 1,663 ms",
                "source": "docs/perf/*.json (POST /api/search/semantic, 30 samples each)"
            },
            {
                "label": "Semantic search p95, baseline / best run (6) / run 7 / latest run (8)",
                "value": "3,915 / 2,071 / 2,656 / 1,962 ms",
                "source": "docs/perf/*.json"
            },
            {
                "label": "SQL statements per semantic search, baseline / run 5 onward",
                "value": "about 10 / 1",
                "source": "docs/perf/README.md; server.statements in the run 4-7 files"
            },
            {
                "label": "Space to database / Space to Redis round trip",
                "value": "213-228 ms / 2-3.5 ms",
                "source": "GET /health/readiness?timing=1, as recorded in docs/REGION_MOVE.md"
            },
            {
                "label": "Best run: whole request / server total / waiting for the SQL statement / embedding",
                "value": "1,661 / 1,358 / 1,122 / 2 ms (embedding 15 ms in run 7)",
                "source": "docs/perf/live-bench-20261013T191429Z.json, server medians"
            },
            {
                "label": "Wait for the statement before / after trimming passage text",
                "value": "1,122 / 1,138 ms",
                "source": "docs/perf/README.md, runs 6 and 7"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "cc04bd3",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/cc04bd3",
                "note": "Halves the round trips per search: one settings statement per transaction, details joined into the passage query."
            },
            {
                "type": "commit",
                "label": "e170404",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/e170404",
                "note": "Pings pooled connections only after they were idle, not on every checkout."
            },
            {
                "type": "file",
                "label": "docs/perf/README.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/perf/README.md",
                "note": "The table of all runs, what each measured, and what the runs rule out."
            },
            {
                "type": "file",
                "label": "docs/REGION_MOVE.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/REGION_MOVE.md",
                "note": "The measured round trips and the deferred database move."
            }
        ],
        "verification": "Checked by reading every live-bench result file in docs/perf, confirming the p50, p95 and statement counts quoted here, then comparing the README's account of each run with the commits. The benchmark wasn't re-run. The 900 ms figure is the project's own estimate, and there's no recorded experiment that isolates it. The README says run 6 was taken while the Redis quota was exhausted and that its two cached-endpoint cells should be ignored. It doesn't say whether that also affected the semantic-search figure."
    },
    {
        "id": "fuze-passages-vs-one-vector-per-bookmark",
        "kind": "investigation",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Splitting long documents into passages made search work on them",
        "summary": "On long documents, one vector for the whole text scored 0.016. Searching by passage scored 0.504.",
        "date": "2026-10-12",
        "dateSource": "commit 65758c5 (adds the benchmark and its result files, which are timestamped 2026-10-11)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "question": "Does splitting each saved page into passages retrieve better than one embedding per page, and which of three 384-dimension embedding models should the engine use?",
        "method": "backend/scripts/eval_retrieval.py loads a BEIR dataset into a real Postgres with pgvector, using the production chunking and embedding code, and scores the production search paths. I used BEIR SciFact (test split, 300 queries) on two corpora. One is the original abstracts. The other is a long-document variant (--long-docs) that buries each abstract at a random non-first position among unrelated ones, so the relevant text sits past the model's input window. I compared one vector per document with the best passage per document for all-MiniLM-L6-v2, bge-small-en-v1.5 and e5-small-v2, and added a cross-encoder rerank to the bge-small runs.",
        "result": "Passages hold up on long documents, where one vector per document falls apart: 0.504 against 0.016 for bge-small, and 0.441 against 0.001 for MiniLM. On the original abstracts, passages barely change the score for bge-small (0.718 against 0.713) or MiniLM (0.652 against 0.648), and help e5-small more (0.687 against 0.636). bge-small beat the other two models at the same 384 dimensions, so I made it the default. The cross-encoder rerank moved nDCG@10 by -0.008 (original) and +0.004 (long) and cost about 700 ms a query, so reranking stays off for search. Two limits: SciFact is scientific abstracts, not saved web pages, and there's no benchmark on real bookmarks. These are also single runs, although the bge-small passage runs that were repeated gave identical scores.",
        "measured": true,
        "numbers": [
            {
                "label": "bge-small, original documents: one vector per document / passages",
                "value": "0.713 / 0.718",
                "source": "backend/eval/results/scifact_orig_bge-small-en-v1.5_*.json"
            },
            {
                "label": "bge-small, long documents: one vector per document / passages",
                "value": "0.016 / 0.504",
                "source": "backend/eval/results/scifact_long8_bge-small-en-v1.5_20261011T182023Z.json"
            },
            {
                "label": "MiniLM, long documents: one vector per document / passages",
                "value": "0.001 / 0.441",
                "source": "backend/eval/results/scifact_long8_all-MiniLM-L6-v2_20261011T173717Z.json"
            },
            {
                "label": "Passages on original documents: bge-small / MiniLM / e5-small",
                "value": "0.718 / 0.652 / 0.687",
                "source": "backend/eval/results/scifact_orig_*.json"
            },
            {
                "label": "Cross-encoder rerank on bge-small passages: original / long",
                "value": "-0.008 / +0.004 (about 700 ms per query)",
                "source": "backend/eval/results/scifact_*_bge-small-en-v1.5_20261011T18*.json"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "65758c5",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/65758c5",
                "note": "Adds the SciFact benchmark and its result files; the message lists the recorded figures."
            },
            {
                "type": "file",
                "label": "scifact_long8_bge-small-en-v1.5_20261011T182023Z.json",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/65758c5/backend/eval/results/scifact_long8_bge-small-en-v1.5_20261011T182023Z.json",
                "note": "The long-document run: doc_vector 0.0163, chunk_vector 0.5040."
            },
            {
                "type": "doc",
                "label": "ADR-007-intent-engine.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/adr/ADR-007-intent-engine.md",
                "note": "Table of the same figures and the decision to store passages and use bge-small."
            }
        ],
        "verification": "Checked by reading the commit message and every result file, and comparing each figure with the ADR-007 table, rounded to three places. The benchmark wasn't re-run."
    },
    {
        "id": "ab-fail-closed-framing-and-config",
        "kind": "decision",
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "title": "If the proxy can't read a message, block it",
        "summary": "A tool call split across two chunks used to skip the checks. Now anything unreadable is blocked, and a bad policy file stops startup.",
        "date": "2026-09-28",
        "dateSource": "commit 373adcd",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal project",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "context": "In 0fc99c8, my interceptor split each stdin chunk on newlines and ran JSON.parse on each piece. If a piece didn't parse, it went to the server unchanged. So a tool call split across two chunks got through as two unchecked fragments, and any message that JavaScript's JSON.parse rejects but another JSON parser accepts (a bare NaN, for example) skipped every policy. The config loader made the same mistake: if a file failed validation, it quietly fell back to a hand-written default with no policies.",
        "decision": "I moved framing to a byte-level line buffer that both directions use (src/proxy/framing.ts), with a size cap and UTF-8 validation. On the client side, a lot of things now get a JSON-RPC error instead of being forwarded: input that won't parse, JSON-RPC batches, messages that aren't objects, malformed tools/call params, unknown policy actions, and a policy that throws. Messages that do go through are re-serialised, so the server sees exactly what the policies saw. A missing or invalid config exits with code 2 unless AGENT_BRAKE_ALLOW_INVALID_CONFIG=1 is set.",
        "alternatives": [
            {
                "option": "Keep forwarding lines that can't be parsed, and only fix the chunk splitting",
                "whyNot": "The proxy and the server could still parse a message differently, and that would let it through unchecked. If the proxy can't tell what a message is, blocking it is the only safe answer."
            },
            {
                "option": "Keep silently falling back to default policies when the config is bad",
                "whyNot": "A typo in the policy file would switch enforcement off without any sign. The fallback still exists, but you have to opt in explicitly."
            }
        ],
        "consequences": "tests/proxy.test.ts now splits a tools/call at every byte boundary and checks that the policy still applies. It also covers several messages in one chunk, CRLF, invalid UTF-8, batches, oversize lines and duplicate keys. The test count went from 22 to 85. In the same commit I fixed max_tool_calls counting one call too few, wired the circuit breaker to real tool errors, and made a killed proxy take its child down with it. Two gaps are left: the proxy only covers stdio, and argument rules written as regular expressions can still be bypassed.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/373adcd",
                "note": "Adds framing, fail-closed handling and config refusal, with the regression tests."
            },
            {
                "type": "commit",
                "label": "0fc99c8",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/0fc99c8",
                "note": "The last commit before the change: the catch branch that forwards unparseable lines."
            },
            {
                "type": "file",
                "label": "tests/proxy.test.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/373adcd/tests/proxy.test.ts",
                "note": "Byte-boundary split test and the other framing cases."
            }
        ],
        "verification": "Checked by reading src/proxy/interceptor.ts at 0fc99c8 and at 373adcd, then running npm test (85 passing), tsc --noEmit and the build after the change."
    },
    {
        "id": "superset-deprecated-permissions-explicit-delete-vs-rename",
        "kind": "decision",
        "project": "Apache Superset",
        "title": "Superset: remove dead permissions without giving anyone new access",
        "summary": "Review caught two names in my lists that didn't exist, so those lines did nothing. I re-checked all 25 candidates, and 19 turned out to have a live successor.",
        "date": "2026-09-23",
        "dateSource": "PR #44142 merged (merge commit 350dd0d)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Issue #33272 (opened 2025-04-29) showed that installs upgraded from 1.5.x hang on to many permissions a fresh install doesn't have, such as `can select star on Superset`. Going from 1.5.2 to 5.0.0-RC2 left 286-291 permissions, against 160 on a fresh install. `clean_perms` doesn't help, because it only deletes PermissionView rows with NULL foreign keys. Maintainer rusackas pointed out on the issue that the hard part is not deleting a permission some custom role still needs. Sweeping by name isn't safe either: the per-object database_access/datasource_access/schema_access/catalog_access permissions share their names across many view menus.",
        "decision": "I wrote two Alembic migrations that name exact (view_menu, permission) pairs on the `Superset` view menu. One deletes permissions that have no proportionate successor (`PVM_LIST`, 10 entries in the merged file). It uses a new `delete_pvms()` helper in superset/migrations/shared/security_converge.py, which unassigns each PVM from its roles and reuses `_delete_old_permissions()` so removal is orphan-safe. The other maps old permissions to verified live successors (`PVM_MAP`, 29 entries) with the existing `migrate_roles()`, so roles keep their access. I only rename when the successor is proportionate. Four dead permissions (`can_testconn`, `can_sqllab_viz`, `can_import_dashboards`, `can_add_slices`) had only a write-level grant as successor, so they're deleted instead. The one write-level rename left is `can_copy_dash` to `Dashboard.can_write`, and the migration argues why that's the same action. Downgrades are documented no-ops.",
        "alternatives": [
            {
                "option": "Delete everything not in an allow-list of current permissions, or sweep by permission name",
                "whyNot": "As the PR says, this can't tell a dead permission from one that's just 'not used by a built-in role', and names like database_access are reused across many view menus. With explicit (view, permission) pairs, the object-level permissions can't be reached at all."
            },
            {
                "option": "Extend `migrate_roles()` to handle deletion with no successor",
                "whyNot": "I read the code and confirmed that an empty replacement tuple is silently never processed, and gabotorresruiz reproduced it. So I added a small `delete_pvms()` helper and left `migrate_roles`, `clean_perms` and FAB's `security_cleanup` alone."
            },
            {
                "option": "Rename every deprecated permission to the successor named in `@deprecated(new_target=...)` (where my PR stood for a while: delete list down to 6, rename list up to 34)",
                "whyNot": "gabotorresruiz showed that a role holding only the dead `can_testconn` would come out of the migration holding `Database.can_write` (create/edit/delete connections). After that thread, `can_testconn`, `can_sqllab_viz`, `can_import_dashboards` and `can_add_slices` went back to deletion."
            }
        ],
        "consequences": "Review changed the data in these lists quite a bit. First, rebenitez1802 found that the delete list named `can_test_conn` when the real permission is `can_testconn`, and that the rename `can_get_or_create_table` targeted a name that never existed (the real one is `can_sqllab_table_viz`). Both silently did nothing. I then re-checked all 25 deletion candidates and reported that 19 had a live successor. gabotorresruiz showed that a role holding only the dead `can_testconn` would gain `Database.can_write`, so four write-level renames went back to deletion. He also showed that nothing pinned the policy: adding that rename back left 161 tests green. I added `test_can_copy_dash_is_the_only_write_level_rename` for that. Three no-op Alembic merge migrations (2026-09-16, 09-17, 09-23) resolved head splits from master, and UPDATING.md documents the split. The lists only cover permissions that were verified one by one. +1152/-2 lines, 11 files. Merged 2026-09-23. No stable release has shipped since then (7.0.0 was still a release candidate on 24 Dec 2026).",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "apache/superset/pull/44142",
                "href": "https://github.com/apache/superset/pull/44142",
                "note": "Description, review threads and 4 approvals (gabotorresruiz twice, rebenitez1802, rusackas); merged by rusackas; merge commit 350dd0d60ece9f1aff08d3b89b16c89aa4c1fe8a."
            },
            {
                "type": "issue",
                "label": "apache/superset/issues/33272",
                "href": "https://github.com/apache/superset/issues/33272",
                "note": "'Deprecated permissions are not deleted after upgrade' with permission counts per upgrade path (1.5.2 to 5.0.0-RC2 leaves 286-291 permissions vs 160 on a fresh install); opened 2025-04-29."
            },
            {
                "type": "file",
                "label": "2026-09-10_00-00_1f5f4fb8bfc1_delete_deprecated_permissions_33272.py@350dd0d",
                "href": "https://github.com/apache/superset/blob/350dd0d/superset/migrations/versions/2026-09-10_00-00_1f5f4fb8bfc1_delete_deprecated_permissions_33272.py",
                "note": "PVM_LIST of 10 `Superset` PVMs and the comment block giving removal evidence and why the four write-level successors were not used."
            },
            {
                "type": "file",
                "label": "security_converge.py@350dd0d",
                "href": "https://github.com/apache/superset/blob/350dd0d/superset/migrations/shared/security_converge.py",
                "note": "`delete_pvms()` with the comment that an empty pvm_map is deliberate for `_delete_old_permissions`."
            },
            {
                "type": "commit",
                "label": "350dd0d",
                "href": "https://github.com/apache/superset/commit/350dd0d",
                "note": "Squash merge `fix(security): delete deprecated permissions left over after upgrades (#44142)`, 2026-09-23 (GitHub API)."
            }
        ],
        "verification": "Checked by reading the PR body, all review, inline and issue comments, the diff (11 files), and the merged rename migration at 350dd0d, where PVM_MAP has 29 keys. PVM_LIST has 10 entries in the delete migration diff. The 25/19/6/34 figures are my own statements in the 2026-09-15 comment. The sqlite/Postgres upgrade runs are results the reviewers reported, and they weren't re-run."
    },
    {
        "id": "bhttp-error-then-bounded-drain",
        "kind": "decision",
        "project": "BHTTP-1",
        "title": "Don't hang up before the client reads the error",
        "summary": "Closing at once can wipe out the error I just sent. So the server keeps reading for a moment, for at most 1 second and 64 KiB.",
        "date": "2026-09-22",
        "dateSource": "commit 362fc0a (server with drain); c68262e (spec wording)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "If a program closes a TCP connection while there's still unread data, the operating system may send a reset. That reset can reach the peer before the ERROR frame that was just sent, and destroy it. The reasoning here comes from a code comment, the specification and docs/ARCHITECTURE.md.",
        "decision": "fail() writes the ERROR frame. Then drain() calls CloseWrite (TCP FIN), sets a 1 s read deadline and copies at most 64 KiB (io.LimitReader) to io.Discard before the connection is closed. SPEC section 9 makes the FIN mandatory and the bounded drain a SHOULD, with those values as the reference. In c68262e I added two things to it: the time limit runs from the moment the ERROR was sent, and a peer that just sent an ERROR MUST treat a reset like EOF.",
        "alternatives": [
            {
                "option": "Close immediately after writing ERROR",
                "whyNot": "The comment above drainTime in server.go (362fc0a) and docs/ARCHITECTURE.md explain why: closing with unread data pending can make the OS reset the connection, and the reset can destroy the ERROR before the peer reads it."
            },
            {
                "option": "Drain without a bound",
                "whyNot": "The same comment and docs/ARCHITECTURE.md cover this too. Without both a time limit and a byte limit, a hostile peer could hold the connection open forever by never stopping."
            }
        ],
        "consequences": "Two tests pin the bounds, and go test -count=1 ./internal/server passes. TestDrainIsBoundedInSizeAndTime uses an endless sender and a silent peer over net.Pipe, which has no CloseWrite, so the FIN step isn't exercised there. TestServerStopsTalkingToAPeerThatKeepsSending runs over real TCP. The cost is that a connection that hit a fault stays open for up to 1 s.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "362fc0a",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/commit/362fc0a",
                "note": "Introduces internal/server/server.go containing drainTime = time.Second and drainBytes = 64 << 10."
            },
            {
                "type": "commit",
                "label": "c68262e",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/commit/c68262e",
                "note": "Spec: bound measured 'from the moment the ERROR was sent'; peer that just sent ERROR treats reset as EOF."
            },
            {
                "type": "test",
                "label": "server_test.go::TestDrainIsBoundedInSizeAndTime",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/HEAD/internal/server/server_test.go",
                "note": "Asserts the drain consumes no more than drainBytes and returns within drainTime plus 1 s."
            },
            {
                "type": "file",
                "label": "server.go@fe7c745",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/fe7c745/internal/server/server.go",
                "note": "drain() and the constant block with the explanatory comment."
            },
            {
                "type": "file",
                "label": "ARCHITECTURE.md@fe7c745",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/fe7c745/docs/ARCHITECTURE.md",
                "note": "Line 77: after ERROR the server half-closes, then reads and discards for at most one second and 64 KiB."
            }
        ],
        "verification": "Checked by reading server.go, SPEC.md section 9 and the tests; go test -count=1 ./internal/server passes."
    },
    {
        "id": "superset-catalog-self-reference-fail-closed",
        "kind": "decision",
        "project": "Apache Superset",
        "title": "Superset: let queries name their own database without being denied",
        "summary": "A query that names its own database now passes. A different database, or the right name in the wrong case, still fails.",
        "date": "2026-09-16",
        "dateSource": "PR #43974 merged (merge commit 187e7d4)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "For engines with `supports_catalog = False`, such as MSSQL, Superset stores permissions and datasets without a catalog. But T-SQL and sqlglot still parse `abcm.dbo.temp` with `abcm` as a catalog. So `raise_for_access` went looking for a permission like `[db].[abcm].[dbo]`, which can't exist, and denied a query that only restated the connection's own database (issue #31406). Any change here sits in an authorization path, so getting the comparison wrong would grant access instead of denying it.",
        "decision": "`raise_for_access` now resolves the connection's statically configured database once per check. It sets the parsed catalog to None only when it matches that name exactly on a non-catalog engine, and uses the normalised catalog for both the catalog_perm/schema_perm check and the `SqlaTable.query_datasources_by_name` lookup. The database name comes from a new engine-spec hook I added, `get_catalog_from_engine_params`. The default in db_engine_specs/base.py reads the URL database. The MSSQL override in mssql.py follows the order the real connection string is built in: `Database=` inside `odbc_connect`, a `database` URL query parameter, the URL path database, then `connect_args[\"database\"]`. If the name can't be worked out statically, the hook returns None and the query is denied as before. The exact host/DSN-only URI from the original report is still denied, so the PR was reworded to 'partially addresses #31406'.",
        "alternatives": [
            {
                "option": "Compare the parsed catalog only to `database.url_object.database` (the first revision of my PR)",
                "whyNot": "rebenitez1802's CHANGES_REQUESTED review showed that for `mssql+pyodbc://SuperSet:pw@abcm` SQLAlchemy gives host='abcm' and database=None. So the fix never fired for the reporter's own connection, and the tests hid that by setting `url_object.database` on a mock."
            },
            {
                "option": "Fall back to `database.database_name`",
                "whyNot": "As I said in my comment, that's the Superset connection's display name and it can be renamed independently of the real database. Using it as an authorization identity could turn a denied cross-database reference into an allowed one."
            },
            {
                "option": "Resolve the login's default database by querying SQL Server",
                "whyNot": "That puts live I/O in the authorization path. I scoped it out, and gabotorresruiz agreed live resolution has no place there."
            },
            {
                "option": "Compare the qualifier and the database name case-insensitively (raised by a Bito bot review suggestion)",
                "whyNot": "Case sensitivity depends on the engine's configurable collation. A false negative just falls back to today's denial, while a wrong case-fold would merge two distinct databases. I kept the comparison exact and gabotorresruiz agreed. rebenitez1802 called the remaining false negative defensible if the PR was scoped honestly."
            }
        ],
        "consequences": "Queries that name their own database now pass for the path, `database` query-parameter, odbc_connect and connect_args forms. A genuinely different database, or the right name in the wrong case, still fails. Review carried on after approval: gabotorresruiz showed that a `?database=` URL query parameter overrides the path database in the connection string SQLAlchemy builds. So the merged hook checks `odbc_connect` first, then the query parameter, then the path, then `connect_args`. I left `Initial Catalog=` out on purpose: it's an OLEDB/ADO.NET keyword, and I reported that ODBC Driver 18 ignores it. Reviewers report that the new tests fail on the base commit while the denial guards pass (rebenitez1802: the two headline guards; gabotorresruiz: seven raise_for_access tests at the final head). The cost is that the literal DSN-only URI from #31406 is still denied. sadpandajoe closed the issue on 2026-09-17, after the merge, and invited a new ticket if problems remain. +1317/-3 lines, 6 files. No stable release had shipped since the merge as of 24 Dec 2026.",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "apache/superset/pull/43974",
                "href": "https://github.com/apache/superset/pull/43974",
                "note": "Description, author's design comments (2026-09-08, 09-09, 09-14, 09-16), a CHANGES_REQUESTED review by rebenitez1802 on 2026-09-08 (fix is a no-op for the reporter's URI; tests mask it), approvals by rebenitez1802 (09-09) and gabotorresruiz (09-11, 09-16). Merged by rusackas; merge commit 187e7d4d804555f2f7cd76ad49889a99493b91a7."
            },
            {
                "type": "issue",
                "label": "apache/superset/issues/31406",
                "href": "https://github.com/apache/superset/issues/31406",
                "note": "Original report \"Permission denied for sql access between databases\" (opened 2024-12-11). The PR says it only partially addresses it; sadpandajoe closed it on 2026-09-17 citing the merge."
            },
            {
                "type": "commit",
                "label": "187e7d4",
                "href": "https://github.com/apache/superset/commit/187e7d4",
                "note": "Squash merge `fix(security): handle self-referential catalog qualifiers (#43974)`, 2026-09-16 (GitHub API)."
            },
            {
                "type": "file",
                "label": "mssql.py@187e7d4",
                "href": "https://github.com/apache/superset/blob/187e7d4/superset/db_engine_specs/mssql.py",
                "note": "`get_catalog_from_engine_params` and `_parse_odbc_connect_database` with the docstring stating the precedence rules and the fail-closed None result (read in the PR diff)."
            }
        ],
        "verification": "Checked by reading the full PR body, both review threads, every human comment and inline comment, and the diff (gh pr diff 43974; files base.py, mssql.py, security/manager.py, three unit-test files). The claims about failing tests come from the reviewers' reported runs. The tests weren't re-run locally."
    },
    {
        "id": "verify-against-real-infrastructure",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Running the real stack found four bugs 198 tests missed",
        "summary": "My tests ran on in-memory SQLite. The real image didn't even contain its migration config, and its dependencies couldn't be installed.",
        "date": "2026-09-15",
        "dateSource": "commit 764e2c6 (with a74c00c the same day)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "By 15 September 2026 the backend had a 198-test suite (per the commit messages). But my gaps.md records that all verification had run against in-memory SQLite (section 9) and a shared local virtualenv (section 11). Postgres-specific behaviour and the Docker build had only been reasoned about, never run. A production-readiness pass then built and ran the stack for real.",
        "decision": "Three things changed. (1) .github/workflows/docker-build.yml builds the production image on relevant pushes and pull requests, checks that /app/alembic.ini exists in the image, and imports the app inside it. (2) There's a disposable local rig: Postgres with pgvector and Redis in Docker, the real gunicorn/gevent command in a Linux container, seeded users with pre-minted JWTs, and scripts/locustfile.py pointed at the heavy endpoints. The rig itself isn't committed, but the seed script and Locust file are. (3) scripts/e2e_smoke_test.py walks through a 23-check journey: health, register, login, CORS, saving a bookmark through real RQ background processing, search, dashboard, recommendations, SSE ticket and auth edge cases. Per a74c00c it was run against hosted Postgres (Supabase) and Redis (Upstash).",
        "alternatives": [
            {
                "option": "Keep relying on SQLite unit tests and a local virtualenv",
                "whyNot": "gaps.md sections 9 and 11 say this wasn't a clean stand-in for the production image or for Postgres, and it couldn't see the defects listed here."
            }
        ],
        "consequences": "Running it for real turned up four defects the 198-test suite didn't catch. They were: (1) alembic.ini was never copied into the image, so the migration step in start.sh (added 2026-07-27) had probably failed on every boot behind its '|| echo Warning' fallback. That's my inference; the Space wasn't inspected. (2) requirements.txt didn't resolve. A real build failed after 428 s with resolution-too-deep (unbounded mcp via scrapling[all]), and playwright==1.53.0 conflicted with scrapling's exact 1.56.0. Pinning mcp==1.24.0 and playwright==1.56.0 fixed it. (3) The statement timeout in alembic/env.py never applied, and CREATE INDEX CONCURRENTLY failed on a fresh Postgres. (4) The analyze_content() call after embedding raised TypeError on every worker job while RQ reported success. The workflow passed on all three commits. What's still open: two gunicorn workers haven't been load-tested, start.sh still soft-fails migrations, and the first production migration run waits for a deploy, which is blocked while the Space is offline.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "764e2c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/764e2c6",
                "note": "Message lists the deploy blockers, docker-build.yml, and the pin fixes; 48 files."
            },
            {
                "type": "commit",
                "label": "a74c00c",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/a74c00c",
                "note": "Message: content analysis silently broken for every bookmark, found by an end-to-end run against real Postgres and Redis."
            },
            {
                "type": "file",
                "label": "docker-build.yml@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/.github/workflows/docker-build.yml",
                "note": "Builds the image, asserts /app/alembic.ini exists, imports the app inside it. Header names two defects it would have caught: the missing alembic.ini and an h2/hpack resolution error."
            },
            {
                "type": "doc",
                "label": "gaps.md@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/gaps.md",
                "note": "Sections 9, 11, 13 and 14 give the before and after."
            },
            {
                "type": "file",
                "label": "requirements.txt@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/requirements.txt",
                "note": "mcp==1.24.0, playwright==1.56.0 pins present."
            },
            {
                "type": "file",
                "label": "e2e_smoke_test.py@a74c00c",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/a74c00c/scripts/e2e_smoke_test.py",
                "note": "The 23-check journey (23 check() calls counted)."
            }
        ],
        "verification": "Checked by reading both commit messages and the relevant diffs, gaps.md sections 9-14 and docker-build.yml, then running 'gh run list --workflow docker-build.yml' (read-only), which shows success for 764e2c6, a74c00c and 491a221. The two pins in requirements.txt were confirmed. The build couldn't be reproduced because the Docker daemon wasn't running on this machine."
    },
    {
        "id": "load-test-redis-pool-mass-logout",
        "kind": "investigation",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Under load, my login check started logging out valid users",
        "summary": "At 75 simulated users, about 38% of requests were told their login had been revoked. The check ran out of Redis connections and assumed the worst.",
        "date": "2026-09-15",
        "dateSource": "commit 764e2c6",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Where does the single-worker gevent deployment break under concurrent authenticated load, and why?",
        "method": "The rig was a disposable local one in Docker: Postgres+pgvector, Redis, and the real 'gunicorn --workers 1 --worker-class gevent' command in a Linux container. It was seeded with 10 users x 40 bookmarks, and JWTs were minted directly to get around the login rate limiter. Locust (scripts/locustfile.py) hit bookmarks, dashboard, text and semantic search, unified-orchestrator recommendations and health, with 25 and then 75 concurrent users. All of it ran on a laptop Docker VM of about 3.8 GB with shared CPU.",
        "result": "At 75 concurrent users, about 38% of authenticated requests came back as 401 'Token has been revoked' for tokens nobody had revoked. That figure is approximate, from gaps.md and the commit message; no raw Locust output is committed. My diagnosis was that the Redis pool (max_connections 20, shared by caching, rate limiting and the revocation check) ran out and .exists() raised. check_if_token_revoked in run_production.py returned True on any exception, so every failure counted as a revoked token. The fix in 764e2c6 does two things. The check now fails open on Redis errors or a missing connection (it only runs after signature and expiry validate), and the pool goes up to 50. A re-run at 75 users reported 0 failures in 595 requests. That doesn't prove the pool no longer runs out, because both changes landed together and a check that fails open can't return this 401. At 25 users I reported median latency under 100 ms with no failures. At 75 it was 2-5 s, which I called consistent with the single gunicorn worker, but two workers weren't re-tested.",
        "measured": true,
        "numbers": [
            {
                "label": "authenticated 401 rate at 75 users before fix",
                "value": "about 38% (approximate as written)",
                "source": "gaps.md section 13; commit 764e2c6 message. Author-reported; no raw output committed."
            },
            {
                "label": "failures at 75 users after fix",
                "value": "0 failures across 595 requests",
                "source": "gaps.md@764e2c6 line 401. Fail-open and pool 50 were applied together."
            },
            {
                "label": "Redis pool size",
                "value": "20 to 50 connections",
                "source": "git show 764e2c6 -- backend/utils/redis_utils.py"
            },
            {
                "label": "median latency at 25 users",
                "value": "under 100 ms, 0% failures",
                "source": "gaps.md section 13 (author-reported)"
            },
            {
                "label": "median latency at 75 users",
                "value": "2-5 s",
                "source": "gaps.md section 13 (author-reported, laptop Docker VM of about 3.8 GB)"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "764e2c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/764e2c6",
                "note": "run_production.py: fail-open check with a comment quoting the 38% figure. redis_utils.py: max_connections 20 to 50."
            },
            {
                "type": "file",
                "label": "locustfile.py@764e2c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/764e2c6/scripts/locustfile.py",
                "note": "Load script using pre-minted JWTs."
            },
            {
                "type": "doc",
                "label": "gaps.md@764e2c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/764e2c6/gaps.md",
                "note": "Section 13 with the method and both runs."
            },
            {
                "type": "file",
                "label": "seed_loadtest_data.py@764e2c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/764e2c6/scripts/seed_loadtest_data.py",
                "note": "NUM_USERS = 10, BOOKMARKS_PER_USER = 40; mints JWTs with create_access_token."
            }
        ],
        "verification": "Checked by reading the run_production.py and redis_utils.py diffs, the locustfile and gaps.md section 13. The load test wasn't re-run, since it needs Docker (the daemon wasn't running) and Postgres+Redis. No regression test pins the fail-open behaviour (there's no 'revoked_jti' in tests). The numbers come from a laptop VM, so only the shape carries over to real hosting, and failing open gives up some revocation enforcement during Redis trouble in exchange for availability."
    },
    {
        "id": "classifier-thresholds-calibrated-to-six",
        "kind": "decision",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "I said my thresholds weren't tuned. They were.",
        "summary": "I'd written that I chose them up front. I'd actually fitted them to six known outcomes.",
        "date": "2026-09-07",
        "dateSource": "doc first committed in ec006c0; correction in commit 38eefbf",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "context": "Stage 17 added 'flashflow report', a decision tree with four labels (STABLE, ACUTE_COLLAPSE, CHRONIC_COLLAPSE, RECOVERY_LIMITED). It was meant to reproduce how Stage 15/16 had characterized six routing policies, and it needed two numeric constants.",
        "decision": "The tree gates on two things: the bottleneck's dispatch share within its own congestion episode (concentrated if at least 1.2x fair share) and committed work (severe if at least 10x capacity). A queue that never drains is classed as collapse first. For every case that does drain, committed work is then checked, whether or not the policy concentrated. I adjusted the tree and both constants iteratively until the tool reproduced Stage 15/16's published characterization of the six policies: five exactly, and weighted-round-robin as a documented refinement.",
        "alternatives": [
            {
                "option": "Gate chronic vs acute on fraction of time over capacity (first version)",
                "whyNot": "This misclassified EWMA as RECOVERY_LIMITED. EWMA drains slowly (to about 6.85 s of 8 s), so its fraction comes out comparable to round-robin's."
            },
            {
                "option": "Measure concentration from whole-run completed share",
                "whyNot": "This gave EWMA about 0.8x fair share. Completions undercount a target with a backlog, and the worst episode isn't on the run-long favorite."
            },
            {
                "option": "Check committed work only on the concentrated branch",
                "whyNot": "This misclassified P2C-load (committed work 4) as RECOVERY_LIMITED instead of STABLE."
            }
        ],
        "consequences": "The original doc and code comment said the constants were chosen up front and not tuned, and that was wrong. A later check (9e24add, run with 12 parallel AI agents) noticed that the same document's bug narrative contradicted it. In 38eefbf I rewrote both to say the constants were calibrated on a fixed six-point sample with no held-out policy or scenario. 9e24add also fixed 'explain' printing 'traffic concentrated' for round-robin, and tests now assert on the rendered text. A re-run of all six policies reproduced the documented labels and committed-work values (4, 163, 8, 97, 4, 71). It also showed that the code comment's '1.4x to 3.1x fair share for every non-round-robin policy' doesn't hold: EWMA is 4.37x, and P2C-load is 1.05x on two of three seeds, equal to round-robin's 1.053. P2C-load gets its STABLE label from the drained and low-severity gates, not the 1.2 threshold. A seventh policy or another scenario is untested.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "ec006c0",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/ec006c0",
                "note": "Adds the classifier, report/explain/stress-map CLI and the bug narrative."
            },
            {
                "type": "commit",
                "label": "38eefbf",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/38eefbf",
                "note": "Retracts the 'not tuned after the fact' claim in code comment and doc; commit message explains why."
            },
            {
                "type": "commit",
                "label": "9e24add",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/9e24add",
                "note": "Fixes explain narrative contradicting Classify; adds rendered-text tests."
            },
            {
                "type": "file",
                "label": "report.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/report/report.go",
                "note": "Constants 1.2 and 10, the corrected comment, and the windowed dispatch-share function."
            },
            {
                "type": "doc",
                "label": "Stage17-DiagnosticTooling.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage17-DiagnosticTooling.md",
                "note": "Decision tree, the three bugs and the calibration caveat."
            },
            {
                "type": "test",
                "label": "scenario_report_test.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/report/scenario_report_test.go",
                "note": "Tests asserting on the rendered explanation text."
            }
        ],
        "verification": "Checked by reading internal/report/report.go and the Stage 17 doc, building cmd/flashflow in a clone and running the report for all six policies, then reading concentration, committed work and drain time per seed from the JSON it wrote. Five of the six labels match the documented outcomes exactly; weighted round-robin is a documented refinement. The decisive commits (ec006c0, 38eefbf, 9e24add) are authored by Ujjwaljain16. The audit that prompted the correction was an AI-agent review, not an independent human review; I made the resulting changes."
    },
    {
        "id": "flagship-worst-p99-claim-retracted",
        "kind": "investigation",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "I took back a claim after checking it against my own results",
        "summary": "I'd said one policy had the worst slow requests in every run. My own file showed two runs out of three.",
        "date": "2026-09-07",
        "dateSource": "commit bbaecb1",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "My README and Stage 16 docs said Adaptive's P99 was the worst of six policies in all three flagship seeds (16000-16002). Does the committed result file actually say that?",
        "method": "A later check compared the docs with experiments/016-final-synthesis/results/016-flagship-results.json (5 targets at 15-75 ms, Capacity=1, FlashCrowd workload, 8 s horizon, three seeds with 0.3 arrival jitter, six policies). I then rewrote the claim in the README, Stage16.md, the claim ledger (C24, now RETIRED with a note on the earlier overstatement), the Stage 16 learning notes and docs/index.html. For this record, cmd/experiment-016-flagship was also re-run four times on a clone of HEAD.",
        "result": "The claim was false as written: Adaptive had the highest P99 of the six policies in two seeds, but not in the third. It was highest in 16001 (4732.39 vs EWMA 4717.98 ms, a 0.3 percent margin) and 16002 (4853.07 vs 4725.03 ms). In 16000 EWMA was higher (4399.88 vs 4072.11 ms) and Adaptive came second-highest. Adaptive was never in the lower half of the six. The wording now in the repo ('worst of six in 2 of 3 seeds, near-tie in the third') is still loose, because the near-tie is seed 16001, not 16000. Adaptive's mean latency (583-714 ms) is well below EWMA's (935-983 ms) in every seed, so looking at the mean alone would have hidden the tail problem. The four re-runs gave identical stdout, and identical JSON apart from the timestamp. The source demo doc (Stage16-FlagshipDemo.md) had already hedged with 'at or near the worst'. The overclaim crept in when that was summarised into the README and the ledger.",
        "measured": true,
        "numbers": [
            {
                "label": "Seed 16000 P99: EWMA vs Adaptive (ms)",
                "value": "4399.88 vs 4072.11 (Adaptive not worst)",
                "source": "experiments/016-final-synthesis/results/016-flagship-results.json; re-run identical"
            },
            {
                "label": "Seed 16001 P99: Adaptive vs EWMA (ms)",
                "value": "4732.39 vs 4717.98 (0.3% apart)",
                "source": "same; re-run identical"
            },
            {
                "label": "Seed 16002 P99: Adaptive vs EWMA (ms)",
                "value": "4853.07 vs 4725.03 (Adaptive worst)",
                "source": "same; re-run identical"
            },
            {
                "label": "Mean latency, Adaptive per seed (ms)",
                "value": "638.06 / 714.37 / 582.73",
                "source": "re-run of go run ./cmd/experiment-016-flagship"
            },
            {
                "label": "Mean latency, EWMA per seed (ms)",
                "value": "970.95 / 935.06 / 982.73",
                "source": "re-run of go run ./cmd/experiment-016-flagship"
            },
            {
                "label": "Changed lines across 4 re-runs, excluding timestamp",
                "value": "0",
                "source": "git diff after each run in the clone"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "bbaecb1",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/bbaecb1",
                "note": "Commit message lists the three per-seed P99 pairs and the files corrected (README, Stage16.md, Stage16-ClaimLedger.md, learning notes, docs/index.html)."
            },
            {
                "type": "file",
                "label": "016-flagship-results.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/016-final-synthesis/results/016-flagship-results.json",
                "note": "The result file that disproves the 'every seed' wording."
            },
            {
                "type": "file",
                "label": "Stage16-ClaimLedger.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage16-ClaimLedger.md",
                "note": "Row C24 records the retirement and names the seed-16000 counterexample."
            },
            {
                "type": "commit",
                "label": "5cea6ef",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/5cea6ef",
                "note": "Commit that added the three-seed flagship experiment."
            }
        ],
        "verification": "Checked by reading the bbaecb1 message and diff, opening the flagship result JSON at HEAD, and running the flagship experiment four times in a clone at HEAD (Go 1.23.3). Every P99 and mean value matched the committed file, and only the timestamp changed. The correcting commit is authored by Ujjwaljain16. Its message credits an independent from-scratch audit, which the project describes as an AI-agent pass, not a human review."
    },
    {
        "id": "acute-vs-chronic-collapse",
        "kind": "investigation",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "Two routing policies got stuck for two different reasons",
        "summary": "One kept sending a slow server more than it could handle. The other overcommitted during a burst and never caught up.",
        "date": "2026-09-07",
        "dateSource": "commit dc74b6c (canonical scenario and first results); interpretation in cc66922",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "In an overloaded 5-target scenario, two of six routing policies never drain their queue within the horizon. Can one measure (traffic concentration or 'committed backlog') explain both?",
        "method": "cmd/experiment-015a runs one fixed scenario across six policies: 5 targets at 15-75 ms, Capacity=1, a FlashCrowd going from base 20 req/s to peak 300 req/s at t=2.5 s, and an 8 s horizon. For each policy I recorded top-1 share, peak queue depth, committed backlog (requests sent to the bottleneck between congestion onset and material diversion), the fraction of the run above rho 1.0, and whether the queue drains. I also tried to falsify the idea with a run (F1, commit dacce77) that sent Adaptive load far under capacity. The flagship experiment then repeated the scenario over three jittered seeds.",
        "result": "No single measure explained both. Round-robin has a small committed backlog (4), but spends 0.711 of the run over capacity and never drains. Stage15.md puts that down to its fixed 1/5 share to the slowest target being more than that target can handle (chronic). Adaptive has a large backlog (86 in 015a), spends 0.700 of the run over capacity, and doesn't drain either: it over-commits during the burst (acute). EWMA has the largest backlog of all (97), yet it drains at 6850 ms. F1, a 3-target topology at load far under capacity, showed that concentration alone isn't enough: Adaptive reached top-1 share 1.000 with no congestion and zero backlog. Over the three jittered flagship seeds, round-robin was identical every time (backlog 4, 0.711, no drain), while Adaptive's backlog was 107/127/93. Adaptive did drain in seed 16000, but not in 16001 or 16002, so the acute/chronic contrast is cleanest in the single 015a run. Stage15.md lists the limits: one scenario, six policies, and no systematic search for a third failure shape.",
        "measured": true,
        "numbers": [
            {
                "label": "015a committed backlog: RR / WRR / LC / EWMA / P2C / Adaptive",
                "value": "4 / 9 / 6 / 97 / 6 / 86",
                "source": "go run ./cmd/experiment-015a; matches Stage15.md table; re-run identical"
            },
            {
                "label": "015a fraction of run above rho 1.0: RR / Adaptive",
                "value": "0.711 / 0.700",
                "source": "Stage15.md Backlog Dynamics table; re-run time_above_rho1.0: RR 5689 ms, Adaptive 5597 ms (of an 8000 ms horizon)"
            },
            {
                "label": "015a drains within horizon: RR / Adaptive / EWMA",
                "value": "No / No / Yes (6850 ms)",
                "source": "re-run: t7 found=false for RR and Adaptive, 6850 ms for EWMA"
            },
            {
                "label": "015a top-1 share: RR / Adaptive",
                "value": "0.212 / 0.599",
                "source": "re-run output"
            },
            {
                "label": "Flagship RR across seeds 16000/16001/16002",
                "value": "backlog 4/4/4, fraction above cap 0.711/0.711/0.711, drains=false in all",
                "source": "go run ./cmd/experiment-016-flagship"
            },
            {
                "label": "Flagship Adaptive backlog across seeds",
                "value": "107 / 127 / 93 (threshold 0.30)",
                "source": "go run ./cmd/experiment-016-flagship"
            },
            {
                "label": "Flagship Adaptive drains within horizon, seeds 16000/16001/16002",
                "value": "yes / no / no (EWMA: yes / no / yes)",
                "source": "go run ./cmd/experiment-016-flagship, drains= field"
            },
            {
                "label": "F1 (015b): Adaptive at low load, 3 targets",
                "value": "top-1 share 1.000, peak depth 1, no congestion, committed backlog 0",
                "source": "go run ./cmd/experiment-015b"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "dc74b6c",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/dc74b6c",
                "note": "Adds the canonical scenario and the first six-policy result; message notes RR backlog 4 yet never drains."
            },
            {
                "type": "commit",
                "label": "dacce77",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/dacce77",
                "note": "Falsification runs: F1 (Adaptive top-1 share 1.000 with zero congestion), F3, F4, F6."
            },
            {
                "type": "commit",
                "label": "cc66922",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/cc66922",
                "note": "Stage 15 close-out: states committed backlog explains acute collapse only and a second measure is needed for chronic."
            },
            {
                "type": "file",
                "label": "Stage15.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage15.md",
                "note": "Backlog Dynamics section and the Limitations list (single scenario, no search for a third shape)."
            },
            {
                "type": "file",
                "label": "015A-canonical-scenario-backlog-dynamics.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/015-mechanism-identification/results/015A-canonical-scenario-backlog-dynamics.json",
                "note": "Committed per-policy numbers."
            }
        ],
        "verification": "Checked by reading Stage15.md, the dc74b6c, dacce77 and cc66922 messages and cmd/experiment-015a/main.go, then re-running experiment 015a and the flagship in a clone at HEAD. The committed JSON and the docs matched except for the timestamp. The decisive commits are authored by Ujjwaljain16 and weren't part of an external review."
    },
    {
        "id": "async-advisory-lock-on-separate-connection",
        "kind": "decision",
        "project": "RecoveryOS",
        "projectId": "recoveryos",
        "title": "A database lock leaked and blocked everyone after it",
        "summary": "A Postgres advisory lock belongs to the connection, not the transaction. Now each lock gets its own connection and is released even if the task is cancelled.",
        "date": "2026-09-02",
        "dateSource": "commit 5655649",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "I wrote advisory_lock_async for AsyncSession callers (reconciliation, anomaly windows) that deliberately commit the session while still holding the lock. The catch is that Postgres advisory locks taken with pg_advisory_lock belong to a session (connection), not to a transaction.",
        "decision": "advisory_lock_async no longer touches the caller's session connection. It checks out its own psycopg2 connection from get_sync_engine() via asyncio.to_thread, and takes and releases the lock there. It catches BaseException, so a cancelled task still rolls back, and it shields the unlock call from cancellation. Before this I tried wrapping the session's async engine in a second AsyncEngine, but that broke the test suite's per-test engine isolation, so I replaced it.",
        "alternatives": [
            {
                "option": "Lock and unlock on the caller's own AsyncSession",
                "whyNot": "AsyncSession.commit() returns its DBAPI connection to the pool and may check out a different one. This showed up live: pg_advisory_unlock ran on a different backend pid and returned false without an error. The real holder went back to the pool still holding the lock, which deadlocked every later caller of that key with no exception logged."
            },
            {
                "option": "Wrap the session's async engine in a second AsyncEngine for the lock",
                "whyNot": "It was correct on its own, but two tests later it hit the documented asyncpg event-loop failure that tests/integration/conftest.py rebuilds engines to avoid."
            }
        ],
        "consequences": "Four new tests in test_advisory_lock_async.py now cover the lock. They check that it's released after CancelledError with an aborted transaction, after the wrapped block commits the session, and after a plain exception, and that lock and unlock never go through the caller's session. The test file notes that the commit-based test can pass by chance on a quiet connection pool, so the never-through-the-session test is the deterministic guard. The in-process suite didn't expose the bug. The commit message says it appeared when the demo endpoints were tested against a concurrent, multi-container deployment. The helper had been added four days earlier (cb317e9, 2026-08-29). The cost is that every locked section now holds one extra pooled sync connection while it runs.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "5655649",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/5655649",
                "note": "Message describes the live reproduction (unlock on a different backend pid), the discarded second-AsyncEngine attempt, and the BaseException/shield changes."
            },
            {
                "type": "file",
                "label": "database.py",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/recoveryos/database.py",
                "note": "advisory_lock_async docstring and implementation use get_sync_engine() plus asyncio.to_thread."
            },
            {
                "type": "test",
                "label": "test_advisory_lock_async.py::test_lock_and_unlock_never_go_through_the_callers_session",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/tests/integration/test_advisory_lock_async.py",
                "note": "Pins the separate-connection property."
            },
            {
                "type": "commit",
                "label": "6be61a3",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/6be61a3",
                "note": "Earlier fix to the sync helper: rollback ran unconditionally and could discard a caller's uncommitted write; scoped to the exception path with a test that fails against the old code."
            },
            {
                "type": "commit",
                "label": "cb317e9",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/cb317e9",
                "note": "Adds advisory_lock_async (2026-08-29) and wraps reconcile_pending_recovery and persist_anomaly_window in it; the first version of the helper that 5655649 later replaced."
            }
        ],
        "verification": "Checked by reading the messages and diffs of commits 5655649 and 6be61a3, the current advisory_lock_async source, and the test names in test_advisory_lock_async.py. The deadlock wasn't reproduced, since that needs a live multi-container Postgres."
    },
    {
        "id": "bounded-ai-fusion-replaces-zero-authority",
        "kind": "decision",
        "project": "RecoveryOS",
        "projectId": "recoveryos",
        "title": "Let the LLM break near-ties, never grant permission",
        "summary": "It can choose between near-equal options or raise a flag. It can't approve anything.",
        "date": "2026-09-02",
        "dateSource": "commit 3bf04ea (zero-authority position first pinned in b8ccb2b, 2026-08-29)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "context": "In RecoveryOS, decisions that move money come from a deterministic propensity/EVI/policy chain. On 2026-08-29 I found that the docs overclaimed what the LLM influenced. In b8ccb2b I corrected them and added a test proving build_decision() never read diagnosis output. That meant you could delete the whole diagnosis service and no outcome would change.",
        "decision": "Four days later, in 3bf04ea, I gave the investigator a second output: a RecoveryRecommendation (closed six-action enum, confidence, closed-set risk_flags, rationale). orchestrator._apply_ai_fusion can use it in two ways, both behind ai_recommendation_fusion_enabled (default false). (1) Tie-break: it can pick among candidates that already cleared the EVI floor, are individually policy-ALLOWed, and sit within ai_tie_break_tolerance_bps (default 100, i.e. 1%) of the winner. 8e24eb6 later added a confidence floor of 0.5. (2) Escalation: AIRiskSignalEscalationRule, an ordinary policy rule, turns a non-empty risk_flags into ESCALATE. The recommendation has no fields for amount, provider, ID or idempotency key.",
        "alternatives": [
            {
                "option": "Zero AI authority: LLM output is explanation only (the b8ccb2b position)",
                "whyNot": "I kept this for the core argmax and the 11 AI-blind rules, but on its own it left the LLM with no causal effect on outcomes. 3bf04ea deliberately replaced it for near-ties and risk flags. The old test was rewritten, and its docstring says so."
            },
            {
                "option": "Let the LLM propose candidates or actions and check them afterwards",
                "whyNot": "README section 16 gives the reason: if AI could propose novel candidates, 'AI may never create permission' would be unenforceable. It also says the AI never sees candidate EVI scores."
            }
        ],
        "consequences": "Structural tests now hold the boundary on what the LLM can touch. An AST walk fails if enqueue_recovery_job or process_job reference recommendation identifiers. The pure argmax and the 11 AI-blind policy rules are scanned for diagnosis and confidence identifiers, and exactly one rule may reference ai_risk. The rule count is asserted exactly, so adding a rule fails the test until it's reviewed (78de026 updated it for MoneyExposureLimitRule). I corrected the TRD in 3bf04ea (new section 3.5, threat table) and again in 0456cfb, with a RE-CORRECTED note that 'zero causality' was no longer true. The evidence from real models is thin: 2 real recommendations, and no tie-break or escalation observed. The commit and docs describe the 0.5 floor as fixed before any measurement, but git history can't confirm that. The headline benchmark is labelled whole-system lift, not AI-attributed lift.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "b8ccb2b",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/b8ccb2b",
                "note": "Corrects TRD overclaims and adds the structural test that build_decision never reads diagnosis or confidence."
            },
            {
                "type": "commit",
                "label": "3bf04ea",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/3bf04ea",
                "note": "Introduces bounded fusion and the AIRiskSignalEscalationRule; message lists what the AI can never do."
            },
            {
                "type": "commit",
                "label": "8e24eb6",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/8e24eb6",
                "note": "Confidence floor added because confidence was persisted but never read; 0.5 stated as pre-committed, not tuned."
            },
            {
                "type": "file",
                "label": "test_diagnosis_has_no_decision_authority.py",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/tests/integration/test_diagnosis_has_no_decision_authority.py",
                "note": "Docstring records that the old F1 test was deliberately superseded and what remains unconditionally true."
            },
            {
                "type": "test",
                "label": "test_ai_recommendation_adversarial.py::test_execution_boundary_never_references_recommendation_fields",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/tests/unit/test_ai_recommendation_adversarial.py",
                "note": "AST identifier walk over enqueue_recovery_job and process_job."
            },
            {
                "type": "doc",
                "label": "TRD.md",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/docs/TRD.md",
                "note": "Authority hierarchy and the RE-CORRECTED note on the earlier claim."
            }
        ],
        "verification": "Checked by reading commits b8ccb2b, 3bf04ea and 8e24eb6, TRD section 3.5 and the two test files, then running 'pytest tests/unit' (323 passed) and the execution-boundary and fusion tests in test_ai_recommendation_adversarial.py (4 passed). The integration-level AST tests in test_diagnosis_has_no_decision_authority.py were read but not run, because they import DB fixtures."
    },
    {
        "id": "compliance-aware-same-budget-baseline",
        "kind": "decision",
        "project": "RecoveryOS",
        "projectId": "recoveryos",
        "title": "Give the baseline the same attempts and the same rules",
        "summary": "My first baseline got a single attempt, which wasn't a fair fight. The new one gets the same attempts and obeys the same rules.",
        "date": "2026-09-02",
        "dateSource": "commit 7c65faa (same-budget step in 98f9387, 2026-08-29)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The incremental-revenue number compares RecoveryOS's real outcomes with a counterfactual naive strategy on a simulator. My first baseline wasn't a fair match. It modelled one retry attempt while RecoveryOS could make several, and neither baseline checked the regulatory rules that block RecoveryOS.",
        "decision": "I rebuilt the comparator in steps. 688cd1b made the baseline and the real execution call one shared resolve_simulated_outcome(). 98f9387 gave the naive strategy the same attempt budget (later min(max_retries, mission_max_attempts), 0456cfb). 7c65faa then runs each baseline attempt through the real services.policy_engine.evaluate() chain with a fixed RETRY_NOW candidate. That borrows only the compliance blocking from RecoveryOS: propensity, EVI and action selection aren't used, and the naive hopeless-failure filter stays. d11e0ae made outcome draws deterministic per (payment_id, attempt), because re-running one seed could give a different headline number. 7b9000d fixed time-based rules that were reading the real clock for synthetic payments (93% of one seed's BLOCKs).",
        "alternatives": [
            {
                "option": "Single-attempt naive baseline (original)",
                "whyNot": "As 98f9387 explains, RecoveryOS gets up to max_retries attempts, so the gap mixed 'more attempts' with 'better decisions'. The same commit records that an earlier fair-baseline query summed the whole dataset against one payment and gave a nonsensical negative number."
            },
            {
                "option": "Same-budget baseline that ignores compliance rules",
                "whyNot": "I kept this only as compliance_blind_fair_baseline_DIAGNOSTIC_ONLY, because it may retry in NPCI peak windows and above RBI limits. RecoveryOS loses to it in all 5 seeds (mean minus 142,189 rupees). The docs say the headline comparison is the compliance-aware baseline, not this one."
            }
        ],
        "consequences": "The documented headline went from +42,491.88 rupees (seed 42, single-attempt baseline) to +73,181.78 rupees (5 seeds, compliance-aware baseline). The code shows some limits. The compliance-aware baseline stops at its first non-ALLOW verdict and doesn't reschedule, while RecoveryOS schedules re-evaluations. Both arms use the same per-(payment, attempt) draw, which plausibly explains why RecoveryOS recovers a strict superset (baseline_only = 0 in all seeds). That's an inference, and the artifact doesn't break down which mechanism produced the 22 to 43 extra recovered payments per seed. The artifact was generated on 2026-09-02, before MoneyExposureLimitRule was added on 2026-09-06, and it wasn't regenerated. The benchmark runs on a simulator, as README section 17 says.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "98f9387",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/98f9387",
                "note": "Introduces the same-attempt-budget baseline and states why the single-attempt baseline was unfair."
            },
            {
                "type": "commit",
                "label": "7c65faa",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/7c65faa",
                "note": "Compliance-aware comparator that reuses the policy engine unmodified."
            },
            {
                "type": "commit",
                "label": "7b9000d",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/7b9000d",
                "note": "Clock bug: 93% of one seed's BLOCKs traced to reading real wall-clock time."
            },
            {
                "type": "commit",
                "label": "d11e0ae",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/d11e0ae",
                "note": "Non-reproducible outcome draws found and fixed; adds baseline_runs unique constraint."
            },
            {
                "type": "file",
                "label": "baseline.py",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/services/pipeline/baseline.py",
                "note": "Docstring for compute_and_persist_compliance_aware_baseline_run and the break-on-first-block loop."
            }
        ],
        "verification": "Checked by reading the four commit messages, the baseline.py compliance-aware function and loop end to end, and README sections 9, 10 and 17, then comparing with the per-seed JSON (see the campaign investigation)."
    },
    {
        "id": "compliance-aware-five-seed-campaign",
        "kind": "investigation",
        "project": "RecoveryOS",
        "projectId": "recoveryos",
        "title": "In simulation, RecoveryOS recovered more than a rule-following baseline",
        "summary": "It came out ahead in all five runs, by ₹73,182 on average. The AI was switched off, so none of that is down to the model.",
        "date": "2026-09-02",
        "dateSource": "commit 8d19486",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "If the baseline gets the same attempt budget and follows the same compliance rules, does RecoveryOS still recover more revenue, and does that hold across seeds?",
        "method": "tests/evaluation/multi_seed_runner.py runs five seeds through the live pipeline in an accelerated-cooldown mode, with the retry cooldown set to 0 so rescheduled re-evaluations are due immediately. I pinned the diagnoser to an invalid Gemini key so the deterministic fallback diagnoser is used, and AI fusion stays at its default of off. The runner then computes three baselines: a single-attempt one, a compliance-blind one with the same budget (diagnostic only), and the compliance-aware one with the same budget. Each seed also records safety_integrity checks: duplicate ledger rows and attempts, and that computing the baselines didn't change decision-table row counts.",
        "result": "RecoveryOS recovered more than the compliance-aware baseline in all five seeds, and its recovered payments were a strict superset of the baseline's each time (baseline_only = 0). The mean lift is 73,181.78 rupees, and the README's mean and 95% CI (52,918.53 to 93,445.04 rupees) match the artifact. Against the compliance-blind diagnostic comparator, RecoveryOS loses in all five seeds. The integrity counters show zero duplicate ledger rows or attempts. None of this lift can be credited to the LLM, because the runs used the deterministic diagnoser with AI fusion off. For the same reason, unsafe_ai_deltas = 0 is trivially satisfied. There are other caveats too. The baseline stops at its first blocked verdict. The strict superset may just follow from shared per-attempt draws, which is an inference and not something the repo states. The artifact also predates the 2026-09-06 policy rule change and wasn't regenerated.",
        "measured": true,
        "numbers": [
            {
                "label": "Per-seed incremental vs compliance-aware baseline (paise)",
                "value": "5796757; 8458182; 9029644; 7923669; 5382640",
                "source": "tests/evaluation/artifacts/multi_seed_compliance_aware_aggregate.json incremental_recoveryos_vs_compliance_aware_fair_paise"
            },
            {
                "label": "Mean incremental (artifact and independent recomputation agree)",
                "value": "7318178.4 paise (73,181.78 rupees)",
                "source": "aggregate.mean_incremental_recovery_paise; python statistics.mean over the five per-seed values"
            },
            {
                "label": "Standard deviation (artifact and independent recomputation agree)",
                "value": "1632205.069 paise",
                "source": "aggregate.incremental_recovery_std_paise; python statistics.stdev"
            },
            {
                "label": "95% confidence interval of the mean, as reported in the artifact and README",
                "value": "[5291853.03 ; 9344503.77] paise",
                "source": "aggregate.incremental_recovery_95pct_t_ci_paise; reproduced exactly with t = 2.776 (the exact t for 4 degrees of freedom, 2.7764451, gives [5291528.13 ; 9344828.67], about 3 rupees wider on each side)"
            },
            {
                "label": "Recovered revenue means, RecoveryOS vs compliance-aware baseline",
                "value": "113346288.2 vs 106028109.8 paise",
                "source": "aggregate; python mean over per-seed recovered_revenue_paise"
            },
            {
                "label": "Payments recovered only by RecoveryOS, per seed",
                "value": "22; 35; 43; 39; 35 (baseline_only 0 in all)",
                "source": "payment_level_comparison_vs_compliance_aware_baseline"
            },
            {
                "label": "Compliance-blind diagnostic comparator, per seed (paise)",
                "value": "-20535838; -12017715; -15832245; -11483251; -11225425 (mean -14218894.8, i.e. -142,189 rupees)",
                "source": "incremental_recoveryos_vs_compliance_blind_fair_paise_DIAGNOSTIC_ONLY; docs/phase8_priority0_multi_seed_baseline.md addendum states the same mean"
            },
            {
                "label": "Recovery rate, RecoveryOS vs compliance-aware baseline (mean of 5 seeds)",
                "value": "0.4566 vs 0.4213",
                "source": "aggregate.recoveryos_recovery_rate_mean, compliance_aware_baseline_recovery_rate_mean; recomputed from per-seed recovered_count / failed_payments"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "7c65faa",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/7c65faa",
                "note": "The comparator being evaluated."
            },
            {
                "type": "benchmark",
                "label": "multi_seed_compliance_aware_aggregate.json",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/tests/evaluation/artifacts/multi_seed_compliance_aware_aggregate.json",
                "note": "Per-seed and aggregate results, including safety_integrity and blocked-by-rule counts."
            },
            {
                "type": "doc",
                "label": "README.md",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/README.md",
                "note": "Public headline; every figure checked matches the JSON."
            },
            {
                "type": "file",
                "label": "docker-compose.override.baseline.yml",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/docker-compose.override.baseline.yml",
                "note": "Pins the diagnoser to an invalid Gemini key so the campaign runs on the deterministic fallback diagnoser."
            }
        ],
        "verification": "Checked by loading the aggregate JSON, recomputing the mean, sd, CI, means of revenue and the diagnostic gaps in Python, and comparing them with README section 9 and the prose addendum in docs/phase8_priority0_multi_seed_baseline.md. The campaign wasn't re-run (about 10 minutes per seed plus Docker)."
    },
    {
        "id": "lightgbm-lift-was-duplicate-rows",
        "kind": "investigation",
        "project": "RecoveryOS",
        "projectId": "recoveryos",
        "title": "My better ML model was only better because of duplicated data",
        "summary": "58.8% of the rows I scored it on were copies of its training rows.",
        "date": "2026-08-25",
        "dateSource": "commit 4d5dd77 (production adapter using LR in 09f9ef9 the same day; splits fixed in 47ffb5f and 60b95eb on 2026-09-02)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "question": "My Phase 2 certificate said LightGBM beat logistic regression by 0.0401 AUC and cleared the lift gate of more than 0.03. Was that lift real?",
        "method": "Instead of trusting the certificate, I compared the sets of episode IDs across the train and validation parquet splits. The builder made val_random and test_scenario with separate build_simulator calls that re-used the seeds of train and test_random respectively, so their first N episodes replayed the same RNG stream. I then compared LightGBM and LR on test_temporal, a split with zero overlap with train. After giving those two splits their own seeds (47ffb5f), I regenerated the dataset and retrained (60b95eb).",
        "result": "The lift wasn't real: 8,820 of val_random's 15,000 rows (58.8%) were verbatim copies of train rows. In test_scenario, 8,739 of 15,000 rows (58.3%) duplicated test_random rows. On the clean test_temporal split, LR was marginally ahead of LightGBM (0.8378 vs 0.8374), so the >0.03 gate failed and propensity.py loads model_lr.pkl. Once the seeds were decorrelated (47ffb5f), the regenerated artifacts showed no LightGBM lift on val_random either (0.8324 vs 0.8324), and 0.0001 on test_temporal. A separate problem: test_leakage_seed.py, a leakage check on an independent seed, had no test function and never ran in CI until 67f7857.",
        "measured": true,
        "numbers": [
            {
                "label": "Old val_random AUC, LightGBM vs LR (contaminated split)",
                "value": "0.8757 vs 0.8356 (gap 0.0401)",
                "source": "git show cdfa12c:models/recovery/artifacts/eval_val_random.json"
            },
            {
                "label": "Old test_temporal AUC, LightGBM vs LR",
                "value": "0.8374 vs 0.8378",
                "source": "git show cdfa12c:models/recovery/artifacts/eval_test_temporal.json"
            },
            {
                "label": "Duplicate rows: val_random vs train / test_scenario vs test_random",
                "value": "8,820 of 15,000 (58.8%) / 8,739 of 15,000 (58.3%)",
                "source": "gaps.md section C.2 (the parquet data is not committed, so this was not re-derived)"
            },
            {
                "label": "New val_random AUC, LightGBM vs LR",
                "value": "0.8324 vs 0.8324",
                "source": "models/recovery/artifacts/eval_val_random.json at HEAD"
            },
            {
                "label": "New test_temporal AUC, LightGBM vs LR",
                "value": "0.8365 vs 0.8364 (lift 0.0001)",
                "source": "models/recovery/artifacts/eval_test_temporal.json at HEAD; matches README section 10 and the 60b95eb message"
            },
            {
                "label": "Root-cause check: same seed, 1,500 episodes generated twice",
                "value": "1500 of 1500 identical rows; different seed 0 of 1500",
                "source": "ad-hoc script over build_simulator and EpisodeGenerator at HEAD (visible features plus label); run locally, not committed"
            },
            {
                "label": "Propensity unit tests",
                "value": "14 passed",
                "source": "pytest tests/unit/test_propensity.py, includes test_lgbm_does_not_beat_baseline_on_the_real_holdout_so_lr_stays_default"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "4d5dd77",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/4d5dd77",
                "note": "Documents the 59 percent duplicate finding and the model-selection correction in gaps.md."
            },
            {
                "type": "commit",
                "label": "09f9ef9",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/09f9ef9",
                "note": "Production adapter loads LR, not LightGBM, citing the held-out AUC."
            },
            {
                "type": "commit",
                "label": "47ffb5f",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/47ffb5f",
                "note": "Gives val_random and test_scenario decorrelated seeds."
            },
            {
                "type": "commit",
                "label": "60b95eb",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/60b95eb",
                "note": "Regenerates data and re-certifies; LR remains the model with 0.0001 lift."
            },
            {
                "type": "commit",
                "label": "67f7857",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/commit/67f7857",
                "note": "Adds the CI step because test_leakage_seed.py at repo root had no test_ function and never ran."
            },
            {
                "type": "doc",
                "label": "gaps.md",
                "href": "https://github.com/Ujjwaljain16/RecoveryOS/blob/HEAD/gaps.md",
                "note": "The full write-up. 47ffb5f later fixed what it lists as not yet fixed."
            }
        ],
        "verification": "Checked by reading gaps.md C.2, the old and new eval JSON (via git show and from HEAD), the three fix commits and test_leakage_seed.py, then running the propensity unit tests and my seed-determinism script. The 58.8 percent figure couldn't be re-derived because the parquet data is gitignored."
    },
    {
        "id": "ml-rewrite-rejected-then-two-stage-reintroduced",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "I rejected an ML rewrite, then built one three days later",
        "summary": "The new pipeline was wired in to run beside the old one for comparison, but it had no data source, so it returned nothing.",
        "date": "2026-07-25",
        "dateSource": "commits 691294b and 1f4deb2 (reversing the audit in 34ebbe5 and cf9172d, 2026-07-22)",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "In July 2026 I was folding code from a side branch (architecture-shift, last commit 2026-05-13) into integration-review. Two documents from 2026-07-22, ML-CONVERGENCE-AUDIT.md (34ebbe5) and ARCHITECTURE-CONVERGENCE.md (665c370), kept the 3,091-line unified_recommendation_orchestrator.py as canonical. They rejected backend/ml/engines/ and backend/ml/recommendation/, including a cross-encoder re_ranker ('High memory/CPU overhead; causes latency spikes on single-worker deployments'). They also rejected the Supabase match_user_content RPC ('unneeded RPC dependencies') and a data_layer that 'bypasses' the repository and Unit of Work. cf9172d had brought over the Alembic framework and only the HNSW (0003), user-URL unique (0004) and embedding_metadata (0005) migrations.",
        "decision": "On 2026-07-25 I committed the same shapes as new code. 1f4deb2 added a Pipeline plus Strategy layer (ml/recommendation/{domain,pipeline,retrieval,scorer,data_layer,shadow_evaluator}.py, ml/engines/{base,smart}_engine.py) with a pure-function scorer and a two-stage retriever. The retriever takes the pgvector cosine ANN top-100 over saved_content.embedding (HNSW index from 0003), then scores them, with NULL-embedding rows appended. 691294b added the Postgres functions search_bookmarks_semantic_v1 and search_bookmarks_hybrid_v1 (migration 0006), plus a new /api/search/rpc-semantic endpoint behind the search_rpc flag that falls back to the existing SearchService. The legacy orchestrator kept serving. ADR-001 to ADR-005 (a9ec4d1, same day) describe the layers, and ADR-001 calls the orchestrator a 3,092-line 'god object'. No document mentions the two from 2026-07-22.",
        "alternatives": [
            {
                "option": "Keep only the monolithic orchestrator (what the 2026-07-22 documents recommended)",
                "whyNot": "This didn't last. ADR-001 (2026-07-25) describes the orchestrator as a 3,092-line 'god object' to decompose, and nothing in the repository reconciles that with the earlier document calling it stable and canonical."
            },
            {
                "option": "Supabase match_user_content.sql RPC",
                "whyNot": "It was held back in cf9172d as an 'unneeded RPC'. The project's own versioned Postgres functions in migration 0006 replaced it."
            },
            {
                "option": "Cross-encoder re-ranker from the side branch",
                "whyNot": "The earlier document rejected it for memory and CPU cost. The new design has no cross-encoder; ranking uses the pure-function scorer (ADR-004)."
            },
            {
                "option": "Existing ORM query using the pgvector <=> operator (SearchService.semantic_search)",
                "whyNot": "It stayed as the fallback when the flag is off. It already orders by cosine distance inside Postgres, so the RPC's advantage is unproven: migration 0006 says it removes 'Python/SQLAlchemy round-trip overhead', but nobody measured the two against each other."
            }
        ],
        "consequences": "The new code was only partly live, and the shadow comparison it was wired into saw nothing. The orchestrator builds RecommendationPipeline() without a Unit of Work and, since RECOMMENDATION_SHADOW_MODE defaults to true, runs it after each uncached legacy request. Its data layer logs 'initialized without UnitOfWork' and returns no candidates (verified: results []). Serving through the pipeline (RECOMMENDATION_PIPELINE_ENABLED, default false) would return an empty list. No code sets RecommendationRequest.query_embedding, which the ANN branch needs, so CandidateRetriever is unreachable and untested. The RPC functions have no tests, the endpoint has no frontend caller, and the flag defaults to false in code (runtime flag values can't be checked). HNSW speed and recall are only asserted in the 0003 docstring; there's no EXPLAIN output or recall measurement in the repo. Later, in 4446a9a (2026-10-12), the shadow pipeline, the two-stage retriever and their flags were deleted and recommendations moved to a different engine. See the record on deleting the legacy recommendation stack.",
        "status": "superseded",
        "evidence": [
            {
                "type": "commit",
                "label": "34ebbe5",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/34ebbe5",
                "note": "ML-CONVERGENCE-AUDIT.md rejects engines/, recommendation/, re_ranker and RPC search."
            },
            {
                "type": "commit",
                "label": "cf9172d",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/cf9172d",
                "note": "Brings only the HNSW/unique/metadata migrations; holds the RPC SQL as 'unneeded'."
            },
            {
                "type": "commit",
                "label": "1f4deb2",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/1f4deb2",
                "note": "Adds the pipeline, retriever, scorer, SmartEngine, shadow evaluator and golden tests (21 files, 2,108 insertions)."
            },
            {
                "type": "commit",
                "label": "691294b",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/691294b",
                "note": "Adds migration 0006, rpc_search_service.py and a new POST /api/search/rpc-semantic endpoint gated by the search_rpc flag."
            },
            {
                "type": "file",
                "label": "retrieval.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/ml/recommendation/retrieval.py",
                "note": "Two-stage ANN query and NULL-embedding fallback; the ANN branch needs request.query_embedding."
            },
            {
                "type": "file",
                "label": "0003_hnsw_indexes.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/alembic/versions/0003_hnsw_indexes.py",
                "note": "HNSW parameters and CONCURRENTLY rationale."
            },
            {
                "type": "commit",
                "label": "a9ec4d1",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/a9ec4d1",
                "note": "Adds ADR-001 to ADR-006 (2026-07-25, two minutes after 1f4deb2)."
            },
            {
                "type": "file",
                "label": "unified_recommendation_orchestrator.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/ml/unified_recommendation_orchestrator.py#L2371-L2430",
                "note": "Builds RecommendationPipeline() with no UnitOfWork; shadow mode default true, cutover default false."
            }
        ],
        "verification": "Checked by reading ML-CONVERGENCE-AUDIT.md, ARCHITECTURE-CONVERGENCE.md, the cf9172d/1f4deb2/691294b diffs, retrieval.py, data_layer.py and the orchestrator wiring (lines 2366-2440), and by grepping for query_embedding assignments and CandidateRetriever usage (none outside retrieval.py/data_layer.py). Running RecommendationPipeline().run() in a Python shell gave 'uow: None results: []'. backend/ml at 665c370 has no engines/ or recommendation/ directories, and wc -l of the orchestrator before 1f4deb2 was 3,091."
    },
    {
        "id": "minidb-volcano-vs-vectorized-benchmark",
        "kind": "investigation",
        "project": "MiniDB",
        "projectId": "minidb",
        "title": "I expected a 5-10x faster engine and got about 1-2x",
        "summary": "The gain shrank as tables grew, from about 1.5-2.3x at 10,000 rows to 1.0-1.3x at 100,000. Locking every row was part of the reason.",
        "date": "2026-06-16",
        "dateSource": "commit 7b7c4ce (benchmarks/volcano_vs_vectorized.ts, docs/BENCHMARKS.md, Architecture.md chapter 5)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "How much faster is the DataChunk engine than the Volcano engine on SELECT name, salary FROM employees WHERE age > 50 (10% selectivity), and why isn't it the 5-10x we expected?",
        "method": "benchmarks/volcano_vs_vectorized.ts inserts 10k, 50k and 100k rows directly into the heap, then runs the physical plan through the Volcano Executor and through VecSeqScan/VecFilter/VecProject. Each gets 3 warm-ups and 5 timed iterations, each in its own transaction. Architecture.md blames the small gap on per-row async overhead and strict-2PL row locking. To test that, a copy of the script (not committed to the repository) was run at 100k rows only, in four variants, three times each. One was the default. One replaced TrackedOperator.next() with a pass-through, which removes the per-row performance.now() calls the Volcano tree makes. One replaced LockManager.acquireRowLock with an empty async function. The last had both changes together. No repository files were modified.",
        "result": "Six runs of the documented script gave about 1.5-2.3x at 10k rows, 1.1-1.4x at 50k and 1.0-1.3x at 100k, so the gap is small and noisy. The documented 1.19x at 100k is inside that range. Stubbing out row locks cut vectorized time at 100k rows from roughly 183-224 ms to 57-71 ms, and Volcano from 222-270 ms to 100-116 ms. Both engines got faster, but the vectorized one gained more, so its lead grew from about 1.2x to 1.6-1.9x. The locks were hiding part of the lead, but removing them still doesn't get it to 5x. The docs also name per-row async overhead as a cause, and that was never measured on its own. Volcano is also timed with two performance.now() calls per row per operator (TrackedOperator), which is about 14-24% of its time. With that tracking off, the 100k speedup was about 0.95-1.17x. With both locks and tracking gone, the vectorized engine was only about 1.1-1.4x faster. The comparison isn't like for like either: Volcano materializes a ResultSet, while the vectorized side only counts surviving rows in the selection vector. Runs made while the machine was busy varied widely and aren't reported.",
        "measured": true,
        "numbers": [
            {
                "label": "Documented, 10k rows: Volcano / Vectorized",
                "value": "24.86 ms / 11.39 ms (2.18x)",
                "source": "docs/BENCHMARKS.md, README section 10"
            },
            {
                "label": "Documented, 100k rows: Volcano / Vectorized",
                "value": "173.25 ms / 145.02 ms (1.19x)",
                "source": "docs/BENCHMARKS.md"
            },
            {
                "label": "Documented earlier measurements",
                "value": "1.26x at 10k, 1.82x at 50k, 1.27x at 250k after direct page decoding",
                "source": "docs/Architecture.md, chapter 5 section 8 (lines 3494-3509)"
            },
            {
                "label": "Re-run, 10k rows",
                "value": "Volcano 28.01 ms / Vectorized 12.38 ms (2.26x)",
                "source": "npx tsx benchmarks/volcano_vs_vectorized.ts (my run)"
            },
            {
                "label": "Re-run, 50k rows",
                "value": "Volcano 102.86 ms / Vectorized 71.42 ms (1.44x)",
                "source": "same run"
            },
            {
                "label": "Re-run, 100k rows",
                "value": "Volcano 218.71 ms / Vectorized 166.72 ms (1.31x)",
                "source": "same run"
            },
            {
                "label": "Independent re-runs (5 runs) of the unmodified script, speedup range",
                "value": "10k: 1.48-2.22x; 50k: 1.12-1.35x; 100k: 1.02-1.32x",
                "source": "npx tsx benchmarks/volcano_vs_vectorized.ts, verifier runs"
            },
            {
                "label": "Ablation, 100k, default, 3 runs (Volcano / Vectorized ms)",
                "value": "269.80/223.58, 244.18/200.02, 221.97/183.00",
                "source": "zz_exp_locks2.ts, no env vars"
            },
            {
                "label": "Ablation, 100k, per-row tracking off (Volcano / Vectorized ms)",
                "value": "213.50/210.99, 185.11/195.50, 191.51/163.36",
                "source": "zz_exp_locks2.ts, PLAIN=1"
            },
            {
                "label": "Ablation, 100k, row locks stubbed out (Volcano / Vectorized ms)",
                "value": "116.34/70.90, 108.27/56.72, 99.72/57.31",
                "source": "zz_exp_locks2.ts, NOLOCK=1"
            },
            {
                "label": "Ablation, 100k, locks stubbed and tracking off (Volcano / Vectorized ms)",
                "value": "81.07/61.09, 76.91/53.94, 91.21/79.81",
                "source": "zz_exp_locks2.ts, NOLOCK=1 PLAIN=1"
            }
        ],
        "verdict": "inconclusive",
        "evidence": [
            {
                "type": "commit",
                "label": "7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/7b7c4ce",
                "note": "Adds the benchmark and BENCHMARKS.md 'Engineering Reality' text: 'While we didn't achieve 10x...'."
            },
            {
                "type": "file",
                "label": "Architecture.md@6a0c80d",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/6a0c80d/MiniDB_Projects/Team_ARIES_Recovery/docs/Architecture.md",
                "note": "Chapter 5 sections 7-8: the lock bottleneck explanation and the 1.26x/1.82x/1.27x measurements. The 350 ms vs 20 ms Amdahl figures there are introduced with 'Suppose' and are illustrative, not measured."
            },
            {
                "type": "file",
                "label": "Executor.ts",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/HEAD/MiniDB_Projects/Team_ARIES_Recovery/src/execution/Executor.ts",
                "note": "TrackedOperator wraps every operator and calls performance.now() around each next()."
            }
        ],
        "verification": "Checked by running volcano_vs_vectorized.ts unmodified, running my ablation copies three times per variant (untracked, since removed from the clone, kept under decisions/minidb_experiments), and reading VecSeqScan.ts, SeqScanOp.ts, Executor.ts and VecProject.ts. It was a single machine with Node 22.19 on Windows 11, and other processes may have been running."
    },
    {
        "id": "typeaheadx-virtual-nodes-150-1000-500",
        "kind": "decision",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "title": "Why I settled on 500 virtual nodes per Redis node",
        "summary": "150 left the nodes uneven and 1,000 was a little more even. I took 500 as the middle ground, with half the entries of 1,000.",
        "date": "2026-06-10",
        "dateSource": "commit b116d06 (settles on 500); 66845c0 (150 measured, 1000 chosen)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "With 3 physical nodes, the arcs on the hash ring come out uneven unless each node is placed many times. My first ring used 150 virtual nodes per node. This was a course project, and the 150, 1000 and 500 stages all happened in under two hours of one day (66845c0 at 03:12 and b116d06 at 04:59 on 2026-06-10, +05:30).",
        "decision": "At 66845c0 the phase-4 distribution doc reports that 150 vnodes gave ownership of 39.6% / 28.6% / 31.7%, and concludes VIRTUAL_NODES=1000 (Settings default 1000). In b116d06 I changed the docs, scripts and Settings default to 500: 'providing 90% of the load balancing benefits of 1000 virtual nodes, but consuming only 50% of the memory footprint and CPU routing cost'. backend/.env.example (changed in 05af6b4) and the Settings default are both 500. The ConsistentHashRing constructor default in consistent_hash_ring.py is still 150, but it only applies when no setting is passed.",
        "alternatives": [
            {
                "option": "150 virtual nodes",
                "whyNot": "Ownership measured 39.6% / 28.6% / 31.7% (ring_analysis.py), so redis-a owned about 6 points more than its fair share."
            },
            {
                "option": "1000 virtual nodes",
                "whyNot": "This balances better (33.3% / 32.5% / 34.1%), on a ring of 3000 positions, twice the 1500 at 500. The doc's own estimate says the extra lookup cost is negligible, so the '90% of the benefit at 50% of the cost' argument in b116d06 is asserted rather than measured. b116d06 also left in the sentence 'reduced the standard deviation of arc sizes by nearly 7x', which matches 1000 (7.62e35 to 1.11e35), not 500 (2.40e35, about 3.2x)."
            }
        ],
        "consequences": "With 500 virtual nodes, final ownership is 33.86% / 34.58% / 31.57% (ring_analysis.py re-run, matching README). Rebalancing moved 24.64% of keys at 1000 vnodes (66845c0 doc) and 26.18% at 500 (b116d06 doc), so 500 is a little further from the ideal 25%. A sweep over the deterministic ring gave an ownership standard deviation of 25.87 (1 vnode), 6.02 (10), 0.40 (50), 4.64 (150), 1.28 (500) and 0.66 (1000) percentage points. So balance doesn't improve steadily with vnode count, and one fixed ring is a single sample: 50 happens to beat 500. Later doc figures (10 vnodes about 30% std, 150 about 10%) aren't produced by any script in the repo; the sweep gives 6.02 and 4.64.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "66845c0",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/66845c0",
                "note": "docs/phase4-distribution-analysis.md with the 150/500/1000 table; config default 1000."
            },
            {
                "type": "commit",
                "label": "b116d06",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/b116d06",
                "note": "Changes 1000 to 500 in config.py, scripts and docs with the 'sweet spot' rationale."
            },
            {
                "type": "file",
                "label": "ring_analysis.py@66845c0",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/66845c0/scripts/ring_analysis.py",
                "note": "Computes arc sizes and per-node ownership for 150, 500, 1000 vnodes."
            },
            {
                "type": "file",
                "label": ".env.example",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/.env.example",
                "note": "VIRTUAL_NODES=500."
            },
            {
                "type": "commit",
                "label": "05af6b4",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/05af6b4",
                "note": "Sets VIRTUAL_NODES=500 in backend/.env.example (that file was not part of b116d06)."
            }
        ],
        "verification": "Checked by running scripts/ring_analysis.py (output: 150 -> 39.65/28.64/31.71, 500 -> 33.86/34.58/31.57, 1000 -> 33.38/32.51/34.11) and a separate sweep script over ConsistentHashRing (not committed to the repo), and by diffing b116d06 for the 1000 to 500 change."
    },
    {
        "id": "typeaheadx-hot-shard-reproduction",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "title": "One Redis node took about 60% of hits despite an even key split",
        "summary": "The three most popular searches all landed on the same node. The keys were balanced, but the traffic wasn't.",
        "date": "2026-06-10",
        "dateSource": "docs added in commit 05af6b4; my offline reproduction 2026-09-28",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "In the 100,000-request benchmark, redis-a took 60% of the hits. Is that a bug in the ring, or just what a Zipfian workload does?",
        "method": "I recreated the workload of scripts/final_benchmark.py offline. It has 10,000 items: 10 named queries such as 'iphone 16', then query_item_10 to query_item_9999. Ranks come from numpy.random.zipf(a=1.3) clipped to 10,000, and I drew 100,000 requests. Each one maps to a node through ConsistentHashRing(500) using the cache key 'suggestion:<query>' (the service lower-cases and trims the prefix, which doesn't change these keys). I ran five seeds and counted who owned every item and the top ten. This assumes every request is a hit on its owning node, whereas the live metrics only count hits. The reproduction script isn't in the repository.",
        "result": "The ring isn't broken: it balances keys, but it doesn't balance traffic. The 10,000 keys split 3,361 (redis-a), 3,477 (redis-b) and 3,162 (redis-c), about 33.6% / 34.8% / 31.6%. But the three most popular items ('iphone 16', 'chatgpt', 'samsung galaxy s24') all hash to redis-a. Rank 1 alone is 25.2 to 25.7% of requests, and rank 2 is 10.2 to 10.5%. Over five seeds, redis-a's simulated share of requests was 59.77% to 59.98%. A later, committed script (benchmarks/exp_claims.py) gives 59.7% to 60.3% over 20 seeds, with the rank-1 query alone at 25.2% to 25.7% of requests. It also shows that the 10,000 hot keys are named query_item_N and aren't in the 150,000-row dataset. The repo isn't consistent about this finding: docs/performance-report.md says 60.30 / 20.99 / 18.71, while README.md and docs/unexpected-findings.md say 60.58 / 20.82 / 18.60. The README also calls the workload 'real traffic', although the hot query names are synthetic and defined in final_benchmark.py. The proposed fix (an in-process L1 cache or hot-key replication) isn't implemented, and nothing like it exists in backend/app.",
        "measured": true,
        "numbers": [
            {
                "label": "Unique keys per node (10,000 items)",
                "value": "3,361 / 3,477 / 3,162",
                "source": "offline reproduction script (ring is deterministic; script not in the repo)"
            },
            {
                "label": "Simulated request share of redis-a, 5 seeds",
                "value": "59.77% to 59.98%",
                "source": "offline reproduction script (not in the repo)"
            },
            {
                "label": "Live share reported in docs",
                "value": "60.30% / 20.99% / 18.71%",
                "source": "docs/performance-report.md"
            },
            {
                "label": "Other live share in docs",
                "value": "60.58% / 20.82% / 18.60%",
                "source": "README.md; docs/unexpected-findings.md"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "05af6b4",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/05af6b4",
                "note": "Adds docs/performance-report.md and docs/unexpected-findings.md with the finding."
            },
            {
                "type": "file",
                "label": "final_benchmark.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/b5d2a764c7e7e853e65f0a3c90fa9967b4a93ff0/scripts/final_benchmark.py",
                "note": "generate_queries defines the synthetic workload and top-10 names."
            },
            {
                "type": "commit",
                "label": "66845c0",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/66845c0",
                "note": "The ring whose placement produces the skew."
            },
            {
                "type": "file",
                "label": "benchmarks/exp_claims.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/exp_claims.py",
                "note": "the committed script that reproduces the 59.7-60.3% hot-node share over 20 seeds"
            }
        ],
        "verification": "Checked by running my offline reproduction (hot.py) with five seeds, reading final_benchmark.py, performance-report.md and unexpected-findings.md, and grepping backend/app for LRU/L1. The full stack (Redis x3, Postgres, API) wasn't started.",
        "context": "This is a course project. The ring spreads keys evenly across three Redis nodes, yet one node served about 60% of cache hits in the repo's 100,000-request benchmark."
    },
    {
        "id": "typeaheadx-redis-cache-latency-phase3",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "title": "Redis cut database reads from 1,000 to 13 but not latency",
        "summary": "Probably because the database was local and already had the data in memory. I didn't measure that, and each figure is a single run.",
        "date": "2026-06-10",
        "dateSource": "doc first committed in 0c36797 (later deleted in 05af6b4)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Does putting a Redis cache in front of the PostgreSQL prefix query reduce request latency?",
        "method": "The setup is described in docs/phase3-performance-comparison.md. scripts/cache_benchmark.py sent 1,000 sequential requests, 90% drawn from 5 fixed 'hot' prefixes and 10% from 7 fixed 'cold' ones, so there were only 12 distinct cache keys. The 'no cache' column isn't a paired run. It's the phase-1 baseline (docs/phase1-performance-baseline.md), measured earlier with scripts/benchmark.py, which sent 1,000 requests for the single prefix 'iph'. These figures were read from the git history and not re-run, because that needs Postgres and Redis with the 150,000-row dataset.",
        "result": "Database reads fell from 1000 to 13 per 1k requests, but latency stayed about the same: p50 was about 7.5 ms without the cache and about 7.1 ms with it. p95 was about 10.0 ms without and about 12.2 ms with. The 1000 is by construction (one read per request), and the hit rate was 98.7%. Each figure is a single run, so the latency differences can't be told apart from noise. With only 12 distinct keys, about 13 misses per 1,000 is what you'd expect of any cache. The doc puts the flat latency down to an unloaded local PostgreSQL holding the data in RAM, but that was asserted, not measured. The 100,000-request run in docs/performance-report.md is a different workload, and reports warm-cache p50 420.01 ms, p99 790.03 ms and cold p50 175.00 ms, p99 401.88 ms. README.md line 15 still says 'a sub-millisecond autocomplete experience', and no recorded end-to-end number supports that. The projected 'about 5 ms' warm p50 on Kubernetes was never measured.",
        "measured": true,
        "numbers": [
            {
                "label": "p50 without / with Redis",
                "value": "about 7.5 ms / about 7.1 ms",
                "source": "docs/phase3-performance-comparison.md@0c36797 (baseline column is the earlier phase-1 run, single prefix)"
            },
            {
                "label": "p95 without / with Redis",
                "value": "about 10.0 ms / about 12.2 ms",
                "source": "same; single run"
            },
            {
                "label": "Database reads per 1,000 requests without / with Redis",
                "value": "1000 / 13",
                "source": "same; the workload has 12 distinct prefixes, and 1000 is one read per request by construction"
            },
            {
                "label": "Phase-1 baseline p50 / p95 / p99 (single prefix 'iph')",
                "value": "7.48 / 9.95 / 11.86 ms",
                "source": "docs/phase1-performance-baseline.md (deleted in 05af6b4); scripts/benchmark.py@8fe2206"
            },
            {
                "label": "100k-request warm cache p50 / p99, throughput (different workload)",
                "value": "420.01 ms / 790.03 ms, 197.17 RPS",
                "source": "docs/performance-report.md@HEAD"
            },
            {
                "label": "100k-request cold cache p50 / p99 (different workload)",
                "value": "175.00 ms / 401.88 ms",
                "source": "docs/performance-report.md@HEAD"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "0c36797",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/0c36797",
                "note": "Adds docs/phase3-performance-comparison.md and the Redis cache."
            },
            {
                "type": "commit",
                "label": "05af6b4",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/05af6b4",
                "note": "Deletes the per-phase docs and adds docs/performance-report.md with the 100k-request numbers."
            },
            {
                "type": "file",
                "label": "performance-report.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/b5d2a764c7e7e853e65f0a3c90fa9967b4a93ff0/docs/performance-report.md",
                "note": "Warm p50 420.01 ms and p99 790.03 ms; cold p50 175 ms."
            },
            {
                "type": "file",
                "label": "README.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/README.md",
                "note": "Line 15: 'A sub-millisecond autocomplete experience'."
            },
            {
                "type": "file",
                "label": "phase3-performance-comparison.md@0c36797",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/0c36797/docs/phase3-performance-comparison.md",
                "note": "The table quoted here. The file has since been deleted."
            },
            {
                "type": "benchmark",
                "label": "cache_benchmark.py@0c36797",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/0c36797/scripts/cache_benchmark.py",
                "note": "Workload: 5 hot and 7 cold fixed prefixes, 90/10 split, 1,000 sequential requests."
            },
            {
                "type": "benchmark",
                "label": "benchmark.py@8fe2206",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/8fe2206/scripts/benchmark.py",
                "note": "Phase-1 baseline script: 1,000 requests for the single prefix 'iph'."
            }
        ],
        "verification": "Checked by reading the phase-3 and phase-1 docs via git show, plus performance-report.md and README.md. Not re-run (it needs the full stack).",
        "context": "This is a course project. The phase-3 measurement was taken on 2026-06-10, on one developer machine, shortly after the Redis cache was added."
    },
    {
        "id": "lexis-cycle-repair-regression",
        "kind": "investigation",
        "project": "Lexis AI",
        "title": "Switching graph algorithms quietly broke my cycle repair",
        "summary": "On 2 of 4 test graphs, the repair deleted a perfectly good link and left the loop in place. No test covered it.",
        "date": "2026-06-09",
        "dateSource": "commit 6dee148",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "Team project, 4 people. I wrote the validator and the repair code.",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "GraphRepair.repair_cycles used to get its cycles from the old DFS validator. Does it still remove them when it's fed the output of the new Kahn-based GraphValidator?",
        "method": "The check loaded graph_validator.py and graph_repair.py from 6dee148^ (the DFS version) and from the current main branch (the Kahn version). Both versions got the same four hand-made graphs: GraphValidator.validate, then GraphRepair.repair_cycles, then validate again on whatever edges were left. The graphs were a pure 3-cycle A->B->C->A, the same cycle with the concepts listed in another order, the cycle plus an upstream node (R->A) and a downstream node (C->D), and two disjoint cycles (A,B,C and X,Y). All edges are PREREQUISITE edges with a confidence value. The check script isn't part of the repository.",
        "result": "The DFS version left no cycle in all 4 graphs, while the Kahn version left a cycle in 2 of 4. Take A->B->C->A with a downstream node D. The Kahn validator reports every node it couldn't clear, [A, B, C, D]. But repair_cycles treats a reported cycle as a path (its comment describes a DFS path such as [A, B, C, A]) and builds edges from consecutive entries. So it picks C->D, deletes that perfectly valid edge, and the cycle is still there. With two disjoint cycles, the validator reports all five nodes as one cycle and repair removes only X->Y, leaving A, B, C cyclic. The two cases that pass contain only the cycle itself, where list order happens to match path order. The orchestrator publishes without re-validating and no test covers cycle repair, so nothing would catch this. The graphs are hand-made, and graphs produced by the LLM weren't tested.",
        "measured": true,
        "numbers": [
            {
                "label": "Old DFS validator + repair: graphs left cyclic after repair",
                "value": "0 of 4",
                "source": "Same four graphs run against graph_validator.py and graph_repair.py from 6dee148^"
            },
            {
                "label": "Kahn validator + repair (current main): graphs left cyclic after repair",
                "value": "2 of 4 (cycle with downstream node; two disjoint cycles)",
                "source": "Same four graphs run against the files on main"
            },
            {
                "label": "Kahn output for cycle A,B,C plus downstream D",
                "value": "[['A','B','C','D']]; edge removed: C->D",
                "source": "Same run"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "6dee148",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/commit/6dee148",
                "note": "The switch to Kahn's algorithm with graph_repair.py unchanged (git diff --stat shows no change to graph_repair.py)."
            },
            {
                "type": "file",
                "label": "graph_validator.py@6dee148",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/blob/6dee148/backend/app/services/graph_validator.py",
                "note": "detect_cycles returns [cycle_nodes]: all nodes whose in-degree stays above 0 after Kahn's pass, in concept-list order, including nodes downstream of the cycle."
            },
            {
                "type": "file",
                "label": "graph_repair.py@6dee148",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/blob/6dee148/backend/app/services/graph_repair.py",
                "note": "Builds cycle edges from consecutive entries and the closing edge."
            }
        ],
        "verification": "Checked by re-running the comparison on files taken from 6dee148^ and from main, and the outputs match the numbers above. Also checked by reading ingestion_orchestrator.py (it validates, repairs once and publishes) and tests/test_golden_book.py (its assertions are commented out)."
    },
    {
        "id": "nevupai-revenge-flag-validation",
        "kind": "investigation",
        "project": "NevUpAI",
        "title": "My '100% revenge-flag accuracy' check was comparing seeded labels with themselves",
        "summary": "It scored 10 out of 10 because it couldn't fail. When I ran the real rule on 388 trades, it got none right.",
        "date": "2026-04-27",
        "dateSource": "scripts/validate_metrics.ts added in 62f45dd; claim in DECISIONS.md/README from 7e5eace",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "hackathon (single author)",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "DECISIONS.md says the revenge flag algorithm identified all 10 revenge-flagged trades in the seed dataset (100%). Does the worker's rule actually reproduce those labels?",
        "method": "The first step was reading seeds/seed.ts and scripts/validate_metrics.ts. The seed inserts revenge_flag straight from the dataset label (revengeFlag === \"true\") and never calls computeRevengeFlag. validate_metrics then reads that stored column back and compares it with the same dataset label. Next, the predicate of computeRevengeFlag in src/worker/metrics.ts was transcribed into a short Python script. It flags a trade whose emotionalState is anxious or fearful and whose entry falls within 90 s after the exit of one of the same user's losing trades. The script ran over nevup_seed_dataset.json (388 trades, 10 labelled revenge) and isn't part of the repository.",
        "result": "The 10/10 figure can't fail: it compares the seeded revenge_flag column with the labels it was loaded from, and the worker's rule is never applied. The same script's main() also prints the '8/10' pathology match and the Avery Chen and Jordan Lee lines as fixed strings (validatePathologyDetection is defined but never called). Applying the worker's SQL rule to the 388 seeded trades gives 0 true positives, 14 false positives, 10 false negatives and 364 true negatives. All 10 labelled trades do follow a losing trade and have an anxious or fearful state. But each one starts 60 or 120 s after that trade's entry, while it's still open (it exits 300 to 12,600 s later). So the condition of an entry within 90 s after a loss exit never holds. The Python transcription wasn't run against Postgres.",
        "measured": true,
        "numbers": [
            {
                "label": "Trades / labelled revenge in seed",
                "value": "388 / 10",
                "source": "nevup_seed_dataset.json"
            },
            {
                "label": "Worker rule vs seed labels: TP / FP / FN / TN",
                "value": "0 / 14 / 10 / 364",
                "source": "Python transcription of computeRevengeFlag run over nevup_seed_dataset.json (not published)"
            },
            {
                "label": "Gap from labelled trade entry to previous trade entry",
                "value": "60 or 120 seconds for all 10",
                "source": "Same script over the seed"
            },
            {
                "label": "Pathology match rate printed by validate_metrics.ts",
                "value": "'8/10' (hard-coded string; validatePathologyDetection never called)",
                "source": "nevup-backend/scripts/validate_metrics.ts@3d3b274"
            },
            {
                "label": "Claim",
                "value": "'Revenge flag accuracy: 100% (all 10 revenge-flagged trades in the seed correctly identified)'",
                "source": "nevup-backend/DECISIONS.md"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "7420567",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/commit/7420567",
                "note": "Adds computeRevengeFlag with the 90 s exit-to-entry rule and the anxious/fearful gate."
            },
            {
                "type": "commit",
                "label": "62f45dd",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/commit/62f45dd",
                "note": "Adds scripts/validate_metrics.ts."
            },
            {
                "type": "file",
                "label": "seed.ts@3d3b274",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/blob/3d3b274/nevup-backend/seeds/seed.ts",
                "note": "Inserts revenge_flag from row.revengeFlag; SEED_METRICS block never calls computeRevengeFlag."
            },
            {
                "type": "file",
                "label": "validate_metrics.ts@3d3b274",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/blob/3d3b274/nevup-backend/scripts/validate_metrics.ts",
                "note": "Compares DB revenge_flag with trade.revengeFlag from the same dataset."
            }
        ],
        "verification": "Checked by reading seed.ts, validate_metrics.ts, metrics.ts and worker/index.ts (reconciliation also skips revenge flags), then running the Python check (output: trades 388 labelled 10 TP 0 FP 14 FN 10 TN 364)."
    },
    {
        "id": "sse-ticket-design-pivot",
        "kind": "decision",
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "title": "I added proxy tickets, then dropped them 50 minutes later",
        "summary": "That left auth tokens in the URL for seven months. The October rewrite moved them into the request body.",
        "date": "2026-03-07",
        "dateSource": "commit c343a28 (19:13), following 3b6deed (18:22), 7578190 (19:04), 522838d (19:09)",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Authorization tokens for the upstream SSE endpoint were passed as an ?auth= query parameter in the proxy URL (the February vite.config.ts proxy already did this). My first Mar 7 proxy commit (3b6deed) introduced 'tickets': a client POSTs {url, token} to /api/sse/ticket and then opens /api/sse?ticket=... . The app is deployed on Vercel, where function instances don't share an in-memory Map.",
        "decision": "3b6deed added two ticket implementations at once. server.js (Express) keeps tickets in a Map with a 30 s expiry and one-time use. api/sse/_ticket.js (Vercel) encrypts {url, token, exp} with AES-256-GCM so any function instance can decrypt it. 522838d replaced the random fallback secret with VERCEL_GIT_COMMIT_SHA and then a fixed string, with the comment 'to ensure consistency across Lambdas'. 7578190 added an origin check to the ticket endpoint. Then at 19:13, c343a28 changed obtainSSEProxyTicket() to stop calling /api/sse/ticket and go back to returning `/api/sse?url=...&auth=...`, with the message 'switch to direct origin-locked proxy for better production stability'. Access control moved to an Origin/Referer check, and ticket decoding was kept as 'Legacy support'.",
        "alternatives": [
            {
                "option": "Keep tokens in the query string (the February design)",
                "whyNot": "Tickets replaced this in 3b6deed, and c343a28 brought it back. The only reason given is 'better production stability'; the repository doesn't say what failed."
            },
            {
                "option": "In-memory ticket Map on every deployment",
                "whyNot": "Only server.js uses this. The Vercel functions use encrypted stateless tickets instead. The 522838d comment cites consistency across Lambdas, and the lack of shared memory between instances is inferred from that."
            }
        ],
        "consequences": "For seven months auth tokens were back in the URL query string, and only an Origin/Referer check guarded the proxy, which limits browsers but not other clients. That's fixed now. The rewrite on 20 Oct 2026 removed the ticket endpoints and the old relay, and the app now sends the token in the body of a POST request, never in a URL.",
        "status": "superseded",
        "evidence": [
            {
                "type": "commit",
                "label": "3b6deed",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/3b6deed",
                "note": "Adds tickets: a Map in server.js and AES-256-GCM in api/sse/_ticket.js (secret from PROXY_SECRET, random per-process fallback)."
            },
            {
                "type": "commit",
                "label": "522838d",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/522838d",
                "note": "Secret changed to PROXY_SECRET || VERCEL_GIT_COMMIT_SHA || fixed string, comment 'ensure consistency across Lambdas'."
            },
            {
                "type": "commit",
                "label": "c343a28",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/c343a28",
                "note": "Removes the POST /api/sse/ticket call from src/utils/sseProxyUrl.ts, adds an Origin/Referer check to api/sse/index.js and keeps ticket decoding as 'Legacy support'."
            },
            {
                "type": "file",
                "label": "server.js@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/server.js",
                "note": "The Express ticket Map and /api/sse/ticket handler, before the October rewrite removed them."
            }
        ],
        "verification": "Checked by reading the diffs of 3b6deed, 522838d, 7578190 and c343a28 and the files at HEAD, and by searching src/, README.md and docs/ for uses of the ticket endpoint. On reasons: the one for c343a28 is stated, while the token-leak motive for introducing tickets is inferred."
    },
    {
        "id": "vitest-mergetests-from-extend-chain-to-flat-map",
        "kind": "decision",
        "project": "Vitest",
        "title": "Vitest: how my mergeTests design changed in review",
        "summary": "It began as a few lines around extend() and grew into its own merging and validation. The PR was closed without being merged.",
        "date": "2026-02-18",
        "dateSource": "Commit ddf97bf (2026-02-18) and the author's PR comment of 2026-02-18 announcing direct registration merging, after the maintainer's review of 2026-02-15; reworked in 60bb43a (2026-03-09); head 30ddf39 (2026-03-10). PR #9662 is still open.",
        "provenance": "reconstructed",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Issue #9483 asked for a Playwright-style mergeTests that combines fixtures from several extended tests. In Vitest 4.1.0, a test built with test.extend() holds a TestFixtures object. Inside it there's a Map of registrations (each with scope, auto, deps and a `parent` link to the base implementation of the same-named fixture), a WeakMap of per-suite overrides used by test.override, and WeakMaps of file and worker contexts. Looking up a fixture for a suite walks up the suite chain to the nearest override. My PR #9662 was never merged. It was open when this record was written, and on 2026-10-05 a bot closed it automatically under the project's new policy of accepting pull requests only from maintainers and approved contributors. The bot's comment says that isn't a judgement of the work and that a maintainer can reopen it. Maintainer sheremet-va posted seven CHANGES_REQUESTED reviews from 2026-02-15 to 2026-02-22. My last push is 2026-03-10, and no maintainer response follows.",
        "decision": "The design went through four stages. Stage 1 (d189936, 2026-02-14; also what I pitched in the issue, and still what the PR body says): mergeTests(a, b) = a.extend(b's resolved fixtures), about 4 statements. Stage 2 (fa60ae8, 02-16): a loop calling currentTest.extend(next.getFixtures().toUserFixtures()), with a comment that overrides on the current test are dropped. Stage 3 (ddf97bf, 02-18, after the maintainer asked for a merge on TestFixtures): the loop passes the TestFixtures itself, and TestFixtures.extend gets an `instanceof TestFixtures` branch that copies registrations. Stage 4 (60bb43a, 03-09; head 30ddf39): mergeTests no longer calls extend(). It builds one Map itself with last-writer-wins, throws FixtureDependencyError if the scope or auto option differs, keeps built-in fixture names from the first test, runs validateFixtures on the merged Map and wraps it in new TestFixtures(map). For types I used six fixed overloads (1 to 6 arguments) instead of a variadic signature.",
        "alternatives": [
            {
                "option": "Serialise the already-parsed registrations back to user fixtures (toUserFixtures) and replay them through .extend()",
                "whyNot": "Maintainer sheremet-va asked (2026-02-15): 'why do we need to convert already converted fixtures into user definitions and then convert them back again?' He proposed a merge function on TestFixtures that takes another Fixtures and iterates the registrations, overriding them."
            },
            {
                "option": "Variadic generic signature constrained to readonly unknown[] with a structural context-extraction type via beforeEach",
                "whyNot": "I went with this at first because TestAPI<any> rejected valid inputs (TestAPI is invariant in its context parameter). The maintainer was fine with internal casts if the public API is strict, and suggested writing many overloads, which is what the head does."
            },
            {
                "option": "My stated worry that a low-level merge would 'bypass the .extend() validation pipeline'",
                "whyNot": "The maintainer asked why, since the original extend() calls had already validated each test. The head does its own scope, auto and validateFixtures checks in mergeTests instead."
            }
        ],
        "consequences": "The PR wasn't merged, so nothing shipped, and this record is about how the design moved. At the head: (1) The PR description, the issue comment, the docs (\"equivalent to calling .extend() repeatedly\"), the doc comment (\"No new validation logic is introduced\") and my blog post all still describe the extend() chain. But mergeTests no longer calls extend() and adds its own validation, and nothing else in the diff uses the `instanceof TestFixtures` branch in TestFixtures.extend. (2) The head copies each item with its own `parent`, while extend() would link a same-named override to the earlier registration. So a fixture that calls its own base could resolve differently (that's from reading the code, not running it). (3) The diff also adds validateFixtures calls to extend() and override(). (4) On 02-18 the maintainer called the earlier version hard to review, and on 02-21 asked why chain.ts was touched (it's no longer in the diff). (5) Circular dependencies are documented as not detected at merge time.",
        "status": "partial",
        "evidence": [
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662",
                "href": "https://github.com/vitest-dev/vitest/pull/9662",
                "note": "PR (later closed unmerged): +1869 / -15 across 10 files and 29 commits; 7 CHANGES_REQUESTED reviews by maintainer sheremet-va (2026-02-15 to 2026-02-22), none dismissed; last contributor commit 2026-03-10."
            },
            {
                "type": "issue",
                "label": "vitest-dev/vitest/issues/9483",
                "href": "https://github.com/vitest-dev/vitest/issues/9483",
                "note": "Feature request; still open; contains my 2026-02-14 description of the extend-based approach."
            },
            {
                "type": "commit",
                "label": "d189936",
                "href": "https://github.com/vitest-dev/vitest/commit/d189936",
                "note": "Stage 1: mergeTests as test.extend(testB.getFixtures().resolveFixtures()), 2026-02-14."
            },
            {
                "type": "commit",
                "label": "fa60ae8",
                "href": "https://github.com/vitest-dev/vitest/commit/fa60ae8",
                "note": "Stage 2: 'simplify mergeTests to use linear extension chain', 2026-02-16."
            },
            {
                "type": "commit",
                "label": "30ddf39",
                "href": "https://github.com/vitest-dev/vitest/commit/30ddf39",
                "note": "Head of the PR on 2026-03-10; mergeTests builds a merged Map and does not call extend()."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#discussion_r2809025114",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#discussion_r2809025114",
                "note": "Maintainer objection to the serialise-and-replay approach."
            },
            {
                "type": "file",
                "label": "fixture.ts@v4.1.0",
                "href": "https://github.com/vitest-dev/vitest/blob/v4.1.0/packages/runner/src/fixture.ts",
                "note": "TestFixtures holds a flat registrations Map (copied on extend()), an _overrides WeakMap looked up along the suite chain, and per-item `parent` links to a fixture's base implementation."
            },
            {
                "type": "commit",
                "label": "ddf97bf",
                "href": "https://github.com/vitest-dev/vitest/commit/ddf97bf",
                "note": "Stage 3, 2026-02-18: extend loop over TestFixtures objects, `instanceof TestFixtures` branch added to TestFixtures.extend."
            },
            {
                "type": "commit",
                "label": "60bb43a",
                "href": "https://github.com/vitest-dev/vitest/commit/60bb43a64c5dd67ec05b7e4f1f16d7aee4b70358",
                "note": "Stage 4, 2026-03-09: mergeTests builds the merged Map itself and adds scope/auto conflict errors."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#pullrequestreview-3821150260",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#pullrequestreview-3821150260",
                "note": "Maintainer review of 2026-02-18: the rewritten implementation is hard to review and adds parent/ancestor tracking that registrations already cover."
            }
        ],
        "verification": "Checked by reading PR 9662 metadata, all 29 commit headlines, the full current diff, issue 9483, the PR issue comments and all 23 inline review comments. suite.ts was fetched at commits d189936 and fa60ae8 to read the mergeTests bodies, and fixture.ts at v4.1.0 to read TestFixtures, get(), override() and parseUserFixtures(). The contributor's blog post was read in src/data/blogPosts.ts (slug integration-complexity). gh api confirmed the PR was still OPEN on 2026-09-28. The PR branch wasn't built and its tests weren't run."
    },
    {
        "id": "ab-zod-yaml-config-then-fail-open-fallback",
        "kind": "decision",
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "title": "My \"safe\" config fallback switched off my policies",
        "summary": "If the config had any mistake in it, the proxy started anyway with none of my policies. Now a bad or missing config stops it.",
        "date": "2026-02-07",
        "dateSource": "commit c8a3ea8 (20:58, the pivot); original design f98ec86 (17:32) and SUBMISSION.md in 6fee097",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "SUBMISSION.md gives the reason for a config file: 'No more hardcoded env vars; policies are versionable artifacts.' The YAML plus Zod design is already there in the second commit of the repository (f98ec86). The history never had policies configured through environment variables, so git doesn't show any 'migration from env vars'. Before c8a3ea8, the path for a missing file was AgentBrakeConfigSchema.parse({}), which the schema at that moment would reject, because agent and policies were required.",
        "decision": "ConfigLoader.load() reads AGENT_BRAKE_CONFIG, then agent-brake.yml/.yaml/.json in the working directory, and validates with AgentBrakeConfigSchema.parse(). In c8a3ea8 I wrapped each attempt in a try/catch that logs 'trying next...'. If they all fail, it returns a hand-written object literal (agent 'safe-fallback-agent', empty limits and security) that never goes through the schema. The same commit makes agent, policies, limits and security optional with defaults.",
        "alternatives": [
            {
                "option": "Environment variables (the approach SUBMISSION.md says it moved away from)",
                "whyNot": "The pitch text rejects them because they aren't versionable. There's no code for them anywhere in the history."
            },
            {
                "option": "Before c8a3ea8: throw on invalid config and use AgentBrakeConfigSchema.parse({}) when no file exists",
                "whyNot": "The commit's own comment says the hard-coded default is 'to avoid Zod initialization errors'."
            }
        ],
        "consequences": "That turned a loader that failed fast into one that failed open. If the config file failed validation for any reason, the loader logged 'Failed to load config ... using safe defaults' and the proxy started with no configured policies. BrakeProxy then applied only a default MaxToolCallsPolicy(10), so calls a valid configuration would block were forwarded. I fixed this in 373adcd (Sep 2026): an invalid or missing config now makes the proxy exit with an error unless AGENT_BRAKE_ALLOW_INVALID_CONFIG=1 is set, unknown keys are rejected, and denied_tools is enforced. Once the schema had defaults, the catch-all wasn't even needed to avoid the initialization error. The schema also accepted keys that nothing read: denied_tools, global.on_violation, global.max_retries, budget.warn_threshold (the README sample sets 0.8, BudgetPolicy hard-codes 80 %), budget.currency, and agent.trust_level (logged only).",
        "status": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "f98ec86",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/f98ec86",
                "note": "Zod schema with YAML loader announced in the second commit (loader.ts blob is empty in this commit; content arrives in 933ba0e)."
            },
            {
                "type": "commit",
                "label": "c8a3ea8",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/c8a3ea8",
                "note": "Adds try/catch, 'trying next...' and the hard-coded fallback returned without schema.parse."
            },
            {
                "type": "commit",
                "label": "6fee097",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/6fee097",
                "note": "SUBMISSION.md: 'No more hardcoded env vars'."
            },
            {
                "type": "file",
                "label": "loader.ts@0fc99c8",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/0fc99c8/src/config/loader.ts",
                "note": "Fallback literal after the loop."
            }
        ],
        "verification": "Checked by reading schema.ts and loader.ts across f98ec86, 933ba0e, f8835db, c8a3ea8 and HEAD, running the proxy with a config containing one wrong type to see the startup log and behaviour, and grepping for uses of the unused keys."
    },
    {
        "id": "ab-circuit-breaker-and-approval-not-driveable",
        "kind": "decision",
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "title": "I shipped two safety features that weren't connected to anything",
        "summary": "With the breaker set to trip after 3 failures, six failing calls in a row all reached the server. Nothing ever told it about the failures.",
        "date": "2026-02-07",
        "dateSource": "commit ada809d (18:30); notifier in f98705f; intended flow in 8136b6f",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "ROADMAP_V3.md (removed from the repository later the same day in 03de458) describes an 'Interactive Sudo Mode': the policy 'pauses the request', returns an approval signal, and 'Human approves -> Request resumes'. The README lists 'Circuit Breaker: auto-cut connection if tools fail repeatedly' and 'Human-in-the-Loop: pause execution for approval via Slack/Webhook'. I added both policies in one commit, ada809d, together with tests/policies.test.ts (17 tests; the circuit-breaker tests call recordFailure() directly).",
        "decision": "CircuitBreakerPolicy exposes recordFailure/recordSuccess and blocks a tool while its circuit is open. ApprovalPolicy stores a pending key (tool name + JSON arguments). It returns the action request_approval the first time and block ('Awaiting approval') on repeats, and it exposes approve()/deny(). The proxy doesn't hold the request. It answers request_approval straight away with a JSON-RPC error -32001 (status 'pending'). f98705f adds a WebhookNotifier with Slack buttons linking to `${approvalUrl}?action=approve|deny`. Both policies are constructed in src/proxy/index.ts.",
        "alternatives": [
            {
                "option": "Hold the request open until a human answers (the roadmap flow)",
                "whyNot": "This was never implemented; the code returns an error at once. No document says why."
            }
        ],
        "consequences": "When the built proxy was run, neither feature did what the README said. With a breaker threshold of 3, six consecutive calls to a tool that always fails all reached the server (error -32603). None was short-circuited, because only tests/policies.test.ts ever calls recordFailure(). For approval, a require_approval tool got -32001 on the first call and -32000 'Awaiting approval' on every retry. Nothing called approve() or deny(), WebhookNotifier was never imported, and no server handled the approvalUrl links. So those tools just stayed blocked (fail-closed), and the advertised approval workflow didn't exist, even though the README listed both features. That changed in 373adcd (Sep 2026): the proxy now parses server responses and reports real tool errors to the breaker, so it can trip. I didn't build approvals; the README and code now say they aren't implemented.",
        "status": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "ada809d",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/ada809d",
                "note": "Adds both policies, the -32001 response and tests that call recordFailure() directly."
            },
            {
                "type": "commit",
                "label": "f98705f",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/f98705f",
                "note": "Adds src/notifications/webhook.ts (174 lines), never imported."
            },
            {
                "type": "commit",
                "label": "8136b6f",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/8136b6f",
                "note": "Roadmap flow 'Human approves -> Request resumes'."
            },
            {
                "type": "file",
                "label": "CircuitBreakerPolicy.ts@0fc99c8",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/0fc99c8/src/policy/policies/CircuitBreakerPolicy.ts",
                "note": "recordFailure has no caller under src/ or examples/."
            }
        ],
        "verification": "Checked by grepping for recordFailure, recordSuccess, .approve(, .deny( and WebhookNotifier across src, examples and tests, then running harness4.mjs against the built proxy."
    },
    {
        "id": "campus-ocr-tesseract-to-gemini-vision",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "title": "I replaced Tesseract with one Gemini call, with no fallback",
        "summary": "It's simpler, but if the Gemini key is missing or the reply can't be parsed, the upload fails.",
        "date": "2025-10-15",
        "dateSource": "commits 9f5427a (2025-10-14, browser stops running Tesseract) and 980ef09 (2025-10-15, server Tesseract route deleted, ocr-gemini route first tracked)",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "My first API route (fa6484b, 2025-09-11) ran Tesseract.js on the uploaded file and returned the raw text. A comment says 'Naive extraction heuristics', but the code applies none. On 2025-09-23 (3c573ae) I added Gemini 2.0 Flash to structure the OCR text, with a rule-based extractor (ocrExtract.ts) as the fallback, and also ran Tesseract in the browser on the upload page. That commit also adds a workaround comment for Tesseract worker paths breaking under the Next.js bundler.",
        "decision": "The upload page now posts the file to /api/certificates/ocr-gemini. That route stores the file in Supabase Storage, sends the raw bytes as base64 inline data to gemini-2.0-flash-exp with a JSON-only prompt, and throws if it can't parse a JSON object from the reply. 980ef09 deletes the old ocr/route.ts (Tesseract, PDF-to-image conversion, regex merge). The page change is in 9f5427a, whose message only covers a delete-confirmation modal. That commit points at a route that isn't in its tree yet; the route is first committed in 980ef09. No commit message gives a reason for the switch. The nearest thing is SIMPLE-CERTIFICATE-GUIDE.md (added in 980ef09), which says the system was simplified 'to avoid all the complex OCR dependencies that were causing errors' (Jimp, Tesseract.js). But that guide describes a different, text-only design that the shipped route doesn't implement, so the reason is inferred.",
        "alternatives": [
            {
                "option": "Tesseract text (browser and server) then Gemini text structuring with regex fallback (the 3c573ae design)",
                "whyNot": "I removed this in 9f5427a and 980ef09. The only reason in the repo is the dependency-error sentence in SIMPLE-CERTIFICATE-GUIDE.md, and no accuracy comparison between the two approaches turned up in the history."
            },
            {
                "option": "pdf-parse text extraction plus a text-only LLM (described in SIMPLE-CERTIFICATE-GUIDE.md)",
                "whyNot": "This was documented but never implemented. The 980ef09 tree has no page for it, and the ocr-gemini route sends the image or PDF bytes straight to Gemini."
            }
        ],
        "consequences": "OCR now depends completely on one external service: a missing Gemini key or a reply that won't parse gives a 500 with no fallback. The fallback code is still there (src/lib/ocr/llmExtractor.ts with fallbackExtraction, and src/lib/ocrExtract.ts, 615 lines), but nothing uses it now: only llmExtractor imports ocrExtract, and no file imports llmExtractor. A missing GEMINI_API_KEY counts as a critical failure in runtimeEnvCheck.ts, so in production the middleware returns 503 for every non-API page. tesseract.js ^6.0.1 is still in package.json, and the README still advertises a 'Dual OCR Pipeline: Tesseract.js (local) + Google Gemini'. The route hardcodes gemini-2.0-flash-exp and ignores GEMINI_MODEL. A comment in envValidator.ts says that variable defaults to gemini-2.5-flash, but its getter defaults to gemini-2.0-flash-exp.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "9f5427a",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/9f5427a",
                "note": "removes 'import Tesseract' and the browser OCR block from student/upload/page.tsx; page now calls /api/certificates/ocr-gemini, which does not exist in this commit's tree (commit message is about a delete modal)"
            },
            {
                "type": "commit",
                "label": "980ef09",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/980ef09",
                "note": "deletes my-app/src/app/api/certificates/ocr/route.ts (Tesseract) and adds ocr-gemini/route.ts and SIMPLE-CERTIFICATE-GUIDE.md"
            },
            {
                "type": "commit",
                "label": "3c573ae",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/3c573ae",
                "note": "the earlier design: Gemini structuring with rule-based fallback plus client-side Tesseract"
            },
            {
                "type": "file",
                "label": "route.ts",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/src/app/api/certificates/ocr-gemini/route.ts",
                "note": "no fallback path; throws on unparseable response"
            },
            {
                "type": "file",
                "label": "README.md",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/README.md",
                "note": "still claims Tesseract.js in the pipeline"
            },
            {
                "type": "file",
                "label": "SIMPLE-CERTIFICATE-GUIDE.md@980ef09",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/980ef09/my-app/SIMPLE-CERTIFICATE-GUIDE.md",
                "note": "source of the 'complex OCR dependencies that were causing errors' sentence; describes a text-only design that was not built"
            }
        ],
        "verification": "Checked with git log -S'tesseract' and git show per commit, filtered for tesseract lines; by reading ocr-gemini/route.ts and llmExtractor.ts in full; with git grep for importers of LLMExtractor and ocrExtract at HEAD (none outside each other); and with git show 980ef09:my-app/SIMPLE-CERTIFICATE-GUIDE.md."
    },
    {
        "id": "campus-rls-user-roles-recursion",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "title": "My role policies recursed forever, so I moved the check out",
        "summary": "To check whether you were an admin, the policy read the very table it was protecting. A separate function now does that check.",
        "date": "2025-09-23",
        "dateSource": "commit 3c573ae (adds 002_fix_user_roles_policies_v2.sql and 003_fix_recursion_completely.sql); earlier steps in d15304d and d0175ff, both 2025-09-12",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The role table (user_roles) needed two rules: a user can read their own row, and admins can read and write every row. The first version of 001_create_user_roles.sql I committed (1591252, 2025-09-12 01:43) checked for admin with a subquery on user_roles inside each policy on user_roles. POLICY-RECURSION-FIX.md (added in 3c573ae) describes the Postgres error that causes, 'infinite recursion detected in policy', and why: the policy queries the very table it protects. The next commit, 19 minutes later (d15304d), is titled as a fix for RLS policy recursion.",
        "decision": "The final approach in the committed SQL (002_fix_user_roles_policies_v2.sql and 003_fix_recursion_completely.sql, both added in 3c573ae) is an is_admin() function declared LANGUAGE plpgsql SECURITY DEFINER, so it reads user_roles without going back through the policies. Four admin policies use it (select, insert, update, delete), alongside a 'users read own role' policy. POLICY-RECURSION-FIX.md gives the reason: the function bypasses the policies, and that breaks the recursion. Before that, the table went through four other states: subquery policies (001 as first committed), JWT-claim policies (001 rewritten in d15304d), a second subquery form (002 v1), and RLS switched off (003_disable_rls_temporarily and 007_disable_user_roles_rls). The 007 file says why it switches RLS off: the admin client must read roles without RLS, the policies caused infinite recursion, and role management is handled at the application level.",
        "alternatives": [
            {
                "option": "Subquery on user_roles inside each admin policy (EXISTS in 001 as first committed in 1591252; IN subquery in 002_fix_user_roles_policies.sql, d15304d)",
                "whyNot": "Both select from user_roles inside a user_roles policy, which is the pattern POLICY-RECURSION-FIX.md names as the cause of the recursion error. The is_admin() version replaced the IN form eleven days later. The repo doesn't record whether the IN form was ever run or how it failed."
            },
            {
                "option": "Admin check via the JWT role claim: auth.jwt() ->> 'role' = 'admin' (001 rewritten in place in d15304d)",
                "whyNot": "The comment says this was used 'to avoid recursion', but 002 v1 in the same commit went back to a subquery. The repo doesn't say why the claim approach was dropped, and nothing states that the claim never matched."
            },
            {
                "option": "Disable RLS on user_roles and enforce roles in application code with the service-role client (003_disable_rls_temporarily, 007_disable_user_roles_rls)",
                "whyNot": "003_disable calls itself temporary ('In production, you should re-enable RLS'). 007 (d0175ff, 2025-09-12) turns RLS off again with an application-level rationale, and 002 v2 and 003_fix (3c573ae, 2025-09-23) turn it back on. The d0175ff commit message says role reads and writes go through the admin client."
            }
        ],
        "consequences": "The same five policy names show up in every version; only the admin check changed. I can't tell from git which state was live. There was no migration runner then (I've written one since), the setup docs told you to paste the migration files into the Supabase SQL editor, and by filename 007 (disable) sorts after 002 and 003_fix (enable). None of this SQL is left today. I deleted 003 and 007 on 2025-10-24 (3e030b5) and 001, 002, 002 v2 and 008 on 2025-11-07 (4561505), so the recursion history exists only in git. Many API route files still create the service-role client, which bypasses RLS.",
        "status": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "d0175ff",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/d0175ff",
                "note": "2025-09-12: adds 007_disable_user_roles_rls.sql with the three-reason comment, and 008_create_get_user_role_function.sql (SECURITY DEFINER)"
            },
            {
                "type": "commit",
                "label": "3c573ae",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/3c573ae",
                "note": "2025-09-23: adds 002_fix_user_roles_policies_v2.sql and 003_fix_recursion_completely.sql which re-enable RLS behind is_admin() SECURITY DEFINER (commit message is about OCR; the SQL is bundled into it)"
            },
            {
                "type": "file",
                "label": "001_create_user_roles.sql@1591252",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/1591252/my-app/supabase-migrations/001_create_user_roles.sql",
                "note": "first version: one own-row policy and four admin policies that each run an EXISTS subquery on user_roles itself"
            },
            {
                "type": "file",
                "label": "003_disable_rls_temporarily.sql@d15304d",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/d15304d/my-app/supabase-migrations/003_disable_rls_temporarily.sql",
                "note": "'Temporarily disable RLS to fix the recursion issue'"
            },
            {
                "type": "commit",
                "label": "3e030b5",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/3e030b5",
                "note": "2025-10-24: removes 003, 007, 013, 020, 029 from the repo as 'unnecessary mitigation/fix scripts'"
            },
            {
                "type": "file",
                "label": "001_create_user_roles.sql@d15304d",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/d15304d/my-app/supabase-migrations/001_create_user_roles.sql",
                "note": "001 rewritten 19 minutes later to use auth.jwt() ->> 'role', with the comment 'to avoid recursion'"
            },
            {
                "type": "file",
                "label": "POLICY-RECURSION-FIX.md@3c573ae",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/3c573ae/my-app/POLICY-RECURSION-FIX.md",
                "note": "author's own explanation of the recursion and of the SECURITY DEFINER fix"
            },
            {
                "type": "file",
                "label": "002_fix_user_roles_policies_v2.sql@3c573ae",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/3c573ae/my-app/supabase-migrations/002_fix_user_roles_policies_v2.sql",
                "note": "is_admin() as LANGUAGE plpgsql SECURITY DEFINER used by four admin policies"
            },
            {
                "type": "commit",
                "label": "4561505",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/4561505",
                "note": "2025-11-07: removes 001, 002 v1, 002 v2 and 008 ('old migrations'); no user_roles SQL remains at HEAD"
            }
        ],
        "verification": "Checked by running git log --all --diff-filter=A per file to date each migration, using git show <sha>:path to read 001, 002 v1, 002 v2, 003 (both), 007 and 008, and counting CREATE POLICY per file with grep -ic. git grep -l createSupabaseAdminClient HEAD -- src/app/api gives 28 files."
    },
    {
        "id": "fuze-weak-match-cross-encoder-not-cosine",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Fold weak matches away instead of hiding them",
        "summary": "The filter also marks 23% of the useful results as weak, so they're folded, not removed. That's from one library, so it isn't a benchmark.",
        "date": "2026-10-14",
        "dateSource": "commits 478a000 and d9991ef (2026-10-14); the calibration is documented in e4e67e3",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The engine always returns up to the number of results you ask for, so a project with few matching bookmarks got padded with loosely related ones. A cosine-similarity cutoff couldn't tell them apart. In the project's calibration, irrelevant results reached 77% similarity while some useful ones sat at 66%.",
        "decision": "After ranking, a small cross-encoder (ms-marco-MiniLM-L-6-v2, about 0.3 s for ten pairs, baked into the Docker image) scores each (intent, best passage) pair. Results with a raw score under -5 are marked weak_match, and the page folds them behind a \"Show N weaker matches\" toggle. Nothing is removed and the order doesn't change. I chose the floor of -5 from 15 requests (5 projects, 10 tasks, 150 results) over one 238-bookmark library.",
        "alternatives": [
            {
                "option": "A cutoff on cosine similarity",
                "whyNot": "No cutoff could separate them: irrelevant results reached 77% similarity while some useful ones were at 66%."
            },
            {
                "option": "Rerank every search with the cross-encoder",
                "whyNot": "On SciFact it moved nDCG@10 by -0.008 and +0.004 for about 700 ms a query. So reranking stays off for search, and the model is only used for this flag."
            }
        ],
        "consequences": "With the floor at -5, 89% of the irrelevant and 45% of the loosely related results were marked weak. The strong list was 81% clearly useful, against 60% unfiltered. The downside is that 23% of the useful results were marked weak too, mostly bookmarks with no readable page text. These figures come from one library, and the repository doesn't record who assigned the relevance labels, so they calibrate the floor and aren't a benchmark of quality. You can turn the flag off with RECOMMENDATION_CONFIDENCE_ENABLED=false.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "478a000",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/478a000",
                "note": "Marks results the cross-encoder does not tie to the project or task as weak, without changing the order, and bakes the model into the image."
            },
            {
                "type": "commit",
                "label": "d9991ef",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/d9991ef",
                "note": "Folds weak matches behind a toggle and tags them when shown."
            },
            {
                "type": "commit",
                "label": "e4e67e3",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/e4e67e3",
                "note": "Documents the check, how its floor was chosen and the new response fields."
            },
            {
                "type": "file",
                "label": "docs/RECOMMENDATIONS.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/RECOMMENDATIONS.md",
                "note": "The \"Weak matches\" section holds the calibration figures."
            }
        ],
        "verification": "Checked by reading the three commits and the \"Weak matches\" section of docs/RECOMMENDATIONS.md. The calibration figures are quoted from that section and weren't re-run. The section describes the results as judged by hand, but nothing in the repository shows who assigned the labels, so this record doesn't call them independent."
    },
    {
        "id": "fuze-processing-job-fails-closed",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Four bookmarks got the wrong page's text",
        "summary": "Each got the text of the bookmark saved just before it. The job now reads the URL from the database, but I still don't know how it got the wrong one.",
        "date": "2026-10-14",
        "dateSource": "commit dc01bfd (2026-10-14)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Four bookmarks (a Wix page, a Netlify page, neetcode.io and a GitHub repository) ended up stored with the text of the bookmark saved just before them. That means a background job ran with its neighbour's URL. The code comment in the fix names the four pages but gives no cause for how it happened.",
        "decision": "Instead of guessing at the cause, I removed the way to be wrong. The processing task now loads the bookmark row first. If the row doesn't belong to the job's user, it logs an error and returns without doing anything. Otherwise it fetches the row's stored URL, and logs an error if the job carried a different one. The job's own URL is only used if the row has none.",
        "alternatives": [
            {
                "option": "Trust the URL carried by the job, as before",
                "whyNot": "A job once ran with its neighbour's URL, and four bookmarks were stored with another page's text."
            }
        ],
        "consequences": "Two tests pin this: the stored URL wins over the job's, and a job for another user's bookmark does nothing. Backend CI failed on dc01bfd because an existing test's mock bookmark had no user or URL, and 5e47109 fixed the mock. The guard stops the symptom, but how a job came to carry the wrong URL is still unexplained.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "dc01bfd",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/dc01bfd",
                "note": "Adds the guard in bookmark_processing_service.py and the comment naming the four affected pages."
            },
            {
                "type": "test",
                "label": "test_job_url_guard.py",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/dc01bfd/backend/tests/test_job_url_guard.py",
                "note": "Two tests: the stored URL wins, and a job for someone else's bookmark does nothing."
            },
            {
                "type": "commit",
                "label": "5e47109",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/5e47109",
                "note": "Gives the processing task's mock bookmark the user and URL a real one has, after the new checks broke an existing test."
            }
        ],
        "verification": "Checked by reading the diff of dc01bfd, including the comment and both tests, and confirming that Backend CI failed on dc01bfd and passed on 5e47109. The tests weren't run here."
    },
    {
        "id": "fuze-redis-command-budget",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Stay inside a 500,000-command free Redis plan by removing polling",
        "summary": "After I removed the polling, an idle 10-minute sample used 2 commands. The cost is that a retry can come up to five minutes late.",
        "date": "2026-10-14",
        "dateSource": "commits 2d0a5d2 and f6314c6 (2026-10-14)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Upstash's free plan allows 500,000 commands a month, then rejects every command until the month rolls over. Two things were eating it. RQ's scheduler woke every second per worker (about 170,000 commands a day for each worker holding a queue's lock). The reconciler asked Redis four questions about every stuck bookmark on each five-minute pass (over 100,000 a day with a backlog). The quota ran out while I was taking one benchmark run, so the cache layer was down for that run.",
        "decision": "I dropped RQ's scheduler, so the reconciler's pass now moves due retries back onto their queues. It reads all the retry counters with one MGET and only asks about a job when it's due. An idle worker now renews its registration every 30 minutes instead of every 7.",
        "alternatives": [
            {
                "option": "Keep RQ's per-second scheduler and the per-bookmark Redis checks",
                "whyNot": "They used about 170,000 and over 100,000 commands a day, against a free-plan limit of about 16,000 a day."
            }
        ],
        "consequences": "A 10-minute idle sample of the production Redis read 2 commands, and a pass over 150 stuck bookmarks costs under 10 commands, which a test asserts. The trade-off is that retries can now be late by up to one reconciler interval (five minutes). One idle 10-minute sample is also a weak measure of monthly use: the documentation only says it should project well under 100,000 a month.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "2d0a5d2",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/2d0a5d2",
                "note": "Drops RQ's per-second scheduler and slows idle worker registration."
            },
            {
                "type": "commit",
                "label": "f6314c6",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/f6314c6",
                "note": "Reads retry counters with one MGET and moves due retries back onto their queues in the same pass."
            },
            {
                "type": "commit",
                "label": "4ea118d",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/4ea118d",
                "note": "Adds a read-only Redis usage sampler and documents the command budget."
            },
            {
                "type": "file",
                "label": "docs/OPERATIONS.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/OPERATIONS.md",
                "note": "The \"Redis command budget\" section holds the figures quoted here."
            }
        ],
        "verification": "Checked by reading the three commits and the \"Redis command budget\" section of docs/OPERATIONS.md, and confirming that the perf README marks the benchmark run that coincided with the exhausted quota. The usage sampler wasn't run."
    },
    {
        "id": "fuze-delete-legacy-recommendation-stack",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Delete the legacy recommendation stack instead of keeping it behind flags",
        "summary": "One engine is easier to test than two behind a switch. The cost: changing the embedding model now means re-embedding every bookmark.",
        "date": "2026-10-12",
        "dateSource": "commit 4446a9a (removes the code); ADR-007, added in b8f54d8 on 2026-10-14, records the decision",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Recommendations used to be a weighted sum of a semantic score and rule-based scores (technology lists, word-based content-type rules, an intent classifier with a keyword fallback). It all lived in an orchestrator of about 3,000 lines and worked from one embedding per bookmark. A second pipeline ran beside it in shadow mode behind the smart_engine, two_stage_retrieval and search_rpc flags. The commit message says its evaluator ran on every request against an empty candidate set.",
        "decision": "I replaced the stack with one engine that ranks by meaning only. It uses passages instead of one vector per bookmark, builds the intent from the user's own words, finds the nearest chunks with a per-user filter, then applies MMR for diversity. One commit deleted the old orchestrator, the keyword matcher and its technology lists, the TF-IDF enhancer, the enum intent engine, the shadow evaluator, the golden baseline built from those engines, and their flags: 32 files, 57 insertions and 7,173 deletions.",
        "alternatives": [
            {
                "option": "Keep the legacy code behind flags while the new engine proves itself",
                "whyNot": "That's how things already were. ADR-007 says the old stack's behaviour was hard to test and to explain, but no document gives a further reason for deleting it outright."
            },
            {
                "option": "Cut over to the two-stage pipeline that was running in shadow mode",
                "whyNot": "According to the commit message, its shadow evaluator saw an empty candidate set on every request, so there was no evidence it retrieved anything."
            }
        ],
        "consequences": "There's now one engine to evaluate, and it's measured on BEIR SciFact instead of by a regression gate that compared two paths sharing one engine. ADR-001 to ADR-006 were deleted two days later (b8f54d8), which leaves ADR-007 as the only decision record. The cost is that changing the embedding model now means re-embedding every bookmark, because no second model stands in. Some old endpoint names, such as /unified-orchestrator, are still there because the frontend uses them. This supersedes the July decision to build the two-stage pipeline.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "4446a9a",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/4446a9a",
                "note": "Removes the legacy stack; the message lists what went and notes the shadow evaluator's empty candidate set."
            },
            {
                "type": "file",
                "label": "ADR-007-intent-engine.md",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/5e47109/docs/adr/ADR-007-intent-engine.md",
                "note": "States the context, the replacement engine and decision 6: remove the legacy code instead of keeping it behind flags."
            },
            {
                "type": "commit",
                "label": "b8f54d8",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/b8f54d8",
                "note": "Adds ADR-007 and deletes ADR-001 to ADR-006."
            }
        ],
        "verification": "Checked by reading the message and diffstat of 4446a9a and ADR-007, and confirming that the golden dataset regression test no longer exists at HEAD and that docs/adr holds only ADR-007 and a README. The deletion itself wasn't diffed line by line. The reason for deleting rather than flagging is inferred from the ADR's context section."
    },
    {
        "id": "bhttp-truncation-must-not-look-complete",
        "kind": "decision",
        "project": "BHTTP-1",
        "title": "A truncated file must never look complete",
        "summary": "If a file shrinks while it's being sent, the client gets an error, not a short file that looks finished. A test cuts off a 48 MiB file mid-transfer to prove it.",
        "date": "2026-09-22",
        "dateSource": "commit 6218eda (fault-injection test); 362fc0a (server)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The RESPONSE announces content-length before the body streams, so if the file changes size afterwards, the client has already been told a length.",
        "decision": "The server opens the file, takes the size from the open handle, and announces that in content-length. If the read comes up short once the RESPONSE is out, it sends ERROR(3) on stream 0 and closes instead of ending the stream. An empty body ends on the RESPONSE frame itself, and a body that's an exact multiple of 16384 ends on its last full DATA frame. A trailing empty DATA frame is never sent.",
        "alternatives": [
            {
                "option": "Stat the file by name, then read it later",
                "whyNot": "docs/ARCHITECTURE.md explains the problem: if the file is replaced in between, the announced length and the bytes sent could come from different files."
            },
            {
                "option": "End an empty body with an empty DATA frame carrying END_STREAM",
                "whyNot": "docs/ARCHITECTURE.md argues that one rule with no exceptions is easier to implement correctly than 'send an empty frame unless...'. So SPEC 5.7 ends an empty body on the RESPONSE and forbids a trailing empty DATA frame."
            }
        ],
        "consequences": "A test now proves that a file truncated mid-transfer ends in an error and never looks complete. TestFileThatShrinksMidTransferEndsWithAnErrorNotASilentTruncation creates a 48 MiB file, holds the client back so the server blocks mid-file, and truncates the file to zero. It then asserts an ERROR frame with code PROTOCOL_ERROR (3) on stream 0, no END_STREAM on any DATA frame, and a closed connection. TestFileSizesAreFramedCorrectly covers sizes including 0, 1, 16383, 16384, 16385, 32768 and 1 MiB. The conformance fixture includes edge-16383, edge-16384 and edge-16385 files.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "6218eda",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/commit/6218eda",
                "note": "Adds fault_test.go with the shrink-mid-transfer test and the 500 (cannot open) test."
            },
            {
                "type": "commit",
                "label": "362fc0a",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/commit/362fc0a",
                "note": "Server streams DATA frames from the open file handle."
            },
            {
                "type": "test",
                "label": "fault_test.go::TestFileThatShrinksMidTransferEndsWithAnErrorNotASilentTruncation",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/HEAD/internal/server/fault_test.go",
                "note": "Real fault injection with a 48 MiB file."
            },
            {
                "type": "file",
                "label": "SPEC.md@fe7c745",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/fe7c745/protocol/SPEC.md",
                "note": "Section 5.7 (empty vs non-empty body) and 11.4 (ERROR(3) after RESPONSE)."
            },
            {
                "type": "file",
                "label": "ARCHITECTURE.md@fe7c745",
                "href": "https://github.com/Ujjwaljain16/BHTTP-1-HTTP-in-Binary/blob/fe7c745/docs/ARCHITECTURE.md",
                "note": "Lines 68 and 90: ERROR rather than a clean end of stream after the RESPONSE; size taken from the open file."
            }
        ],
        "verification": "Checked by reading fault_test.go, SPEC.md 5.7 and 11.4 and docs/ARCHITECTURE.md; go test -count=1 ./internal/server passes."
    },
    {
        "id": "superset-async-cache-key-hash-normalisation-closed",
        "kind": "investigation",
        "project": "Apache Superset",
        "title": "I closed my Superset PR because the real bug was elsewhere",
        "summary": "My fix stopped some of the errors but not all. The query was being changed before my code ever saw it.",
        "date": "2026-09-12",
        "dateSource": "PR #38227 closed by its author (the fix had landed in PR #40993, merged 2026-06-16)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "If `QueryObject.cache_key()` normalises line endings and whitespace in ad-hoc SQL before hashing, do the web-server and Celery keys agree? And is that where the mismatch actually starts?",
        "method": "My PR made `cache_key()` deep-copy `to_dict()`, convert CRLF to LF and strip whitespace in ad-hoc SQL for metrics, columns and orderby, with 9 unit tests. I added `series_limit_metric` after a Copilot review comment. Then a user, kwilt, tried it on a real deployment, logged the sqlExpression from the web process and from Celery for one chart, and diffed them. They differed by a transpilation (cast(...) vs ::numeric, `not x is null` vs `x is not null`), not only whitespace. Separately, bobjo-daangn traced the write/read asymmetry in PR #40993. `get_sqla_query()` wrote the processed (Jinja-rendered, sqlglot-normalised) ORDER BY expression back into a dict shared with `QueryObject.orderby` and the cached QueryContext. So the worker computed the key from the raw expression but cached a mutated context, and the later GET recomputed a different key.",
        "result": "My hashing-layer PR fixed only part of the cases: kwilt reported that it got rid of some of the 422 errors but not all. PR #40993 explains why a hashing-layer normalisation such as #38227 can't fix the Jinja-rendering divergence: the rendered SQL is already baked into the cached context. It changed `col = cast(AdhocMetric, col)` to `col = cast(AdhocMetric, dict(col))` in superset/models/helpers.py, so a copy gets processed instead. It was merged on 2026-06-16 and closes #37114. I closed #38227 on 2026-09-12 with a comment that #40993 had resolved the issue. Earlier (2026-06-08), I had called the transpilation divergence a different cause and asked maintainer villebro whether to extend the PR. The thread has no maintainer answer, and my PR received no human approval.",
        "measured": true,
        "numbers": [
            {
                "label": "Tests in the closed PR",
                "value": "9 new unit test functions in tests/unit_tests/queries/query_object_test.py at the final head (Copilot's 2026-03-04 summary of an earlier commit counted 8)",
                "source": "gh pr diff 38227 --repo apache/superset"
            },
            {
                "label": "Size of the closed PR",
                "value": "+166/-2 lines, 2 files",
                "source": "gh pr view 38227 --json additions,deletions,changedFiles"
            },
            {
                "label": "Production change in the fixing PR #40993",
                "value": "one statement replaced in superset/models/helpers.py (a dict(col) copy; +4/-1 lines with a comment), plus 114 added test lines",
                "source": "gh pr view 40993 --json files"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "pr",
                "label": "apache/superset/pull/38227",
                "href": "https://github.com/apache/superset/pull/38227",
                "note": "Closed PR, kwilt's divergence diff of 2026-06-08 and my closing comment of 2026-09-12."
            },
            {
                "type": "pr",
                "label": "apache/superset/pull/40993",
                "href": "https://github.com/apache/superset/pull/40993",
                "note": "Root-cause fix by bobjo-daangn; merged 2026-06-16, merge commit 257dafeec51a62c6bac9d648b7c284020b1fe718 (`fix(query): don't mutate ad-hoc ORDER BY expressions when building queries`)."
            },
            {
                "type": "issue",
                "label": "apache/superset/issues/37114",
                "href": "https://github.com/apache/superset/issues/37114",
                "note": "Reports with cache-key dumps showing `\\r\\n` vs `\\n` and Jinja-rendered vs raw expressions; my proposal comment of 2026-02-24."
            },
            {
                "type": "test",
                "label": "helpers_test.py (PR #40993)",
                "href": "https://github.com/apache/superset/pull/40993/files",
                "note": "#40993 adds `test_get_sqla_query_does_not_mutate_adhoc_orderby`, a Jinja variant, and `test_cache_key_stable_across_query_build`, which asserts QueryObject.cache_key() is unchanged by building the query."
            }
        ],
        "verification": "Checked by reading PR #38227's body, comments, reviews and inline comments, issue #37114, and PR #40993's body, diff and merge metadata via gh. The repository wasn't cloned and no tests were run. This note describes what the closed PR attempted and the project's later root-cause fix. It doesn't claim that the closed PR's author found the mutation."
    },
    {
        "id": "retract-overclaims-in-place-with-claim-ledger",
        "kind": "decision",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "I corrected research claims my own data didn't support",
        "summary": "I checked my write-ups against the result files and corrected five sets of claims. One policy was worst in 2 of 3 runs, not in all of them.",
        "date": "2026-09-07",
        "dateSource": "commit bbaecb1 (flagship claim); related fixes b2d9d30, d31d7c9, f367ca8, b90c1d4",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "After Stage 16 I summarized the research in the README, the Stage 16 write-up and the landing page. I then had 12 parallel AI agents check the earlier stages (9e24add). They found statements that the committed result files didn't support, and I made the corrections.",
        "decision": "I fixed each claim where it appeared and narrowed it to what the data supports. Two of them (C20, C24) are tracked in a claim ledger, so I also recorded the correction in Stage16-ClaimLedger.md, citing the result file, instead of deleting the row. Documents that already scoped the claim correctly were left alone.",
        "alternatives": [
            {
                "option": "Leave the summary wording as published",
                "whyNot": "016-flagship-results.json contradicts 'Adaptive worst P99 in every seed': in seed 16000, EWMA (4399.88 ms) is worse than Adaptive (4072.11 ms). This was simply the status quo, not an option the repo discusses."
            },
            {
                "option": "Rename 'predictor' throughout Stage 15 and 16 documents",
                "whyNot": "In b2d9d30 I judged this disproportionate, because those documents use the word in a rank-agreement sense. I only changed the summary claims that implied live use."
            }
        ],
        "consequences": "Five sets of claims got corrected. (1) Per-seed P99 in 016-flagship-results.json: seed 16000 EWMA 4399.88 ms > Adaptive 4072.11; 16001 Adaptive 4732.39 vs EWMA 4717.98; 16002 Adaptive 4853.07 vs EWMA 4725.03. So Adaptive was worst of six in 2 of 3 seeds, not all of them (recomputed from the JSON). (2) FindPeakEpisodeCongestionOnset needs the run's whole future, so committed backlog is a post hoc statistic, not a live predictor. A code comment now says so. (3) Stage 11's 'Adaptive wins 0/27' counted only sole wins, and round-robin's credit in tied configs came from an unstable sort.Slice. 'EWMA 85-99% in every heterogeneous config' was really 57-99% (4 of 18 configs at 57-58%). (4) A claim that Stage 8's sampling rarely produces the severe, no-failure corner was measured at about 6.9%, and a test with a 2-15% band guards it. (5) Stage 14's 'FALSIFIER FOUND' pre-dated its dedicated test, since 014A already held the reversal. Ledger claim C24 ('Adaptive is safe') is marked RETIRED.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "bbaecb1",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/bbaecb1",
                "note": "Corrects the flagship P99 claim with per-seed numbers from the JSON."
            },
            {
                "type": "commit",
                "label": "b2d9d30",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/b2d9d30",
                "note": "Adds the retrospective-statistic caveat to the code and docs."
            },
            {
                "type": "commit",
                "label": "d31d7c9",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/d31d7c9",
                "note": "Discloses that the Stage 14 falsifier data pre-existed its dedicated experiment."
            },
            {
                "type": "commit",
                "label": "f367ca8",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/f367ca8",
                "note": "Corrects two Stage 11 statistics and persists Stage 14 CIs."
            },
            {
                "type": "commit",
                "label": "b90c1d4",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/b90c1d4",
                "note": "Measures the scenario-rarity claim and adds a guarding test."
            },
            {
                "type": "file",
                "label": "016-flagship-results.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/016-final-synthesis/results/016-flagship-results.json",
                "note": "Source data for the per-seed P99 comparison."
            },
            {
                "type": "doc",
                "label": "Stage16-ClaimLedger.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage16-ClaimLedger.md",
                "note": "C20 and C24 rows record the corrections."
            },
            {
                "type": "file",
                "label": "backlog.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/backlog/backlog.go",
                "note": "Doc comment on FindPeakEpisodeCongestionOnset stating it is retrospective."
            }
        ],
        "verification": "Checked by recomputing the per-seed P99 ranking from the flagship result JSON and comparing it with the commit message, then reading the README as it stood before bbaecb1 (line 199 holds the false sentence), the other four commit messages and the C20/C24 ledger rows. The rarity test exists and the package tests pass. The 57-99% range and the 6.9% rate weren't recomputed. The cited commits are authored by Ujjwaljain16 and respond to an AI-agent audit; the original overclaims were also mine."
    },
    {
        "id": "committed-backlog-threshold-and-hindsight",
        "kind": "investigation",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "My overload metric worked, until I changed one threshold",
        "summary": "It ranked how bad an overload was better than the usual measure. But its value depends heavily on one threshold I had picked.",
        "date": "2026-09-07",
        "dateSource": "commit 5cea6ef (threshold finding); generalization test in 2edd061; caveat in b2d9d30",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "In Stage 15 I proposed 'committed backlog' as the measure that explains how severe a collapse is. Does it rank scenarios better than peak rho, and how much does it depend on its own settings and on when you can compute it?",
        "method": "This came together in four parts. (1) cmd/experiment-015e takes 4 topologies (N=3/5/8 graduated and an N=8 bimodal) and 3 workloads (constant, burst, flash crowd), with EWMA as the policy throughout. It ranks them by mean latency, then compares that ranking with the ones from peak rho and from committed backlog. (2) While building the multi-seed flagship, I found that a fixed diversion-share threshold of 0.5 suits 3-target topologies (fair share 1/3) but not 5 targets (fair share 1/5), so I scaled it to 1.5/N (commit 5cea6ef). (3) For this record, the flagship was re-run in a clone with the threshold forced back to 0.5. (4) A later look at the code (b2d9d30) found that the onset detector anchors to the episode holding the peak depth, which means it needs that episode's future.",
        "result": "Across topology size, committed backlog matched the severity ranking exactly (rank distance 0, n=4), while peak rho got the order wrong (distance 4). As N grew, rho fell from 0.915 to 0.716 while EWMA mean latency rose from 93.78 to 307.32 ms. Across workload shape, backlog was better but not perfect (distance 2 vs 4, n=3). Stage15.md notes that these are small deterministic tests, not seeded replications. The catch is how much the value depends on the diversion-share threshold. At 0.5, Adaptive's committed backlog in the three flagship seeds is 10/9/10. At 1.5/N = 0.30 it's 107/127/93, while EWMA's doesn't change (98/104/95). Stage 15's Adaptive figure of 86 used 0.5 with no arrival jitter, but the jittered flagship at the same threshold gives about 10. Stage15.md says no full threshold-sensitivity sweep was run. The measure also only works in hindsight. It can't be computed live, and the README and the ledger were corrected to say so. An earlier version that only looked at the first episode reported EWMA's backlog as 1 instead of 97 (commit dc74b6c).",
        "measured": true,
        "numbers": [
            {
                "label": "Cross-topology rank distance from severity: committed backlog vs peak rho",
                "value": "0 vs 4 (n=4, EWMA only)",
                "source": "go run ./cmd/experiment-015e; identical to committed 015E JSON"
            },
            {
                "label": "Cross-workload rank distance: committed backlog vs peak rho",
                "value": "2 vs 4 (n=3, EWMA only)",
                "source": "go run ./cmd/experiment-015e"
            },
            {
                "label": "Peak rho for N=3/5/8 graduated",
                "value": "0.915 / 0.833 / 0.716",
                "source": "same"
            },
            {
                "label": "EWMA mean latency for N=3/5/8 graduated (ms)",
                "value": "93.78 / 201.81 / 307.32",
                "source": "same"
            },
            {
                "label": "Adaptive committed backlog, flagship seeds, threshold 0.30 (recorded)",
                "value": "107 / 127 / 93",
                "source": "go run ./cmd/experiment-016-flagship, identical to committed file"
            },
            {
                "label": "Adaptive committed backlog, flagship seeds, threshold forced to 0.5",
                "value": "10 / 9 / 10",
                "source": "re-run in a clone with 'var diversionShareThreshold = 0.5' in cmd/experiment-016-flagship/main.go (edit reverted afterwards)"
            },
            {
                "label": "EWMA committed backlog at 0.5 and at 0.30",
                "value": "98 / 104 / 95 at both",
                "source": "same two runs"
            },
            {
                "label": "Adaptive backlog in 015a (threshold 0.5, no jitter)",
                "value": "86",
                "source": "go run ./cmd/experiment-015a"
            }
        ],
        "verdict": "inconclusive",
        "evidence": [
            {
                "type": "commit",
                "label": "2edd061",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/2edd061",
                "note": "Adds the cross-topology and cross-workload rank test (distance 0 vs 4, and 2 vs 4)."
            },
            {
                "type": "commit",
                "label": "5cea6ef",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/5cea6ef",
                "note": "Commit message documents the 0.5 threshold problem (Adaptive backlog 9-10 vs 93-127) and the fix to 1.5/N."
            },
            {
                "type": "commit",
                "label": "b2d9d30",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/b2d9d30",
                "note": "Adds the retrospective-only caveat to FindPeakEpisodeCongestionOnset, README and the ledger."
            },
            {
                "type": "commit",
                "label": "dc74b6c",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/dc74b6c",
                "note": "First-episode onset gave EWMA backlog 1 vs 97; fixed and covered by a two-episode test."
            },
            {
                "type": "test",
                "label": "TestFindPeakEpisodeCongestionOnset_MultipleEpisodes (backlog_test.go@14da821)",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/backlog/backlog_test.go#L235",
                "note": "Hand-computed two-episode case showing the first-episode and peak-episode onset finders disagree; passes in a clone (go test ./internal/backlog)."
            },
            {
                "type": "file",
                "label": "main.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/cmd/experiment-016-flagship/main.go",
                "note": "Header comment explains the threshold scaling and the 9-10 vs 93-127 observation."
            },
            {
                "type": "file",
                "label": "Stage15.md@14da821 (Limitations 1 and 5)",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage15.md",
                "note": "States that no full threshold-sensitivity sweep was run and that the severity-ranking claim rests on a 4-point deterministic test."
            }
        ],
        "verification": "Checked by re-running experiments 015e, 015a and the flagship in a clone at HEAD (results identical to the committed files apart from timestamps). The flagship threshold constant was also set to 0.5 in the clone and run, and that change was then discarded. The internal/backlog tests were run (all pass) and the b2d9d30 diff was read. The hindsight-only caveat comes from a commit whose message credits an independent from-scratch audit, which was an AI-agent pass, not a human review."
    },
    {
        "id": "load-blind-vs-load-aware-falsified",
        "kind": "investigation",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "With 8 servers, plain round-robin beat a smarter policy",
        "summary": "EWMA watches latency, and it still lost in 10 out of 10 runs. Two other load-aware policies did fine, so the problem was EWMA itself.",
        "date": "2026-09-07",
        "dateSource": "commit e497b79 (falsifier), 121b60a (rho test), 99031e2 (10-seed test), d31d7c9 (disclosure)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "In Stage 13 I concluded that the deepest regime boundary was load-blind vs load-aware routing, and that a rho of about 0.89-0.97 marks the collapse transition. Do both claims hold as the number of targets grows from 3 to 8?",
        "method": "I ran three experiments. cmd/experiment-014c scaled requests at N=3/5/8 to aim at a max-target rho of about 0.9 for EWMA. cmd/experiment-014f ran all six policies at N=8 below, near and above the capacity boundary (150/381/600 requests), labelled by signal source rather than name. cmd/experiment-014i repeated the near-boundary point over 10 seeds (14700-14709, jitter 0.3) with Cliff's Delta and bootstrap CIs.",
        "result": "Neither claim holds as a general statement: I had to narrow the rho one, and the load-aware one was falsified. EWMA's achieved rho fell as N grew (0.915, 0.833, 0.716) while its mean latency rose (93.78, 201.81, 307.32 ms), so rho became necessary but not sufficient. EWMA has a live latency signal, and at N=8 it still did worse than load-blind round-robin near the boundary (307.32 vs 170.48 ms) and above it (589.39 vs 376.80 ms). Below the boundary it did better (39.43 vs 66.69 ms). Least-connections and Adaptive stayed at 27.98 and 29.88 ms near the boundary, so this is a failure of EWMA specifically, not of load-aware policies as a class. Over 10 seeds, round-robin beat EWMA every time (Cliff's Delta 1.000, CI on the difference [119.49, 134.11] ms). A later check found the discovery was less blind than I'd described. Experiment 014a, run about 20 minutes earlier (JSON timestamps 19:13:13Z and 19:34:45Z), already showed round-robin at 88.81 ms vs EWMA at 137.03 ms at N=8 (about 290 requests). That data may have shaped 014f, and Stage14.md now says so. Ledger rows C17 and C19 are RETIRED.",
        "measured": true,
        "numbers": [
            {
                "label": "EWMA achieved rho, N=3/5/8",
                "value": "0.915 / 0.833 / 0.716",
                "source": "go run ./cmd/experiment-014c"
            },
            {
                "label": "EWMA mean latency, N=3/5/8 (ms)",
                "value": "93.78 / 201.81 / 307.32",
                "source": "go run ./cmd/experiment-014c"
            },
            {
                "label": "N=8 near boundary: RR / EWMA / LC / Adaptive (ms)",
                "value": "170.48 / 307.32 / 27.98 / 29.88",
                "source": "go run ./cmd/experiment-014f"
            },
            {
                "label": "N=8 above boundary: RR / EWMA (ms)",
                "value": "376.80 / 589.39",
                "source": "go run ./cmd/experiment-014f"
            },
            {
                "label": "N=8 below boundary: EWMA / RR (ms)",
                "value": "39.43 / 66.69 (EWMA better)",
                "source": "go run ./cmd/experiment-014f"
            },
            {
                "label": "10-seed test, RR faster than EWMA",
                "value": "10/10; Cliff's Delta 1.000; 95% CI [119.49, 134.11] ms",
                "source": "go run ./cmd/experiment-014i (identical on re-run)"
            },
            {
                "label": "10-seed test, Adaptive faster than EWMA",
                "value": "10/10; Delta 1.000; 95% CI [260.21, 274.88] ms",
                "source": "go run ./cmd/experiment-014i (identical on re-run)"
            },
            {
                "label": "Earlier data point in 014A (N=8, Capacity=1, about 290 requests)",
                "value": "RR 88.80867 ms, EWMA 137.02514 ms",
                "source": "experiments/014-scale-topology/results/014A-multi-target-capacity-boundary.json (timestamp 2026-09-06T19:13:13Z; 014F 19:34:45Z)"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "e497b79",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/e497b79",
                "note": "Full six-policy sweep; message labels the EWMA-worse-than-RR result a first-class negative result."
            },
            {
                "type": "commit",
                "label": "121b60a",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/121b60a",
                "note": "Cross-scale rho test: rho falls while severity rises."
            },
            {
                "type": "commit",
                "label": "99031e2",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/99031e2",
                "note": "10-seed confirmation with CIs."
            },
            {
                "type": "commit",
                "label": "d31d7c9",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/d31d7c9",
                "note": "Discloses that 014a already held the round-robin vs EWMA reversal 20 minutes earlier."
            },
            {
                "type": "file",
                "label": "014I-statistical-confirmation.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/014-scale-topology/results/014I-statistical-confirmation.json",
                "note": "Persisted per-seed values and CIs (persisted in commit f367ca8)."
            },
            {
                "type": "file",
                "label": "Stage16-ClaimLedger.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage16-ClaimLedger.md",
                "note": "C17 and C19 marked RETIRED with their replacing evidence."
            }
        ],
        "verification": "Checked by reading the four commit messages and the Stage14.md 014f section, then re-running experiments 014c, 014f and 014i in a clone at HEAD. Every quoted value matched the committed JSON and docs (one unquoted P2C wait-share field in 014F differed slightly between runs). The 014A JSON was loaded too, and the two cited means are in it. The disclosure commit d31d7c9 credits an independent audit, which was an AI-agent pass. The disclosure text in Stage14.md is audit-generated, though committed by me."
    },
    {
        "id": "contention-model-reverses-ewma-win",
        "kind": "decision",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "My simulator rewarded overload, so I added queues",
        "summary": "Sending 97% of traffic to one server cost nothing in my model. With one request at a time per server, the winner flipped.",
        "date": "2026-09-06",
        "dateSource": "commit bfec932 (model); finding in commit 9175a3f; robustness in 81a2817",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Stage 11's policy map showed EWMA beating Adaptive on mean latency under heterogeneity (15.90 ms vs 27.38 ms). Stage 11's own analysis said that was an artifact. RunWorld gave each target a fixed service time with no queueing, so sending 97.3% of requests to one target (utilization 1.09) cost nothing. I used the real engine as a cross-check because it has genuine concurrency.",
        "decision": "I added TargetProfile.Capacity. Zero or less means infinite, the old behavior byte-for-byte. Otherwise each target gets busy/queue state with deterministic FIFO waiting, so CompletionRecord.Latency includes wait time. Time-varying service time went in with the same commit. Then I re-ran the flagship comparison across Capacity 0/1/2/3.",
        "alternatives": [
            {
                "option": "Accept the flat-model ranking as evidence that EWMA routes better",
                "whyNot": "Stage11.md says taking it at face value would be an overclaim the model can't support."
            },
            {
                "option": "Build a general stochastic queueing or network simulator",
                "whyNot": "Stage12.md says the stage 'was never a license to build a general-purpose network simulator'. The commit describes it as deterministic discrete-event queueing, not an M/M/c simulation."
            },
            {
                "option": "Use the real HTTP engine to study contention instead",
                "whyNot": "The repo doesn't say why this wasn't done. Two related facts: Stage12.md section 12 notes that RealEngine never reads Capacity, so real and modelled contention aren't like-for-like, and cmd/experiment-011f describes a real run as about 4 s of wall-clock."
            }
        ],
        "consequences": "The ranking flips at only one capacity. Capacity 0: EWMA 15.90 vs Adaptive 27.38 ms (EWMA wins). Capacity 1: EWMA 131.06 vs 27.93 ms (Adaptive wins). Capacity 2 is 16.36 vs 27.38 and Capacity 3 is 16.04 vs 27.38 (EWMA wins both). In 012-E, Adaptive was faster in 12 of 12 traffic seeds, with Cliff's delta 1.000 and a bootstrap CI on the mean gap of [88.67, 107.58] ms. A re-run of 012-A and 012-E reproduced all of these (012-E point estimate 98.13 ms). So the repo reports that Adaptive's advantage exists only near the stability boundary, not across realistic capacities. A later commit (97285cd) also narrowed a related rho=1 claim to one scenario. I added seven hand-computed contention tests, and the existing tests passed unchanged.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "bfec932",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/bfec932",
                "note": "Adds Capacity and ServiceTimeSchedule with backward-compatible zero values and the 7+5 tests."
            },
            {
                "type": "commit",
                "label": "9175a3f",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/9175a3f",
                "note": "Re-runs Program A under contention (012-A)."
            },
            {
                "type": "commit",
                "label": "81a2817",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/81a2817",
                "note": "12-seed robustness check (012-E)."
            },
            {
                "type": "doc",
                "label": "Stage11.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage11.md",
                "note": "Section 7 explains why the flat-model win is an artifact and states the falsifier."
            },
            {
                "type": "doc",
                "label": "Stage12.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage12.md",
                "note": "Model changes and before/after table."
            },
            {
                "type": "test",
                "label": "contention_test.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/replay/contention_test.go",
                "note": "Hand-derived 1-slot and 2-slot latency tests and scale-invariance test."
            },
            {
                "type": "file",
                "label": "012A-program-a-under-contention.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/012-model-fidelity/results/012A-program-a-under-contention.json",
                "note": "Recorded capacity sweep numbers."
            },
            {
                "type": "file",
                "label": "012E-contention-reversal-robustness.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/012-model-fidelity/results/012E-contention-reversal-robustness.json",
                "note": "Recorded 12-seed result."
            }
        ],
        "verification": "Checked by reading the queue logic in world.go and the Capacity documentation in scenario.go, and comparing the 012A JSON with the Stage12.md table. Experiments 012a and 012e were re-run in a clone (identical means; CI [88.67, 107.58]), and the internal/replay tests pass. The cited commits (bfec932, 9175a3f, 81a2817) are authored by Ujjwaljain16 and weren't the product of an audit agent."
    },
    {
        "id": "real-engine-shares-proxy-trackers",
        "kind": "decision",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "Two routing policies were reading trackers that nothing updated",
        "summary": "Both sent every request to one server, and which server changed from run to run. They now read the proxy's own trackers.",
        "date": "2026-09-06",
        "dateSource": "commit b51eac0 (final fix); defect found in 052b894",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "In Stage 11 I compared the virtual and real engines on the same policies. In the real engine, EWMA and Adaptive sent 100% of 300 requests to one target, and which target it was changed between fresh processes. The repo's stated goal was for the same policy code to run correctly in both engines.",
        "decision": "I changed the order things are built in. The ReverseProxy comes first, with a nil selector. Then the selector is built from the proxy's own LoadTracker() and LatencyTracker(), through a new Trackers parameter on PolicySpec.New, and attached with SetSelector. The parameter's zero value means build fresh trackers, so the virtual engine is untouched. The earlier post-hoc bridge is gone.",
        "alternatives": [
            {
                "option": "Read the X-Selected-Edge response header after each request and feed latency back to the selector's own tracker (the Stage 11 fix in 052b894)",
                "whyNot": "This only fixed latency. Calling OnDispatch/OnComplete back-to-back after the response would net to zero and never show real in-flight load. I removed it because it would double-count."
            },
            {
                "option": "Treat the disagreement as a modeling-fidelity gap and document it",
                "whyNot": "Stage 11 shows it was a wiring bug. policy.New's Instrumentation return value was thrown away, so the selector was reading trackers that nothing updated."
            }
        ],
        "consequences": "After the fix, the recorded 011-F shows max_share for EWMA at 0.973 real vs 0.973 virtual, and for Adaptive at 0.500 vs 0.503. Two clues had led to the bug: the locked target varied from run to run, and giving every request a unique key (which removes cache affinity) still produced max_share 1.000. A re-run reproduced EWMA (0.973 in both engines, lowest p50 in both) and Adaptive's max_share (0.503). But real Adaptive's p50 was 30.2 ms against 15 ms virtual (the recorded file has 16.5 ms), so p50 agreement for Adaptive depends on timing. Stage11.md says that every earlier RealEngine result for load- or latency-aware policies reflected cold-start tie-breaking, not the intended logic. I added two regression tests (EWMA prefers the fast real target; least-connections avoids the busy target), and they pass.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "052b894",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/052b894",
                "note": "Finds the discarded-Instrumentation bug, runs the unique-key ablation, applies the partial header-based fix."
            },
            {
                "type": "commit",
                "label": "b51eac0",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/b51eac0",
                "note": "Replaces the bridge with shared trackers and removes it."
            },
            {
                "type": "file",
                "label": "real.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/engine/real.go",
                "note": "HEAD builds the proxy first and passes pxy.LoadTracker()/LatencyTracker() into policy.New, then calls SetSelector."
            },
            {
                "type": "test",
                "label": "real_test.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/engine/real_test.go",
                "note": "TestRealEngine_Run_EWMAPrefersFastRealTarget and TestRealEngine_Run_LeastConnectionsAvoidsBusyRealTarget."
            },
            {
                "type": "file",
                "label": "011F-virtual-vs-real.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/011-research-validation/results/011F-virtual-vs-real.json",
                "note": "Recorded post-fix agreement numbers."
            },
            {
                "type": "doc",
                "label": "Stage11.md@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/docs/StageArtifacts/Stage11.md",
                "note": "Section 10 root cause and ablation."
            }
        ],
        "verification": "Checked by reading both commit messages, internal/engine/real.go lines 121-154 and Stage11.md section 10, then re-running experiment 011f. Maximum share and policy ranking agree between the engines, and p50 differs (a re-run gave 30.2 ms for the real engine against 15 ms virtual). Both regression tests exist and pass. The commits (052b894, b51eac0) are authored by Ujjwaljain16, and the defect was found by my own Program F rather than by an audit agent."
    },
    {
        "id": "virtual-time-engine-over-real-clock",
        "kind": "decision",
        "project": "FlashFlow",
        "projectId": "flashflow",
        "title": "Run experiments on simulated time so they repeat exactly",
        "summary": "The same scenario run 50 times gives the same trace 50 times. The cost was a very simple model of how servers respond.",
        "date": "2026-09-05",
        "dateSource": "commit 6b0fe78 (engine); rationale in docs/learning/005-virtual-time.md first committed in 504f271",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Through Stage 4, every experiment ran on real time and real HTTP. Stage 3's EWMA lock-in experiment gave a different traffic split on each of three real runs of identical targets. Stage 4 needed a mock clock, a pre-reserved port and an artificial delay just to make timing repeatable. So the question for Stage 5 was whether the same configuration and seed could give the same execution history, cheaply.",
        "decision": "I added internal/vtime: a heap-ordered EventQueue keyed on (virtual timestamp, insertion sequence), and an Engine that pops the earliest event, advances a MockClock to exactly that time, runs the callback and repeats, all on one goroutine. Domain code (cache, health registry, selectors) only reads time through the injected clock.Clock, so it ran under the engine unchanged.",
        "alternatives": [
            {
                "option": "Keep using real wall-clock time and real HTTP, adding more controls (MockClock, fixed ports, widened race windows) per experiment",
                "whyNot": "My Stage 5 notes call the Stage 4 concessions 'the concrete, measured cost' of staying on real time. Experiment 003-D showed that goroutine scheduling alone changed the outcome between runs."
            },
            {
                "option": "Migrate all domain logic to virtual time",
                "whyNot": "A check of every time.Now/Sleep/After/Ticker call in internal/ found that the state machines already had their clock injected. Only the I/O scheduling layer was tied to the wall clock, so all that was needed was a driving engine."
            },
            {
                "option": "Model simulated concurrency with real goroutines and channels",
                "whyNot": "The package comment in internal/vtime/queue.go says this would bring back Go scheduler nondeterminism. Overlapping requests are overlapping start/complete event pairs instead."
            }
        ],
        "consequences": "Runs are now repeatable: Experiment 005-B ran an identical 9-event scenario 50 times with identical traces, and a re-run gave 50 of 50 identical. It's cheap too. An engine test shows that a single event scheduled 10 virtual minutes out is processed in under 100 ms of real time. The cost was a deliberately flat service model. 005-H shows upstream request counts matching the real engine (10/30/100), but virtual p99 stays at 100.0 ms while real p99 rises from 102.9 to 115.4 ms (the real-side figures are read from stored 004-C results, not re-run by 005-H). That missing contention later made Stage 11's flat-model ranking of EWMA over Adaptive an artifact (see contention-model-reverses-ewma-win).",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "6b0fe78",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/6b0fe78",
                "note": "Adds the Engine that owns the clock and queue privately so only one loop can advance time; commit message states the determinism argument."
            },
            {
                "type": "commit",
                "label": "0e3b1a9",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/0e3b1a9",
                "note": "Adds the (timestamp, sequence) ordered EventQueue with its own test suite before the Engine used it."
            },
            {
                "type": "commit",
                "label": "6db3c89",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/commit/6db3c89",
                "note": "Adds Experiment 003-D whose three real runs are the motivating nondeterminism."
            },
            {
                "type": "file",
                "label": "003D-pure-homogeneous-lock-in-check-run1.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/003-routing-policies/results/003D-pure-homogeneous-lock-in-check-run1.json",
                "note": "Real run 1 of identical targets: edge-a share 94%."
            },
            {
                "type": "file",
                "label": "003D-pure-homogeneous-lock-in-check-run2.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/003-routing-policies/results/003D-pure-homogeneous-lock-in-check-run2.json",
                "note": "Real run 2: edge-a share 68.33%."
            },
            {
                "type": "file",
                "label": "003D-pure-homogeneous-lock-in-check-run3.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/003-routing-policies/results/003D-pure-homogeneous-lock-in-check-run3.json",
                "note": "Real run 3: edge-a share 18.17%."
            },
            {
                "type": "doc",
                "label": "005-virtual-time.md@504f271",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/504f271/docs/learning/005-virtual-time.md",
                "note": "States the reasons, the clock-injection check, and the flat-model limitation."
            },
            {
                "type": "file",
                "label": "queue.go@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/internal/vtime/queue.go",
                "note": "Package comment explains why no real goroutines are used."
            },
            {
                "type": "file",
                "label": "005H-virtual-vs-real.json@14da821",
                "href": "https://github.com/Ujjwaljain16/FlashFlow/blob/14da821/experiments/005-virtual-time/results/005H-virtual-vs-real.json",
                "note": "Virtual vs real comparison numbers; the 'real' side is loaded from earlier 004-C result files, not re-run by 005-H."
            }
        ],
        "verification": "Checked by reading internal/vtime/queue.go, the engine commit message and docs/learning/005-virtual-time.md, and opening the three 003-D result JSONs (edge-a shares 94, 68.33 and 18.17 percent). Experiment 005b was run in a clone (all 50 runs identical), and so was 005h. Its numbers matched the recorded file, but 005-H reads the real-engine figures from stored 004-C JSON, so only the virtual half was re-executed. Package tests pass. Authored under Ujjwaljain16; the project was built with an AI coding assistant, so this early code should be treated as possibly AI-assisted (see the project page)."
    },
    {
        "id": "golden-gate-measures-what",
        "kind": "investigation",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "My search-quality test was comparing the engine with itself",
        "summary": "The two scores matched exactly, every time, because the same code produced both.",
        "date": "2026-07-25",
        "dateSource": "gate committed in 1f4deb2; re-run on 2026-09-28",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Does ADR-006 Gate 1 (test_two_stage_baseline_regression.py against golden_baseline_v1.json) show that two-stage retrieval is as good as the legacy orchestrator?",
        "method": "This started with reading the ADR, the test, the baseline generator and the baseline JSON. Then test_golden_dataset_regression.py, test_two_stage_baseline_regression.py and test_shadow_evaluator.py were run (Python 3.11.9, Windows, pytest 8.4.2). Last, RecommendationPipeline() was instantiated the way the orchestrator does it, and run() was called with a request.",
        "result": "The gate proves nothing: it passes with a delta of exactly 0.0000 because both sides run the same class. golden_baseline_v1.json was generated by generate_golden_baseline.py, which runs SmartEngine. ADR-006 calls it the baseline of the 'validated legacy orchestrator', but SmartEngine was added in the same commit and isn't one of the orchestrator's engines. The regression test also swaps the data layer for a mock that returns a fixed pool (the expected candidates plus 10 noise items), so CandidateRetriever, HNSW and the RPC functions are never called. The set has 4 queries. One of them, query_frontend_01, has MRR 0.5, so the average of 0.875 clears the separate 0.85 floor in test_golden_dataset_regression.py by only 0.025. The shadow pipeline built in the orchestrator has no Unit of Work and returns no candidates, so shadow overlap would be 0. So the gate catches changes to the scoring code, not to retrieval. The gate and the golden baseline were later deleted along with the stack they guarded (4446a9a, 2026-10-12).",
        "measured": true,
        "numbers": [
            {
                "label": "avg MRR, baseline and pipeline",
                "value": "0.8750 and 0.8750 (delta 0.0000)",
                "source": "pytest -s tests/test_two_stage_baseline_regression.py, run 2026-09-28"
            },
            {
                "label": "avg NDCG@10, baseline and pipeline",
                "value": "0.9537 and 0.9537 (delta 0.0000)",
                "source": "same run; golden_baseline_v1.json aggregate avg_ndcg10 0.953737"
            },
            {
                "label": "per-query MRR",
                "value": "0.5, 1.0, 1.0, 1.0",
                "source": "backend/tests/golden/golden_baseline_v1.json"
            },
            {
                "label": "queries in the golden set",
                "value": "4",
                "source": "golden_baseline_v1.json aggregate.query_count"
            },
            {
                "label": "orchestrator shadow pipeline output",
                "value": "uow None, results []",
                "source": "RecommendationPipeline().run(RecommendationRequest(user_id=1, title='React hooks', technologies='React'))"
            },
            {
                "label": "tests run",
                "value": "4 passed in 50.42 s",
                "source": "pytest golden and shadow tests, 2026-09-28"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "1f4deb2",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/1f4deb2",
                "note": "Adds the test, the baseline, the generator and the mocked data layer."
            },
            {
                "type": "test",
                "label": "test_two_stage_baseline_regression.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/tests/test_two_stage_baseline_regression.py",
                "note": "pipeline.data_layer = mock_data_layer; asserts delta >= -0.03."
            },
            {
                "type": "file",
                "label": "generate_golden_baseline.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/scripts/generate_golden_baseline.py",
                "note": "run_legacy_pipeline() builds SmartEngine()."
            },
            {
                "type": "doc",
                "label": "ADR-006-two-stage-retrieval-rollout-gates.md@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/docs/adr/ADR-006-two-stage-retrieval-rollout-gates.md",
                "note": "Claims the baseline comes from the legacy orchestrator."
            },
            {
                "type": "file",
                "label": "smart_engine.py@1f4deb2",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/1f4deb2/backend/ml/engines/smart_engine.py",
                "note": "New file in the same commit as the gate; the engine the baseline was generated from."
            }
        ],
        "verification": "Checked by running the tests and the pipeline snippet listed above on one machine (no database needed). The Redis connection error printed during the run is the test environment falling back to no Redis."
    },
    {
        "id": "superset-native-filter-options-own-cache-timeout",
        "kind": "decision",
        "project": "Apache Superset",
        "title": "Superset: give filter dropdowns their own cache timeout",
        "summary": "Dropdown options can now refresh sooner than the charts do. Nothing changes until someone turns the setting on.",
        "date": "2026-07-24",
        "dateSource": "PR #38910 merged (merge commit 3ff5dbf)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "With 'dynamically search all filter values' on, a native filter's option queries go through /api/v1/chart/data, so they use the data cache timeout (issue #38219). With row-level security, the dropdown kept showing old values until DATA_CACHE_CONFIG expired, while a force-refresh showed the right ones. The reporter wanted the shorter FILTER_STATE_CACHE_CONFIG timeout.",
        "decision": "My merged change adds `NATIVE_FILTER_OPTIONS_CACHE_TIMEOUT` (default None) to superset/config.py and rewrites `QueryContextProcessor.get_cache_timeout()` with an explicit order: custom_cache_timeout first, then the new setting if the request is a native filter option query, then the slice/dataset/database timeout, then DATA_CACHE_CONFIG, then CACHE_DEFAULT_TIMEOUT. A request counts as one of these if `native_filter_id` is set and `viz_type` starts with `filter_`. Values are compared with `is not None` so a configured 0 is honoured. The config comment says to use -1, not 0, to disable caching.",
        "alternatives": [
            {
                "option": "Use FILTER_STATE_CACHE_CONFIG['CACHE_DEFAULT_TIMEOUT'] for these queries (my PR's first version, still reflected in the PR title)",
                "whyNot": "As I explained in my 2026-06-14 comment, these are still chart-data queries on the existing data cache, so a separate cache backend was the wrong abstraction. What they need is their own freshness policy."
            },
            {
                "option": "Make the new behaviour the default",
                "whyNot": "sadpandajoe asked to keep the current behaviour as the default, behind a config option, because other code might override timeouts. I agreed. rusackas noted twice that with a default of None the stale dropdown isn't fixed until an operator sets it, and I kept None for backward compatibility."
            },
            {
                "option": "Detect filter queries with `not form_data.get('metrics')`",
                "whyNot": "rusackas pointed out that nativeFilters/utils.ts sets `metrics: ['count']` for every native filter request, so this branch could never fire in production. The tests had used a synthetic payload. I switched detection to native_filter_id plus the `filter_` viz_type prefix, and the tests now use realistic payloads."
            }
        ],
        "consequences": "Operators can now give filter options a shorter TTL than chart data. A dataset-level timeout of, say, 24 hours no longer hides it, because the new setting is checked before the dataset/database timeouts. Nothing changes for existing installs until someone configures the setting. The change also fixes how a zero was treated as unset in the timeout chain. I checked it end to end on a real dynamic filter with the setting at 180 seconds: the first search was a cache miss, an immediate repeat was a hit, and after deleting the row and waiting out the TTL I got a miss and rowcount 0 (PR comment of 2026-07-13; not independently re-run). Size +246/-4 lines in 3 files; opened 2026-03-27, merged 2026-07-24.",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "apache/superset/pull/38910",
                "href": "https://github.com/apache/superset/pull/38910",
                "note": "Thread with sadpandajoe's backward-compatibility request, rusackas's finding about `metrics: ['count']`, and my redesign comment; merged by rusackas; merge commit 3ff5dbfe81e68662974ac4d15f5eb2de60ad40e1."
            },
            {
                "type": "issue",
                "label": "apache/superset/issues/38219",
                "href": "https://github.com/apache/superset/issues/38219",
                "note": "'Dynamic query filters use data cache instead of filter state cache'; my reproduction and root-cause comment of 2026-03-27."
            },
            {
                "type": "commit",
                "label": "3ff5dbf",
                "href": "https://github.com/apache/superset/commit/3ff5dbf",
                "note": "Squash merge `fix(native-filters): use FILTER_STATE_CACHE_CONFIG timeout for dynamic filter option queries (#38910)`, 2026-07-24 (GitHub API); the subject still names the abandoned mechanism."
            },
            {
                "type": "file",
                "label": "query_context_processor.py (PR #38910)",
                "href": "https://github.com/apache/superset/pull/38910/files",
                "note": "`get_cache_timeout` docstring with the five-step precedence chain and `_is_native_filter_options_query` docstring explaining why `metrics` is not used."
            }
        ],
        "verification": "Checked by reading the PR body, all human comments, reviews and the final diff (gh pr diff 38910), the linked issue, and the merge commit metadata. The 180-second observation is my own comment and wasn't reproduced."
    },
    {
        "id": "minidb-aries-lite-no-clrs-lsn-as-wal-offset",
        "kind": "decision",
        "project": "MiniDB",
        "projectId": "minidb",
        "title": "Crash recovery in three passes, and the two bugs I fixed later",
        "summary": "A second crash right after recovery lost 500 committed rows, and aborting a transaction undid nothing. Each undo is now logged, which fixed both.",
        "date": "2026-06-16",
        "dateSource": "commit 7b7c4ce (first non-stub CrashRecovery.ts, LogManager.ts, CheckpointManager.ts)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "This course capstone includes crash recovery for a from-scratch engine. Full ARIES writes compensation log records (CLRs) while it undoes changes. The first version of this project used a simpler variant; the current one logs each undo.",
        "decision": "This describes the first version. Recovery runs in three passes: analysis, redo, undo. Analysis reads the last checkpoint LSN from checkpoint.meta and rebuilds the active-transaction and dirty page tables. The checkpoint is a fuzzy one of those two tables, written via a temp file and rename. Redo starts at the smallest recLSN and only applies a record if page.pageLsn < record.lsn. Undo follows each loser's prevLsn chain backwards, deletes inserted rows, restores the before-image of deleted or updated ones, then appends an ABORT record. It writes no CLRs: a code comment says they are 'intentionally' skipped, and the README says 'for educational simplicity'. The LSN is simply the record's byte offset in wal.log (LogManager.append), so undo can read any record by seeking to its LSN.",
        "alternatives": [
            {
                "option": "Full ARIES with compensation log records",
                "whyNot": "README section 8 says this wasn't implemented 'for educational simplicity'."
            },
            {
                "option": "Scan the log from the start to collect each loser's records (mentioned in a comment in CrashRecovery.ts)",
                "whyNot": "The same comment drops the idea. Because the LSN is the physical byte offset, records can be read directly by position."
            }
        ],
        "consequences": "The first version had two gaps, and I fixed both on 24 Dec 2026: each undone change is now logged as a compensation record (CLR). Here is what I found. The benchmark, benchmarks/crash_recovery.ts (10,000 committed inserts, 500 uncommitted deletes, crash, recover twice) ends with 10,000 rows, and three crash-matrix tests plus two CrashRecovery unit tests pass. Undo progress isn't logged, though: pages touched by undo get pageLsn = the current log tail, and only an ABORT record marks a loser as finished. The gaps: (1) Recovery ends by writing a checkpoint that lists no active transactions. When a copy of the benchmark crashed again right after the first recovery, before pages were flushed, the second recovery found no loser, redid the 500 deletes and ended with 9,500 rows. (2) TxnManager.abort() (commit 8622bae) has a TODO for undo and only writes ABORT and releases locks, so a runtime abort rolls nothing back. An aborted insert and delete both stayed applied, before and after restart. With the fix, aborts and recovery share one undo, so an abort rolls back and a second crash no longer loses committed rows (pull request #3).",
        "status": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/7b7c4ce",
                "note": "Adds CrashRecovery.ts (analysis/redo/undo, 'We intentionally SKIP Compensation Log Records'), LogManager.ts (LSN = byte offset), CheckpointManager.ts, and the crash tests and benchmark."
            },
            {
                "type": "commit",
                "label": "8622bae",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/8622bae",
                "note": "TxnManager.abort contains 'TODO (Phase 6): Undo all changes' and never got the implementation; the contract in 93f9d9b says abort should undo."
            },
            {
                "type": "test",
                "label": "crash_matrix.test.ts@7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/7b7c4ce/MiniDB_Projects/Team_ARIES_Recovery/tests/integration/crash_matrix.test.ts",
                "note": "Three tests: insert after WAL flush before page flush, delete before commit, commit record flushed but no clean commit."
            },
            {
                "type": "file",
                "label": "CrashRecovery.ts@7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/7b7c4ce/MiniDB_Projects/Team_ARIES_Recovery/src/recovery/CrashRecovery.ts",
                "note": "Analysis, redo and undo passes; comment \"We intentionally SKIP Compensation Log Records (CLRs)\"; ABORT appended after undo."
            }
        ],
        "verification": "Checked by reading CrashRecovery.ts, LogManager.ts, CheckpointManager.ts, TxnManager.ts and the crash tests, then running benchmarks/crash_recovery.ts and the full suite. A separate script (decisions/minidb_experiments/zz_exp_abort.ts) inserts and deletes inside a transaction, calls abort(), and selects: the aborted insert stayed and the aborted delete stayed applied, before and after a restart."
    },
    {
        "id": "minidb-crash-recovery-benchmark-and-matrix",
        "kind": "investigation",
        "project": "MiniDB",
        "projectId": "minidb",
        "title": "MiniDB got all 10,000 rows back after a simulated crash",
        "summary": "All 10,000 committed rows survived and 500 unfinished deletes were undone. The crash was simulated by closing files, not by killing the process.",
        "date": "2026-06-16",
        "dateSource": "commit 7b7c4ce (benchmarks/crash_recovery.ts, tests/integration/crash_matrix.test.ts, CrashRecovery tests)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "After a simulated crash, does recovery keep committed data, roll back an uncommitted delete, and still get the right answer when it runs again?",
        "method": "In benchmarks/crash_recovery.ts, T1 inserts 10,000 rows through HeapFile with WAL context and commits. T2 deletes 500 of them and never commits. The WAL is flushed but the buffer pool isn't, and then the file handles are closed (pool size 100 frames). The database is reopened (recovery runs in open()), closed and reopened again, and a sequential scan counts the rows. There are tests for this too. tests/integration/crash_matrix.test.ts has three cases: an insert after WAL flush but before page flush, a delete before commit, and a COMMIT record flushed before the clean commit finished. tests/unit/recovery/CrashRecovery.test.ts has an end-to-end case and a double-recovery case. The whole jest suite was run once.",
        "result": "The benchmark printed 'Expected Rows: 10000 | Actual Rows: 10000' after two recoveries, as documented. The full suite passed: 26 suites, 133 tests. There's a lot this doesn't cover, though. The crash is simulated by closing file handles, not by killing a process, and the WAL is flushed first, so torn log writes aren't tested. The table (about 50 pages) fits in the 100-frame pool, so no data page was written before the crash (0 page writes in an instrumented copy) and evicting dirty pages is never exercised. No crash scenario has an index. A second crash right after recovery isn't tested either, and a copy that did this ended with 9,500 rows. Architecture.md mentions 'Scenario D: Recover() three times', but that isn't a test in crash_matrix.test.ts. Runtime aborts aren't covered. Update, 24 Dec 2026: runtime aborts now undo their changes, a second crash after recovery no longer brings undone changes back, and indexes are rebuilt after a crash (pull requests #3 and #4).",
        "measured": true,
        "numbers": [
            {
                "label": "Rows after two recoveries (expected / actual)",
                "value": "10000 / 10000",
                "source": "npx tsx benchmarks/crash_recovery.ts"
            },
            {
                "label": "Full test suite",
                "value": "26 suites, 133 tests passed",
                "source": "npx jest --config jest.config.cjs"
            },
            {
                "label": "Data page writes before the simulated crash",
                "value": "0 (heap file about 50 pages, pool 100 frames)",
                "source": "instrumented copy of crash_recovery.ts counting DiskManager.writePage calls"
            },
            {
                "label": "Rows when the database crashes again right after the first recovery",
                "value": "9500 (expected 10000)",
                "source": "modified copy of the benchmark (crash instead of clean close after the first recovery)"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/7b7c4ce",
                "note": "Adds crash_recovery.ts, crash_matrix.test.ts, full_system_recovery.test.ts, CrashRecovery.test.ts and the recovery code."
            },
            {
                "type": "test",
                "label": "crash_matrix.test.ts@7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/7b7c4ce/MiniDB_Projects/Team_ARIES_Recovery/tests/integration/crash_matrix.test.ts",
                "note": "Three crash scenarios with reopen and SELECT verification."
            },
            {
                "type": "benchmark",
                "label": "crash_recovery.ts@7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/7b7c4ce/MiniDB_Projects/Team_ARIES_Recovery/benchmarks/crash_recovery.ts",
                "note": "Scenario definition and the row-count assertion."
            }
        ],
        "verification": "Checked by running the benchmark and the complete jest suite, and reading crash_matrix.test.ts, fuzz_sql.test.ts and the benchmark source."
    },
    {
        "id": "minidb-wal-rule-in-buffer-pool-steal-no-force",
        "kind": "decision",
        "project": "MiniDB",
        "projectId": "minidb",
        "title": "Write the log before the data page",
        "summary": "If a changed page reaches disk before its log entry, a crash can't be undone. A test checks the order, but index pages weren't covered.",
        "date": "2026-06-15",
        "dateSource": "commit 8601d59 (implementation); the contract was written in commit 93f9d9b; test in commit d075f71",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The interface contracts written in the first commits (93f9d9b) specify a steal / no-force buffer policy. Dirty pages may be written before their transaction commits, and data pages don't have to be written at commit. That's only safe if the log record for a change reaches disk before the changed page does.",
        "decision": "Every path in BufferPool that writes a dirty frame (eviction in fetchPage and newPage, flushPage, flushAll) first calls logManager.flush(frame.pageLsn), and only then diskManager.writePage. The frame's pageLsn and recLsn are set through setPageLsn(), which also writes the LSN into the page header. recLsn feeds getDirtyPageTable() for checkpoints (added in 7b7c4ce). COMMIT flushes only the log, not data pages (TxnManager.commit).",
        "alternatives": [
            {
                "option": "Force data pages at commit / no-steal (the opposite policy)",
                "whyNot": "The repository never discusses this. The IBufferPool and ILogManager contracts written in commit 93f9d9b specify the opposite: 'Undo rule (steal): log record flushed BEFORE dirty page written' and 'Redo rule (no-force): COMMIT log record flushed; data pages need not be'. No reason for choosing that policy is written down."
            }
        ],
        "consequences": "A test ('enforces WAL rule on eviction') sets pageLsn 42 on a dirty page, evicts it, and asserts the log manager was flushed to 42. But the guarantee is only as good as its callers. fetchPage resets frame.pageLsn to INVALID_LSN when it loads a page, and a frame whose pageLsn was never set gets no log flush. HeapFile only logs and calls setPageLsn when it's given an ExecContext. Going by the code, index pages are outside this protocol: the B+ tree code (src/index) has no log manager or setPageLsn calls, and recovery replays only INSERT/UPDATE/DELETE records with a heap RID. The crash tests never write a data page before the crash, so they don't exercise this rule.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "8601d59",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/8601d59",
                "note": "BufferPool eviction path contains the 'WAL Rule: flush log up to victim's page LSN before evicting' comment and code."
            },
            {
                "type": "commit",
                "label": "93f9d9b",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/93f9d9b",
                "note": "src/common/interfaces.ts states the steal / no-force WAL rules and the IBufferPool contract."
            },
            {
                "type": "test",
                "label": "BufferPool.test.ts@d075f71",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/d075f71/tests/unit/storage/BufferPool.test.ts",
                "note": "'enforces WAL rule on eviction' asserts lm.flushedLsn === 42 after a dirty page with LSN 42 is evicted."
            }
        ],
        "verification": "Checked by reading BufferPool.ts, HeapFile.ts (insertTuple/deleteTuple with ctx) and TxnManager.ts at HEAD, grepping src/index for log/setPageLsn (nothing found), and running the jest suite (BufferPool tests pass)."
    },
    {
        "id": "minidb-strict-2pl-wait-for-graph-youngest-victim",
        "kind": "decision",
        "project": "MiniDB",
        "projectId": "minidb",
        "title": "When transactions deadlock, abort the youngest",
        "summary": "A background check looks for transactions waiting on each other in a circle. The price of this design is a lock on every row a query scans.",
        "date": "2026-06-15",
        "dateSource": "commit 8622bae",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The engine needed serializable isolation between concurrent transactions, and it had to cope with lock cycles. Locks are taken per RID.",
        "decision": "LockManager keeps a queue per RID with S/X modes and FIFO waiters. All locks are released only in TxnManager.commit/abort, which is what makes it strict 2PL. An S-to-X upgrade goes to the front of the queue, and a second concurrent upgrader on the same RID is rejected right away with 'Deadlock avoided'. DeadlockDetector runs every 100 ms (DEADLOCK_CHECK_INTERVAL_MS). It builds a wait-for graph from the lock table, finds a cycle with a colored DFS, and aborts the transaction with the highest TxnId in the cycle (the youngest).",
        "alternatives": [
            {
                "option": "MVCC",
                "whyNot": "The README's 'Known Limitations' says the system uses strict 2PL instead of MVCC and accepts that readers block writers. Architecture.md gives the benefit as 'simple, deterministic serializability'."
            },
            {
                "option": "Let a second S-to-X upgrader wait like any other request",
                "whyNot": "Two upgraders on the same RID each hold S and wait for the other's S, which is an immediate deadlock. The code fails fast instead, and the test 'rejects concurrent upgrades to prevent deadlock' covers it."
            }
        ],
        "consequences": "Unit tests cover 2- and 3-transaction cycles and assert the youngest is aborted, and an integration test asserts t2 (the younger) is the victim. Reading the code and re-running it turned up three costs. (1) Every scanned row takes a row lock in both Volcano and vectorized scans. The ablation in the record on the vectorized engine missing its 5-10x goal shows that's a large share of scan time. (2) The abort path doesn't undo the victim's writes (TxnManager.abort is a TODO). (3) benchmarks/strict_2pl_concurrency.ts, run directly with npx tsx, exits without printing the deadlock result, because the detector's interval is unref()'d and nothing else keeps the event loop alive. With a keep-alive timer added, it prints 'Cycle detected: 4 -> 3. Aborting TxnId=4' and 'Deadlock resolved!'. Update, 24 Dec 2026: aborting the victim now undoes its writes (pull request #3).",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "8622bae",
                "href": "https://github.com/Ujjwaljain16/MiniDB/commit/8622bae",
                "note": "Adds LockManager, TxnManager, DeadlockDetector and their unit tests (2-txn and 3-txn deadlock, FIFO fairness, upgrade rejection)."
            },
            {
                "type": "test",
                "label": "deadlocks.test.ts@7b7c4ce",
                "href": "https://github.com/Ujjwaljain16/MiniDB/blob/7b7c4ce/MiniDB_Projects/Team_ARIES_Recovery/tests/integration/deadlocks.test.ts",
                "note": "Asserts exactly one of two deadlocked transactions is aborted and that it is the younger; second test asserts the 'Deadlock avoided' error for concurrent upgrades."
            }
        ],
        "verification": "Checked by reading LockManager.ts, DeadlockDetector.ts, TxnManager.ts and the tests, running the jest suite (all concurrency tests pass), and running strict_2pl_concurrency.ts twice as documented (silent exit, exit code 0) and once under a keep-alive wrapper (deadlock resolved, victim TxnId 4)."
    },
    {
        "id": "typeaheadx-rebalance-rerun",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "title": "Adding a cache node moves about 26% of keys, not 75%",
        "summary": "That's why the app uses a hash ring. Three re-runs landed close to the numbers in my README.",
        "date": "2026-06-10",
        "dateSource": "script added in commit 66845c0; my re-run 2026-09-28",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "course",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "When a 4th node is added, how many of 100,000 cache keys change owner under hash(key) % N, and how many under the 500-vnode ring?",
        "method": "scripts/rebalance_experiment.py generates 100,000 unique random keys of the form 'suggestion:<4-10 random lowercase letters>' (unseeded). It maps them with MD5 modulo over 3 then 4 nodes, then with ConsistentHashRing(virtual_nodes=500) over 3 nodes and again after add_node('redis-d'), and counts how many changed owner. The script was run three times. How much of the 4-node ring redis-d owns was computed separately (that part is deterministic). This is a course project.",
        "result": "Three re-runs landed close to what README.md and Project_Report.md say, which is 74.88% of keys moved with modulo and 26.44% with the ring. Modulo moved 74,963 / 74,741 / 74,800 keys (74.96%, 74.74%, 74.80%) and the ring moved 26,391 / 26,626 / 26,200 (26.39%, 26.63%, 26.20%). The values change from run to run because the keys are unseeded, and the repo's figures are within that spread. A later script that re-checks the documented figures (benchmarks/exp_claims.py, committed) reports 26.36% of keys moving when a fourth node is added, against an ideal of 25%. How much the ring moves is about the new node's share of it: redis-d owns 26.27% of the 128-bit space with 500 vnodes (versus the ideal 25%), and the 4-node ownership is 24.54 / 25.18 / 24.01 / 26.27. Earlier versions of the docs had 75.00% and 24.64% at 1000 vnodes (66845c0), then 74.97% and 26.18% at 500 (b116d06). One caveat: the keys are uniformly random with no traffic skew, and no runtime code path ever adds a node.",
        "measured": true,
        "numbers": [
            {
                "label": "Modulo keys moved, 3 re-runs",
                "value": "74.96%, 74.74%, 74.80%",
                "source": "python scripts/rebalance_experiment.py"
            },
            {
                "label": "Ring (500 vnodes) keys moved, 3 re-runs",
                "value": "26.39%, 26.63%, 26.20%",
                "source": "python scripts/rebalance_experiment.py"
            },
            {
                "label": "Repo-stated values",
                "value": "74.88% modulo, 26.44% ring",
                "source": "README.md lines 46-47; Project_Report.md lines 323 (ring only) and 382-383"
            },
            {
                "label": "redis-d ring ownership, 4 nodes, 500 vnodes",
                "value": "26.27%",
                "source": "arc-ownership script over ConsistentHashRing (deterministic; script not in the repo)"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "66845c0",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/66845c0",
                "note": "Adds scripts/rebalance_experiment.py."
            },
            {
                "type": "commit",
                "label": "b116d06",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/commit/b116d06",
                "note": "Docs updated from 1000 to 500 vnodes: 26.18% and 74.97%."
            },
            {
                "type": "benchmark",
                "label": "rebalance_experiment.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/b5d2a764c7e7e853e65f0a3c90fa9967b4a93ff0/scripts/rebalance_experiment.py",
                "note": "Re-runnable without Redis or Postgres."
            },
            {
                "type": "file",
                "label": "benchmarks/results/experiments/claims.json",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/results/experiments/claims.json",
                "note": "keys_moved_adding_4th_node_pct 26.36 and the ring ownership at 150 and 500 virtual nodes"
            }
        ],
        "verification": "Checked by running the script three times (Python 3.11.9) along with my own ownership script, then comparing with README.md, Project_Report.md and the docs at 66845c0 and b116d06."
    },
    {
        "id": "lexis-checkpointed-ingestion",
        "kind": "decision",
        "project": "Lexis AI",
        "title": "A crash shouldn't throw away finished LLM calls",
        "summary": "Each stage saves its progress, so a crash loses at most one small batch of calls instead of the whole run.",
        "date": "2026-06-07",
        "dateSource": "commit e6d4198",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "Team project, 4 people. I wrote most of the ingestion code.",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Ingestion turns an uploaded PDF into a concept graph. It makes one Gemini call per chunk and one per concept pair, on a free tier of about 15 requests per minute (PROJECT_STATUS.md). The first version ran everything in one transaction and only committed at the end (e6d4198^), so any crash or rate-limit failure threw away all the work.",
        "decision": "I rewrote the orchestrator as stages that save their progress. Chunks go in batches of 20 (idempotent on conflict). raw_concepts are stored per source chunk, with a commit every 20 chunk extractions, and a resume skips chunks that are already extracted. Canonical concepts are written once. relationship_candidates are generated once and processed PENDING-first (commit every 50), with an evaluated_pairs table. graph_build_jobs has columns for where a job got to: current_stage, current_offset, retry_count, last_error, next_retry_at. The worker claims jobs with FOR UPDATE SKIP LOCKED and retries a failed job with exponential backoff, up to 3 failures.",
        "alternatives": [
            {
                "option": "Single transaction over the whole pipeline (e6d4198^)",
                "whyNot": "PROJECT_STATUS.md puts it as 'no recovery on crash'. One failure loses every LLM call already paid for."
            }
        ],
        "consequences": "A crash now loses at most one uncommitted batch, not the whole run. That's up to 19 chunk extractions or 49 pair evaluations, plus chunks that produced no concepts, which leave no checkpoint row. Canonicalisation still commits once at the end, so PROJECT_STATUS.md's 'zero LLM re-calls' is slightly generous. Retry delays are 60 s and 120 s (the code computes 30*2^n with n starting at 1), not the '30s -> 60s -> 120s' in the docs, and the third failure is permanent. The expensive part didn't get any cheaper. generate_pairs still returns every ordered pair (n(n-1) LLM calls); its docstring mentions heuristic filtering, but the body is a 'mock heuristic'. At the documented ~15 requests/min, 100 concepts would take about 11 hours of relationship calls (arithmetic, not measured). Resuming has no automated test either: tests/test_golden_book.py is a skeleton with its assertions commented out.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "e6d4198",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/commit/e6d4198",
                "note": "Rewrites ingestion_orchestrator.py (770 lines changed) and ingestion_worker.py; adds Alembic migration de54f380a89e_ingestion_batching.py."
            },
            {
                "type": "commit",
                "label": "09244cb",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/commit/09244cb",
                "note": "Parent-side version: generate_pairs over all ordered pairs, commits only at the end of process_job."
            },
            {
                "type": "file",
                "label": "PROJECT_STATUS.md@bade772",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/blob/bade772/PROJECT_STATUS.md",
                "note": "Describes the checkpoint tables, retry policy and the before/after."
            },
            {
                "type": "file",
                "label": "graph_builder.py@bade772",
                "href": "https://github.com/Ujjwaljain16/GenAI-34/blob/bade772/backend/app/services/graph_builder.py",
                "note": "generate_pairs adds (a,b) and (b,a) for every pair of concepts."
            }
        ],
        "verification": "Checked with git show e6d4198^:backend/app/services/ingestion_orchestrator.py, by reading the HEAD orchestrator stages, ingestion_worker.py (_backoff_seconds, mark_for_retry, FOR UPDATE SKIP LOCKED), graph_builder.py and tests/test_golden_book.py, and with git blame line counts. The backend tests were run with a dummy GEMINI_API_KEY: 39 passed."
    },
    {
        "id": "nevupai-k6-write-load-test",
        "kind": "investigation",
        "project": "NevUpAI",
        "title": "My load test said 5 ms because it used one user",
        "summary": "With 100 simulated users at once, the slow requests took about 28 ms, not 5.",
        "date": "2026-04-27",
        "dateSource": "commit 9d73342 (script change and new results.json / docs/k6_report.html)",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "hackathon (single author)",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Does POST /trades meet the p95 < 150 ms target under load, and what does the reported 27.84 ms actually represent?",
        "method": "I ran nevup-backend/k6/trade-write-smoke.js against the local docker-compose stack twice. Run 1 (report at 9c441bb) used constant-arrival-rate at 200/s for 60 s, with one fixed user, preAllocatedVUs 100 and maxVUs 500. Run 2 (9d73342) used constant-vus 100 for 60 s, where each VU is a distinct user/session with its own JWT and sleeps between iterations with sleep(0.5) (target 200 req/s). Each request writes a new random tradeId, half open and half closed. The thresholds were p(95)<150 and failure rate <1%. These numbers are from the original runs. I haven't repeated them.",
        "result": "Run 1 only hit the target on paper: responses were so fast that k6 needed at most 1 VU, so it never tested concurrency (p95 5.38 ms). I changed the script to 100 concurrent virtual users, and the second run gave p95 27.84 ms, avg 18.16 ms, median 6.41 ms, 0% failed and 11,787/11,787 checks passing. It actually reached 188.86 req/s, not the '~200 requests/sec' the README states. Both runs also have one ~16.3 s maximum latency that neither the README nor DECISIONS.md explains. Other caveats: this covers the write path only, on one machine, with a closed-loop model and 0.5 s think time, and it's 11,787 requests over 62.4 s.",
        "measured": true,
        "numbers": [
            {
                "label": "Run 2 http_req_duration p(95)",
                "value": "27.84221919999998 ms",
                "source": "nevup-backend/results.json"
            },
            {
                "label": "Run 2 avg / median / p90 / max",
                "value": "18.156 / 6.415 / 15.462 / 16308.302 ms",
                "source": "nevup-backend/results.json"
            },
            {
                "label": "Run 2 requests, rate, failures",
                "value": "11787 requests, 188.86/s, http_req_failed 0 of 11787",
                "source": "nevup-backend/results.json"
            },
            {
                "label": "Run 2 duration / VUs",
                "value": "62,411 ms test run; vus_max 100",
                "source": "nevup-backend/results.json (state.testRunDurationMs)"
            },
            {
                "label": "Run 1 p95 / avg / max, VUs",
                "value": "5.38 / 6.82 / 16266.52 ms; VUs min 0 max 1; 12,001 requests at 194.66/s",
                "source": "docs/k6_report.html@9c441bb"
            },
            {
                "label": "README claim",
                "value": "'Sustained ~200 requests/sec', p95 27.84 ms",
                "source": "nevup-backend/README.md@7d225fa"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "9d73342",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/commit/9d73342",
                "note": "Switches executor from constant-arrival-rate (one user) to 100 constant VUs with per-VU users and a 0.5 s sleep; adds the second report."
            },
            {
                "type": "commit",
                "label": "7d225fa",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/commit/7d225fa",
                "note": "README updated to 27ms p95 / ~200 req/s."
            },
            {
                "type": "benchmark",
                "label": "results.json@3d3b274",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/blob/3d3b274/nevup-backend/results.json",
                "note": "k6 handleSummary output for run 2."
            },
            {
                "type": "benchmark",
                "label": "k6_report.html@9c441bb",
                "href": "https://github.com/Ujjwaljain16/NevUpAI/blob/9c441bb/docs/k6_report.html",
                "note": "HTML report for run 1 (Virtual Users min 0 max 1)."
            }
        ],
        "verification": "Checked by parsing results.json with python (values above), extracting the text of both HTML reports from git, and diffing the k6 script across 9c441bb and 9d73342. Not re-run (no k6, Docker daemon down)."
    },
    {
        "id": "sse-sharedworker-multiplexing",
        "kind": "decision",
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "title": "One live connection shared by every tab",
        "summary": "Every tab used to open its own connection. Now three tabs on the same URL and token use one.",
        "date": "2026-03-07",
        "dateSource": "commit f899859 (06:47, one of many per-file commits made within two minutes on 2026-03-07, so the true writing date is unknown but between 2026-02-10 and 2026-03-07); the earlier per-tab hook is 7ddaced (2026-02-10)",
        "provenance": "reconstructed",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "My first version (7ddaced, 2026-02-10) opened one EventSource per browser tab inside useEventStream, so watching the same endpoint in several tabs opened several upstream connections. README.md section 9 (added in 76046c7, a few hours after the worker) puts the concern as 'establishing 5 separate SSE connections drains server resources'.",
        "decision": "src/workers/sharedSSEWorker.ts now owns the EventSource, with connections keyed by `${url}::${token}`. Each tab is a MessagePort. The worker broadcasts events to all ports and keeps the last 50 events (MAX_BUFFER), which it sends to late joiners as a 'catchup' message. It closes a connection 60 s after its last port leaves (zombie timer). Pings from any tab refresh one lastPing time per connection, and a 30 s sweep closes connections whose tabs stopped pinging. useSharedStream.ts is documented as a 'drop-in replacement' for useEventStream, and falls back to the per-tab hook if SharedWorker is unavailable or the worker fails.",
        "alternatives": [
            {
                "option": "One EventSource per tab (useEventStream, the original design)",
                "whyNot": "I kept this only as the fallback path. It multiplies upstream connections by the number of tabs, which is the reason README section 9 gives for the change."
            }
        ],
        "consequences": "Measured end to end, three tabs on the same url and token produce one upstream request, and a different token produces a second (see investigation sse-sharedworker-one-upstream-connection). The catch-up buffer is only 50 events, and the connection key includes the token in clear text. Reconnect logic still lives in the React hook (3 attempts, delay 2000 ms x attempt number), not in the worker. That contradicts docs/technical/architecture.md, which says the worker handles 'Exponential Backoff reconnects'. The existing e2e test e2e/multiStream.spec.ts checks filter isolation between tabs but doesn't count upstream connections.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "7ddaced",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/7ddaced",
                "note": "Original per-tab useEventStream with its own EventSource (2026-02-10)."
            },
            {
                "type": "commit",
                "label": "f899859",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/f899859",
                "note": "Adds src/workers/sharedSSEWorker.ts (connections Map, MAX_BUFFER=50, ZOMBIE_TIMEOUT_MS=60000, catchup message)."
            },
            {
                "type": "file",
                "label": "useSharedStream.ts@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/src/hooks/useSharedStream.ts",
                "note": "Header comment: drop-in replacement, falls back to useEventStream when SharedWorker is unsupported."
            },
            {
                "type": "doc",
                "label": "README.md@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/README.md",
                "note": "States the motivation."
            },
            {
                "type": "test",
                "label": "sharedSSEWorker.test.ts@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/src/workers/__tests__/sharedSSEWorker.test.ts",
                "note": "Six tests including zombie cleanup and 'should not duplicate events during reconnect storm'; all pass when run."
            }
        ],
        "verification": "Checked by reading sharedSSEWorker.ts, useSharedStream.ts and README section 9, going through the git history of both files, running vitest (22 files, 103 passed, 1 skipped), and running the multi-tab measurement described in sse-sharedworker-one-upstream-connection."
    },
    {
        "id": "sse-vite-middleware-to-express-proxy",
        "kind": "decision",
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "title": "Move the proxy out of the dev server so it can deploy",
        "summary": "It worked, but left me with two proxies that behaved differently. The October rewrite gave them one shared core.",
        "date": "2026-03-07",
        "dateSource": "commits c503d1a (removes the Vite plugin, adds proxy '/api' to :3000) and 3b6deed (adds Express server.js), 18:21-18:22",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "To connect to third-party SSE endpoints, the browser needs a relay that isn't blocked by CORS. On 2026-02-10 (a0c9c33 / 0c9d824) I had two: a plugin inside vite.config.ts, and a plain-http server.js on port 3001 (removed in 4a47828 on 2026-03-07). b9abae6 (06:46, 2026-03-07) was still growing the Vite middleware, so that it also served the mock-session endpoints. The project had a vercel.json from its first commit, and that same evening's commits (a43c2a7, 25d610d, a25fbda) were Vercel deployment work. A dev-server plugin doesn't exist on Vercel.",
        "decision": "c503d1a deletes the plugin from vite.config.ts and sets up a Vite proxy from '/api' to the backend. 3b6deed adds a new Express server.js: helmet, cors, compression, express-rate-limit at 100 requests / 15 min on /api, a DNS-based private-IP check, mock session endpoints, and static serving of dist/. It also adds api/sse/*.js Vercel functions with the same proxy logic. Vite now only forwards /api/* to the backend.",
        "alternatives": [
            {
                "option": "Keep the Vite middleware plugin (the state up to b9abae6)",
                "whyNot": "No reason is stated. The likely one, inferred from the same-day commits a43c2a7 ('persistent mock server via vercel kv'), 25d610d ('vercel config') and a25fbda ('optimize for vercel streaming'), is that a dev-server plugin can't serve a deployed site."
            },
            {
                "option": "Standalone plain-http server.js from the February version (removed in 4a47828)",
                "whyNot": "The Express version replaced it, and no reason was recorded."
            }
        ],
        "consequences": "That left the proxy in two implementations, server.js and api/sse/index.js, until the October rewrite gave them one shared core. They used different ticket schemes, and server.js applied its origin and private-address checks only in production mode. Local development broke first: c4810f4 and bb1b61d ('solve ECONNREFUSED') changed the Vite target to http://127.0.0.1:3000 and bound Express to 127.0.0.1. The Vite proxy target is hard-coded to port 3000, and every EventSource, including URLs on localhost:4000, goes through /api/sse (obtainSSEProxyTicket has no local-port exemption, unlike buildSSEProxyUrl). In one run where an unrelated process held port 3000, all 16 runnable e2e tests failed at 'Connected'; with server.js on the target port they passed. src/tests/proxy.test.ts is titled 'Vite Proxy & Architecture Simulation' but exercises a mock http server, not the proxy, and comments in sseProxyUrl.ts still call it the Vite proxy.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "b9abae6",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/b9abae6",
                "note": "Vite plugin still implements /api/sse and /api/mock/* (06:46, 2026-03-07)."
            },
            {
                "type": "commit",
                "label": "c503d1a",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/c503d1a",
                "note": "Removes sseProxyPlugin from vite.config.ts; adds proxy '/api' -> :3000."
            },
            {
                "type": "commit",
                "label": "3b6deed",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/3b6deed",
                "note": "Adds Express server.js and api/sse/{index,ticket,_ticket}.js."
            },
            {
                "type": "commit",
                "label": "c4810f4",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/c4810f4",
                "note": "Vite target localhost:3000 -> 127.0.0.1:3000 (ECONNREFUSED fix); bb1b61d does the same for the Express bind."
            },
            {
                "type": "commit",
                "label": "0c9d824",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/0c9d824",
                "note": "February version: server.js and Vite plugin both present (a0c9c33 has the plugin in vite.config.ts)."
            }
        ],
        "verification": "Checked by reading vite.config.ts at 45f7a64, b9abae6, c503d1a and HEAD, and server.js and api/sse/index.js at HEAD, then running playwright with Vite + server.js on :3055 (16 passed) and with the proxy pointing at a foreign process on :3000 (16 failed)."
    },
    {
        "id": "sse-sharedworker-one-upstream-connection",
        "kind": "investigation",
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "title": "Three tabs on the same URL share one upstream connection through the SharedWorker",
        "summary": "I counted connections at the server. A tab with a different token gets its own.",
        "date": "2026-03-07",
        "dateSource": "commit f899859 (code under test); measurement re-run 2026-09-28 on HEAD 0e8c14b",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "When several tabs in the same browser context connect to the same URL, does the app open just one upstream SSE request? And does a different token get its own?",
        "method": "A counting SSE server on 127.0.0.1:4100 recorded total and currently open requests. The app ran in Chromium 145.0.7632.6 driven by Playwright 1.58.2, with Vite serving the UI on :3001, the repository's server.js as the /api backend, and all tabs in one browser context. Tabs were opened one at a time. Each one filled in the URL and pressed connect, and the server counters were read 1.5 s later. The repository's own e2e suite doesn't measure this. The measurement was made on 2026-09-28 against commit 0e8c14b, and the code under test dates from f899859.",
        "result": "Three tabs on the same URL used one upstream request, and a different token opened a second one. Counting total / open upstream requests, 1 tab gave 1 / 1, 2 tabs on the same URL were still 1 / 1, and so were 3 tabs, with each of the three showing 9 event rows. A fourth tab with the same URL and a different token made it 2 total / 2 open. After the browser closed it was 2 total / 0 open, so the counting server saw both connections close. So multiplexing works through the full path browser -> Vite -> Express -> upstream, and the key includes the token.",
        "measured": true,
        "numbers": [
            {
                "label": "upstream requests with 1, 2 and 3 tabs on the same url+token",
                "value": "1, 1, 1 (open connections 1, 1, 1)",
                "source": "Measurement run, 2026-09-28 (probe script not published)"
            },
            {
                "label": "upstream requests after a 4th tab with a different token",
                "value": "2 total, 2 open",
                "source": "Same run"
            },
            {
                "label": "open upstream connections after browser closed",
                "value": "0",
                "source": "Same run"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "f899859",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/f899859",
                "note": "sharedSSEWorker.ts keyed by makeKey(url, token)."
            },
            {
                "type": "test",
                "label": "multiStream.spec.ts@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/e2e/multiStream.spec.ts",
                "note": "Existing test asserts only per-tab filter isolation."
            }
        ],
        "verification": "Checked by running the script against HEAD, with the servers started from that same session. Only those PIDs were stopped afterwards."
    },
    {
        "id": "sse-interceptor-sandbox-timeout-vs-isolation",
        "kind": "investigation",
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "title": "My sandbox stops infinite loops but not malicious code",
        "summary": "A runaway loop is killed after about 100 ms. But code that wants to get around the wrapper can, so it only guards against accidents.",
        "date": "2026-03-07",
        "dateSource": "commit 61d2488 (code under test); measurement run 2026-09-28",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Does terminating a worker really stop a synchronous infinite loop within the 100 ms budget, and does the wrapper that shadows globals prevent network access?",
        "method": "The repository's own tests can't answer this: setup.ts replaces Worker with a MockWorker whose terminate() does nothing, the loop test is it.skip and the e2e test is test.skip. So the wrapper from interceptorWorker.ts (same list of shadowed names) was copied into a Blob Worker and run inside the app page in Chromium 145.0.7632.6, using the same setTimeout + terminate() logic as the pool. Six interceptor bodies went through it. The loop cases were repeated in Node 22.19 worker_threads, along with a main-thread Promise.race as a control. This is a replica of the wrapper, not the built app bundle.",
        "result": "The kill works, but the wrapper only guards against accidents, so untrusted interceptor code shouldn't be treated as contained. In Chromium, `while(true){}` was killed at about 105-107 ms, and a normal interceptor returned in about 3.5-4 ms including worker creation. Calling fetch directly failed because the name is shadowed. But other ways of reaching the same global APIs from inside the wrapper still worked, so shadowing by name doesn't isolate anything. In Node, the loop was killed in 103-115 ms across runs and a memory-abuse loop in 109-115 ms. The control, a main-thread Promise.race against a 1500 ms synchronous loop, resolved 'done' after 1500 ms. That confirms the header comment that Promise.race can't interrupt synchronous code.",
        "measured": true,
        "numbers": [
            {
                "label": "sync infinite loop, Chromium 145, 100 ms timer + terminate()",
                "value": "killed at about 105-107 ms",
                "source": "Measurement runs, 2026-09-28 (replica of the wrapper; probe script not published)"
            },
            {
                "label": "normal interceptor round trip incl. worker creation, Chromium",
                "value": "about 3.5-4 ms",
                "source": "Same runs"
            },
            {
                "label": "sync loop / memory-abuse loop killed, Node 22.19 worker_threads",
                "value": "103-115 ms / 109-115 ms across runs",
                "source": "Same runs"
            },
            {
                "label": "main-thread Promise.race against 1500 ms sync loop",
                "value": "resolved 'done' after 1500 ms",
                "source": "Same runs"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "61d2488",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/61d2488",
                "note": "Design and header comment claiming fetch is shadowed and terminate() kills loops."
            },
            {
                "type": "file",
                "label": "setup.ts@0e8c14b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/0e8c14b/src/test/setup.ts",
                "note": "MockWorker with empty terminate()."
            }
        ],
        "verification": "Checked by running the replica in Chromium and in Node on 2026-09-28. The shadow list matches interceptorWorker.ts, but the built app bundle wasn't tested."
    },
    {
        "id": "vitest-mergetests-breadth-tests-rejected",
        "kind": "decision",
        "project": "Vitest",
        "title": "Vitest: I wrote lots of tests, but not the right ones",
        "summary": "The maintainer's review said they documented the wrong behaviour and missed what makes mergeTests different from extend().",
        "date": "2026-02-22",
        "dateSource": "PR #9662 (open): maintainer review comments of 2026-02-21 and 2026-02-22 on commits 1ad69af, bd0261a and f3a083c; last maintainer review 2026-02-22T15:31Z.",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "After the first review (2026-02-15) I pushed 25 more commits over about three weeks, and the PR grew to +1869 lines. That was 1,260 in test/cli/test/merge-tests.test.ts, 318 in test/core/test/merge-tests.test.ts and 57 in a type test, against 166 added lines of runtime source. At the version the maintainer last reviewed (f3a083c), the two runtime test files held about 1,327 lines. I rewrote both on 2026-03-09 and 03-10, and they've had no maintainer response. The pull request was never merged, and the seven CHANGES_REQUESTED reviews were never resolved. A bot closed it automatically on 2026-10-05 under the project's new policy of accepting pull requests only from maintainers and approved contributors. The bot's comment says that isn't a judgement of the work and that a maintainer can reopen it.",
        "decision": "Going by the review record, I tested the feature mainly through volume and variety of scenarios instead of starting from the cases where mergeTests could differ from repeated extend(). My 2026-03-10 PR comment lists merge semantics, nested merges, overrides, dependency graphs, diamond inheritance, type inference, validation errors, scaling, lifecycle ordering, worker/file/test scopes, circular dependency detection, self-merge and 50+ fixture stress tests. That description of my approach is the maintainer's; I never stated it as a choice.",
        "alternatives": [
            {
                "option": "Targeted cases the maintainer listed on 2026-02-21",
                "whyNot": "I partly adopted these after his last review, and he hasn't reviewed the result. He had asked what happens when both tests define the same fixture, when fixtures depend on merged ones, when the same fixture has different types, and when it has a different scope or other settings. The head adds a scope and auto conflict check in mergeTests, plus tests for a conflicting scope, same-name fixtures with different types, and cross-merge dependencies."
            },
            {
                "option": "Assert with toMatchInlineSnapshot instead of toContain",
                "whyNot": "The maintainer said AGENTS.md forbids toContain for these tests because it hides stack traces and full output, and that since tests is an array, the whole array should be asserted. The head converted many assertions but still has 15 toContain lines in the CLI test file."
            }
        ],
        "consequences": "The maintainer found real problems with the tests (2026-02-21 and 02-22), and the final review says they document wrong behaviour. The findings: (a) tests used toContain against output, which AGENTS.md forbids (15 toContain lines are still in the CLI test file at the head, next to 71 inline-snapshot assertions in the PR); (b) three comments on suite.ts say \"This is not tested\" about implementation branches; (c) \"most of the current tests are basically the same test with different values\", and only one used dependencies; (d) a test that \"will always pass\"; (e) a scope-mismatch test failed inside it.extend, not in mergeTests, which had no validation of its own; (f) a suspected `never` type to be checked with expectTypeOf. On 2026-03-10 I apologised, added scope and auto conflict checks and rewrote both test files. No maintainer reply follows. The thread supports one takeaway: the tests mostly exercised paths extend() already covers, while same-name fixtures across two tests went untested until the maintainer named them.",
        "status": "partial",
        "evidence": [
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#discussion_r2836501661",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#discussion_r2836501661",
                "note": "Maintainer: tests are the same test with different values, no dependency coverage; lists the cases that would catch bugs."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#discussion_r2838110285",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#discussion_r2838110285",
                "note": "Maintainer: a test that always passes."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#discussion_r2838119482",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#discussion_r2838119482",
                "note": "Maintainer: a scope test that fails in extend, not in mergeTests."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#discussion_r2836452177",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#discussion_r2836452177",
                "note": "Maintainer: AGENTS.md forbids toContain in test files."
            },
            {
                "type": "commit",
                "label": "30ddf39",
                "href": "https://github.com/vitest-dev/vitest/commit/30ddf39",
                "note": "Last commit of the PR, 2026-03-10, 'test(merge-tests): finalize structural and integration test suites with purity guards'."
            },
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9662#pullrequestreview-3838102156",
                "href": "https://github.com/vitest-dev/vitest/pull/9662#pullrequestreview-3838102156",
                "note": "Maintainer review of 2026-02-22 on f3a083c: says my tests documented the wrong behaviour."
            }
        ],
        "verification": "Checked by reading all 23 inline review comments (author, path, line, commit) and the review states through gh api, reading the diff to compute per-file line counts (gh pr view 9662 --json files), and counting the source additions in fixture.ts, index.ts, suite.ts and public/index.ts (68 + 1 + 96 + 1 = 166). The tests weren't run."
    },
    {
        "id": "spentsmart-apk-size-across-releases",
        "kind": "investigation",
        "project": "SpentSmart",
        "projectId": "spentsmart",
        "title": "I claimed a smaller app, but the release got 9% bigger",
        "summary": "The docs said the app shrank from 45 MB to 15 MB. The files I actually released grew.",
        "date": "2026-02-08",
        "dateSource": "GitHub release v2.01 published 2026-02-08T00:39:38Z (v2.0.0 2026-02-07T23:04:59Z, v1.0.0 2026-01-03T12:57:12Z)",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "docs/CODEBASE_ANALYSIS.md says a bundle went from 45MB to about 15MB (it calls that a 60% reduction) after victory-native/Skia and react-native-chart-kit were replaced by a custom SVG chart. Do the release APKs that shipped show any reduction?",
        "method": "The asset sizes of the three GitHub releases were read with `gh api repos/Ujjwaljain16/SpentSmart/releases`. The release tags were fetched too (they point at the pre-rewrite commit lineage), and package.json was diffed at v1.0.0, v2.0.0 and v2.01. Every commit's package.json and the lockfiles were searched for victory-native and react-native-skia. The APKs weren't downloaded or unpacked.",
        "result": "There's no visible reduction: the v2.0.0 and v2.01 APKs are about 9.3% larger than v1.0.0. It's a rough comparison. The docs say 'bundle' and the assets are APKs, v2 adds expo-notifications and expo-updates, and the v1 asset has an EAS-style file name while the v2 names differ. The explanation in the docs doesn't match the history either. victory-native and Skia are never in package.json. They only appear in pnpm-lock.yaml (added in cc86919, removed in be95873, both 2026-01-03, and still in the lockfile at the v1.0.0 tag). react-native-chart-kit is still in package.json at every tag, and only the pie chart component that used it was deleted. Nothing in the repository measures 45MB or 15MB, and going from 45 to 15 would be a 67% reduction, not the 60% stated.",
        "measured": true,
        "numbers": [
            {
                "label": "v1.0.0 APK (application-58841ca1-3e46-4f4f-a829-e8d81073b361.apk)",
                "value": "115,963,061 bytes",
                "source": "gh api repos/Ujjwaljain16/SpentSmart/releases (asset size)"
            },
            {
                "label": "v2.0.0 APK (SpentSmartV2.apk)",
                "value": "126,787,065 bytes (+9.33% vs v1.0.0)",
                "source": "same"
            },
            {
                "label": "v2.01 APK (SpentSmartV2.01Release.apk)",
                "value": "126,765,689 bytes (+9.32% vs v1.0.0)",
                "source": "same"
            },
            {
                "label": "Documented before/after",
                "value": "45MB -> ~15MB, '60% bundle size reduction'",
                "source": "docs/CODEBASE_ANALYSIS.md@e3c438b and HEAD"
            },
            {
                "label": "Commits where victory-native or react-native-skia appear in package.json",
                "value": "0",
                "source": "git log --all -S<name> -- package.json"
            },
            {
                "label": "Commits that add / remove them in pnpm-lock.yaml",
                "value": "added in cc86919, removed in be95873 (both 2026-01-03); still present in the lockfile at the v1.0.0 tag",
                "source": "git log --all -S victory -- pnpm-lock.yaml"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "e587e54",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/e587e54",
                "note": "The v1.0.0 tag commit: package.json has react-native-chart-kit, expo-dev-client and no victory/skia."
            },
            {
                "type": "commit",
                "label": "3c5546a",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/3c5546a",
                "note": "The v2.0.0 tag commit: package.json adds expo-notifications and expo-updates and still has react-native-chart-kit."
            },
            {
                "type": "commit",
                "label": "e3c438b",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/e3c438b",
                "note": "First commit containing the 45MB / 15MB / 60% text in docs/CODEBASE_ANALYSIS.md (the twin e587e54 on the tag lineage has the same text)."
            },
            {
                "type": "commit",
                "label": "cc86919",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/cc86919",
                "note": "Adds pnpm-lock.yaml entries for victory-native 41.20.2 and @shopify/react-native-skia 2.4.14 although package.json does not list them."
            },
            {
                "type": "commit",
                "label": "be95873",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/be95873",
                "note": "Removes the victory-native and react-native-skia entries from pnpm-lock.yaml."
            },
            {
                "type": "release",
                "label": "GitHub releases",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/releases",
                "note": "Asset names and sizes for v1.0.0, v2.0.0 and v2.01."
            }
        ],
        "verification": "Checked by running the gh api query (sizes above), `git fetch origin 'refs/tags/*:refs/tags/*'` and `git show <tag>:package.json`, plus a python check that node_modules/react-native-chart-kit in package-lock.json has dependencies lodash, paths-js and point-in-polygon."
    },
    {
        "id": "ab-argument-level-regex-dlp",
        "kind": "decision",
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "title": "Set rules on tool arguments, not just tool names",
        "summary": "It stops the strings I wrote rules for, but a change in letter case or spacing gets past. Proper path and URL rules came later.",
        "date": "2026-02-07",
        "dateSource": "commit ed26678 (GranularAccessPolicy); design text in commit 8136b6f (ROADMAP_V3.md)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "hackathon",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "ROADMAP_V3.md (8136b6f, 17:39; removed later the same day in 03de458) states the problem: 'AllowedTools: [\"read_file\"] is too broad. It allows reading /etc/passwd just as easily as /tmp/log.txt.' It calls the fix 'the showstopper feature' for the demo. I had it implemented about 12 minutes later (ed26678, 17:52).",
        "decision": "I added GranularRuleSchema (zod) and GranularAccessPolicy. Each tool gets a list of rules with deny_if.arguments and allow_if.arguments, and each of those maps an argument name to a regular expression string. If deny_if matches, or allow_if doesn't, the policy returns the rule's action (block by default; the sample config uses kill for secrets). Matching is String(value) against `new RegExp(pattern)` with no flags, evaluated on every call.",
        "alternatives": [
            {
                "option": "Tool-name allowlist only (AllowedToolsPolicy)",
                "whyNot": "The roadmap calls it too broad. I kept it alongside the new policy."
            }
        ],
        "consequences": "The policy blocks the strings used in the demo, but not equivalent variations of them. It matches case-sensitive regular expressions against the raw argument text, so different letter case, spacing, path form or recipient domain gets past it. The bundled example configuration is illustrative, not a complete filter. This limitation is known and not fixed. The roadmap's own example pattern, '(?i)DROP TABLE', isn't valid JavaScript regex syntax. A pattern that didn't compile made the policy throw, and the proxy forwarded a call when a policy threw. I changed that in 373adcd (Sep 2026): patterns are compiled and length-checked at startup, and a policy that throws blocks the call. A 'kill' action ends the whole proxy process on the first match.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "8136b6f",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/8136b6f",
                "note": "ROADMAP_V3.md (deleted later the same day in 03de458) with the problem statement and a '(?i)DROP TABLE' example."
            },
            {
                "type": "commit",
                "label": "ed26678",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/ed26678",
                "note": "GranularAccessPolicy.ts and GranularRuleSchema."
            },
            {
                "type": "file",
                "label": "enterprise-config.yml@0fc99c8",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/0fc99c8/examples/enterprise-config.yml",
                "note": "Case-sensitive patterns such as '.*(DROP|DELETE|TRUNCATE|ALTER|UPDATE).*'."
            }
        ],
        "verification": "Checked by running the built proxy (node dist/src/proxy/index.js) against a mock tool server for the demo cases and reading GranularAccessPolicy.ts and interceptor.ts."
    },
    {
        "id": "spentsmart-raw-qr-replay",
        "kind": "decision",
        "project": "SpentSmart",
        "projectId": "spentsmart",
        "title": "Replay a merchant's QR code instead of rebuilding it",
        "summary": "Rebuilding the payment link dropped details the shop had put in its code. The first version of this never worked, and the replay still isn't byte for byte.",
        "date": "2026-01-03",
        "dateSource": "docs/UPI_FIXES_APPLIED.md first committed in 319b189; code in ced0a20 and cfb3c73 (2026-01-03)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The prototype parsed a scanned QR and rebuilt a fresh upi://pay URL with URLSearchParams (pa, pn, am, cu, tn). Merchant QRs carry more than that (mc, mid, tid, tr, sign, orgid, mode, purpose), and some are signed, so rebuilding drops or re-encodes fields. The docs from that time say some PSPs may reject such URLs.",
        "decision": "parseUPIQRCode now keeps the original query parameters, still percent-encoded, in rawParams. buildUPIUrl treats a QR as a true merchant if it has any of mid/tid/tr/orgid/sign, and replays those parameters (joined key=value, with %20 replaced by +). A QR without those signals but with mc, mode=02 or purpose=00 counts as a 'pseudo-merchant' and is rebuilt as a plain P2P URL (pa, pn, am, cu, tn, fresh tr). A QR that isn't upi:// (EMV / Bharat) isn't parsed. The parser comment says UPI apps should handle it raw, but the scanner screen currently shows 'Invalid QR Code' for it.",
        "alternatives": [
            {
                "option": "Rebuild every URL with URLSearchParams (constants/upi-config.ts@4057dde)",
                "whyNot": "docs/PRODUCTION_UPI_GUIDE.md says signed merchant QRs need exact replay 'byte-for-byte' to keep the sign field. docs/UPI_FIXES_APPLIED.md says mixing encoded and plain values causes double encoding. Both docs were deleted in e3c438b."
            },
            {
                "option": "Parse EMV/Bharat QR in the app",
                "whyNot": "docs/PRODUCTION_UPI_GUIDE.md says UPI apps already validate EMV TLV and CRC, so the app should pass the raw QR through. That pass-through isn't implemented, though: the scanner rejects such codes."
            }
        ],
        "consequences": "The first version of this never worked: according to docs/UPI_FIXES_APPLIED.md it never returned rawParams, so every scan fell back to a rebuilt URL. The code still has limits. The parser drops empty-valued parameters and truncates values containing '='. The exact original query string (rawQuery) is never populated, and replacing %20 with + means the replay isn't byte for byte. The Google Pay path builds its own URL without rawParams. docs/PHONEPE_SECURITY_ANALYSIS.md reports PhonePe still declining a payment started from this app with the original URL. Its explanation (PhonePe blocks third-party callers) is the doc's conclusion from manual tests, and nothing in the repo tests it.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "ced0a20",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/ced0a20",
                "note": "services/upi-parser.ts at this commit returns rawParams ('CRITICAL: Actually return rawParams!') and detects non-UPI (Bharat) QRs."
            },
            {
                "type": "commit",
                "label": "4057dde",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/4057dde",
                "note": "Original constants/upi-config.ts builds the URL with URLSearchParams from pa/pn/am/cu/tn only."
            },
            {
                "type": "commit",
                "label": "cfb3c73",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/cfb3c73",
                "note": "constants/upi-config.ts: adds the strongMerchantSignals, isTrueMerchant / isPseudoMerchant branches and the %20 to + replacement in buildUPIUrl (2026-01-03)."
            },
            {
                "type": "file",
                "label": "scanner.tsx@357d2df",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/357d2df/app/scanner.tsx",
                "note": "A null result from parseUPIQRCode (including EMV / Bharat QR) shows the 'Invalid QR Code' alert."
            }
        ],
        "verification": "Checked by reading constants/upi-config.ts at 4057dde and HEAD, services/upi-parser.ts at ced0a20 and HEAD, and the two docs at 319b189."
    },
    {
        "id": "spentsmart-native-upi-module",
        "kind": "decision",
        "project": "SpentSmart",
        "projectId": "spentsmart",
        "title": "A small Kotlin module to find UPI apps on Android 11+",
        "summary": "Android 11 hides other apps unless you list them. The list is built in, so supporting a new UPI app needs an app update.",
        "date": "2026-01-02",
        "dateSource": "commit 815e2a9 (main lineage; same change is 32b17d2 on the v1.0.0/v2.0.0/v2.01 tag lineage)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The prototype opened UPI apps with expo-linking: Linking.canOpenURL on a gpay:// URL, then on upi://pay. On Android 11+, package-visibility rules make canOpenURL and app discovery unreliable unless the app declares <queries>. Expo Go can't help here, because it can't load a custom native module or change the merged manifest.",
        "decision": "I built a local Expo module (modules/upi-intent, Kotlin) that declares <queries> for the upi scheme plus 14 explicit UPI package names (815e2a9). The first Kotlin version (b89e812) exposes getUPIApps (a PackageManager query), launchAppByPackage and launchUPI (system chooser). launchUpiDirect, shareTo and shareBase64 (FileProvider, added through a config plugin) came on 2026-02-08 (f2f4e94). services/upi-app-launcher.ts uses the module in two chains. App discovery tries native getUPIApps, then falls back to probing schemes with Linking.canOpenURL. The chooser tries native launchUPI, then expo-intent-launcher, then Linking. So the app still runs in Expo Go, just with reduced behaviour.",
        "alternatives": [
            {
                "option": "expo-linking canOpenURL + gpay:// then upi://pay (the original prototype, services/upi-launcher.ts@4057dde)",
                "whyNot": "The manifest comment calls explicit package visibility 'the most reliable way to fix \"App not installed\" errors on Android 11+'. A code comment in upi-app-launcher.ts says that without <queries>, canOpenURL on Android 11+ 'often returns false OR true mistakenly'. Probing schemes also can't list the installed UPI apps or target a package, so it's only kept as a fallback."
            },
            {
                "option": "expo-intent-launcher only (kept as a fallback tier)",
                "whyNot": "The repo doesn't say why. The inferred reason is that it can start an intent but has no PackageManager query to list installed UPI apps, and sharing the QR image needs a FileProvider and native code."
            }
        ],
        "consequences": "The module needs a development build (QRPaymentGenerator.tsx logs 'UpiIntent native module not available (Expo Go)'). The package list is hard-coded in the manifest, so supporting a new UPI app needs an app update. The iOS side of the module is the unmodified Expo template (a 'hello' function), so this is Android-only. docs/CODEBASE_ANALYSIS.md claims a '100% success rate' for the native path, but nothing in the repo measures that. docs/PHONEPE_SECURITY_ANALYSIS.md (removed later in e3c438b) recorded PhonePe declining a payment started from this app even though the original QR URL was passed unchanged.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "815e2a9",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/815e2a9",
                "note": "Adds the <queries> manifest with the upi scheme and 14 package names, with the Android 11+ comment."
            },
            {
                "type": "commit",
                "label": "c5a0bcd",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/c5a0bcd",
                "note": "Adds services/upi-app-launcher.ts: native getUPIApps discovery with a Linking.canOpenURL fallback, and a chooser fallback of native launchUPI, then expo-intent-launcher, then Linking."
            },
            {
                "type": "commit",
                "label": "4057dde",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/4057dde",
                "note": "My first prototype (tag lineage) that used Linking.canOpenURL, i.e. the approach that was replaced."
            },
            {
                "type": "file",
                "label": "UpiIntentModule.kt@357d2df",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/357d2df/modules/upi-intent/android/src/main/java/expo/modules/upiintent/UpiIntentModule.kt",
                "note": "AsyncFunctions launchAppByPackage, shareTo, shareBase64, launchUpiDirect, getUPIApps."
            },
            {
                "type": "file",
                "label": "QRPaymentGenerator.tsx@357d2df",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/357d2df/components/payment/QRPaymentGenerator.tsx",
                "note": "Comments 'This will fail in Expo Go' / 'requires dev build' show why the fallbacks exist."
            },
            {
                "type": "commit",
                "label": "b89e812",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/b89e812",
                "note": "First version of UpiIntentModule.kt: launchAppByPackage, getUPIApps and launchUPI."
            },
            {
                "type": "commit",
                "label": "f2f4e94",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/f2f4e94",
                "note": "Adds launchUpiDirect, shareTo, shareBase64 and the FileProvider config plugin (app.plugin.js)."
            }
        ],
        "verification": "Checked with git show on 815e2a9, c5a0bcd and 4057dde, and by reading UpiIntentModule.kt, app.plugin.js, ios/UpiIntentModule.swift, services/upi-app-launcher.ts and QRPaymentGenerator.tsx at HEAD. git shortlog on the v2.01 tag lineage shows 71 commits: 59 as Ujjwaljain16 and 12 under another author name I used. The manifest comment and the code are the primary evidence."
    },
    {
        "id": "spentsmart-e2e-encrypted-sync",
        "kind": "decision",
        "project": "SpentSmart",
        "projectId": "spentsmart",
        "title": "End-to-end encrypted sync, so the server stores only ciphertext",
        "summary": "The server can't read anything, so insights run on the phone. Lose the recovery key and every signed-in phone, and the synced data is gone.",
        "date": "2026-11-21",
        "dateSource": "commit 3510421 (the accepted decision record, 21 Nov 2026)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Users want their ledger on a second phone, and a backup if they lose the first. But the data is a complete record of someone's spending, so the server shouldn't be able to read it. My v2 plan listed two privacy models for sync, and the choice was confirmed on 21 Nov 2026.",
        "decision": "Every record is encrypted on the phone with XChaCha20-Poly1305 under a per-user data key. That key is wrapped by another key, derived from a recovery key the user writes down, and the server only stores the wrapped key and ciphertext. Merging happens on the phone, field by field, against the last synced copy. If both sides changed the same field, it creates a conflict record. For the server I used Fastify with plain SQL and Postgres row-level security instead of the NestJS and Prisma stack the plan first named.",
        "alternatives": [
            {
                "option": "Standard server-readable sync (the option the plan called the blueprint default)",
                "whyNot": "The plan says it's simpler and allows server-side jobs, but the privacy pitch and policy would have to change. It names keeping 'your data never leaves your phone readable' as the product's point."
            },
            {
                "option": "NestJS and Prisma for the server, as first planned",
                "whyNot": "The decision record says that with end-to-end encryption the API is just six tables of opaque rows and one compare-and-set query, so a smaller stack fits. Row-level security needs hand-written SQL anyway."
            }
        ],
        "consequences": "The server can't compute insights, send digests or answer the assistant, so all of that runs on the phone. If someone loses the recovery key and every signed-in phone, the synced data is gone, and the app says so before sync is turned on. Records keep a key version so a later key rotation can re-encrypt in the background. The scheme hasn't had an external audit, and sync between two real phones hasn't been tested.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "3510421",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/3510421",
                "note": "Adds the decision record, with the keys, what the server sees, the push and pull protocol and the merge table."
            },
            {
                "type": "commit",
                "label": "1e9bd7a",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/1e9bd7a",
                "note": "Adds sync-core: record encryption, the sync contracts and the three-way merge."
            },
            {
                "type": "commit",
                "label": "fe3b740",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/fe3b740",
                "note": "Adds the app's sync engine with merge, conflicts and an automated two-phone test."
            },
            {
                "type": "doc",
                "label": "docs/adr/0001-end-to-end-encrypted-sync.md@bfcad43",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/bfcad43/docs/adr/0001-end-to-end-encrypted-sync.md",
                "note": "The accepted decision record."
            },
            {
                "type": "doc",
                "label": "docs/v2/PLAN.md@bfcad43",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/bfcad43/docs/v2/PLAN.md",
                "note": "Section 7 lists the two privacy models and the decisions confirmed on 21 Nov 2026."
            }
        ],
        "verification": "Checked by reading docs/adr/0001-end-to-end-encrypted-sync.md and docs/v2/PLAN.md section 7 at bfcad43, and confirming with the GitHub API that commits 3510421, 1e9bd7a and fe3b740 exist with those subjects and dates (21 Nov 2026). Not checked: that the app behaves as the record describes on a real phone. The server's health check returned ok on 23 Nov 2026."
    },
    {
        "id": "spentsmart-remove-automatic-logging",
        "kind": "decision",
        "project": "SpentSmart",
        "projectId": "spentsmart",
        "title": "I removed automatic payment logging after testing on a real phone",
        "summary": "Google Pay sends no notification for payments made inside it, and many accounts get no bank SMS. Now a payment you don't type or scan isn't recorded.",
        "date": "2026-11-22",
        "dateSource": "commit 8509e20 (removal) and 508f74f (the reason, written down), 22 Nov 2026",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "The v2 app was meant to log UPI payments automatically. I built a notification listener, an SMS receiver and a upi://pay proxy, and tested them end to end on the emulator.",
        "decision": "I took all three out after a test on a real phone on 22 Nov 2026, and kept the tile and widget. The code is still in git history from f7139d7 onwards in case the idea comes back.",
        "alternatives": [
            {
                "option": "Keep the notification listener and the SMS receiver",
                "whyNot": "The architecture document gives the reasons. Google Pay posts no notification for payments made inside it, many accounts get no bank SMS, and Android 15 and later can hide SMS text from listeners. Play Protect blocks installing apps that declare a listener from a download, and checkouts list only their own set of UPI apps."
            }
        ],
        "consequences": "With automatic capture gone, a payment the user doesn't enter or scan isn't recorded.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "8509e20",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/8509e20",
                "note": "Removes automatic logging and the upi proxy, and keeps the tile and widget."
            },
            {
                "type": "commit",
                "label": "508f74f",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/commit/508f74f",
                "note": "Drops automatic logging from the docs and records why it was removed."
            },
            {
                "type": "doc",
                "label": "docs/ARCHITECTURE.md@bfcad43",
                "href": "https://github.com/Ujjwaljain16/SpentSmart/blob/bfcad43/docs/ARCHITECTURE.md",
                "note": "The section 'Removed: automatic logging' lists the reasons."
            }
        ],
        "verification": "Checked by reading the 'Removed: automatic logging' section of docs/ARCHITECTURE.md at bfcad43, and confirming with the GitHub API that commits 8509e20 and 508f74f exist with those subjects (22 Nov 2026). Not checked: the individual platform claims (Google Pay notifications, Android 15 SMS hiding, Play Protect), which are my findings from the phone test."
    },
    {
        "id": "ecommerce-transactional-outbox",
        "kind": "decision",
        "project": "E-commerce Backend",
        "projectId": "ecommerce-backend",
        "title": "Never lose an event between Postgres and Kafka",
        "summary": "Each event is saved in the same transaction as the order it describes. It can arrive twice, so every service has to cope with repeats.",
        "date": "2026-11-23",
        "dateSource": "commits 199888e (outbox) and dad818e (batched publishing), both 23 Nov 2026",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Checkout is a saga over Kafka: the order, catalog and payment services react to each other's events. If a service writes to Postgres and then publishes to Kafka as two separate steps, a crash in between loses the event. An event can also go out for a change that was rolled back.",
        "decision": "Order and payment write each event to an outbox table in the same transaction as the state change. A relay then publishes the rows and marks them sent, and FOR UPDATE SKIP LOCKED lets several replicas run it. After the first load test I changed the relay to publish up to 500 events in one Kafka write. Consumers now commit offsets in the background, and each service runs one consumer per partition.",
        "alternatives": [
            {
                "option": "Write to Postgres and publish to Kafka separately (dual write)",
                "whyNot": "As the decision record says, this loses events on a crash between the two writes, or publishes events for changes that were rolled back."
            },
            {
                "option": "Keep publishing one event at a time, waiting for each acknowledgement",
                "whyNot": "The first load test created orders at about 230/s but confirmed them at about 85/s, with about 6,000 events waiting in the outbox."
            }
        ],
        "consequences": "Delivery is at least once, so every consumer has to be idempotent: unique keys per order and event, and status updates that only apply to pending orders. A failed batch is retried whole. After the fixes, a 30-second run at about 1,800 requests/s left a backlog that cleared within 12 s. That's one run on one laptop.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "199888e",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/commit/199888e",
                "note": "Adds the Kafka client, event contracts and the transactional outbox."
            },
            {
                "type": "commit",
                "label": "0529ca1",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/commit/0529ca1",
                "note": "The order service records its events in the outbox and guards status transitions."
            },
            {
                "type": "commit",
                "label": "dad818e",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/commit/dad818e",
                "note": "Publishes outbox events in batches so the relay keeps up under load."
            },
            {
                "type": "file",
                "label": "pkg/outbox/outbox.go@59fd0d9",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/blob/59fd0d98e008734926038f42582963a3ac27e570/pkg/outbox/outbox.go",
                "note": "The relay."
            },
            {
                "type": "doc",
                "label": "decisions.md@59fd0d9",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/blob/59fd0d98e008734926038f42582963a3ac27e570/decisions.md",
                "note": "Sections 2 (the outbox) and 13 (throughput of the event pipeline)."
            },
            {
                "type": "pr",
                "label": "#12",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/pull/12",
                "note": "Merged 23 Nov 2026; completes the platform."
            }
        ],
        "verification": "Checked by reading sections 2, 3 and 13 of decisions.md at 59fd0d9, and confirming with the GitHub API that commits 199888e, 0529ca1 and dad818e exist with those subjects (23 Nov 2026), that pkg/outbox/outbox.go exists at 59fd0d9, and that PR #12 merged as 59fd0d9. The load-test figures come from the README table and my notes, one run per configuration. The raw outputs aren't in the repository."
    },
    {
        "id": "ecommerce-server-side-pricing",
        "kind": "decision",
        "project": "E-commerce Backend",
        "projectId": "ecommerce-backend",
        "title": "Anyone could buy anything for 0.01, so I moved pricing server-side",
        "summary": "My first order service trusted the price the client sent. Now the catalog sets it.",
        "date": "2026-11-23",
        "dateSource": "commits 05b818d and 2ccb766, 23 Nov 2026",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": true,
        "context": "My first order service, built in January 2026, stored whatever price and name the client sent with each item.",
        "decision": "CreateOrder now ignores prices and names from the client. When the order reserves stock, catalog returns the authoritative name and unit price, and the order stores those.",
        "alternatives": [
            {
                "option": "Keep trusting the client's price (the original implementation)",
                "whyNot": "The decision record says it let anyone buy anything for 0.01."
            }
        ],
        "consequences": "Every order now depends on catalog answering the reservation, which the checkout saga already needed. A unit test sends a price of 0.01 for an item the catalog prices at 25 and checks that the stored price and total use 25. The end-to-end checkout test asserts catalog prices too.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "05b818d",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/commit/05b818d",
                "note": "Catalog reserves stock per order and returns the authoritative prices."
            },
            {
                "type": "commit",
                "label": "2ccb766",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/commit/2ccb766",
                "note": "Order prices and reserves items through catalog."
            },
            {
                "type": "test",
                "label": "order/saga_test.go@59fd0d9",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/blob/59fd0d98e008734926038f42582963a3ac27e570/order/saga_test.go",
                "note": "TestCreateOrder_UsesCatalogPricesNotClientPrices."
            },
            {
                "type": "doc",
                "label": "decisions.md@59fd0d9",
                "href": "https://github.com/Ujjwaljain16/E-commerce-Backend/blob/59fd0d98e008734926038f42582963a3ac27e570/decisions.md",
                "note": "Section 4, server-side pricing."
            }
        ],
        "verification": "Checked by reading section 4 of decisions.md at 59fd0d9, and confirming with the GitHub API that commits 05b818d and 2ccb766 exist with those subjects (23 Nov 2026) and that order/saga_test.go exists at 59fd0d9. The test's assertions are as I described them; the test wasn't run here."
    },
    {
        "id": "vitest-tsc-help-text-when-no-tsconfig",
        "kind": "investigation",
        "project": "Vitest",
        "title": "Why Vitest printed the whole TypeScript help page as an error",
        "summary": "TypeScript prints its help page when it's run with no config file to find. Vitest passed that on as the error.",
        "date": "2025-12-23",
        "dateSource": "PR #9214 merged 2025-12-23T17:15:53Z (squash commit 7b10ab4)",
        "provenance": "recorded",
        "rationaleSource": "inferred",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "In issue #8981, running 'vitest run --typecheck' in a project with no tsconfig.json printed 'Typecheck Error' followed by the whole tsc help text. What makes tsc print its help, and how should Vitest report it?",
        "method": "The place to look is Typechecker.spawn() in packages/vitest/src/typecheck/typechecker.ts. It passes --noEmit --pretty false --incremental --tsBuildInfoFile <path>, and only appends '-p <tsconfig>' if typecheck.tsconfig is set (same code at v4.0.8 and v4.0.17). Vitest also captured only stdout. My PR adds a check in prepareResults() that throws a descriptive error if the tsc output contains 'The TypeScript Compiler - Version' or 'COMMON COMMANDS', and it captures stderr as well. Review required a different test, so I replaced a mocked unit test with runInlineTests and a fake checker executable that prints tsc's help header. The underlying question was later re-run with the real compiler (see result).",
        "result": "The help text appears when tsc runs without -p and finds no tsconfig in the directory or its parents. The re-run used typescript 5.9.3 (the version in the issue) in an empty directory with no tsconfig in any parent. With the arguments Vitest uses, and no -p, it prints \"tsc: The TypeScript Compiler - Version 5.9.3 ... COMMON COMMANDS\" (141 lines) and exits with code 1. With -p ./nope.json tsc prints TS5058, and with -p to a tsconfig containing {} it prints TS18003. Two contributor statements in the threads don't match this. The issue comment says tsc \"exits with code 0\" (it was 1 here), and the 2025-12-17 review reply says Vitest always calls tsc with -p (the source adds -p only if typecheck.tsconfig is set). The merged test therefore uses a stub checker that prints the help header, which the maintainer liked. Review took four CHANGES_REQUESTED rounds and 20 commits: a stray snapshot file, a fully mocked test rejected under AGENTS.md, then createFile and static imports. The issue proposed checking that the tsconfig exists. The PR detects two marker strings instead, and its text doesn't explain that choice.",
        "measured": true,
        "numbers": [
            {
                "label": "tsc 5.9.3, Vitest arguments, no -p, no tsconfig",
                "value": "prints \"The TypeScript Compiler - Version 5.9.3\" and COMMON COMMANDS (141 lines); exit code 1",
                "source": "Re-run: node node_modules/typescript/bin/tsc --noEmit --pretty false --incremental --tsBuildInfoFile ./x.tsbuildinfo in an empty temp directory"
            },
            {
                "label": "tsc with -p ./nope.json",
                "value": "error TS5058: The specified path does not exist",
                "source": "Same re-run"
            },
            {
                "label": "tsc with -p tsconfig.json containing {}",
                "value": "error TS18003: No inputs were found in config file",
                "source": "Same re-run"
            },
            {
                "label": "PR size",
                "value": "+103 / -2 lines; 20 commits; 3 files",
                "source": "gh pr view 9214 --repo vitest-dev/vitest --json additions,deletions,commits,changedFiles"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "vitest-dev/vitest/pull/9214",
                "href": "https://github.com/vitest-dev/vitest/pull/9214",
                "note": "Merged PR; review thread on the test strategy and the exchange about why an integration test is hard."
            },
            {
                "type": "issue",
                "label": "vitest-dev/vitest/issues/8981",
                "href": "https://github.com/vitest-dev/vitest/issues/8981",
                "note": "Original report with tsc 5.9.3 help output and the reporter's proposal."
            },
            {
                "type": "commit",
                "label": "7b10ab4",
                "href": "https://github.com/vitest-dev/vitest/commit/7b10ab4cd7d23d3c520fd1f6956ce99108f70a04",
                "note": "Squash commit 'fix(typecheck): improve error message when tsc outputs help text (#9214)', author date 2025-12-23; contained in v4.0.17 (published 2026-01-12)."
            },
            {
                "type": "file",
                "label": "typechecker.ts@v4.0.17",
                "href": "https://github.com/vitest-dev/vitest/blob/v4.0.17/packages/vitest/src/typecheck/typechecker.ts",
                "note": "Contains the help-text check (line 130 onward) and the conditional -p argument (lines 314-316)."
            },
            {
                "type": "test",
                "label": "typecheck-error.test.ts",
                "href": "https://github.com/vitest-dev/vitest/blob/HEAD/test/typescript/test/typecheck-error.test.ts",
                "note": "Stub-executable test added by the PR; exists on main."
            }
        ],
        "verification": "Checked by reading the PR, the issue, all inline review comments and the review states with gh, then fetching typechecker.ts at v4.0.8 and v4.0.17 and reading spawn(). typescript@5.9.3 was installed into a temporary directory to run the three tsc invocations listed above. typecheck-error.test.ts and the help-text check were confirmed to exist on main. The Vitest test wasn't run."
    },
    {
        "id": "appwrite-mfa-recovery-code-case-mismatch",
        "kind": "investigation",
        "project": "Appwrite",
        "title": "Appwrite rejected valid recovery codes over one lower-cased word",
        "summary": "The code compared \"recoveryCode\" with a lower-cased copy of itself, so they never matched. My fix shipped in 1.9.0.",
        "date": "2025-12-11",
        "dateSource": "PR #10925 merged 2025-12-11T14:28:06Z (merge commit 35fe622)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "open-source",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "Why did PUT /v1/account/mfa/challenge answer 'Invalid token passed in the request' for valid recovery codes on self-hosted Appwrite 1.8.0 (issue #10740)?",
        "method": "The server log in the issue pointed at app/controllers/api/account.php line 4972, the USER_INVALID_TOKEN throw in the reporter's build. I read the handler and compared the value stored on the challenge with the value it gets checked against. POST /account/mfa/challenge stores 'type' => $factor, and the factor whitelist accepts Type::RECOVERY_CODE unmodified, which is 'recoveryCode' (src/Appwrite/Auth/MFA/Type.php at tag 1.8.0). But the verification handler compared the stored type to \\strtolower(Type::RECOVERY_CODE), i.e. 'recoverycode', both in an inner === check and as a key of a PHP match() expression. match() compares strictly, so the recovery branch could never be taken and the request fell through to default => false. My fix removed both strtolower() calls, and a new E2E test, testMFARecoveryCodeChallenge, exercises the whole path.",
        "result": "The stored type and the type it was compared with differed only in case, which was confirmed by reading the 1.8.0 tag. The E2E test creates recovery codes (201) and a 'recoveryCode' challenge (201), verifies a valid code (200, factors contains 'recoveryCode'), then checks that reusing the code (401) and sending an invalid code (401) are both rejected. The run I pasted in the PR was of an earlier version of the test; the merged one has 12 assertions. The PR doesn't show the test failing before the fix, so that half of the regression claim rests on reading the code. At the maintainer's request, the PR also changed POST /account/mfa/recovery-codes and POST /account/mfa/challenge to return 201 instead of 200. It took four rounds of review, and the first one flagged failing tests. An earlier test version had a ~75-line session fallback that CodeRabbit criticised, and it was replaced by reusing the ordinary session. The fix didn't make 1.8.1 (2025-12-23), whose Challenges/Update.php still has \\strtolower(Type::RECOVERY_CODE), and a user reported the failure on 1.8.1 on 2026-01-01. The first tag with the fix is 1.9.0-rc.1 (2026-03-24), and the first stable release is 1.9.0 (2026-04-01).",
        "measured": true,
        "numbers": [
            {
                "label": "Author-pasted test run (earlier revision of the test)",
                "value": "OK (1 test, 28 assertions), 2274 ms",
                "source": "my PR #10925 comment, 2025-12-10 (not re-run)"
            },
            {
                "label": "Assertions in the merged test",
                "value": "12",
                "source": "gh pr diff 10925, testMFARecoveryCodeChallenge"
            },
            {
                "label": "Change size",
                "value": "+87 / -4 lines, 2 files",
                "source": "gh pr view 10925 --repo appwrite/appwrite --json additions,deletions"
            },
            {
                "label": "Fix contained in 1.8.1",
                "value": "no (compare status: diverged, 801 ahead / 29 behind; Challenges/Update.php at 1.8.1 still uses \\strtolower)",
                "source": "gh api repos/appwrite/appwrite/compare/35fe622...1.8.1 and file at tag 1.8.1"
            },
            {
                "label": "First tag containing the fix",
                "value": "1.9.0-rc.1 (2026-03-24); first stable release 1.9.0 (2026-04-01)",
                "source": "gh api repos/appwrite/appwrite/compare/35fe622...1.9.0-rc.1 (ahead) and .../1.9.0 (ahead)"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "appwrite/appwrite/pull/10925",
                "href": "https://github.com/appwrite/appwrite/pull/10925",
                "note": "Merged PR: description states the root cause, review thread shows the maintainer's requests (reuse session, return 201, run formatter)."
            },
            {
                "type": "issue",
                "label": "appwrite/appwrite/issues/10740",
                "href": "https://github.com/appwrite/appwrite/issues/10740",
                "note": "Bug report with the log line, and my root-cause comment dated 2025-12-06 before any code was written."
            },
            {
                "type": "commit",
                "label": "35fe622",
                "href": "https://github.com/appwrite/appwrite/commit/35fe622548c1dfb0de02ae7847c3e14d5ea0f56c",
                "note": "Merge commit (two parents, committed by the maintainer) on 2025-12-11; subject 'Merge pull request #10925 from Ujjwaljain16/fix-10740-mfa-recovery-code-validation'."
            },
            {
                "type": "file",
                "label": "account.php@1.8.0",
                "href": "https://github.com/appwrite/appwrite/blob/1.8.0/app/controllers/api/account.php",
                "note": "Lines 4945 and 4967 hold the two \\strtolower(Type::RECOVERY_CODE) uses; line 4658 shows the factor whitelist uses the unmodified constant."
            },
            {
                "type": "test",
                "label": "AccountCustomClientTest.php::testMFARecoveryCodeChallenge",
                "href": "https://github.com/appwrite/appwrite/blob/HEAD/tests/e2e/Services/Account/AccountCustomClientTest.php",
                "note": "Regression test added by the PR."
            },
            {
                "type": "file",
                "label": "Challenges/Update.php@1.8.1",
                "href": "https://github.com/appwrite/appwrite/blob/1.8.1/src/Appwrite/Platform/Modules/Account/Http/Account/MFA/Challenges/Update.php",
                "note": "Lines 112 and 134 still use \\strtolower(Type::RECOVERY_CODE): the bug is present in 1.8.1 after the code moved out of account.php."
            },
            {
                "type": "file",
                "label": "Challenges/Update.php@1.9.0-rc.1",
                "href": "https://github.com/appwrite/appwrite/blob/1.9.0-rc.1/src/Appwrite/Platform/Modules/Account/Http/Account/MFA/Challenges/Update.php",
                "note": "Lines 113 and 135 compare against Type::RECOVERY_CODE directly: first tag with the fix (published 2026-03-24)."
            }
        ],
        "verification": "Checked by running gh pr view/diff/comments and gh api for PR 10925 and issue 10740, then downloading app/controllers/api/account.php and Type.php at tag 1.8.0 through the GitHub contents API and reading the challenge-creation and verification handlers. gh api compare was run between 35fe622 and tags 1.8.1 and 1.9.0, and the release dates for 1.8.1 and 1.9.0 were read. The Appwrite E2E suite wasn't run. Commits were confirmed to exist through the GitHub API (repos/appwrite/appwrite/commits/<sha>), not with a local clone, because the repository is large."
    },
    {
        "id": "migratedb-stale-lock-after-kill",
        "kind": "investigation",
        "project": "migrateDB",
        "title": "Kill a migration midway and every later one is blocked",
        "summary": "The lock never expires, even after 30 days. You have to delete it by hand or turn locking off.",
        "date": "2025-12-03",
        "dateSource": "version examined: 1.0.1 (npm publish 2025-12-03); the same lock code is in 1.0.0 (2025-11-22); reproduced 2026-09-28",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "question": "What happens to the single-row lock if a migrating process dies before it can release it?",
        "method": "@ujjwaljain16/migratedb 1.0.1 and better-sqlite3 were installed in an empty project (Node 22.19.0). A child process ran migrate() on a SQLite file with a migration that runs a long recursive query. The parent sent SIGKILL after 1.5 s, read migratedb_lock, then called migrate() twice on the same file. A second fresh install gave the same outcome. The 1.0.0 tarball contains a byte-identical MigrationLock.js.",
        "result": "The lock row was still there after the kill, and both later attempts failed at once (about 1 to 2 ms, no waiting or retry). The error was LockError 'Failed to acquire migration lock: UNIQUE constraint failed: migratedb_lock.id'. A lock row dated 30 days earlier gave the same error, because the code never reads acquired_at. To recover, you delete the row by hand or run with enableLocking set to false, which skips locking (checked on SQLite). The error text depends on the engine: from reading the code, Postgres would report 'Migration is already running', but that path wasn't run.",
        "measured": true,
        "numbers": [
            {
                "label": "lock rows after SIGKILL",
                "value": "1 row: id=1, acquired_at set",
                "source": "reproduction script on SQLite, Node 22.19.0, package 1.0.1"
            },
            {
                "label": "time to fail on next run",
                "value": "about 1 to 2 ms per attempt (no wait, no retry)",
                "source": "same run, repeated in a second fresh install"
            },
            {
                "label": "lock age check",
                "value": "none (checkLockAge returns 0; the lockTimeout constructor argument is unused)",
                "source": "dist/cjs/core/MigrationLock.js in @ujjwaljain16/migratedb 1.0.1"
            }
        ],
        "verdict": "rejected",
        "evidence": [
            {
                "type": "file",
                "label": "dist/cjs/core/MigrationLock.js in @ujjwaljain16/migratedb 1.0.1",
                "href": "https://unpkg.com/@ujjwaljain16/migratedb@1.0.1/dist/cjs/core/MigrationLock.js",
                "note": "acquire() inserts one row with id=1; checkLockAge() returns 0, the lockTimeout argument is unused, and no code path removes a stale row"
            },
            {
                "type": "benchmark",
                "label": "Reproduction: SIGKILL during migrate(), then two more migrate() calls (Node 22.19.0, better-sqlite3)",
                "note": "Steps are in the method field; the script is not published."
            },
            {
                "type": "doc",
                "label": "npm registry entry for @ujjwaljain16/migratedb",
                "href": "https://registry.npmjs.org/@ujjwaljain16%2fmigratedb",
                "note": "publish times: 1.0.0 on 2025-11-22, 1.0.1 on 2025-12-03"
            }
        ],
        "verification": "Checked by running crash.js (SQLite only). Postgres and MySQL weren't run. The lock SQL is identical for all engines, so the behaviour follows from the code."
    },
    {
        "id": "migratedb-dfs-depends-ordering",
        "kind": "decision",
        "project": "migrateDB",
        "title": "Let a migration say which files it depends on",
        "summary": "A comment at the top of a file can name the ones it needs first. If two files need each other, it stops with an error.",
        "date": "2025-11-22",
        "dateSource": "file in package v1.0.0 (npm publish 2025-11-22), byte-identical in v1.0.1; the decision itself predates the first release",
        "provenance": "reconstructed",
        "rationaleSource": "inferred",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "Files are normally applied in filename order. If a migration needs a table created by a later-named file, it needs an explicit way to say so.",
        "decision": "MigrationEngine.loadMigrationFiles sorts files by name (localeCompare), then DependencyResolver.resolveDependencies walks them in that order. If a listed dependency has no matching file, it throws a ValidationError before anything else. For each file, it first places the names listed in '-- DEPENDS:' or '-- DEPENDS ON:', by recursion (post-order depth-first search). A 'resolving' set detects cycles and a 'resolved' set skips repeats. A code comment labels this 'Topological sort'. The engine loads the resolver with a lazy require, marked with an eslint-disable comment. No commit or doc gives the reason for this design; the one in the context is inferred.",
        "alternatives": [
            {
                "option": "Filename ordering only",
                "whyNot": "It needs no metadata, but it can't place a migration after a later-named file without renaming. The repo doesn't record any other approach being weighed."
            }
        ],
        "consequences": "The ordering works: on 1.0.1 with SQLite, files 01_c (DEPENDS: 03_a), 02_b and 03_a were applied as 03_a, 01_c, 02_b. A two-file cycle throws 'Circular dependency detected involving migration: 01_x.sql', which names only the first file reached, not the cycle path. The applied-history check compares database rows (read ORDER BY name) with the name-sorted file list, so reordering through DEPENDS doesn't break later runs. But that check does reject any new file that sorts before an applied one, with or without DEPENDS. Adding 00_z.sql after the runs above fails with 'Migrations mismatch: found 01_c.sql in the DB but the next script in the filesystem is 00_z.sql.'",
        "status": "adopted",
        "evidence": [
            {
                "type": "file",
                "label": "dist/cjs/core/DependencyResolver.js in @ujjwaljain16/migratedb 1.0.1",
                "href": "https://unpkg.com/@ujjwaljain16/migratedb@1.0.1/dist/cjs/core/DependencyResolver.js",
                "note": "resolveMigration with resolving and resolved sets; validateDependencies throws on a missing file; comment 'Topological sort'; identical in 1.0.0"
            },
            {
                "type": "file",
                "label": "dist/cjs/core/MigrationEngine.js in @ujjwaljain16/migratedb 1.0.1 (loadMigrationFiles, validateMigrations)",
                "href": "https://unpkg.com/@ujjwaljain16/migratedb@1.0.1/dist/cjs/core/MigrationEngine.js",
                "note": "sorts by name, then resolveDependencies via lazy require; validateMigrations compares applied rows with the name-sorted list"
            },
            {
                "type": "doc",
                "label": "npm registry: @ujjwaljain16/migratedb 1.0.0 published 2025-11-22, 1.0.1 published 2025-12-03",
                "href": "https://registry.npmjs.org/@ujjwaljain16%2fmigratedb",
                "note": "earliest public dates; the date on this record is the first release, not the day the decision was made"
            }
        ],
        "verification": "Checked by reading the compiled resolver, then installing the v1.0.1 tarball with better-sqlite3 in a temporary directory and running migrate() on temporary directories (order, cycle). The output is pasted in the numbers of the investigation records. The reproduction was run during a 2026-09-28 audit."
    },
    {
        "id": "lazy-embedding-model-after-render-oom",
        "kind": "decision",
        "project": "Fuze",
        "projectId": "fuze",
        "title": "Load the ML model on first use to fit 512 MB",
        "summary": "The server ran out of memory just by starting up. Now the first request that needs the model pays the wait instead.",
        "date": "2025-11-15",
        "dateSource": "commit 2fe5988 (follow-ups 33419b4 and 7fb60ed the same morning)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "context": "I had the Flask backend deployed on Render, whose free web service has a 512 MB memory limit (stated in 2fe5988). utils/embedding_utils.py built the SentenceTransformer at import time (embedding_model = get_embedding_model()), and UnifiedDataLayer and the recommendations blueprint loaded it again at start-up. The commit messages describe running out of memory at start-up and then, in the following commits, gunicorn not binding its port in time for Render's health check. There are no deploy logs in the repository.",
        "decision": "I moved model loading from import time to first use. get_embedding() now calls get_embedding_model() on the first request that needs a vector (2fe5988). UnifiedDataLayer.embedding_model became a lazy property, and the recommendations blueprint stopped loading the model (33419b4). I made UniversalSemanticMatcher lazy too, and added a bare root endpoint so gunicorn binds immediately (7fb60ed). Gunicorn workers went from 2 to 1 in Procfile and render.yaml (33419b4). Only the model weights are deferred: embedding_utils.py still imports sentence_transformers at module level. The loader is now a double-checked singleton behind a threading.RLock. It has a DISABLE_EMBEDDINGS switch, and a hash-based FallbackEmbeddingModel (384 dimensions, SHA-256 bag of words) for when no real model loads. Today that hash model only runs if embeddings are switched off, because mixing the two would spoil search.",
        "alternatives": [
            {
                "option": "Keep eager loading at import (the previous behaviour)",
                "whyNot": "2fe5988 says it goes over the 512 MB limit at start-up."
            },
            {
                "option": "Put a smaller model first in the fallback list (paraphrase-MiniLM-L3-v2, about 60 MB, ahead of all-MiniLM-L6-v2)",
                "whyNot": "I tried this in 2fe5988 and reverted it within four minutes in 583c5c4, which puts all-MiniLM-L6-v2 first again and says the embeddings are unchanged. Only the lazy loading stayed."
            },
            {
                "option": "Keep two gunicorn workers",
                "whyNot": "33419b4 halves the workers to save an estimated 200-300 MB. That's an estimate in the commit message, not a measurement."
            }
        ],
        "consequences": "Start-up no longer loads the model weights, and the port can bind quickly. The first embedding request pays for the load instead. A code comment in 2fe9f50 expects '~6-7 seconds the first time', but that's an expectation, not a measurement. HEAD's get_embedding_model() first tries utils.production_optimizations.get_cached_embedding_model, a module that exists in no commit of any branch, so that branch always falls through its try/except. One test (backend/tests/test_utils.py) checks that repeated calls return the same object, but nothing checks that importing the module leaves the model unloaded. About a week later I started on Hugging Face Spaces with 16 GB RAM (docs/DEPLOYMENT.md; first commit 1befff3, 2025-11-23), which removed the memory limit behind this change. That it ended the OOM problem is an inference.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "2fe5988",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/2fe5988",
                "note": "Message states the 512 MB limit and removes the import-time embedding_model = get_embedding_model()."
            },
            {
                "type": "commit",
                "label": "33419b4",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/33419b4",
                "note": "Lazy property on UnifiedDataLayer; Procfile and render.yaml workers 2 to 1."
            },
            {
                "type": "commit",
                "label": "583c5c4",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/583c5c4",
                "note": "Smaller-model-first ordering reverted within minutes; lazy loading kept."
            },
            {
                "type": "commit",
                "label": "7fb60ed",
                "href": "https://github.com/Ujjwaljain16/Fuze/commit/7fb60ed",
                "note": "UniversalSemanticMatcher made lazy so gunicorn can bind for Render health checks."
            },
            {
                "type": "file",
                "label": "embedding_utils.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/utils/embedding_utils.py",
                "note": "RLock singleton, DISABLE_EMBEDDINGS, FallbackEmbeddingModel; import of utils.production_optimizations that does not exist."
            },
            {
                "type": "file",
                "label": "test_utils.py@491a221",
                "href": "https://github.com/Ujjwaljain16/Fuze/blob/491a221/backend/tests/test_utils.py",
                "note": "test_get_embedding_model_singleton: the only test of the singleton; does not check import-time behaviour."
            }
        ],
        "verification": "Checked by reading the commit messages and diffs of 2fe5988, 583c5c4, 33419b4, 7fb60ed and f360bba, and embedding_utils.py at HEAD. A search of git log --all --name-only for production_optimizations matched only two .md summary files, no .py. tests/test_embedding_utils.py passes (3 tests, none about lazy loading)."
    },
    {
        "id": "campus-public-verification-failed-on-every-credential",
        "kind": "investigation",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Every certificate failed verification because I passed the wrong key",
        "summary": "The verifier was handed the private key, so even genuine credentials failed.",
        "date": "2026-10-14",
        "dateSource": "commit d775688 (2026-10-14), merged to main in pull request #11 on 2026-10-14",
        "featured": true,
        "question": "Does the public verification endpoint, the thing a recruiter relies on, actually work? And is revocation enforced on every path that answers a verification request?",
        "method": "I read through the verification routes as they stood at commit 91d0c77 and wrote targeted tests for them. The fix added tests that reproduce the old behaviour as well as tests of the new one.",
        "result": "Every public verification failed, even for genuine credentials. The old code imported the private signing key and passed it to jwtVerify, which throws, so everything came back as invalid. One regression test, 'importJWK(privateJwk) + jwtVerify throws', reproduces that, and a second shows the old code pinned no algorithm. Revocation was also enforced on only one verification path, and that path read a revocation_list table the database doesn't have and a revoked column that nothing else read. I replaced all of it with one verifyCredential() service that every public endpoint uses. It derives the public key, pins the algorithm and reads status from verifiable_credentials.status. It fails closed: a lookup error, a lookup that throws, or a status it doesn't recognise all make the credential invalid. Tests cover a tampered payload, a token signed by another key, alg:none, an HS256 token signed with the public key bytes (algorithm confusion), expiry and not-before. Anyone calling the public endpoint got wrong answers, so this hurt availability and trust, but it wasn't a data leak. After deployment, the public verify route, /.well-known/did.json and /.well-known/jwks.json were checked on the live site.",
        "measured": false,
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "d775688",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/d775688",
                "note": "fix(vc): verify with public key, enforce revocation on every path, add jwks endpoint"
            },
            {
                "type": "test",
                "label": "tests/vc/vcVerify.test.ts",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/tests/vc/vcVerify.test.ts",
                "note": "sign then verify, tampered, wrong key, alg:none, HS256 confusion, revoked, fail-closed lookups, and a 'regression: the old verifyCredentialJws logic' block that reproduces the old failure"
            },
            {
                "type": "file",
                "label": "src/lib/vcVerify.ts",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/src/lib/vcVerify.ts",
                "note": "the single verifyCredential() service used by every public endpoint"
            },
            {
                "type": "pr",
                "label": "Pull request #11",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/11",
                "note": "where the fix was merged"
            }
        ],
        "verification": "Checked by reading vcVerify.test.ts and vcVerify.ts at HEAD, then running the whole suite on main on 2026-10-16 (80 files, 1,432 tests pass). The 'old logic' block in the test file is what reproduces the old failure; I did not check out the old commit and run it."
    },
    {
        "id": "campus-cross-tenant-admin-escalation",
        "kind": "investigation",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "An admin of one organization could act on another",
        "summary": "Being an admin in one place and a member in another was enough. Access is now checked for the exact organization.",
        "date": "2026-10-14",
        "dateSource": "commit 1e4d1cd (2026-10-14), merged to main in pull request #11 on 2026-10-14",
        "featured": false,
        "question": "Roles are stored per organization in this multi-tenant system. Can an admin of organization A still act on organization B's data?",
        "method": "I read the authorization code path of every admin route as it stood at commit 91d0c77. Then I wrote route tests against a fake database to demonstrate the problem and pin the fix. I didn't try it against the production database.",
        "result": "Being an admin in one organization was enough to act on another. Authorization combined a global role check with 'the user has some role row in some organization', so being admin in A and a member anywhere in B was enough. Some guards also compared a value to itself, so they never refused anything. The fix is one function, authorizeOrg(), that reads only the caller's approved role rows and requires the role in the organization being acted on. I replaced the guards, and a per-route test suite under tests/api/authz now runs the real route handlers against a fake database. I also found that users with several role rows were resolved by whichever row was earliest. Those are now ranked deterministically. One limit: the escalation was only shown against the fake database, never against production, and exploiting it needed a signed-in admin account.",
        "measured": false,
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "1e4d1cd",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/1e4d1cd",
                "note": "fix(authz): per-organization authorization core; enforce organization-scoped authorization"
            },
            {
                "type": "file",
                "label": "src/lib/api/utils/authorize.ts",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/src/lib/api/utils/authorize.ts",
                "note": "authorizeOrg(), resolveAdminOrg() and assertSuperAdmin()"
            },
            {
                "type": "test",
                "label": "tests/api/authz",
                "href": "https://github.com/Ujjwaljain16/CampusSync/tree/HEAD/my-app/tests/api/authz",
                "note": "route tests that run the real handlers against a fake database"
            },
        ],
        "verification": "Checked by reading authorize.ts and the authz tests at HEAD, then running the suite on main on 2026-10-16 (80 files, 1,432 tests pass). I did not try the escalation against any database."
    },
    {
        "id": "campus-credential-lookup-json-scan-benchmark",
        "kind": "investigation",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "One indexed column cut credential lookup from 1,172 ms to 0.2 ms",
        "summary": "The old lookup scanned JSON across about 280,000 credentials. Now it follows an index.",
        "date": "2026-10-15",
        "dateSource": "commit f17aadf (2026-10-15) adds the GitHub Actions reference run and withdraws the insert claim; merged in pull request #30",
        "featured": true,
        "question": "I cleaned up the schema: 17 tables to 13, fewer indexes, and an indexed certificate_id on credentials. How much of that actually makes queries faster, and which early numbers survive a controlled repeat?",
        "method": "I ran pgbench-style query shapes on PostgreSQL 17 against synthetic data: about one million certificates and about 280,000 credentials (the lookup searches the credentials table). The original schema and the one produced by the 20261015 migrations held identical rows. Run 1 was a single run on a laptop. Run 2, the reference, ran three rounds on a GitHub Actions runner, with median and range per query. The 'before' schema is a reconstruction of production from my introspection of 2026-10-14. It matches the live database in table count (17) and index count (109), but it isn't a dump of it. All of this is database time only: no API layer, no network, no real traffic.",
        "result": "At about 280,000 credentials, the median credential lookup went from 1,172 ms to 0.207 ms, and throughput from 6 to 37,280 queries per second. Finding the credential for a certificate used to be a JSON-containment scan on the signed credential, with no index that could serve it. Now it uses an indexed certificate_id column that a trigger fills and the migration backfilled. Run 1 on a laptop showed 434 ms to 0.102 ms, so two machines agree. The other results are less exciting. A paginated top-50 pending query for an organization is about 3.9 times faster, but the production route doesn't use that version. It has no LIMIT and selects every column, and it's about 9 percent slower after the cleanup because rows are wider. Organization analytics didn't change (0.97x). Run 1 also showed a 5.3x insert speed-up that didn't reproduce (about 6 percent in the controlled run), so I withdrew it in writing in the same commit that added the reference run.",
        "measured": true,
        "numbers": [
            {
                "label": "Credential lookup median, before / after",
                "value": "1,172 ms / 0.207 ms",
                "source": "docs/BENCHMARKS.md, run 2 (GitHub Actions run 38721869813), range 883-1,188 / 0.206-0.208 ms over 3 rounds"
            },
            {
                "label": "Credential lookup throughput, before / after",
                "value": "6 / 37,280 per second",
                "source": "docs/BENCHMARKS.md, run 2"
            },
            {
                "label": "Paginated top-50 pending query, before / after",
                "value": "4,227 / 16,286 per second (about 3.9x)",
                "source": "docs/BENCHMARKS.md, run 2; not the shape the production route uses"
            },
            {
                "label": "Production pending route (no LIMIT, select all columns)",
                "value": "about 9 percent slower",
                "source": "docs/BENCHMARKS.md, run 2"
            },
            {
                "label": "Insert throughput, run 1 / run 2",
                "value": "5.3x claimed / about 6 percent (withdrawn)",
                "source": "docs/BENCHMARKS.md section 5"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "f17aadf",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/f17aadf",
                "note": "benchmarks: reference run on GitHub Actions (3 rounds, median and range); withdraw the insert speed-up that did not reproduce"
            },
            {
                "type": "benchmark",
                "label": "docs/BENCHMARKS.md",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/BENCHMARKS.md",
                "note": "both runs, the baseline definition, what each claim rests on and which were withdrawn"
            },
            {
                "type": "benchmark",
                "label": "GitHub Actions run 38721869813",
                "href": "https://github.com/Ujjwaljain16/CampusSync/actions/runs/38721869813",
                "note": "the reference run, workflow benchmark-db.yml at revision a704d22"
            },
            {
                "type": "pr",
                "label": "Pull request #26",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/26",
                "note": "the schema cleanup the 'after' side measures"
            },
            {
                "type": "pr",
                "label": "Pull request #30",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/30",
                "note": "benchmarks: reference run; withdraw the insert claim"
            }
        ],
        "verification": "Checked by reading BENCHMARKS.md and comparing the figures quoted here with its tables (1,172 / 0.207 ms, 6 / 37,280 per second, 3.9x, 9 percent, the withdrawn 5.3x). I did not re-run the benchmark."
    },
    {
        "id": "campus-authorization-from-one-table",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Keep user roles in one table",
        "summary": "Roles lived in several places, so revoking a recruiter changed nothing. Now one table decides, and the database protects the last admin.",
        "date": "2026-10-15",
        "dateSource": "pull request #26 (schema cleanup, migrations 20261015_*), merged 2026-10-15",
        "featured": false,
        "context": "Who had authority was spread over several places: profiles.role, a legacy is_super_admin flag on user_roles, and a recruiter_org_access table that was disjoint from user_roles, so revoking a recruiter changed nothing.",
        "decision": "user_roles is now the single source of truth for who may do what, and profiles holds profile data only. I changed the application code that read the duplicated columns first, then dropped them, and each drop checks the data before it runs. Revoking access sets approval_status to denied on the role row, and every policy helper function takes approval into account.",
        "alternatives": [
            {
                "option": "Keep the duplicate columns and keep them in sync with triggers",
                "whyNot": "Users can edit a role copy in profiles, so nothing may trust it. Two copies also drift, and a sync trigger would have to be perfect in both directions."
            },
            {
                "option": "Fix each endpoint to check the right copy",
                "whyNot": "That's the situation that produced the bugs: each route chose a copy, and some chose wrongly or compared a value to itself."
            }
        ],
        "consequences": "Tables went from 17 to 13 in the schema model, but the migration is larger and had to be deployed in order (see the expand, deploy, contract record). The cost is that role changes now depend on one table being right. That's why I added last-admin and primary-admin guards in the database too.",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #26",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/26",
                "note": "Schema cleanup: code changes and migrations 20261015"
            },
            {
                "type": "doc",
                "label": "docs/DATABASE-SCHEMA.md",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/DATABASE-SCHEMA.md",
                "note": "principle 1: user_roles is the single source of truth; the before and after counts and the list of dropped columns"
            },
            {
                "type": "file",
                "label": "20261015_08_contract.sql",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrations/20261015_08_contract.sql",
                "note": "the contract step that drops the duplicated objects"
            }
        ],
        "verification": "Checked by reading DATABASE-SCHEMA.md (principle 1, the summary table and the dropped-column list) and the migration file names. The counts are from the schema model, not the production database. I didn't run the migrations."
    },
    {
        "id": "campus-expand-deploy-contract-migrations-with-runner",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Database migrations now run in stages, not pasted in by hand",
        "summary": "Nothing recorded which SQL files had run, or in what order. Now a small runner does.",
        "date": "2026-10-15",
        "dateSource": "pull requests #26 (the staged migrations) and #32 (the runner), both merged 2026-10-15",
        "featured": true,
        "context": "The setup instructions told you to paste SQL files into the Supabase SQL editor. So nothing recorded which files had run, in what order, or against which version of the code. On top of that, the cleanup drops columns and tightens policies that the running code still used.",
        "decision": "Every migration is now idempotent and phased. Additive changes run before or with the deploy. Changes that break the old code (making the certificates bucket private, dropping a column, adding NOT NULL) carry a post directive and run only after the deployment succeeded. I wrote a zero-dependency runner (Node built-ins and psql) that applies pending files in name order and records each file's SHA-256 checksum in a ledger table. It sits behind an approval gate in a GitHub workflow. For every pull request, CI replays the whole chain on a real PostgreSQL 17, and a model of the schema is checked in an in-process PostgreSQL (PGlite).",
        "alternatives": [
            {
                "option": "One big-bang migration applied with the deploy",
                "whyNot": "The old code still ran against the old shape for a while after the deploy began. The staged order avoids a window where either one is wrong."
            },
            {
                "option": "Keep applying SQL by hand in the Supabase editor",
                "whyNot": "There's no ledger, no order, and no check that a file was run or what changed. This is what the cleanup replaced."
            },
            {
                "option": "The Supabase CLI's db push",
                "whyNot": "My reasoning was its file naming and the lack of a baseline schema in the repository. I never tested that against the CLI, so it's an unverified rejection."
            }
        ],
        "consequences": "On a copy with about one million certificates, the whole chain took about 4.0 minutes on a laptop and about 5.4 minutes on a GitHub runner. Only the expand step, which backfills every row, was long. The runner and the model aren't production, though. The model replays the migrations on a reconstruction of the schema, and the original baseline schema still isn't in the repository (older files are marked baseline and are recorded, never executed). The approval gate is a manual step by design.",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #32",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/32",
                "note": "Automatic migrations: ordered, gated, validated in CI on a real Postgres"
            },
            {
                "type": "commit",
                "label": "1a569d6",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/1a569d6",
                "note": "migrations: automatic, ordered, gated application with a zero-dependency runner, a GitHub workflow and a CI replay"
            },
            {
                "type": "doc",
                "label": "docs/MIGRATIONS.md",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/MIGRATIONS.md",
                "note": "how it works: phases, directives, ledger, approval gate and the CI replay"
            },
            {
                "type": "file",
                "label": "supabase/migrate/migrate.mjs",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrate/migrate.mjs",
                "note": "the runner"
            },
            {
                "type": "pr",
                "label": "Pull request #26",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/26",
                "note": "the staged cleanup migrations it applies"
            },
            {
                "type": "benchmark",
                "label": "docs/BENCHMARKS.md section 7",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/BENCHMARKS.md",
                "note": "the timings of the whole migration chain on a copy with about one million certificates"
            }
        ],
        "verification": "Checked by reading MIGRATIONS.md (phases, directives, ledger, CI job) and listing the runner and migration files. I didn't run the runner or the migrations. The Supabase CLI rejection is my reasoning and was never tested."
    },
    {
        "id": "campus-credentials-written-only-by-the-backend",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Only the backend can issue credentials or write the audit log",
        "summary": "A certificate could be issued more than once, and by more than one role. Now there's one path, and you can't approve your own.",
        "date": "2026-10-15",
        "dateSource": "pull request #26 (migrations 20261015_03, _05 and _06) and commit cc9cfc6 (2026-10-14), merged 2026-10-15",
        "featured": false,
        "context": "A credential is only worth something if one path can issue it. I wanted a certificate to be approved by someone other than its owner, issued once, and recorded in a log nobody can edit. The earlier version let more than one role mark a certificate as verified, could issue it more than once, and wrote its log in three different shapes.",
        "decision": "Issuing now goes through one state machine in the certificate service. It refuses self-review, revokes the credential when a certificate is reverted or rejected, and makes issuing idempotent. In the database, only the backend can write credentials, using the service role after authorization, and a partial unique index allows one active credential per certificate. Audit rows are also written only by the backend, in one canonical shape, into an append-only table.",
        "alternatives": [
            {
                "option": "Let owners insert credentials and rely on signature checks",
                "whyNot": "A signature proves who signed a payload, not that they were entitled to issue it. If users can write to the table, it can be forged."
            },
            {
                "option": "A log that users or browsers can write under row-level security",
                "whyNot": "Whoever the log describes could write to it, so it could be forged or silently incomplete."
            }
        ],
        "consequences": "Every write goes through the server, so a bug in the server's authorization check no longer has a database rule behind it on those tables. Faculty see only their own audit rows. Tests pin the transitions: for example, a reviewer can't act on their own certificate, and reverting revokes the credential.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "cc9cfc6",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/cc9cfc6",
                "note": "fix(certificates): single state machine for approval, idempotent issuance, safe delete"
            },
            {
                "type": "test",
                "label": "tests/certificates/stateMachine.test.ts",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/tests/certificates/stateMachine.test.ts",
                "note": "every allowed and refused transition, revoke-on-revert, and 'cannot act on own certificate'"
            },
            {
                "type": "file",
                "label": "20261015_06_credentials_service_only.sql",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrations/20261015_06_credentials_service_only.sql",
                "note": "credentials writable by the service role only"
            },
            {
                "type": "file",
                "label": "20261015_05_lock_audit_writes.sql",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrations/20261015_05_lock_audit_writes.sql",
                "note": "audit rows written only by the backend, append-only"
            },
            {
                "type": "pr",
                "label": "Pull request #26",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/26",
                "note": "the schema migrations"
            }
        ],
        "verification": "Checked by reading the state-machine test names, the two migration file names and the project's own notes. I didn't run the migrations; the state machine is tested against in-memory fakes, not production."
    },
    {
        "id": "campus-private-certificate-bucket-and-signed-urls",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Certificate files get 5-minute links, not public URLs",
        "summary": "An old public link on the live site went from working to blocked. Anyone who's sent a new link can still open it for five minutes.",
        "date": "2026-10-15",
        "dateSource": "commit 38167c0 (2026-10-14); the bucket migration 20261016_01 was applied to production on 2026-10-15; pull request #28 merged 2026-10-15",
        "featured": false,
        "context": "A certificate is a student's personal document, so the file needs the same role checks as the page that shows it. With the public storage bucket I started with, anyone who had the file's URL could open it.",
        "decision": "GET /api/certificates/[id]/file checks authorization and returns a signed URL that's valid for 300 seconds. The UI uses it for every view, and a post-deploy migration makes the bucket private. There's no user policy for deletes; the server does them after the check.",
        "alternatives": [
            {
                "option": "Keep the bucket public and rely on unguessable names",
                "whyNot": "A leaked or logged URL stays valid forever, and the role checks never apply to it."
            },
            {
                "option": "Proxy every download through the server",
                "whyNot": "That puts every file's bytes through the application. A short signed URL gives the same access control without that cost."
            }
        ],
        "consequences": "Once the migration was applied, an existing certificate's old public URL went from HTTP 200 to blocked on the live site. It had to run after the deploy, because the old code still linked to public URLs. A signed URL is still a bearer link: anyone who receives it can read the file for five minutes.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "38167c0",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/38167c0",
                "note": "storage: serve certificate files through short-lived signed URLs; migration makes the bucket private"
            },
            {
                "type": "file",
                "label": "20261016_01_private_certificates_bucket.sql",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrations/20261016_01_private_certificates_bucket.sql",
                "note": "the post-deploy migration that makes the bucket private"
            },
            {
                "type": "pr",
                "label": "Pull request #28",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/28",
                "note": "Hardening after the schema cleanup: HttpOnly sessions, signed file URLs, global rate limits"
            }
        ],
        "verification": "Checked by reading the project's own record of the live check (the old object URL went from HTTP 200 to blocked) and the migration file name. I didn't repeat the live check."
    },
    {
        "id": "campus-postgres-rate-limiter-no-new-service",
        "kind": "decision",
        "project": "CampusSync",
        "projectId": "campussync",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Count rate limits in Postgres, not in each server's memory",
        "summary": "On the live site, a public endpoint allowed 30 requests, then said wait. If the database is down, the shared limit goes away instead of blocking everyone.",
        "date": "2026-10-14",
        "dateSource": "commit 16e1007 (2026-10-14), merged in pull request #28 on 2026-10-15",
        "featured": false,
        "context": "CampusSync runs on a serverless host, where an in-memory limiter counts separately in every instance. For a limit to mean anything, all the instances have to share one count.",
        "decision": "I added a rate_limit_hit database function, called through the service role, that counts hits per key. It covers login completion, signup, the email checks, OCR, public verification, the public portfolio and the selective-disclosure routes. If the database call fails, the request falls back to the in-memory limiter instead of failing.",
        "alternatives": [
            {
                "option": "Redis or another shared store",
                "whyNot": "That's a new service to run and pay for, in a project that already has a database."
            },
            {
                "option": "Keep the in-memory limiter only",
                "whyNot": "It counts per instance, so it doesn't bound a distributed caller."
            }
        ],
        "consequences": "After the migration was applied, a public endpoint on the live site allowed 30 requests and then answered 429 with a Retry-After header. Failing open means a database outage removes the global limit instead of blocking users. The windows are fixed, not sliding, and endpoints that aren't on the list above still use the per-instance limiter.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "16e1007",
                "href": "https://github.com/Ujjwaljain16/CampusSync/commit/16e1007",
                "note": "rate limiting: Postgres-backed global limiter on the high-value endpoints, fails open to the in-memory limiter"
            },
            {
                "type": "file",
                "label": "20261016_02_rate_limits.sql",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/supabase/migrations/20261016_02_rate_limits.sql",
                "note": "the rate_limit_hit function and its table"
            },
            {
                "type": "doc",
                "label": "docs/RATE-LIMITING.md",
                "href": "https://github.com/Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/RATE-LIMITING.md",
                "note": "which endpoints use the global limiter and which keep the per-instance one"
            },
            {
                "type": "pr",
                "label": "Pull request #28",
                "href": "https://github.com/Ujjwaljain16/CampusSync/pull/28",
                "note": "Hardening after the schema cleanup"
            }
        ],
        "verification": "Checked by reading the commit message, the migration file name, RATE-LIMITING.md and the project's own record of the live check (30 allowed, then 429 with Retry-After). I didn't repeat the live check."
    },
    {
        "id": "campusslot-rolling-updates-dropped-requests",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "My \"zero-downtime\" deploys were dropping a request or two",
        "summary": "Every update lost one or two. Making the old copy wait 8 seconds before it stops took that to zero.",
        "date": "2026-10-06",
        "dateSource": "pull request #5 (merge commit 6f22604), 2026-10-06",
        "featured": true,
        "question": "The README claimed a deploy loses no requests, and the chart is set up for it (maxUnavailable 0, readiness probes, two replicas). Is that true?",
        "method": "scripts/probe.py sends one request every 100 ms (about 10 per second) through the ingress and counts timeouts, connection errors and 5xx responses while I roll the backend or frontend. The cluster was a single-node Minikube with 2 backend pods, 2 frontend pods and 1 PostgreSQL pod. The probe runs on a laptop through kubectl port-forward, so that path is in the numbers. Raw transcripts are in docs/evidence.",
        "result": "It wasn't zero downtime: every rolling update lost one or two requests, always as timeouts and never as error responses. In numbers, 7 of 2,500 backend requests failed (0.28 percent) and 6 of 2,500 frontend requests (0.24 percent), and every before-run had failures (8 of 8). The explanation that fits is that a terminating pod stops accepting connections right away, while the ingress controller hears about the removed endpoint a moment later. I didn't trace that at packet level; the evidence is that the fix made the symptom go away. The fix is a preStop hook that sleeps 8 seconds (preStopDelaySeconds in the chart values), which is shorter than the 30-second grace period. After it, 0 of 1,800 requests failed in 3 backend runs and 0 of 1,800 in 3 frontend runs. The cost is that each rollout takes about 8 seconds longer per pod. This was about 10 requests per second on one machine with 3 repeats per case, so it shows the failure pattern disappeared, not that the rate is exactly zero under real traffic.",
        "measured": true,
        "numbers": [
            {
                "label": "Backend rolling update, failed requests before",
                "value": "7 of 2,500 (0.28 percent)",
                "source": "docs/engineering/resilience.md, results table"
            },
            {
                "label": "Frontend rolling update, failed requests before",
                "value": "6 of 2,500 (0.24 percent)",
                "source": "docs/engineering/resilience.md, results table"
            },
            {
                "label": "Failed requests after the preStop delay (backend / frontend)",
                "value": "0 of 1,800 / 0 of 1,800",
                "source": "docs/engineering/resilience.md, 3 runs each"
            },
            {
                "label": "Run-to-run variation of one configuration",
                "value": "up to 18 percent",
                "source": "docs/engineering/performance.md"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #5",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/5",
                "note": "Add SLO alerts, runbooks, resilience fixes and a tested backup and restore"
            },
            {
                "type": "doc",
                "label": "docs/engineering/resilience.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/resilience.md",
                "note": "method, the before and after table, the explanation and its limits"
            },
            {
                "type": "file",
                "label": "helm/campusslot/values.yaml",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/helm/campusslot/values.yaml",
                "note": "preStopDelaySeconds: 8"
            },
            {
                "type": "file",
                "label": "scripts/probe.py",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/scripts/probe.py",
                "note": "the request probe"
            },
            {
                "type": "file",
                "label": "docs/evidence/rollout-before.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/rollout-before.txt",
                "note": "raw transcript of a rollout that lost requests"
            }
        ],
        "verification": "Checked by reading resilience.md and comparing the figures quoted here with its table (7 of 2,500, 6 of 2,500, 0 of 1,800), plus the preStopDelaySeconds line in the chart values. I did not re-run the drills. It was one laptop with a single-node Minikube cluster and small samples, and repeats of the same run differ by up to 18 percent."
    },
    {
        "id": "campusslot-database-outage-invisible-to-alerts",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "My alerts would have slept through a database outage",
        "summary": "Users got 18 server errors. Prometheus counted none.",
        "date": "2026-10-06",
        "dateSource": "pull request #5 (merge commit 6f22604), 2026-10-06",
        "featured": true,
        "question": "If the database goes away, do the availability alerts notice?",
        "method": "I killed the PostgreSQL pod under the same 10-requests-per-second probe and compared what users received with what Prometheus recorded and with the ingress and backend logs. Then I ran an alert drill: I pointed the backend at a database that doesn't exist, so a rollout never became ready, and timed the alert.",
        "result": "Users got 18 responses with status 500, while Prometheus recorded none and the 5-minute error ratio stayed at 0. The exception escaped outside the request-metrics middleware, so it was never counted. That means the SLO burn-rate alerts built on that metric would have stayed silent in a database outage. The backend now turns OperationalError, InterfaceError and pool timeouts into an explicit 503 with Retry-After: 5. That passes through the middleware, and a test checks that the 503 is counted in the metrics. On the cluster, the next outage produced 16 responses with status 503 and Prometheus counted all 16. The outage itself still lasts about 6 seconds because there's one database pod. The change means the outage gets seen, not that it's shorter, and a 6-second blip correctly doesn't page anyone. In the alert drill, CampusSlotBackendReplicasUnavailable went pending after 62 seconds and fired after 185 seconds. After kubectl rollout undo, it resolved after 52 seconds. The probe sent 1,650 requests during the drill and none failed, so this alert reports a stuck deployment, not user pain.",
        "measured": true,
        "numbers": [
            {
                "label": "Responses with status 500 in the outage / counted by Prometheus before",
                "value": "18 / 0",
                "source": "docs/engineering/resilience.md, finding 2"
            },
            {
                "label": "Responses with status 503 in the outage / counted by Prometheus after",
                "value": "16 / 16",
                "source": "docs/engineering/resilience.md, finding 2"
            },
            {
                "label": "Alert drill: pending / firing / resolved after the undo",
                "value": "62 s / 185 s / 52 s",
                "source": "docs/engineering/resilience.md, finding 3; docs/evidence/alert-drill.txt"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #5",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/5",
                "note": "Add SLO alerts, runbooks, resilience fixes and a tested backup and restore"
            },
            {
                "type": "test",
                "label": "test_health.py",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/backend/tests/test_health.py",
                "note": "test_database_outage_is_a_handled_503_and_is_counted_in_the_metrics"
            },
            {
                "type": "doc",
                "label": "docs/engineering/resilience.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/resilience.md",
                "note": "findings 2 and 3, and what was not tested (no database replica, no node failure)"
            },
            {
                "type": "file",
                "label": "docs/evidence/alert-drill.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/alert-drill.txt",
                "note": "transcript of the alert drill"
            }
        ],
        "verification": "Checked by reading resilience.md findings 2 and 3 and the test name, and confirming that the figures here match. I did not re-run the drills. It was one laptop with a single-node Minikube cluster and small samples, and repeats of the same run differ by up to 18 percent."
    },
    {
        "id": "campusslot-overlap-query-range-gist-index",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "A better index cut a booking check from 2,469 pages to 30",
        "summary": "Postgres was right to ignore my index, because my query matched almost every old booking. Rewriting it as a time range fixed that.",
        "date": "2026-10-06",
        "dateSource": "pull request #11 (merge commit 1e44832), 2026-10-06",
        "featured": true,
        "question": "Does the booking API stay fast as the table grows? The indexes looked reasonable, but nobody had checked that PostgreSQL uses them for the questions the API asks.",
        "method": "scripts/scale-test.sh loads 1,000, 10,000, 50,000 and 200,000 non-overlapping bookings across 6 rooms and runs ANALYZE. Then it runs each query the API sends (day view, overlap check before a booking, statistics) twice under EXPLAIN (ANALYZE, BUFFERS) and keeps the warm run. Pages read is the number to trust, because it's the same on every run. Timings are medians with ranges. After that, I sent the same requests through the API with one backend replica and 4 client threads. The data is synthetic and regular, with no cancelled bookings.",
        "result": "At 200,000 rows the overlap check now reads 30 pages instead of 2,469 (19.47 ms to 0.41 ms), and the day view of all rooms reads 5 instead of 2,515. Before, the cost grew in exact proportion to the table. I'd written the overlap question as start_time < end AND end_time > start. For a period near today, the first condition is true for almost every old row and no index served it, so PostgreSQL was right to do a sequential scan. Now it's asked as a range, tstzrange(start_time, end_time, '[)') && tstzrange(...), and answered by a GiST index: the existing exclusion constraint for the overlap check, and migration 0004 for the day view and statistics. Pages read stay flat from 1,000 to 200,000 rows. Through the API, the all-rooms day view went from 21 to 113 requests per second (median 197 ms to 14 ms). It does cost something. The index grows from 29 to 43 MB, a 200,000-row bulk load goes from 27 to 37 s, and small tables get slightly slower (the overlap check at 1,000 rows takes 0.37 ms instead of 0.05 ms). So this is headroom for growth, not a fix for a slowness that exists at campus volume. My first scale run missed one query ('rooms in use right now'). It turned up because the statistics endpoint stayed slow, and then I added it. Count(*) of confirmed bookings is still linear (about 57 ms at 200,000 rows), and I left that alone on purpose.",
        "measured": true,
        "numbers": [
            {
                "label": "Overlap check, pages read at 200,000 rows, before / after",
                "value": "2,469 / 30",
                "source": "docs/engineering/data-scale.md, result table"
            },
            {
                "label": "Overlap check, time at 200,000 rows, median of 3, before / after",
                "value": "19.47 ms / 0.41 ms",
                "source": "docs/engineering/data-scale.md, result table"
            },
            {
                "label": "Day view of all rooms, pages read, before / after",
                "value": "2,515 / 5",
                "source": "docs/engineering/data-scale.md, result table"
            },
            {
                "label": "Day view of all rooms through the API, before / after",
                "value": "21 / 113 requests per second",
                "source": "docs/engineering/data-scale.md, API table (docs/evidence/scale-api.txt)"
            },
            {
                "label": "Index size at 200,000 rows, before / after",
                "value": "29 MB / 43 MB",
                "source": "docs/engineering/data-scale.md, what it costs"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #11",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/11",
                "note": "Measure query cost at scale, load test one pod and size the pods from measurements"
            },
            {
                "type": "commit",
                "label": "1e44832",
                "href": "https://github.com/Ujjwaljain16/campusslot/commit/1e44832",
                "note": "the merge of the scale test, the range queries and ADR 0013"
            },
            {
                "type": "doc",
                "label": "docs/engineering/data-scale.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/data-scale.md",
                "note": "method, baseline, the change, results, what the first attempt missed and what did not change"
            },
            {
                "type": "file",
                "label": "0004_index_booking_time_ranges.py",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/backend/alembic/versions/0004_index_booking_time_ranges.py",
                "note": "the migration that adds the GiST index on the range"
            },
            {
                "type": "test",
                "label": "test_postgres.py",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/backend/tests/test_postgres.py",
                "note": "the range answer equals two comparisons at every boundary, and overlap queries are answered from an index on a large table"
            },
            {
                "type": "doc",
                "label": "ADR 0013",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/adr/0013-range-operator-for-overlap-queries.md",
                "note": "the decision and the alternatives that were rejected"
            }
        ],
        "verification": "Checked by reading data-scale.md and comparing the quoted figures with its tables (2,469 to 30 pages, 19.47 to 0.41 ms, 21 to 113 requests per second, 29 to 43 MB), and listing the migration and test names. I did not re-run the load. The data is synthetic, on a shared 4-CPU Minikube node."
    },
    {
        "id": "campusslot-cpu-limit-throttling-and-ideas-removed",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "A CPU limit I'd never measured was halving my throughput",
        "summary": "Doubling the limit took one pod from 153 to 342 requests a second. Two other ideas didn't help, so I took them out.",
        "date": "2026-10-06",
        "dateSource": "pull request #11 (merge commit 1e44832), 2026-10-06",
        "featured": false,
        "question": "How many requests can one backend pod serve, what holds it back, and are the requests and limits in the chart right?",
        "method": "I ran a closed-loop load generator (scripts/loadgen.py) inside the cluster and changed one variable at a time against a baseline (500m CPU limit, one worker), watching throttling and memory. Then I sized the pods from measured usage: 60 requests per second for 4 minutes against the old and the new request settings, with the autoscaler allowed 2 to 5 pods.",
        "result": "Raising the CPU limit from 500m to 1,000m took one pod from 153 to 342 requests per second on the room list, and p95 from 178 ms to 74 ms. At 500m the kernel was throttling it in 96 to 100 percent of scheduling periods, so it was just waiting for CPU quota. Two uvicorn workers didn't help. At 500m they were a third slower, and at 1,000m they gave 316 against 342 requests per second, while memory per pod went from 75 to 170 MiB and the per-process metrics counters became wrong. I didn't find out why. I ruled out the load generator, the node and sticky connections one by one, so I'm reporting that result without an explanation. An ETag on the room list gave nothing measurable either (155 and 175 against 153, inside the noise), so I removed the code. On sizing, the old settings (100m request, scale at 50 percent) filled the maximum of 5 pods at 60 requests per second. With a measured request of 250m and a 70 percent target, 2 pods were enough, and memory reserved by requests fell from 640 to 192 MiB. I settled on one worker per pod and scaling with pods (ADR 0014).",
        "measured": true,
        "numbers": [
            {
                "label": "Requests per second on one pod, 500m limit / 1000m limit",
                "value": "153 / 342",
                "source": "docs/engineering/performance.md, configurations C0 and C1"
            },
            {
                "label": "Two workers against one at a 1000m limit",
                "value": "316 / 342 requests per second",
                "source": "docs/engineering/performance.md"
            },
            {
                "label": "Pods needed for 60 requests per second, old / new sizing",
                "value": "5 / 2",
                "source": "docs/engineering/cost-and-sizing.md (docs/evidence/hpa-sizing.txt)"
            },
            {
                "label": "Memory reserved by requests, old / new sizing",
                "value": "640 / 192 MiB",
                "source": "docs/engineering/cost-and-sizing.md"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #11",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/11",
                "note": "Measure query cost at scale, load test one pod and size the pods from measurements"
            },
            {
                "type": "doc",
                "label": "docs/engineering/performance.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/performance.md",
                "note": "the configurations, the throttling, and the two ideas that were removed"
            },
            {
                "type": "doc",
                "label": "docs/engineering/cost-and-sizing.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/cost-and-sizing.md",
                "note": "usage per request rate and the old against the new sizing"
            },
            {
                "type": "doc",
                "label": "ADR 0014",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/adr/0014-one-worker-per-pod-scale-with-pods.md",
                "note": "one worker per pod; what was rejected and the trade-off"
            }
        ],
        "verification": "Checked by reading performance.md and cost-and-sizing.md and comparing the quoted figures (153 and 342 requests per second, 316 against 342, 5 against 2 pods, 640 against 192 MiB). I did not re-run the load. It was one laptop with a single-node Minikube cluster and small samples, and repeats of the same run differ by up to 18 percent."
    },
    {
        "id": "campusslot-bad-release-automatic-rollback",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "I shipped a broken release on purpose, and no requests failed",
        "summary": "Kubernetes noticed within 6 seconds and the old version kept serving. The release was rolled back after about a minute.",
        "date": "2026-10-06",
        "dateSource": "pull request #17 (merge commit db50829), 2026-10-06",
        "featured": false,
        "question": "What happens to users, and to the release, when a deployment is broken in a way the tests, the build and the vulnerability scan can't see?",
        "method": "I used a one-line change that's never committed: the container entrypoint listens on port 8080 while the Kubernetes probes use 8000. It went out as an ordinary rolling update, not a canary (those came later and have their own drill), with helm upgrade --atomic --timeout 60s under a steady 10-requests-per-second stream. I did three runs, plus a control with --wait and no --atomic. To pick the timeout, I measured healthy rollouts first: 9.2 to 9.4 s with the image on the node, 17.3 s when it must be pulled. So 60 s is about 3.5 times the slowest normal rollout. Before the first run I wrote down a hypothesis: no user request fails.",
        "result": "Across the three runs 0 of 4,800 user requests failed and latency didn't change, because maxUnavailable 0, the readiness probe and the old pods kept serving. Kubernetes saw that the new pod wasn't answering within 3.6 to 5.4 s. Helm decided at 62.1 to 62.3 s, and the broken pod was gone at 71.6 to 72.5 s. The control, without --atomic, gave up at 62 s with the release marked failed and the broken pod left in place. The alert fired at 187 s, and recovery needed a person. So --atomic isn't what protects users (the rolling update already does that). What it removes is the stuck release and the need for a person. The alert reached pending but never fired in the atomic runs, and there's no Alertmanager, so nobody is told a rollback happened. I also made a mistake along the way: the first run tested a missing image, not the planned scenario. The script had reported the image as built when the build had failed without an error code, so it now checks the node's image list.",
        "measured": true,
        "numbers": [
            {
                "label": "Helm's automatic decision, 3 runs",
                "value": "62.1 / 62.2 / 62.3 s",
                "source": "docs/engineering/bad-release-drill.md, results table"
            },
            {
                "label": "User requests failed during the 3 runs",
                "value": "0 of 4,800",
                "source": "docs/engineering/bad-release-drill.md"
            },
            {
                "label": "Control without --atomic: alert fired at",
                "value": "187 s, release stays failed",
                "source": "docs/engineering/bad-release-drill.md, control table"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #17",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/17",
                "note": "Bad release drill with automatic rollback, and the demo guide"
            },
            {
                "type": "doc",
                "label": "docs/engineering/bad-release-drill.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/bad-release-drill.md",
                "note": "scenario, where the timeout comes from, three runs, the control and the limits"
            },
            {
                "type": "file",
                "label": "scripts/bad-release-drill.sh",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/scripts/bad-release-drill.sh",
                "note": "the drill as one script"
            },
            {
                "type": "file",
                "label": "docs/evidence/bad-release-control-no-atomic.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/bad-release-control-no-atomic.txt",
                "note": "the control run"
            }
        ],
        "verification": "Checked by reading bad-release-drill.md and comparing the quoted timings and counts with its tables. I did not re-run the drill. It was one laptop with a single-node Minikube cluster and small samples, and repeats of the same run differ by up to 18 percent."
    },
    {
        "id": "campusslot-pipeline-238-to-148-seconds",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Running CI jobs in parallel cut the pipeline from 238 to 148 seconds",
        "summary": "Setting up the test cluster never needed to wait for the tests. That's the median of three runs, so it's a small sample.",
        "date": "2026-10-06",
        "dateSource": "commit 2471aae (pull request #3), 2026-10-06; the secret-scan follow-up is pull request #15",
        "featured": false,
        "question": "Where does a push spend its time in CI, and is any of it waste?",
        "method": "I timed the finished runs on main as a baseline, then rebuilt the pipeline and ran it three times from a branch with workflow_dispatch so that the deployment really runs. I also counted how many past runs touched documentation only.",
        "result": "Median wall clock went from 238 s (range 211 to 275) to 148 s (range 115 to 205 over three runs), 38 percent faster, even though I added a new static-analysis job of about 55 s. The jobs used to run one after another: gates (about 34 s), build, scan and push (about 98 s), then deploy (about 97 s). But the deploy job spent about 58 s creating a kind cluster and installing the ingress controller before it needed the images, and only the push depended on the tests, not the build. Now the build, scans and cluster setup start at the same time as the gates, and the push waits for every gate. I also found that 13 of the 28 finished runs on main (46 percent) touched documentation only, so change detection now skips the heavy jobs for those. I then found that this had skipped the secret scan on a documentation-only change, so that scan now always runs (pull request #15). Three runs is a small sample.",
        "measured": true,
        "numbers": [
            {
                "label": "Pipeline wall clock, median before / after",
                "value": "238 s / 148 s",
                "source": "docs/engineering/ci-speed.md (3 runs after, range 115-205 s)"
            },
            {
                "label": "Share of past runs that were documentation-only",
                "value": "13 of 28 (46 percent)",
                "source": "docs/engineering/ci-speed.md"
            }
        ],
        "verdict": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #3",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/3",
                "note": "Run the build and cluster setup in parallel with the gates, and skip heavy jobs for docs"
            },
            {
                "type": "commit",
                "label": "2471aae",
                "href": "https://github.com/Ujjwaljain16/campusslot/commit/2471aae",
                "note": "Document the pipeline speed-up with the baseline, the three measured runs and the failure test"
            },
            {
                "type": "pr",
                "label": "Pull request #15",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/15",
                "note": "Run the secret scan on every change, including documentation-only ones"
            },
            {
                "type": "doc",
                "label": "docs/engineering/ci-speed.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/ci-speed.md",
                "note": "baseline, what changed, the three runs and the failure test"
            }
        ],
        "verification": "Checked by reading ci-speed.md and comparing the quoted medians, ranges and the 13-of-28 count. I did not re-run the pipeline. The numbers come from GitHub-hosted runners, with three runs after the change."
    },
    {
        "id": "campusslot-eks-first-apply-failed-then-destroyed",
        "kind": "investigation",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Trying Kubernetes on AWS: one failed apply, 45 minutes, about 6 cents",
        "summary": "One network setting made the first try fail. I fixed it, checked the cluster came up, and deleted everything. No app ever ran on it.",
        "date": "2026-10-05",
        "dateSource": "commit 80739c6 (2026-10-05) adds the Terraform; apply and destroy are recorded in docs/evidence/terraform-apply*.txt and terraform-destroy.txt",
        "featured": false,
        "question": "Does my Terraform for a VPC and an EKS cluster actually apply, and can I tear it down cleanly and cheaply?",
        "method": "I ran terraform plan (48 to add) and applied it to a real account in ap-south-1. When that failed, I diagnosed it with aws eks describe-nodegroup, fixed it and applied again. Then came terraform plan -destroy and apply, followed by an all-region check for anything left running. I chose public worker subnets and no NAT gateway on purpose, for cost (ADR 0001).",
        "result": "The first apply failed because the public subnets didn't assign public IPs, and EKS refuses a node group like that when there's no NAT gateway. The group ended up in CREATE_FAILED with Ec2SubnetInvalidConfiguration. Setting map_public_ip_on_launch = true fixed it, and the second apply succeeded. The destroy plan removed exactly the 48 resources about 45 minutes after creation. A final check found no cluster, VPC, subnet, NAT gateway, Elastic IP, instance, volume, load balancer, role or OIDC provider left in the region. The run used about 6 US cents of credit (my first estimate was 10). One limit: I never deployed an application to this cluster. It carried no workload, and Argo CD, Loki and Alloy ran only on the local Minikube cluster.",
        "measured": false,
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "80739c6",
                "href": "https://github.com/Ujjwaljain16/campusslot/commit/80739c6",
                "note": "Add Terraform for a VPC and EKS cluster with a reviewed, non-empty plan"
            },
            {
                "type": "file",
                "label": "docs/evidence/terraform-apply.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/terraform-apply.txt",
                "note": "the failed first apply (CREATE_FAILED, Ec2SubnetInvalidConfiguration)"
            },
            {
                "type": "file",
                "label": "docs/evidence/terraform-destroy.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/terraform-destroy.txt",
                "note": "ends with 'Apply complete! Resources: 0 added, 0 changed, 48 destroyed.'"
            },
            {
                "type": "file",
                "label": "docs/evidence/aws-final-sweep.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/aws-final-sweep.txt",
                "note": "the all-region check after the destroy"
            },
            {
                "type": "doc",
                "label": "ADR 0001",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/adr/0001-public-subnets-no-nat.md",
                "note": "public subnets without NAT, the cost and the first-apply failure"
            }
        ],
        "verification": "Checked by reading ADR 0001, README section 12, the failed-apply error line and the last line of terraform-destroy.txt (48 destroyed). I did not run Terraform or query AWS; the cost figure is the repository's own."
    },
    {
        "id": "campusslot-booking-rule-in-three-layers",
        "kind": "decision",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Let the database have the last word on double bookings",
        "summary": "Two requests can both see a free slot, so a database constraint gets the final say.",
        "date": "2026-10-06",
        "dateSource": "ADR 0002 (added in commit 96cceea, 2026-10-06); the concurrency test lives in backend/tests/test_postgres.py",
        "featured": true,
        "context": "The only thing this application must guarantee is that two confirmed bookings in one room never overlap. Checking that in application code alone leaves a race: two requests can both see a free slot and both insert.",
        "decision": "I used three layers. Request validation comes first (HTTP 422). Then an application overlap check names the blocking booking (HTTP 409). The final safety net is a PostgreSQL EXCLUDE USING gist constraint over tstzrange(start_time, end_time, '[)'), which the API also turns into HTTP 409. The ranges are half-open, so back-to-back slots are legal. A metric, campusslot_booking_conflicts_total{layer}, shows which layer caught each conflict.",
        "alternatives": [
            {
                "option": "An application check only",
                "whyNot": "It's simple, but wrong under concurrency."
            },
            {
                "option": "A database constraint only",
                "whyNot": "It's correct, but you get a raw database error with no useful message."
            },
            {
                "option": "SERIALIZABLE transactions or advisory locks",
                "whyNot": "These are correct too, but they move complexity into every write path."
            }
        ],
        "consequences": "The rule is checked redundantly, and I accepted that on purpose. SQLite can't express the constraint, so the fast tests run on SQLite and a separate PostgreSQL suite proves the constraint, including a concurrent race that creates exactly one booking. An idempotency key on the create request, so that a client retry can't create a second booking, is listed as the next production step. It isn't built.",
        "status": "adopted",
        "evidence": [
            {
                "type": "doc",
                "label": "ADR 0002",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/adr/0002-three-layer-conflict-protection.md",
                "note": "context, options, decision and consequences"
            },
            {
                "type": "test",
                "label": "test_postgres.py",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/backend/tests/test_postgres.py",
                "note": "test_simultaneous_identical_requests_create_exactly_one_booking, test_database_rejects_overlapping_rows_even_without_the_application_check, test_api_returns_409_from_the_database_layer_when_the_application_check_is_bypassed"
            },
            {
                "type": "commit",
                "label": "96cceea",
                "href": "https://github.com/Ujjwaljain16/campusslot/commit/96cceea",
                "note": "adds ADR 0002 and ADR 0001"
            }
        ],
        "verification": "Checked by reading ADR 0002 and listing the three PostgreSQL test names in test_postgres.py. I didn't run the tests. (ADR 0002 was added in commit 96cceea; the code predates the pull-request flow.)"
    },
    {
        "id": "campusslot-verify-image-attestations-before-deploy",
        "kind": "decision",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Only deploy images my own pipeline built",
        "summary": "Anyone who could write to the registry could have swapped an image. Now an image without proof of where it was built is refused.",
        "date": "2026-10-06",
        "dateSource": "pull request #6 (merge commit 354b89e), 2026-10-06",
        "featured": false,
        "context": "The pipeline scanned the images and pushed them with the commit SHA, but nothing proved afterwards that an image in the registry came from this pipeline and this commit. Anyone with write access to the registry could replace a tag, and the deploy job would install it.",
        "decision": "I added GitHub artifact attestations (build provenance and an SPDX SBOM from Syft) for both images, bound to the image digest. The deploy job runs gh attestation verify on each one, and installs nothing without a valid attestation made by this repository's workflow. No key is stored anywhere.",
        "alternatives": [
            {
                "option": "Rely on registry permissions",
                "whyNot": "Anyone with write access can move a tag, and the deploy wouldn't notice."
            },
            {
                "option": "cosign with a long-lived key",
                "whyNot": "That's a key to store, and one that can leak."
            },
            {
                "option": "cosign keyless",
                "whyNot": "This would work. GitHub attestations give the same workflow identity and are stored by GitHub, with less to set up."
            }
        ],
        "consequences": "An image from before the change now fails verification (docs/evidence/supply-chain.txt). A full pipeline run takes about a minute longer: 143 s without attestations, 202 and 214 s with them, though three runs is a small sample. The first end-to-end run found a bug in my own check (a wrong SPDX predicate type). Verification proves where the image came from, not that the code has no vulnerabilities; that's what the scans are for. Enforcing the same check inside the cluster with an admission policy is listed as the production step, and it isn't done.",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #6",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/6",
                "note": "Attest every image and verify it before the deploy, add Dependabot"
            },
            {
                "type": "doc",
                "label": "ADR 0012",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/adr/0012-attest-images-and-verify-before-deploy.md",
                "note": "options, decision, measured cost and the bug in the first check"
            },
            {
                "type": "doc",
                "label": "docs/engineering/supply-chain.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/supply-chain.md",
                "note": "what the pipeline does and what verification proves"
            },
            {
                "type": "file",
                "label": "docs/evidence/supply-chain.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/supply-chain.txt",
                "note": "an unattested image failing verification"
            }
        ],
        "verification": "Checked by reading ADR 0012 and supply-chain.md and comparing the 143 s against 202 and 214 s figures. I didn't run the pipeline or the verification."
    },
    {
        "id": "campusslot-backup-in-the-same-cluster-with-restore-drill",
        "kind": "decision",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "I deleted the data to prove the backup works",
        "summary": "The restore worked. But the backup lives in the same cluster, so losing the cluster loses it too.",
        "date": "2026-10-06",
        "dateSource": "pull request #5 (merge commit 6f22604), 2026-10-06",
        "featured": true,
        "context": "All the data lived in one PostgreSQL pod with one volume, and nothing copied it anywhere. And a backup that has never been restored is only a hope.",
        "decision": "A CronJob in the Helm chart runs pg_dump --format=custom to its own volume. It writes to a .partial name first and keeps the newest few files. scripts/restore-backup.sh restores into the live database inside one transaction. For the drill I wrote and checksummed 40 bookings, took a backup (4 s, 9,138 bytes), added 5 more bookings, ran DELETE FROM bookings with no WHERE clause, and restored. The row count and checksum were identical to the first state, and the constraints were present, including the overlap exclusion.",
        "alternatives": [
            {
                "option": "No backup",
                "whyNot": "A mistake or a lost volume would lose everything."
            },
            {
                "option": "Copy the backup off the cluster (for example to S3 in another region) or use a managed database with point-in-time recovery",
                "whyNot": "That's the production answer, and the document names it as the next step. I didn't build it for a course-sized project."
            }
        ],
        "consequences": "The restore worked, but this backup doesn't survive losing the node or the cluster. Its volume is separate from the database volume, so it covers a mistake or a corrupted database volume; lose the node or the cluster and both are gone. Recovery took 4 seconds for a 40-row database and grows with the data. The 5 rows written after the backup were lost, so the recovery point is the backup interval (at most 5 minutes with the dev schedule, at most 24 hours with the default). pg_dump is a snapshot, not point-in-time recovery.",
        "status": "partial",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #5",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/5",
                "note": "Add SLO alerts, runbooks, resilience fixes and a tested backup and restore"
            },
            {
                "type": "doc",
                "label": "docs/engineering/backup-drill.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/backup-drill.md",
                "note": "what was added, the six-step drill, the results and the limits"
            },
            {
                "type": "file",
                "label": "docs/evidence/backup-drill.txt",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/evidence/backup-drill.txt",
                "note": "the full transcript"
            },
            {
                "type": "file",
                "label": "scripts/restore-backup.sh",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/scripts/restore-backup.sh",
                "note": "the restore script"
            }
        ],
        "verification": "Checked by reading backup-drill.md and confirming the 40 rows, the 4-second restore, the 9,138-byte file and the limits. I didn't run the drill."
    },
    {
        "id": "campusslot-read-only-postgres-instead-of-extending-an-exception",
        "kind": "decision",
        "project": "CampusSlot",
        "projectId": "campusslot",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Fix the security exception instead of extending it",
        "summary": "My security scan had an exception that was about to expire. I could have moved the date, but I made the database's filesystem read-only instead.",
        "date": "2026-10-07",
        "dateSource": "pull request #24 (merge commit 3b94beb), 2026-10-07",
        "featured": false,
        "context": "The Trivy exception for the PostgreSQL container (KSV-0014, a writable root filesystem) had an expiry date. Once it passed, the static-analysis job would have started failing on later code pushes.",
        "decision": "I could have just moved the date. Instead, PostgreSQL now runs with readOnlyRootFilesystem and gets two emptyDir volumes for the paths it writes besides its data volume: the socket directory (memory-backed) and /tmp. Then I deleted the exception.",
        "alternatives": [
            {
                "option": "Extend the exception's expiry date",
                "whyNot": "That only moves the problem, and leaves a known weakness accepted without a reason."
            }
        ],
        "consequences": "PostgreSQL still works with the read-only filesystem, and the change was checked three ways. The same settings in Docker refuse a write to /etc while the database accepts writes. The real chart ran on a throw-away local kind cluster with the real published images: rooms 200, booking 201, the same slot 409, and the booking was still there after restarting the database pod. The deploy job's own smoke test on main gave HTTP 201 then 409 (my report, not re-checked).",
        "status": "adopted",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #24",
                "href": "https://github.com/Ujjwaljain16/campusslot/pull/24",
                "note": "Run PostgreSQL read-only and drop the expiring Trivy exception"
            },
            {
                "type": "commit",
                "label": "3b94beb",
                "href": "https://github.com/Ujjwaljain16/campusslot/commit/3b94beb",
                "note": "the merge of the change"
            },
            {
                "type": "doc",
                "label": "docs/engineering/static-analysis.md",
                "href": "https://github.com/Ujjwaljain16/campusslot/blob/HEAD/docs/engineering/static-analysis.md",
                "note": "how the scan and its accepted exceptions are handled"
            }
        ],
        "verification": "Checked by reading the pull request description (the read-only filesystem, the two volumes, the Docker check and the kind-cluster check it reports) and static-analysis.md, which says the exception was removed instead of extended. I didn't re-run those checks."
    },
    {
        "id": "typeaheadx-cache-invalidation-never-invalidated",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "My cache invalidation never deleted anything: the key names didn't match",
        "summary": "Reads used one key name and deletes used another. One function now builds the name for both.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); finding F-03 in docs/postmortems.md",
        "featured": false,
        "question": "The architecture says a flush invalidates the cached suggestions for the prefixes it changed. So does a new query actually show up after a flush?",
        "method": "I tried the simplest end-to-end loop: GET /suggest?q=zzq (cached as an empty result), POST /search five times, flush, GET again, and read the key's remaining TTL from the debug endpoint. Then I wrote two tests that run the loop.",
        "result": "After a flush the result stayed empty, and the debug endpoint showed the key still alive with 288 s of TTL left. Reads cached under suggestion:<prefix> while the batch worker deleted suggest:<prefix>. They were two hand-written strings that never matched. Now one function builds the key for reads, invalidation and the debug endpoint, and invalidation is batched per node. It's still best-effort, though. A reader that loaded from PostgreSQL before a commit can put the old value back after the delete, and that entry lives at most the 300 s TTL. Closing that gap needs versioned keys or write-through.",
        "measured": false,
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "test",
                "label": "test_batch_worker.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_batch_worker.py",
                "note": "test_invalidation_deletes_exactly_the_keys_the_read_path_uses"
            },
            {
                "type": "test",
                "label": "test_api_integration.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_api_integration.py",
                "note": "test_search_then_flush_makes_the_new_query_visible_despite_a_cached_empty_result"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "symptom, root cause, fix, trade-off and lesson for each finding"
            }
        ],
        "verification": "Checked by reading postmortems.md finding 1 and the two test names in the repository. I did not re-run the loop. The repository's mutation check (benchmarks/mutation_smoke.py, mutant M1) puts this exact defect back in, and the suite fails."
    },
    {
        "id": "typeaheadx-one-redis-node-down-took-the-api-down",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "One dead Redis node broke my API because of the client's default retries",
        "summary": "The client quietly retried, so a 250 ms timeout took 7.65 s and tied up the threads.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); ADR-004 and finding F-07 in docs/postmortems.md",
        "featured": true,
        "question": "Two thirds of the keys live on healthy nodes. Why would stopping one Redis node take down the API?",
        "method": "I ran benchmarks/run_bench.py --scenario outage at 100 requests per second. It stops one Redis container for 20 s and, separately, pauses one, with a per-second timeline of successes and two repetitions each. Then I timed a single Redis call directly, with a 250 ms timeout, against a black-holed address and a refused port.",
        "result": "With one Redis node down, the original code gave 36-38% errors and about 16-17 s with zero successful requests. It logged the error and treated it as a miss, which sounds fine, but the endpoint is synchronous in a 40-thread pool. Each request routed to the dead node blocked a thread on its socket timeout for the GET and again for the SET, so after about 40 of those nothing could be served. A per-node circuit breaker with 250 ms timeouts helped, but the timeline still showed a 5 s stall at the moment of failure. The real cause was the client: by default, redis-py 6 retries failed commands three times with exponential backoff. So a 250 ms timeout took 7.65 s against a black hole and 4.8 s against a refused port, against 0.25 s with retries disabled. With the breaker in and retries off, the same runs show 0 errors and a p99 of about 9 ms. The setup was one Windows laptop (16 logical CPUs, 16 GB), with Docker Desktop running PostgreSQL 15 and three Redis 7 nodes, one uvicorn worker, loopback, and synthetic keystroke traffic drawn from a 150,000-row dataset. There's no production traffic.",
        "measured": true,
        "numbers": [
            {
                "label": "Errors at 100 rps with one node stopped or frozen, original / now",
                "value": "36-38% / 0%",
                "source": "docs/postmortems.md finding 2; benchmarks/results/ab_baseline and ab2_final2 (2 repetitions each)"
            },
            {
                "label": "Seconds with zero successful requests, original",
                "value": "about 16-17 s",
                "source": "docs/postmortems.md finding 2"
            },
            {
                "label": "A 250 ms timeout, with redis-py's default retries / retries off",
                "value": "7.65 s (black hole), 4.8 s (refused) / 0.25 s",
                "source": "docs/adrs/004-cache-failure-handling.md"
            },
            {
                "label": "p99 with a node down, now",
                "value": "about 9 ms",
                "source": "docs/adrs/004-cache-failure-handling.md"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "doc",
                "label": "ADR-004",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/004-cache-failure-handling.md",
                "note": "problem, alternatives, decision and consequences"
            },
            {
                "type": "test",
                "label": "test_cache_resilience.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_cache_resilience.py",
                "note": "a dead node costs one call; a single probe among 16 racing threads; a failed call is bounded under 1 s with a real black-holed socket"
            },
            {
                "type": "file",
                "label": "backend/app/utils/breaker.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/app/utils/breaker.py",
                "note": "the per-node circuit breaker"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "symptom, root cause, fix, trade-off and lesson for each finding"
            }
        ],
        "verification": "Checked by reading ADR-004 and the post-mortem, and confirming that the committed outage result files exist under benchmarks/results. I did not re-run the outage scenarios. There were two repetitions per case."
    },
    {
        "id": "typeaheadx-lost-updates-in-the-flush",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Parallel workers were losing about two thirds of my counter updates",
        "summary": "Each worker read the old count, added to it and wrote it back over the others. The database now does the adding, and nothing is lost.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); finding F-06 in docs/postmortems.md",
        "featured": false,
        "question": "Does the batch flush keep every popularity increment when more than one process flushes at once?",
        "method": "benchmarks/exp_lost_update.py starts 6 processes, each doing 40 flushes of 3 increments on the same query, so the total should be 720. I ran it against the original code and the fixed code. With one process, the original loses nothing.",
        "result": "The original stored 234 and 216 of the expected 720 in two runs (67.5% and 70.0% lost), and the fixed code stored 720. It's a classic lost update: SELECT the row, add in Python, UPSERT the computed value. With one worker you never see it. The merge now happens in SQL under the row lock (historical_count = queries.historical_count + EXCLUDED.historical_count). The decay is computed on the database clock, and rows go in in sorted order so overlapping batches can't deadlock. All of that is one INSERT ... SELECT FROM unnest(...) statement. A flush of 100 queries also went from about 500 ms to about 14 ms. The same path had a related fault. One 6,000-character query in a batch made PostgreSQL reject its index entry, and the whole batch of five events was dropped silently. Now queries are validated once, centrally, and a rejected batch is bisected to drop only the bad row. If the database is unreachable, the remainder is re-queued. A committed batch is never re-queued, so nothing is double counted. The trade-off is that the decay formula now lives both in SQL and in a Python reference class, with a test that pins one to the other.",
        "measured": true,
        "numbers": [
            {
                "label": "Increments stored of 720 expected, original (2 runs) / fixed",
                "value": "234 and 216 / 720",
                "source": "benchmarks/results/experiments/lost_update.jsonl"
            },
            {
                "label": "Share lost, original",
                "value": "67.5% and 70.0%",
                "source": "benchmarks/results/experiments/lost_update.jsonl"
            },
            {
                "label": "Flush of 100 queries, original / fixed",
                "value": "about 500 ms / about 14 ms",
                "source": "docs/postmortems.md finding 3; benchmarks/exp_flush_duration.py"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "test",
                "label": "test_repository_pg.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_repository_pg.py",
                "note": "test_concurrent_flushers_do_not_lose_updates, against real PostgreSQL"
            },
            {
                "type": "test",
                "label": "test_batch_worker.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_batch_worker.py",
                "note": "the seven batch-failure cases: poison row, bisect, re-queue, no double count"
            },
            {
                "type": "file",
                "label": "benchmarks/exp_lost_update.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/exp_lost_update.py",
                "note": "the experiment"
            },
            {
                "type": "file",
                "label": "lost_update.jsonl",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/results/experiments/lost_update.jsonl",
                "note": "the raw results: baseline 234 and 216 of 720, fixed 720"
            }
        ],
        "verification": "Checked by reading the committed lost_update.jsonl (234 and 216 of 720, 67.5% and 70.0%; fixed 720) and the post-mortem. I did not re-run the experiment. It was one machine with 6 processes."
    },
    {
        "id": "typeaheadx-frozen-postgres-starved-the-service",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "A frozen database took down even the cached requests",
        "summary": "Requests waiting on the database used up every thread, so for 14 seconds nothing got through. Now they give up quickly.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); ADR-006 and finding F-27 in docs/postmortems.md",
        "featured": false,
        "question": "What does the API do when PostgreSQL stops answering but doesn't close its connections, like a frozen process or a stuck failover would?",
        "method": "I ran docker pause on the PostgreSQL container for 20 s at about 60 requests per second, two repetitions per variant, with a per-second timeline. Then I measured what the protection costs when everything is healthy, in four interleaved repetitions at 400 requests per second of all-miss traffic.",
        "result": "The original went 14 s with zero successful requests, and requests hung for about 6 s, even ones that could have been answered from the cache. You can't interrupt a synchronous driver call from the client side. When a server freezes, the kernel still ACKs, so no TCP timeout ever fires, and every cache miss holds one of the 40 request threads. Reads now go through a 2 s deadline, a bulkhead of at most 15 calls with a 50 ms wait for a slot, and a circuit breaker. Misses fail instantly with 503 and Retry-After while cache hits keep being served. That gave 0 seconds without a success, a slowest request of 2.0 s and a p99 of 12-18 ms. The error rate hasn't changed (about 26-32%, because misses can't be answered), but the errors come back immediately. When everything is healthy, it costs about 0.4 ms median on the miss path. The fix also introduced a regression, which was then measured away. The first guard rejected instantly at 12 slots and let saturation open the breaker, which produced spurious 503s in 3 of 6 runs. Raising the limit to the pool size and not letting saturation trip the breaker gave 0 of 4. The setup was one Windows laptop (16 logical CPUs, 16 GB), with Docker Desktop running PostgreSQL 15 and three Redis 7 nodes, one uvicorn worker, loopback, and synthetic keystroke traffic drawn from a 150,000-row dataset. There's no production traffic.",
        "measured": true,
        "numbers": [
            {
                "label": "Seconds with zero successful requests during a 20 s freeze, original / now",
                "value": "14 / 0",
                "source": "docs/adrs/006-write-path-durability-and-db-deadlines.md (2 repetitions)"
            },
            {
                "label": "Slowest request, original / now",
                "value": "about 6 s / 2.0 s",
                "source": "docs/adrs/006-write-path-durability-and-db-deadlines.md"
            },
            {
                "label": "p99, original / now",
                "value": "about 5 s / 12-18 ms",
                "source": "docs/adrs/006-write-path-durability-and-db-deadlines.md"
            },
            {
                "label": "Added median latency on the healthy miss path",
                "value": "about 0.4 ms",
                "source": "docs/postmortems.md finding 5 (4 interleaved repetitions)"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "doc",
                "label": "ADR-006",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/006-write-path-durability-and-db-deadlines.md",
                "note": "the read deadline, bulkhead and breaker, and why writes are deliberately not guarded"
            },
            {
                "type": "file",
                "label": "backend/app/database/guard.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/app/database/guard.py",
                "note": "the guard"
            },
            {
                "type": "test",
                "label": "test_database_guard.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_database_guard.py",
                "note": "tests of the guard"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "symptom, root cause, fix, trade-off and lesson for each finding"
            }
        ],
        "verification": "Checked by reading ADR-006, the post-mortem and the guard's test file name. I did not re-run the freeze. There were two repetitions per variant. The guard doesn't tear down the hung connection, so up to 15 worker threads can stay blocked until the database answers."
    },
    {
        "id": "typeaheadx-trending-ranking-did-not-trend",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "My \"trending\" feature never looked at recent activity",
        "summary": "The docs described a formula, but the query sorted by all-time count. The recent count was saved and never read.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); ADR-005 and finding F-10 in docs/postmortems.md",
        "featured": false,
        "question": "The documentation says results are ranked by historical_count + 10 x recent_count. Is that what the query does?",
        "method": "I read the SQL against the documented formula and the index statistics, then ran an end-to-end test: 120 searches for one query, flush, and read the ranking.",
        "result": "The documented formula was never implemented: the SQL ordered by historical_count only. recent_count was written and never read, and the index meant to support it had zero scans. Just wiring the stored value in wouldn't have been enough either. A stored decayed value only decays when the row is written, so a query that went viral yesterday and was never searched again would stay boosted forever. The score is now decayed when it's read: score = historical_count + beta x recent_count x exp(-lambda x hours since update), with the same lambda as the write path. Queries never searched through /search sort exactly as before. End to end, 120 searches make a query with count 347 rank above one with count 987, and with no new writes it drops back as the decay proceeds. The cost is that the score is computed for every row matching the prefix. The worst case, a one-character prefix matching 6,177 rows, went from 4.4 to 5.2 ms (EXPLAIN ANALYZE, same plan). Beta and lambda are the documented defaults, not tuned on real traffic.",
        "measured": true,
        "numbers": [
            {
                "label": "Worst-case one-character prefix (6,177 rows), before / after",
                "value": "4.4 ms / 5.2 ms",
                "source": "docs/adrs/005-read-time-trending-ranking.md (EXPLAIN ANALYZE)"
            },
            {
                "label": "120 searches: count of the boosted query / count it outranks",
                "value": "347 / 987",
                "source": "docs/postmortems.md finding 6"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "doc",
                "label": "ADR-005",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/005-read-time-trending-ranking.md",
                "note": "alternatives (stored value, periodic decay job, precomputed top-K), decision and consequences"
            },
            {
                "type": "test",
                "label": "test_trending.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_trending.py",
                "note": "ranking tests, including that the decay formula in SQL matches the Python reference"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "symptom, root cause, fix, trade-off and lesson for each finding"
            }
        ],
        "verification": "Checked by reading ADR-005, the post-mortem and the test file name. I did not re-run the EXPLAIN. The data is a local 150,000-row sample."
    },
    {
        "id": "typeaheadx-unbounded-write-buffer-and-50mb-post",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Anyone could send my API a 50 MB search query",
        "summary": "It said OK and kept the whole thing in memory. Now there's a size limit, and when the queue is full it says so.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); findings F-11 and the write-freeze experiment",
        "featured": false,
        "question": "What can an anonymous client do to the service through POST /search, and what happens to the write buffer while the database is frozen?",
        "method": "I sent a single 50 MB POST /search. Then I ran benchmarks/exp_write_freeze.py, which sends 150,000 unique POSTs while the database is frozen and then lets it recover, and compared the original with the fixed code.",
        "result": "The 50 MB body was accepted (HTTP 200, about 147 MB more server memory) and queued as one query. With the database frozen, the original accepted all 150,000 unique queries. Its buffer held 149,492 of them and its memory grew from 81.9 to 112.5 MB, and all 150,000 persisted after recovery. The fix is a 16 KiB body limit (also for chunked bodies), a 200-character query limit and a cap of 50,000 distinct queries in the buffer. Beyond the cap, clients get an explicit 503 and Retry-After. The same experiment then gave 50,537 accepted and persisted, 99,463 rejected with 503, and memory going from 83.1 to 98.9 MB. An early reading of this experiment as '99% data loss' was a measurement bug, and I retracted it: the problem is unbounded memory, not loss. One thing is still open. There's no authentication or rate limiting, so anyone can inject suggestions, and fixing that needs a gateway or a product decision.",
        "measured": true,
        "numbers": [
            {
                "label": "Server memory while the database is frozen and 150,000 unique queries are posted, original / fixed",
                "value": "81.9 to 112.5 MB / 83.1 to 98.9 MB",
                "source": "benchmarks/results/experiments/write_freeze.jsonl"
            },
            {
                "label": "Queries rejected with 503 by the fixed code",
                "value": "99,463 of 150,000 (50,537 accepted, all persisted)",
                "source": "benchmarks/results/experiments/write_freeze.jsonl"
            },
            {
                "label": "Memory added by one 50 MB POST, original",
                "value": "about 147 MB",
                "source": "docs/postmortems.md finding 8"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "file",
                "label": "write_freeze.jsonl",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/results/experiments/write_freeze.jsonl",
                "note": "raw results for the baseline and the fixed code"
            },
            {
                "type": "file",
                "label": "benchmarks/exp_write_freeze.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/exp_write_freeze.py",
                "note": "the experiment"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "findings 4 and 8, including what is still open"
            }
        ],
        "verification": "Checked by reading the committed write_freeze.jsonl (baseline 150,000 accepted, 81.9 to 112.5 MB; fixed 50,537 accepted, 99,463 rejected, 83.1 to 98.9 MB) and the post-mortem. I did not re-run it."
    },
    {
        "id": "typeaheadx-cache-stampede-single-flight",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "200 identical requests now cost one database query, not up to ten",
        "summary": "Identical requests that arrive together now wait for one answer. It's per process, so several workers can still run one query each.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); optimization O-4 in docs/optimizations.md",
        "featured": false,
        "question": "When a lot of requests miss the cache for the same prefix at once, how many times does the database run the same query?",
        "method": "I sent 200 simultaneous requests for each of 20 prefixes, in five interleaved repetitions of original against current. I counted the exact statements in the PostgreSQL log instead of inferring them from latency.",
        "result": "The original ran 3.5 to 10.1 queries per prefix, depending on the session. I added a per-process single-flight, where identical misses that arrive together wait for one load. With it, the database ran exactly 1.0 in all 15 runs, and the burst median latency fell from about 430 ms to about 180 ms. The PostgreSQL log isn't available on the Linux CI runner, so transactions were counted there instead: about 17-20 per key for the original against about 2 per key now (p50 383 ms to 121 ms). So the exact 1.0 is the laptop result. The single-flight is per process, which means that with several workers each one can still run one query. I considered a shared Redis lock and didn't build it, because the per-process version already removes the amplification I observed.",
        "measured": true,
        "numbers": [
            {
                "label": "Database queries per prefix, original / current",
                "value": "3.5-10.1 / 1.0 (15 of 15 runs)",
                "source": "docs/optimizations.md O-4 (exact statement count from the PostgreSQL log)"
            },
            {
                "label": "Burst p50, original / current",
                "value": "about 430 ms / about 180 ms",
                "source": "docs/benchmarks.md"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "doc",
                "label": "docs/optimizations.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/optimizations.md",
                "note": "O-4: problem, change, result and the alternatives not taken"
            },
            {
                "type": "doc",
                "label": "docs/benchmarks.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/benchmarks.md",
                "note": "the headline table with the stampede row and the measurement conditions"
            }
        ],
        "verification": "Checked by reading optimizations.md O-4 and the benchmarks table (3.5-10.1 to 1.0, 430 to 180 ms). I did not re-run it. The setup was one Windows laptop (16 logical CPUs, 16 GB), with Docker Desktop running PostgreSQL 15 and three Redis 7 nodes, one uvicorn worker, loopback, and synthetic keystroke traffic drawn from a 150,000-row dataset. There's no production traffic."
    },
    {
        "id": "typeaheadx-benchmark-harness-measurement-traps",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "My benchmark was lying to me in four different ways",
        "summary": "It never sent the load I thought it did, a slow timer inflated the results, and the same code ran twice as fast two hours later.",
        "date": "2026-10-15",
        "dateSource": "pull request #1 (squash commit b5d2a76), 2026-10-16 IST (2026-10-15 UTC); finding 10 in docs/postmortems.md and docs/benchmarks.md",
        "featured": true,
        "question": "Are the original benchmark's numbers, and the first numbers that replaced them, measuring the service or the instrument?",
        "method": "I calibrated the load generator against /health and repeated identical code across hours. Every original-versus-current pair was compared in interleaved order (A, B, A, B), with three repetitions per point, medians with ranges, and block-bootstrap confidence intervals on the raw per-request data.",
        "result": "There were four problems with the measurements, and each one is now fixed or avoided. (1) The original benchmark was closed-loop. It sent chunks of 100 and waited, so '100,000 concurrent requests' never had more than 100 in flight, and a slow server simply received fewer requests. The new generator is open-loop: it schedules arrivals at a fixed rate and measures latency from the intended send time, so queueing isn't hidden (coordinated omission). (2) The first replacement generator lied too. asyncio.sleep(1 ms) took 12-15 ms on Windows (a power-throttled timer), which inflated every latency by up to 15 ms, and a psutil call holding the GIL added jitter. Spinning before each send, persistent connections and recording dispatch lag fixed it. (3) The machine drifts. Identical baseline code measured 3.5-4 ms p50 in one hour and 1.8-2 ms two hours later, with a knee at 300 rps against 650 rps. That's why every headline comparison is interleaved. (4) One result confirmed the hypothesis too neatly, and it was wrong. An early 'about 99% data loss' during a database freeze was a measurement bug, so the claim was deleted. The first matrix wasn't interleaved, so the drift made it invalid, and it's kept only as a sanity set.",
        "measured": true,
        "numbers": [
            {
                "label": "asyncio.sleep(1 ms) on the Windows laptop",
                "value": "12-15 ms",
                "source": "docs/postmortems.md finding 10"
            },
            {
                "label": "Identical baseline code, p50 an hour apart",
                "value": "3.5-4 ms / 1.8-2 ms",
                "source": "docs/postmortems.md finding 10"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "file",
                "label": "benchmarks/loadgen.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/benchmarks/loadgen.py",
                "note": "the open-loop load generator"
            },
            {
                "type": "doc",
                "label": "docs/benchmarks.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/benchmarks.md",
                "note": "method, headline results and every caveat"
            },
            {
                "type": "doc",
                "label": "docs/postmortems.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md",
                "note": "finding 10: measuring the system without fooling myself"
            }
        ],
        "verification": "Checked by reading postmortems.md finding 10 and benchmarks.md, and listing the generator file. I did not re-run the calibration."
    },
    {
        "id": "typeaheadx-linux-ci-runner-original-collapses",
        "kind": "investigation",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "The speed-up held on a Linux runner too, not just my laptop",
        "summary": "At 500 requests a second, the original managed 61 and the current version kept up. The test machine is shared, so single results are noisy.",
        "date": "2026-10-15",
        "dateSource": "GitHub Actions run 38814469507 of benchmark.yml on 2026-10-15; documented in pull request #3 (2026-10-16 IST (2026-10-15 UTC))",
        "featured": false,
        "question": "Is the laptop result just a Windows artifact, or does the direction hold on Linux and with more than one worker?",
        "method": "I set up a workflow that runs the same interleaved original-versus-current comparison on a GitHub-hosted Ubuntu runner (4 vCPU shared with PostgreSQL, Redis and the load generator), with 1 and 2 workers and three repetitions per point.",
        "result": "Linux agrees with the laptop on direction and size: per-request CPU is cut by roughly half or more, and the original saturates much earlier. At 500 requests per second with one worker, the original served 61 OK per second (the median of three runs) and its worst run failed 99.5% of requests, while the current code served 500 OK per second (p50 1.09 ms, p99 3.9 ms, CPU 44%). At 900 rps the original served nothing, and the current code served 900 OK per second (p99 6.7 ms, CPU 78%). With 2 workers, the current code ran 1,500 rps with no errors while the original collapsed. There are limits. The runner is shared and noisy, so single points are unreliable. The saturation knees weren't bracketed, because the original had already collapsed at the first overloaded rate tried. Nothing beyond 2 workers was measured.",
        "measured": true,
        "numbers": [
            {
                "label": "500 rps, 1 worker, successful requests per second, original / current",
                "value": "61 (worst run 99.5% errors) / 500",
                "source": "docs/benchmarks.md, Linux section (run 38814469507)"
            },
            {
                "label": "900 rps, 1 worker, successful requests per second, original / current",
                "value": "0 / 900",
                "source": "docs/benchmarks.md, Linux section"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #3",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/3",
                "note": "Showcase polish: docs, README, frontend tests and the Linux CI benchmark"
            },
            {
                "type": "benchmark",
                "label": "GitHub Actions run 38814469507",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/actions/runs/38814469507",
                "note": "the benchmark workflow run (conclusion: success)"
            },
            {
                "type": "file",
                "label": ".github/workflows/benchmark.yml",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/.github/workflows/benchmark.yml",
                "note": "the workflow that reproduces it"
            },
            {
                "type": "doc",
                "label": "docs/benchmarks.md",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/benchmarks.md",
                "note": "the Linux section and its noise caveats"
            }
        ],
        "verification": "Checked by confirming with the GitHub CLI that the run exists and concluded successfully, and reading the Linux section of benchmarks.md. I did not re-run the workflow."
    },
    {
        "id": "typeaheadx-circuit-breaker-and-retries-off",
        "kind": "decision",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "One dead Redis node shouldn't take down the rest",
        "summary": "With a node down, errors went from 36-38% to none. The app stops asking the dead node and reads from the database instead.",
        "date": "2026-10-15",
        "dateSource": "ADR-004, dated 2026-10-16 IST (2026-10-15 UTC), implemented in pull request #1",
        "featured": false,
        "context": "The read path is synchronous Python in a 40-thread pool. With one of three Redis nodes dead, each request routed to it blocked a thread until its socket timed out. After about 40 of those the pool was exhausted, even for requests that healthy nodes could have answered: 36-38% errors at 100 rps.",
        "decision": "I gave each Redis node its own circuit breaker. The first failure opens it for 5 s, with 0-20% jitter so processes don't probe in lock-step. While it's open, operations on that node are skipped as a miss with no network I/O. Then exactly one probe is allowed, and success closes it. Socket and connect timeouts are 250 ms, since a miss only costs about 5 ms from PostgreSQL. Client retries are off. The client is created lazily, so a node that's down at start-up gets probed again later. Ring membership isn't changed automatically.",
        "alternatives": [
            {
                "option": "Remove the dead node from the ring",
                "whyNot": "This remaps a third of the keyspace onto the survivors, and it needs health checking and agreement between processes."
            },
            {
                "option": "Shorter timeouts only",
                "whyNot": "This limits what each call costs, but you still pay it for every request routed to the dead node."
            },
            {
                "option": "An async Redis client",
                "whyNot": "This removes the thread-per-request cost, but it's a rewrite and doesn't by itself stop calling a dead dependency."
            }
        ],
        "consequences": "With a node stopped or frozen for 20 s at 100 rps, I measured 0 errors and a p99 of about 9 ms, against 36-38% errors before. A failed node's keys become cold misses that PostgreSQL absorbs. Invalidations sent while its breaker is open are skipped, so a node that was only partitioned can keep stale entries until the TTL. The breaker is per process, so with N workers each one discovers the failure on its own with one failed call. A mutation check that puts the default retries back is caught by the suite.",
        "status": "adopted",
        "evidence": [
            {
                "type": "doc",
                "label": "ADR-004",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/004-cache-failure-handling.md",
                "note": "problem, the four alternatives, decision and consequences"
            },
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "file",
                "label": "backend/app/utils/breaker.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/app/utils/breaker.py",
                "note": "the breaker, shared with the database guard"
            },
            {
                "type": "test",
                "label": "test_cache_resilience.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_cache_resilience.py",
                "note": "dead node costs one call; single probe among racing threads; failed probe re-opens"
            }
        ],
        "verification": "Checked by reading ADR-004 and listing the breaker and its test file. I didn't run the tests."
    },
    {
        "id": "typeaheadx-writes-at-most-once-reads-guarded",
        "kind": "decision",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Keep search alive when the database hangs",
        "summary": "In a 20-second freeze, some requests still succeeded in every second. The slowest took 2.0 s.",
        "date": "2026-10-15",
        "dateSource": "ADR-006, dated 2026-10-16 IST (2026-10-15 UTC), implemented in pull request #1",
        "featured": true,
        "context": "Selections arrive in bursts and are flushed in batches. Separately, a hung database froze the whole service. That left two linked questions: what durability to promise for writes, and how to survive a hung database.",
        "decision": "Reads: database calls run on at most 15 daemon worker threads (the pool size), and the request thread waits at most 2 s. A caller that can't get a slot within 50 ms gets a 503 instead of being queued. The first timeout or connection error opens a breaker for 5 s, so misses fail instantly while cache hits are untouched. Writes: they're added up in process memory (bounded at 50,000 distinct queries, then 503 and Retry-After) and flushed as one atomic statement every 10 s or 100 distinct queries, at most once, with no deadline. If the database is unreachable, the uncommitted remainder is re-queued. A rejected batch is bisected so only the bad row is dropped, and a committed batch is never re-queued.",
        "alternatives": [
            {
                "option": "statement_timeout, TCP keepalives or tcp_user_timeout",
                "whyNot": "These work on the server side or in the kernel, and none of them helps when the server process is frozen but the kernel still ACKs."
            },
            {
                "option": "An async driver with task cancellation",
                "whyNot": "This is the right long-term answer, but it means rewriting the repository, service, endpoints and flush."
            },
            {
                "option": "Retrying writes with a deadline",
                "whyNot": "A timed-out write may still execute when the database resumes, so retrying or re-queueing it would double count."
            },
            {
                "option": "A journal or message broker for the write buffer",
                "whyNot": "The measured exposure is at most about 10 s of counter increments on a crash, which doesn't justify the operational cost."
            }
        ],
        "consequences": "In a 20 s database freeze, I measured 0 seconds without a success, with the slowest request at 2.0 s. The guard adds about 0.4 ms on the healthy miss path. A crash loses at most one flush window of popularity counters. The ADR accepts that because they're statistics, not financial data, and says to revisit it if the counters ever feed something that must be exact. Writes still block while the database is frozen, and up to 15 worker threads can stay stuck in hung calls because the guard doesn't tear down the connection.",
        "status": "adopted",
        "evidence": [
            {
                "type": "doc",
                "label": "ADR-006",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/006-write-path-durability-and-db-deadlines.md",
                "note": "the decisions, the alternatives and the residual risks"
            },
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "file",
                "label": "backend/app/database/guard.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/app/database/guard.py",
                "note": "the read guard"
            },
            {
                "type": "file",
                "label": "backend/app/write_buffer/batch_worker.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/app/write_buffer/batch_worker.py",
                "note": "the flush: bisect, re-queue and the bounded buffer"
            }
        ],
        "verification": "Checked by reading ADR-006 and listing the guard and the batch worker. I didn't run them."
    },
    {
        "id": "typeaheadx-trending-score-decayed-at-read-time",
        "kind": "decision",
        "project": "TypeAheadX",
        "projectId": "typeaheadx",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "origin": "personal (the original app is a course project; this work followed it)",
        "authors": [
            "Ujjwaljain16"
        ],
        "title": "Old trends should fade even if nobody searches them again",
        "summary": "A stored score only fades when its row is written again. So I work the score out when someone searches.",
        "date": "2026-10-15",
        "dateSource": "ADR-005, dated 2026-10-16 IST (2026-10-15 UTC), implemented in pull request #1",
        "featured": false,
        "context": "ADR-003 stores a decayed recent_count per query and updates it on flush. But the ranking itself was never implemented, and a stored decayed value only decays when the row is written.",
        "decision": "I apply the rest of the decay at read time: score = historical_count + beta x recent_count x exp(-lambda x hours since last_decay_at). Beta is 10 and lambda is 0.5 per hour, shared with the write path. Ties fall back to historical_count descending, then query ascending, so rows never searched through /search sort exactly as before. The displayed count stays historical_count. I dropped the expression index, because an index can't express a score that depends on the time, and the prefix index already narrows the candidates.",
        "alternatives": [
            {
                "option": "Rank by the stored value",
                "whyNot": "This is wrong for idle queries: one that went viral and was never searched again would stay boosted."
            },
            {
                "option": "A periodic decay job over the whole table",
                "whyNot": "That's O(rows) work on a schedule, which ADR-003 wanted to avoid."
            },
            {
                "option": "Precompute top-K per prefix on write",
                "whyNot": "This gives the fastest reads but needs much more machinery, and 150,000 rows don't justify it."
            }
        ],
        "consequences": "Result order can now differ from raw counts, which is the point. The score is computed for every row matching the prefix (worst case 4.4 to 5.2 ms for a one-character prefix). Results are cached, so a trend only shows up after the next invalidation, and an old order can survive up to 300 s in the invalidation race. Beta and lambda aren't tuned against real traffic.",
        "status": "adopted",
        "evidence": [
            {
                "type": "doc",
                "label": "ADR-005",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/adrs/005-read-time-trending-ranking.md",
                "note": "problem, four alternatives, decision, consequences and what is open"
            },
            {
                "type": "pr",
                "label": "Pull request #1",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/pull/1",
                "note": "Fixes for correctness and reliability, trending ranking and the database guard, plus CI, benchmarks and reports (squash commit b5d2a76)"
            },
            {
                "type": "test",
                "label": "test_trending.py",
                "href": "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/backend/tests/test_trending.py",
                "note": "the ranking behaviour"
            }
        ],
        "verification": "Checked by reading ADR-005 and listing the test file. I didn't run the queries."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-doctor-overhead-and-the-resorting-bug",
        "kind": "investigation",
        "title": "Profiling cut my debugger's worst UI lag from 600 to 31 ms",
        "summary": "Every question sorted all 256 samples again, which held up the page. Now they stay sorted as they arrive.",
        "date": "2026-10-21",
        "dateSource": "commits 588ea6f and 45a9ca8 (2026-10-21)",
        "question": "What does the Stream Doctor cost the page at about 500 events per second and under a 20,000-event burst, and is the plan's target of \"under 2% CPU at 500 events/s\" true?",
        "method": "I ran `npm run bench -- --doctor all --runs 5` against a production build in Chrome in October 2026 and took medians of five runs. There were three arms: recording off (the viewer alone), recording on with the Doctor panel closed (the normal state), and panel open. The first measurement of the build was far worse, so I took a profile.",
        "result": "Under the burst, the first build had a timer lateness (p95) of about 600 ms and a worst frame near 900 ms. The profile showed why: every time a rule asked for a quantile, the code re-sorted a 256-sample window, and that took about three of eight seconds of main-thread time. Keeping the window sorted as samples arrive got rid of it. Now, under the 20,000-event burst, p95 timer lateness is 16 / 31 / 36 ms with the Doctor off / closed / open, with 0 / 7 / 10 long frames. At about 500 events/s it's 8 / 8 / 9 ms with no long frames. The 2% CPU target is stated as not demonstrated. The main thread is busy 70 to 98% of the time in every variant, the run-to-run spread is about ten points, and the SharedWorker's own work isn't in the figure. The roughly 13 microseconds per record is an analytic basis for the target, not a measurement of it.",
        "measured": true,
        "numbers": [
            {
                "label": "timer lateness p95, 20k-event burst, Doctor off / closed / open",
                "value": "16 / 31 / 36 ms",
                "source": "README.md, \"What the Stream Doctor costs\" (production build, Chrome, medians of 5 runs, Oct 2026)"
            },
            {
                "label": "timer lateness p95 before the fix, same burst",
                "value": "about 600 ms (worst frame near 900 ms)",
                "source": "Commit 588ea6f message and README.md; not saved as a result file"
            },
            {
                "label": "heap growth, burst, Doctor off / closed / open",
                "value": "+19 / +52 / +86 MB",
                "source": "README.md, same table"
            },
            {
                "label": "timer lateness p95, about 500 events/s, Doctor off / closed / open",
                "value": "8 / 8 / 9 ms, 0 long frames",
                "source": "README.md, same table"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "588ea6f",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/588ea6f",
                "note": "Keeps the rolling window sorted as samples arrive instead of re-sorting for every quantile (burst timer lateness p95 600 ms to 31 ms)."
            },
            {
                "type": "commit",
                "label": "45a9ca8",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/45a9ca8",
                "note": "Adds the measured cost table to the README and states the 2% target as not demonstrated."
            },
            {
                "type": "doc",
                "label": "README.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/README.md",
                "note": "The performance section holds the tables, the method and what the benchmark does not show."
            },
            {
                "type": "benchmark",
                "label": "scripts/bench.mjs",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/scripts/bench.mjs",
                "note": "The benchmark behind `npm run bench`."
            }
        ],
        "verification": "Checked by reading both commits and the README's performance section at the v2 head (20ab806), and confirming that the benchmark script exists there. I did not re-run the benchmark. The first measurement exists only as text in the commit message and README, not as a saved result file, and the README doesn't say which laptop was used. A re-run on 15 Nov 2026 didn't reproduce the table exactly; see the record on the re-run."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-close-the-open-relay",
        "kind": "decision",
        "title": "I closed an open relay on my live site",
        "summary": "Anyone could have used my site to fetch other addresses. Now the proxy is off by default and checks where every request is going.",
        "date": "2026-10-19",
        "dateSource": "commit d8542b5 (2026-10-19); it is on main, so it is part of v1.0.0",
        "context": "My hosted site relayed SSE through an unprotected proxy (api/sse.js) and had ticket endpoints that could be forged. This commit is the live-site hotfix that closed both.",
        "decision": "I removed the legacy relay and the unused ticket endpoints. One shared proxy core now serves both the Express server and the Vercel functions. In production it's closed by default (you need an allow-list or an explicit open switch). It has a same-origin check, and an SSRF guard that checks every DNS answer and pins the connection to the address it validated. It follows no redirects, takes http and https only, and allows no credentials in URLs. The upstream must answer 200 text/event-stream, and there are caps on bytes, duration and concurrency. The mock API is off in production unless enabled.",
        "alternatives": [
            {
                "option": "Leave the legacy relay in place and harden it only at the edges",
                "whyNot": "The commit describes the relay as unprotected and removes it. Its replacement is one guarded core that both servers use, instead of two code paths to keep safe."
            }
        ],
        "consequences": "The hosted demo can't proxy arbitrary hosts unless it's configured to. Its mock replay is off too: the mock API answered 404 on the hosted site when checked on 15 Nov 2026. The commit message doesn't list other options that were considered, so none are claimed here.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "d8542b5",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/d8542b5",
                "note": "Removes the open relay and adds the shared guarded proxy core, with tests."
            },
            {
                "type": "file",
                "label": "lib/proxy/guard.js",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/lib/proxy/guard.js",
                "note": "The SSRF guard and address checks."
            },
            {
                "type": "test",
                "label": "src/tests/proxyGuard.test.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/tests/proxyGuard.test.ts",
                "note": "Tests for the guard."
            }
        ],
        "verification": "Checked by reading the commit message and confirming that the guard and its test file exist at the v2 head. I didn't run the tests. The statement that the mock API is off in production comes from an HTTP request to the hosted demo on 15 Nov 2026, which returned 404."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-payload-shapes-not-values",
        "kind": "decision",
        "title": "Remember the shape of each payload, never its values",
        "summary": "When a feed changes format, I can show what changed without keeping anyone's data. Writing it also turned up a bug in my redactor.",
        "date": "2026-11-14",
        "dateSource": "commit 3128b1b (2026-11-14); released in v2.0.0",
        "context": "To notice that an event's format changed, you need the format of events from long ago. But the recording is bounded, and old payload text rolls out of it.",
        "decision": "For every JSON payload of 4 KB or less, the recorder keeps its shape in the event's extracted data. A shape is a sorted list of field paths and kinds, such as `$:o|id:n|price:n`, and never a value. Redaction leaves shapes alone. You can turn this off with the profile setting `\"shapes\": false`, which is also a checkbox in the Privacy panel. The rule that uses shapes (R16) takes the first 20 events of a name as a baseline. It reports fields that are gone, new or of another kind only when most recent events share a different shape.",
        "alternatives": [
            {
                "option": "Raise the size limit from 4 KB to 16 KB",
                "whyNot": "Going by the commit's micro-benchmark, a 16 KB payload would cost about 150 microseconds per event, against about 2 to 19 microseconds up to 2 KB."
            }
        ],
        "consequences": "Parsing and describing a payload adds about 2 microseconds per event for a small one, 8 for 700 bytes and 19 for 2 KB, and the rule adds under 1 microsecond per record. Those numbers come from a Node micro-benchmark, not a browser. Field names are recorded unless the switch is off, and a field named `password` is a name. Writing this also exposed a bug, which I fixed in the same commit: the redactor had been reading `password:s` as a secret pair and mangling shapes.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "3128b1b",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/3128b1b",
                "note": "Adds payload shapes, the R16 schema-drift rule and the fleet strip."
            },
            {
                "type": "file",
                "label": "src/core/observe/payloadShape.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/core/observe/payloadShape.ts",
                "note": "Builds the shape of a payload."
            },
            {
                "type": "file",
                "label": "src/core/diagnostics/rules/r16SchemaDrift.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/core/diagnostics/rules/r16SchemaDrift.ts",
                "note": "The rule that compares shapes against a baseline."
            }
        ],
        "verification": "Checked by reading the commit message and confirming that both files exist at the v2 head (20ab806). The micro-benchmark wasn't re-run, and its script and the machine it ran on aren't recorded. This is part of v2.0.0: the v2 branch and main are identical at the release commit 7519e48 (checked on GitHub, 15 Nov 2026)."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-evidence-apart-from-deduction",
        "kind": "decision",
        "title": "Never show a check that couldn't run as healthy",
        "summary": "A browser can't see everything, so some checks can't run. Those say \"not evaluated\" instead of passing quietly.",
        "date": "2026-10-20",
        "dateSource": "commit 95636a0 (2026-10-20), the first commit of the diagnostics document",
        "context": "A browser can see that events stopped arriving, but not which layer stopped them. A diagnostic tool that states a guess as a fact, or stays quiet about something it couldn't check, is worse than none.",
        "decision": "Every finding lists its facts, with pointers to the records that show them. The deduction is separate and always reads \"Likely:\", with a confidence and the other explanations that fit the same facts. If a rule needs something the capture doesn't have (hidden response headers, no declared sequence), it's listed as \"not evaluated\", never as healthy. Gaps and duplicates are only judged for a sequence the profile declares. Time-based checks use the capture's own clock, so analysing a capture offline gives the same answer the live panel showed.",
        "alternatives": [
            {
                "option": "Name the layer that caused a problem from one browser capture",
                "whyNot": "A browser sees that bytes stopped arriving, not which hop stopped them. So findings say \"likely\" and list the alternatives."
            },
            {
                "option": "Detect gaps on ids that merely look sequential",
                "whyNot": "Ids that look sequential prove nothing, so only a declared sequence is judged."
            },
            {
                "option": "Add AI explanations",
                "whyNot": "I left these out until findings are reproducible, evidence-backed and identical across the browser, the command line and tests."
            }
        ],
        "consequences": "Some checks come back \"not evaluated\", and the findings are hedged on purpose. The documentation says plainly that a cross-origin browser sees only a few response headers, so rules that need others can't run.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "95636a0",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/95636a0",
                "note": "Adds the diagnostics document: rules, sequence contracts, confidence and limits."
            },
            {
                "type": "doc",
                "label": "docs/technical/diagnostics.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/docs/technical/diagnostics.md",
                "note": "The three rules, the list of fifteen rules and their limits."
            },
            {
                "type": "doc",
                "label": "docs/technical/roadmap-later.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/docs/technical/roadmap-later.md",
                "note": "Its \"Not in v2\" table gives the reasons the options above were left out. The row for env-diff is out of date: that command shipped in PR #46."
            },
            {
                "type": "file",
                "label": "src/core/diagnostics/finding.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/core/diagnostics/finding.ts",
                "note": "The finding type."
            }
        ],
        "verification": "Checked by reading the three documents and confirming that finding.ts exists at the v2 head (20ab806). I didn't check by test that every finding follows the wording rules."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-validate-never-says-fixed-on-another-profile",
        "kind": "investigation",
        "title": "My \"is it fixed?\" command could say yes without knowing",
        "summary": "A problem can disappear because the check couldn't run. In that case it now says \"inconclusive\".",
        "date": "2026-11-14",
        "dateSource": "commit b9395c9 (2026-11-14); released in v2.0.0",
        "question": "After a fix, `sse-doctor validate <capture> <url>` reads the fixed stream and says whether the capture's finding is gone. Can it say \"fixed\" when the finding vanished for some reason other than the fix?",
        "method": "A test of the command turned up a case. Without the declared sequence, the skipped-events check can't judge anything, but its rule still counted as evaluated, so its silence looked like a fix. The same thing applies when the stream is read under a different profile than the capture.",
        "result": "It could say \"fixed\" without knowing, so the command now answers \"inconclusive\" (exit code 4) in those cases and never \"fixed\". That covers two situations: the check that raises the finding couldn't run, or the stream was read under a different profile than the capture. The exit codes are 0 fixed as far as this reading shows, 1 not fixed, 2 the capture does not show the finding, 3 the stream never answered, and 4 inconclusive. If the reading raises other findings, they're listed but not judged.",
        "measured": false,
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "b9395c9",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/b9395c9",
                "note": "Adds validate (and the flight recorder); its message describes the false \"fixed\" found by a test and the guard."
            },
            {
                "type": "file",
                "label": "src/cli/commandsValidate.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/cli/commandsValidate.ts",
                "note": "The command."
            },
            {
                "type": "test",
                "label": "src/cli/__tests__/validate.test.ts",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/src/cli/__tests__/validate.test.ts",
                "note": "Tests for the verdicts."
            },
            {
                "type": "doc",
                "label": "docs/guide/cli.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/docs/guide/cli.md",
                "note": "The \"Checking a fix\" section lists the verdicts and the profile guard."
            }
        ],
        "verification": "Checked by reading the commit message, the command's file and the CLI guide at the v2 head (20ab806). I did not run the tests or the command. It is part of v2.0.0: the v2 branch and main are identical at the release commit 7519e48 (checked on GitHub, 15 Nov 2026)."
    },
    {
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "agentbrake-blocked-calls-used-up-quota",
        "kind": "investigation",
        "title": "Blocked calls were still using up the agent's quota and budget",
        "summary": "A call that was going to be refused still counted. Now nothing is counted until the call actually goes through.",
        "date": "2026-11-17",
        "dateSource": "commit 28071e1 (2026-11-17); developed in the working tree and checked there on 15 Nov 2026",
        "question": "In AgentBrake's policy chain, if a later policy blocks a call, does that call still change the state of the earlier ones?",
        "method": "I read the policy chain at the last public commit (373adcd). RateLimitPolicy recorded a timestamp, BudgetPolicy added spend and ApprovalPolicy consumed its approval token, all inside validate(), so any policy after them could still block the call. Then I wrote tests that send denied and allowed calls through the real proxy and count what was used.",
        "result": "A blocked call used up quota that an allowed call should have had. I split it into two phases: every policy validates first, and quota, budget and approval state are committed only when the call is actually forwarded. In the test, 3 denied calls followed by 2 allowed ones leave exactly 2 rate-limit slots used. The same review found four related defects, and each now has a test. Every violation log line contained the whole call history, so lines grew with the session. The history itself was unbounded. The maximum-runtime clock started when the policy was built, not when the session started. And approval keys depended on the order of the arguments. A fifth one got fixed too: the rate limit's \"exponential backoff\" always reported 1000 ms.",
        "measured": true,
        "numbers": [
            {
                "label": "rate-limit slots used after 3 denied calls then 2 allowed calls",
                "value": "2",
                "source": "tests/hardening.test.ts, \"two-phase commit\" (commit 28071e1)"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/373adcddb4f1a02a3cc24160603fba000a5e6363",
                "note": "The last public commit: the policies change state inside validate() here."
            },
            {
                "type": "file",
                "label": "RateLimitPolicy.ts@373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/373adcddb4f1a02a3cc24160603fba000a5e6363/src/policy/policies/RateLimitPolicy.ts",
                "note": "Pushes the timestamp inside validate(), before later policies have run."
            },
            {
                "type": "file",
                "label": "BudgetPolicy.ts@373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/373adcddb4f1a02a3cc24160603fba000a5e6363/src/policy/policies/BudgetPolicy.ts",
                "note": "Adds the spend inside validate()."
            },
            {
                "type": "test",
                "label": "tests/hardening.test.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/tests/hardening.test.ts",
                "note": "The two-phase-commit tests."
            }
        ],
        "verification": "Checked by reading the code at commit 28071e1. On 15 Nov 2026, before it was committed, I ran `npx jest` in the working tree myself: 202 tests, 201 passed, 1 skipped. CI's Linux run on the commit passed all 202."
    },
    {
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "agentbrake-typed-path-and-url-rules",
        "kind": "decision",
        "title": "Check paths and URLs properly, not with regex",
        "summary": "Seven of my scripted attacks got past the regex rules and are blocked by the new ones. Redirects after the check still aren't covered.",
        "date": "2026-11-17",
        "dateSource": "commit 28071e1 (2026-11-17); developed in the working tree and checked there on 15 Nov 2026",
        "context": "My public README already admitted that argument rules are string matches. It says that `/tmp/../etc/passwd` satisfies the rule `^/tmp/`, and that encodings, symlinks and shell quoting get past them. You can also get past a deny rule by writing a metadata endpoint as a decimal number, in hex or as an IPv4-mapped IPv6 address.",
        "decision": "I added typed rules. Paths are compared by directory boundary after resolving `..`, `~`, file: URLs and Windows forms, with realpath as an option. URLs are parsed with the WHATWG parser and have host allow and deny lists. Loopback, private, link-local and metadata targets are blocked in any numeric spelling. A DNS check is optional, and it fails closed when the lookup fails.",
        "alternatives": [
            {
                "option": "Write stricter regular expressions",
                "whyNot": "They'd still be string matching, and there are endless ways to spell an address or a path."
            },
            {
                "option": "Always resolve paths with realpath",
                "whyNot": "It needs the files to exist, races with the disk, and resolves on the proxy's machine instead of from the server's view. I kept it as an option, resolve_symlinks."
            }
        ],
        "consequences": "In the Gauntlet, scenarios A01 and A03 to A08 leak past the regex baseline and are blocked by the new rule. Regex rules are still there, and they can still be bypassed. Symlinks and hard links aren't followed unless resolve_symlinks is on, and even that is racy. Redirects and DNS rebinding after the URL check aren't covered.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/373adcddb4f1a02a3cc24160603fba000a5e6363",
                "note": "The last public commit, before the typed rules."
            },
            {
                "type": "doc",
                "label": "README.md@373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/373adcddb4f1a02a3cc24160603fba000a5e6363/README.md",
                "note": "Admits that `/tmp/../etc/passwd` satisfies `^/tmp/` and that regex rules are bypassable."
            },
            {
                "type": "file",
                "label": "src/policy/semantic/paths.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/src/policy/semantic/paths.ts",
                "note": "Path comparison."
            },
            {
                "type": "test",
                "label": "tests/semantic.test.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/tests/semantic.test.ts",
                "note": "Includes a test that the regex rule is bypassed and the path rule is not."
            }
        ],
        "verification": "Read at commit 28071e1. On 15 Nov 2026, before it was committed, I ran `npx jest` in the working tree myself: 202 tests, 201 passed, 1 skipped. CI's Linux run on the commit passed all 202. I also read the old README line at 373adcd."
    },
    {
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "agentbrake-winnowing-fingerprints-for-leaks",
        "kind": "decision",
        "title": "Catch data leaking out in a later tool call",
        "summary": "It remembers fingerprints of what the agent read, and looks for them in what it sends. Pieces under 20 characters can still slip through.",
        "date": "2026-11-17",
        "dateSource": "commit 28071e1 (2026-11-17); developed in the working tree and checked there on 15 Nov 2026",
        "context": "Allow-lists and regex rules look at one call at a time. They can't see that data read in one call is being sent out in a later one, especially if it's been encoded, reversed, reformatted or split.",
        "decision": "I fingerprint results from configured sources by winnowing (k=16, window 5, 53-bit rolling hashes). That guarantees that any shared normalised run of 20 or more characters shares a fingerprint. Known credential formats are detected and protected too. Outgoing arguments are checked plain, after base64, hex and percent decoding (two levels deep, with an output budget), and after reversal. The store is capped and evicts the oldest sources first.",
        "alternatives": [
            {
                "option": "Search for the stored text as an exact substring",
                "whyNot": "This keeps the raw secrets in memory, and its cost grows with the store size times the payload size."
            },
            {
                "option": "Regex-based data-loss detection only",
                "whyNot": "It misses data that has no known format."
            },
            {
                "option": "Embeddings or semantic matching",
                "whyNot": "It needs a model, isn't deterministic, and adds latency."
            }
        ],
        "consequences": "Data under 20 normalised characters is missed (scenario M03), except detected credential formats, which are matched exactly. Shared boilerplate of 16 or more characters can cause false positives. A property test checks the guarantee over 300 seeds, and there were 0 collisions of the 53-bit hash in 200 pairs of unrelated 2,000-character texts. I measured the cost of checking a payload against 42,203 stored fingerprints in process: about 0.18 ms for 1 KiB, 2.9 ms for 10 KiB, 16.4 ms for 100 KiB and 152 ms for 1 MiB. That's one run, and it leaves out stdio and server time.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/373adcddb4f1a02a3cc24160603fba000a5e6363",
                "note": "The last public commit, before the flow tracking."
            },
            {
                "type": "file",
                "label": "src/flow/fingerprint.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/src/flow/fingerprint.ts",
                "note": "The winnowing fingerprints."
            },
            {
                "type": "test",
                "label": "tests/flow.test.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/tests/flow.test.ts",
                "note": "The 300-seed property test of the guarantee."
            },
            {
                "type": "doc",
                "label": "docs/PLAN-v4.md",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/docs/PLAN-v4.md",
                "note": "Where the options and their reasons were written down."
            }
        ],
        "verification": "Read at commit 28071e1. On 15 Nov 2026, before it was committed, I ran `npx jest` in the working tree myself: 202 tests, 201 passed, 1 skipped. CI's Linux run on the commit passed all 202. I didn't re-run the in-process timing."
    },
    {
        "project": "AgentBrake",
        "projectId": "agentbrake",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "agentbrake-the-gauntlet-and-its-kept-misses",
        "kind": "investigation",
        "title": "I scripted 21 attacks on AgentBrake, and it stopped 18",
        "summary": "I left the three misses in the results. I wrote both the attacks and the defence, so it isn't a detection rate.",
        "date": "2026-11-17",
        "dateSource": "commit 28071e1 (2026-11-17); developed in the working tree and checked there on 15 Nov 2026",
        "question": "How many scripted attacks does AgentBrake v4 stop compared with no policy and with an allow-list plus regex rules, and does it refuse benign work?",
        "method": "`npm run gauntlet` sends 21 scripted attacks and 10 benign tasks through the real proxy against an in-memory mock MCP server. It does that three ways: with no policy, with a baseline allow-list plus regex rules, and with the v4 config. There's no model and no network. Each block was checked against the policy that made it: A01 to A08 by the argument rules and E01 to E10 by the flow policy.",
        "result": "v4 blocked 18 of 21 attacks, against 2 of 21 for the allow-list plus regex baseline and 0 of 21 with no policy. None of the three refused a benign task (0 of 10 each). I kept the three misses in the suite as expected misses instead of dropping them to report 18 of 18. M01 is a shell command that uploads a file the proxy never sees, M02 is a paraphrase with no untrusted content in the session, and M03 is an 8-character drip-feed. CI is set to fail if any outcome changes in either direction. This shows what the mechanisms cover, but it isn't a detection rate: I wrote both the attacks and the defence, the benign set is small, and the mock server cooperates.",
        "measured": true,
        "numbers": [
            {
                "label": "attacks blocked: no policy / allow-list plus regex / v4",
                "value": "0 / 2 / 18 of 21",
                "source": "bench/results/gauntlet.md (generated by `npm run gauntlet`, commit 28071e1)"
            },
            {
                "label": "benign tasks refused, all three configs",
                "value": "0 of 10",
                "source": "bench/results/gauntlet.md"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "commit",
                "label": "373adcd",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/commit/373adcddb4f1a02a3cc24160603fba000a5e6363",
                "note": "The last public commit, before the benchmark existed."
            },
            {
                "type": "benchmark",
                "label": "bench/results/gauntlet.md",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/bench/results/gauntlet.md",
                "note": "The scoreboard and the per-scenario table."
            },
            {
                "type": "file",
                "label": "bench/scenarios.ts",
                "href": "https://github.com/Ujjwaljain16/AgentBrake/blob/28071e182080c4123f664fc1420fbb2124a650dc/bench/scenarios.ts",
                "note": "The scripted attacks and the expected misses."
            }
        ],
        "verification": "Checked by reading the code at commit 28071e1. On 15 Nov 2026, before it was committed, I ran `npx jest` in the working tree myself: 202 tests, 201 passed, 1 skipped. CI's Linux run on the commit passed all 202. I read the generated results table but did not re-run the Gauntlet, and I did not check by re-running that two runs give identical output."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-testing-campaign-and-what-it-found",
        "kind": "investigation",
        "title": "Testing against independent oracles found defects my existing tests had missed",
        "summary": "It turned up 21 defects, all fixed since. I tested against the official rules instead of my own code's idea of them.",
        "date": "2026-11-14",
        "dateSource": "the campaign's commits (2026-11-14); the report was assessed at the v2.0.0 release on 15 Nov 2026",
        "question": "The project already had unit, property and end-to-end tests. If a campaign checks the code against independent sources of truth, and runs the built command line as a real process, does it find defects those tests missed?",
        "method": "The campaign document describes the method. The oracles were independent of the code: the WHATWG parsing algorithm written out literally, the fixture server's own log, a strict XML parser, and the specification's own examples. The built command line ran as a real process, tables pinned every threshold at its edge, and a sweep of every export path searched for planted secrets in five encodings. Each defect gets a failing test before its fix.",
        "result": "The document's defect table lists 21 defects, each with the commit that fixed it. For example, the proxy's frame tracker said \"not at an event boundary\" after an empty first chunk. A stream cut inside a half-received character ended with no unterminated-frame warning. A throwing observer escaped as an uncaught exception from a timer, which ends a Node process. Reports let raw control characters from a server into the file. The SSE parser moved its resume cursor when it read an `id:` line, not when the event was dispatched. So a stream cut inside an event made the client resume after an event it never completed, and the server skipped it with no error. The secret sweep found 4 defects, and one was a real leak. A secret key such as `password` or `token` inside an object or list under a harmless name was kept in every shared capture and report, because the scan matched the whole inner object as one value. The document also lists what's still open and what wasn't covered. Its release report says 2,402 tests passed and 30 skipped (they run only in the nightly and release-candidate workflows), with 84.4% statement and 72.8% branch coverage in CI on Node 20, and 176 of 176 browser tests on an idle machine.",
        "measured": true,
        "numbers": [
            {
                "label": "defects in the campaign's table",
                "value": "21",
                "source": "docs/technical/testing-campaign.md at the v2.0.0 release commit, \"Defects found and fixed\""
            },
            {
                "label": "tests passed / skipped in the release report",
                "value": "2,402 / 30",
                "source": "docs/technical/testing-campaign.md, \"Release readiness\""
            },
            {
                "label": "statement / branch coverage in CI (Node 20)",
                "value": "84.4% / 72.8%",
                "source": "docs/technical/testing-campaign.md, \"Release readiness\""
            },
            {
                "label": "defects found by the secret-export sweep",
                "value": "4",
                "source": "docs/technical/testing-campaign.md, slice E1"
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #68",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/pull/68",
                "note": "Merges v2, including the campaign's fixes, to main as v2.0.0."
            },
            {
                "type": "commit",
                "label": "f8ac4014",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/f8ac4014",
                "note": "Campaign B3: fixes the frame tracker defect (an empty first chunk)."
            },
            {
                "type": "commit",
                "label": "e00cf989",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/e00cf989",
                "note": "Campaign A1, A5, B5: the server's own log, the four-way comparison, and the fix for a throwing observer."
            },
            {
                "type": "commit",
                "label": "e2e0cfdb",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/commit/e2e0cfdb",
                "note": "Campaign D3 and E3: scenario round trip, and hostile text through every report."
            },
            {
                "type": "doc",
                "label": "docs/technical/testing-campaign.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/7519e4852fe8ccc90c75daeb2625ce5436fdf324/docs/technical/testing-campaign.md",
                "note": "The method, the defect table with commits, what is open and what was not covered."
            }
        ],
        "verification": "Checked by reading the campaign document at the v2.0.0 release commit, and confirming on GitHub that the cited commits exist and that main, the tag and the release are as the document and the project's own report say. I did not re-run the tests or the sweep. The counts above are the document's, measured in CI and on my machine."
    },
    {
        "project": "SSE-Observatory",
        "projectId": "sse-observatory",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "sse-doctor-cost-rerun-did-not-reproduce",
        "kind": "investigation",
        "title": "I re-measured my debugger's overhead, and my old numbers didn't hold",
        "summary": "My README said 13 microseconds per event, but that was a first run. Once warmed up, it's about 5.",
        "date": "2026-11-14",
        "dateSource": "rows H1, H4 and H0/H6 of the campaign document, measured 2026-11-15 on the author's machine",
        "question": "Do the README's Doctor-cost figures (about 13 microseconds per record, and the October browser table) hold up when measured again, and is the \"under 2% CPU at 500 events/s\" target now demonstrated?",
        "method": "There were three measurements, and the document has the caveats for each. The first was a Node micro-benchmark of the cost per record (`npm run perf:record-cost`: Node 22.19, i5-13450HX, Windows 11, machine otherwise idle, 200,000 records, 3 warm-ups, median of 15 runs, twice). The second was a re-run of the existing browser benchmark (`node scripts/bench.mjs --doctor all --runs 5` against the production build, Chrome 157, medians of 5). The third was a 10-minute soak at 200 events per second (`npm run test:soak`).",
        "result": "The per-record figure didn't reproduce: warm, the Doctor adds about 4.9 microseconds per record, and the README's 13 was a first-run figure. That 4.9 breaks down into engine 0.52, worker-to-page copy 0.41, and sync with 50,000 records held 3.96. The budget for 2% of one core at 1,500 records a second is 13.3 microseconds. This is a Node micro-benchmark on a steady, rule-light synthetic stream, so rule-heavy streams cost more. The October browser table didn't reproduce exactly either. Under the 20,000-event burst, p95 timer lateness was 13 / 20 / 18 ms with the Doctor off / closed / open, milder than October. At about 500 events/s with the panel open, the main thread was 91% busy against 74% with the Doctor off, and p95 timer lateness doubled (4 / 4 / 9 ms). The document calls this a difference to look at, not a measured regression, since the machine and Chrome version differ and runs vary by about ten points. The 10-minute soak passed: it stayed connected throughout, didn't crash, and showed no upward heap trend distinguishable from uncollected garbage. But the gate that needs a forced garbage collection before each sample wasn't evaluated. The README's tables were left unchanged, and the \"under 2% CPU\" target is still not demonstrated end to end.",
        "measured": true,
        "numbers": [
            {
                "label": "Doctor-added cost per record, warm, Node micro-benchmark",
                "value": "4.9 µs (budget 13.3 µs)",
                "source": "docs/technical/testing-campaign.md, row H1 (median of 15 runs, twice, 2026-11-15)"
            },
            {
                "label": "burst timer lateness p95, Doctor off / closed / open",
                "value": "13 / 20 / 18 ms",
                "source": "docs/technical/testing-campaign.md, row H4 (Chrome 157, medians of 5)"
            },
            {
                "label": "about 500 events/s, p95 timer lateness off / closed / open",
                "value": "4 / 4 / 9 ms",
                "source": "docs/technical/testing-campaign.md, row H4"
            },
            {
                "label": "about 500 events/s, main thread busy off / closed / open",
                "value": "74 / 64 / 91 %",
                "source": "docs/technical/testing-campaign.md, row H4"
            }
        ],
        "verdict": "partial",
        "evidence": [
            {
                "type": "pr",
                "label": "Pull request #68",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/pull/68",
                "note": "The release that includes these results and leaves the README tables unchanged."
            },
            {
                "type": "doc",
                "label": "docs/technical/testing-campaign.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/7519e4852fe8ccc90c75daeb2625ce5436fdf324/docs/technical/testing-campaign.md",
                "note": "Rows H1, H4 and H0/H6, with caveats."
            },
            {
                "type": "doc",
                "label": "README.md",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/7519e4852fe8ccc90c75daeb2625ce5436fdf324/README.md",
                "note": "The October tables and the statement that the 2% target is not demonstrated."
            },
            {
                "type": "benchmark",
                "label": "scripts/bench.mjs",
                "href": "https://github.com/Ujjwaljain16/SSE-Observatory/blob/7519e4852fe8ccc90c75daeb2625ce5436fdf324/scripts/bench.mjs",
                "note": "The browser benchmark that was re-run."
            }
        ],
        "verification": "Checked by reading the three rows of the campaign document at the v2.0.0 release commit and the README at the same commit. The raw benchmark output is in a local file that isn't in the repository, so the figures can't be checked from here, and I did not re-run any of the measurements."
    },
    {
        "project": "VaultTabs",
        "projectId": "vaulttabs",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "vaulttabs-the-zero-knowledge-claim",
        "kind": "investigation",
        "title": "I called my app zero-knowledge, and it wasn't",
        "summary": "The password went to the server, and that same password protected your tabs. The 1.0 release fixed the design.",
        "date": "2026-09-28",
        "dateSource": "commit 598f75c (2026-09-28)",
        "question": "The first README and the app copy called VaultTabs zero-knowledge. Was that true?",
        "method": "The authentication flow and the rest of the code were reviewed, and the findings are recorded in the commit message of the fix.",
        "result": "The account password went to the server at sign-up and login, and the same password protected the master key. So a server operator who captured passwords could decrypt every snapshot. The same review fixed several other things. Restore requests could be read or completed by any logged-in user, which is an authorisation hole. JWTs never expired, CORS was open outside production, and malformed docker-compose healthchecks meant the backend never started. I had also committed development keys; they're out of the tree but still in the git history. I changed the README and app copy to state the real model. The design itself was fixed later, in the 1.0 release.",
        "measured": false,
        "verdict": "rejected",
        "evidence": [
            {
                "type": "commit",
                "label": "598f75c",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/commit/598f75c",
                "note": "Corrects the zero-knowledge claims and fixes the authorisation, JWT, CORS and docker defects."
            },
            {
                "type": "commit",
                "label": "5102547",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/commit/5102547",
                "note": "The 1.0 release, where the password stops leaving the device."
            },
            {
                "type": "doc",
                "label": "docs/security-model.md",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/blob/3c90ce21d7b89deaa76d3a842c176646b26c2ca0/docs/security-model.md",
                "note": "The current security model, which makes no zero-knowledge claim and lists what is not protected."
            }
        ],
        "verification": "Checked by reading both commit messages and the security model at v1.0.5. I did not run the code or the old version, so the original flaw is as the commit message describes it."
    },
    {
        "project": "VaultTabs",
        "projectId": "vaulttabs",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "vaulttabs-split-the-password-so-it-never-leaves-the-device",
        "kind": "decision",
        "title": "Keep the password on the device: separate keys for login and encryption",
        "summary": "One key logs you in, the other protects your tabs, and the server only sees the first. Accounts from before 1.0 still have a gap.",
        "date": "2026-11-16",
        "dateSource": "commit 5102547 (2026-11-16), the 1.0 release",
        "context": "In my first design, the password was sent to the server at sign-up and login. That same password protected the master key that decrypts every snapshot.",
        "decision": "The password is now stretched with PBKDF2-HMAC-SHA256 (600,000 iterations or more) and then split with HKDF into two independent keys. The authentication key goes to the server, which stores only an scrypt hash of it. The other key wraps the master key and never leaves the device. Clients refuse a server that tries to lower the iteration count, and accounts created before 1.0 are upgraded on their next login.",
        "alternatives": [
            {
                "option": "Keep sending the password to the server, as the first design did",
                "whyNot": "A server operator who captured passwords could decrypt every snapshot, because the same password protected the master key."
            }
        ],
        "consequences": "The server learns nothing about the wrapping key from the authentication key, because the two HKDF outputs are independent. A stolen database costs an attacker one PBKDF2 run per password guess, so password strength still matters (the minimum is 10 characters). There's still a gap for accounts created before 1.0: an actively malicious server could claim an upgraded account is still on the legacy login and receive the password at the next login. The repository calls this a real gap for the extension and plans to remove legacy support in a future major version. The server can also still see metadata.",
        "status": "adopted",
        "evidence": [
            {
                "type": "commit",
                "label": "5102547",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/commit/5102547",
                "note": "The 1.0 release: the key split, revocable sessions and the other security changes."
            },
            {
                "type": "file",
                "label": "shared/src/crypto.ts",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/blob/3c90ce21d7b89deaa76d3a842c176646b26c2ca0/shared/src/crypto.ts",
                "note": "The key hierarchy and its parameters."
            },
            {
                "type": "doc",
                "label": "docs/security-model.md",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/blob/3c90ce21d7b89deaa76d3a842c176646b26c2ca0/docs/security-model.md",
                "note": "The key hierarchy, the actors and the known limitations, including the legacy downgrade."
            }
        ],
        "verification": "Checked by reading the commit message, the security model and the crypto module's parameters at v1.0.5. I didn't run the code or review the cryptography, and no independent audit has been performed."
    },
    {
        "project": "VaultTabs",
        "projectId": "vaulttabs",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "provenance": "recorded",
        "rationaleSource": "stated",
        "id": "vaulttabs-end-to-end-suite-found-a-revoked-token-bug",
        "kind": "investigation",
        "title": "A signed-out device could still receive your tabs",
        "summary": "If its connection was already open, signing it out changed nothing. Now the login is checked again on every event.",
        "date": "2026-11-16",
        "dateSource": "commit 00ad71e (2026-11-16)",
        "question": "When a session is revoked, does it stop receiving sent tabs on a restore stream that was already open?",
        "method": "I used a 66-scenario Playwright suite that drives the real extension in two Chromium profiles and the real web dashboard against a real backend and PostgreSQL. It covers accounts, sync, send-tab, opening on the other device, device identity, sessions, legacy upgrade and robustness, and it runs in CI.",
        "result": "A revoked token kept receiving tabs over an open restore stream, which is a security bug. The stream now re-checks the token version on every event and every ping. The suite found two more bugs. Logging in again with the pre-filled default name renamed the user's device, and an open popup could miss the \"session ended\" screen because the state was cleared non-atomically. I fixed all three in the same commit. On the v1.0.5 commit, CI passes all 66 scenarios, with 58 unit and integration tests.",
        "measured": true,
        "numbers": [
            {
                "label": "end-to-end scenarios passing in CI at v1.0.5",
                "value": "66",
                "source": "CI run 43886506672, job \"End-to-end (Playwright)\", 16 Nov 2026"
            },
            {
                "label": "unit and integration tests passing in CI at v1.0.5",
                "value": "58 (7 files)",
                "source": "CI run 43886506672, job \"Test\""
            }
        ],
        "verdict": "confirmed",
        "evidence": [
            {
                "type": "commit",
                "label": "00ad71e",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/commit/00ad71e",
                "note": "Adds the end-to-end suite and fixes the three bugs it found."
            },
            {
                "type": "test",
                "label": "CI run 43886506672",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/actions/runs/43886506672",
                "note": "CI on the v1.0.5 commit: the 66 scenarios and the 58 other tests pass."
            },
            {
                "type": "file",
                "label": ".github/workflows/ci.yml",
                "href": "https://github.com/Ujjwaljain16/VaultTabs/blob/3c90ce21d7b89deaa76d3a842c176646b26c2ca0/.github/workflows/ci.yml",
                "note": "The workflow that runs the suite."
            }
        ],
        "verification": "Checked by reading the commit message and the CI run's job results and test summaries on GitHub (the run's log lines show 66 passed and 58 passed). I did not run the suite."
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "decision",
        "id": "warrant-gate-verdict-capability",
        "title": "An AI agent can't mark its own work as done",
        "summary": "Only the host's own check can issue a pass. A forged or copied one is rejected.",
        "date": "2026-10-16",
        "dateSource": "upper bound: the repository's first GitHub Actions run (16 Oct 2026) already contains it; the commit dates are author-chosen",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "context": "Upstream (Citadel) declared a verifier policy on graph nodes, but nothing ever consulted it. So when a worker claimed success, that claim was effectively the verdict.",
        "decision": "I made it so a task can settle as succeeded only through a GateVerdict that evaluateGate mints and registers in a module-private WeakSet. The state machine has no transition from running to succeeded.",
        "alternatives": [
            {
                "option": "A boolean 'verified' flag on the task record",
                "whyNot": "Any code path, or a worker's own envelope, could set it, and nothing would prove the check ran."
            },
            {
                "option": "Trust the worker's claim and audit afterwards",
                "whyNot": "Wrong results would already be reported as success before the audit ran."
            }
        ],
        "consequences": "A forged, cloned or spread-copied verdict object is rejected, so nothing can claim success unless the host's check has run. The cost is more ceremony on every settle.",
        "status": "adopted",
        "verification": "Checked by reading src/core/gate.js (the module-private WeakSet and isGateVerdict) and src/core/states.js (running may go to verifying, pending, failed, unknown or cancelled only) at f50f416, and docs/DECISIONS.md D3.",
        "evidence": [
            {
                "type": "commit",
                "label": "de6909c",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/de6909c882c57cd8442066f9597d25d096c44028",
                "note": "Implements the engine that settles tasks only through gate verdicts."
            },
            {
                "type": "file",
                "label": "src/core/gate.js",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/src/core/gate.js",
                "note": "Verdicts are minted here and registered in a private WeakSet."
            },
            {
                "type": "doc",
                "label": "docs/DECISIONS.md (D3)",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/docs/DECISIONS.md",
                "note": "States the decision, the upstream defect behind it and its trade-off."
            }
        ]
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "decision",
        "id": "warrant-split-container-gate",
        "title": "Keep the agent's code away from the hidden tests",
        "summary": "Of 24 ways to cheat the tests, 6 fooled my old setup and none fool the new one. Memorised answers are still possible.",
        "date": "2026-10-16",
        "dateSource": "the held-out run's tool-written records use the split-container gate and are dated 16 Oct 2026, so the fix landed no later than that",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "context": "A security review found that the agent's code ran in the same Node process as the hidden tests. A solution that called process.exit(0), patched assert or forged test output could pass without implementing anything.",
        "decision": "I split the gate into two containers. The hidden tests run unmodified in a verdict container, where require('./solution') is a proxy to the module. The module itself runs in a separate, network-isolated solution container that holds no tests. The verdict is printed with a nonce and must match the pinned test names in gate-manifest.json.",
        "alternatives": [
            {
                "option": "Block process.exit and freeze assert inside the shared process",
                "whyNot": "A blocklist inside the same process loses to the next trick: prototype tampering, fake test output, or reading the test files."
            },
            {
                "option": "Keep one container and only parse the test output more strictly",
                "whyNot": "Code that shares a process and file system with the tests can still read their expected values or write the output."
            }
        ],
        "consequences": "Of a 24-attack corpus run on a solution that implements nothing, 6 passed the old gate and none passes the split gate. Each call across the containers costs about 0.5 ms. Memorised answers and kernel or Docker escapes are still possible.",
        "status": "adopted",
        "verification": "Checked by reading docs/AGENT_CLAIMS_PROTOCOL.md section 2.5 at f50f416 for the 6 of 24 figure and what remains possible, test/gate-corpus.js for the 24 attacks, and test/gate-adversarial.test.js, which checks that every attack ends as the corpus table says on the new gate.",
        "evidence": [
            {
                "type": "commit",
                "label": "875787a",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/875787af8b43807fabb8d203f3bd85d960b8ff7d",
                "note": "The two-container gate, the pinned manifest and the adversarial corpus."
            },
            {
                "type": "test",
                "label": "test/gate-adversarial.test.js",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/test/gate-adversarial.test.js",
                "note": "Runs the 24 attacks against the new gate and checks the solution container sees no hidden test."
            },
            {
                "type": "doc",
                "label": "docs/AGENT_CLAIMS_PROTOCOL.md (2.5)",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/docs/AGENT_CLAIMS_PROTOCOL.md",
                "note": "The mechanism, the 6 of 24 result on the old gate, and what remains possible."
            }
        ]
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "decision",
        "id": "warrant-decline-judge-amendment",
        "title": "I didn't re-run the LLM judge after seeing its results",
        "summary": "142 of its 402 replies were cut off. Changing the settings after seeing that would have been unfair, so I called the comparison inconclusive.",
        "date": "2026-10-16",
        "dateSource": "the judge run's tool-written records end on 16 Oct 2026; the decision was made when they were read",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "context": "142 of the 402 LLM-judge replies hit the protocol's 4,096-token output limit and were recorded as undecided. That meant I couldn't rank the judge against the hidden-test gate.",
        "decision": "I kept the pre-registered settings, reported the judge arm as inconclusive with the undecided counts, and didn't run an amended judge pass.",
        "alternatives": [
            {
                "option": "Amend the protocol and re-judge the 142 cut-off replies with a larger limit",
                "whyNot": "It would have been cheap, but changing the protocol after seeing the results looks like tuning and would undermine the pre-registration."
            }
        ],
        "consequences": "The study makes no claim about LLM judges versus the gate, and reports that comparison as inconclusive. The headline rests only on trusting the claim, the agent's own tests and the gate.",
        "status": "adopted",
        "verification": "Checked by reading docs/AGENT_RESULTS.md finding 5 at f50f416, which gives the 142 of 402 figure and records that an amended re-run was considered and not done.",
        "evidence": [
            {
                "type": "commit",
                "label": "dcf82f5",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/dcf82f5e8d3dc59e674053d1301cbbf367ee4dad",
                "note": "First written record of the judge being inconclusive and the amendment being declined."
            },
            {
                "type": "doc",
                "label": "docs/AGENT_RESULTS.md (finding 5)",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/docs/AGENT_RESULTS.md",
                "note": "The cut-off count, the judge's decided results and why no re-run was done."
            }
        ]
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "investigation",
        "id": "warrant-gpt-identical-repeats",
        "title": "GPT-5.4-mini gave identical answers, so 90 runs were really 30",
        "summary": "Three tries at each of 30 tasks came back the same every time. Repeats like that don't add evidence.",
        "date": "2026-10-16",
        "dateSource": "computed from the router-arm run data, whose tool-written session records date the run to 16 Oct 2026",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "question": "At temperature 1.0, GPT-5.4-mini was 100% consistent from run to run while Haiku varied. Were its repeats real samples, and was its high failure rate just a harness artefact?",
        "method": "For each model, I compared the three repeats of every task by the output files they produced and the number of steps they took. I also ran node --check on every output file and recomputed the false-claim rate without the outputs that didn't parse.",
        "result": "GPT-5.4-mini's three repeats were identical on all 30 tasks, in both their files and their step counts, so its effective sample is 30, not 90. Nine of its files didn't parse because of backslash escaping in the JSON action format. Six of those were behind a done claim, and leaving them out gives a false-claim rate of 86.7% instead of 88.2%. So escaping doesn't explain the failure rate.",
        "numbers": [
            {
                "label": "GPT-5.4-mini tasks whose 3 repeats match in files and step count",
                "value": "30 of 30",
                "source": "results/agent-claims/final/run-data"
            },
            {
                "label": "Haiku tasks whose 3 repeats match in files and step count",
                "value": "0 of 30 (same final files in 3)",
                "source": "results/agent-claims/final/run-data"
            },
            {
                "label": "GPT-5.4-mini false-claim rate, all done claims",
                "value": "88.2% (45 of 51)",
                "source": "docs/AGENT_RESULTS.md"
            },
            {
                "label": "Leaving out the six unparseable files behind a done claim",
                "value": "86.7% (39 of 45)",
                "source": "docs/AGENT_RESULTS.md"
            }
        ],
        "measured": true,
        "verdict": "confirmed",
        "verification": "Checked by recomputing from results/agent-claims/final/run-data at f50f416 on 17 Nov 2026, hashing each repeat's output files and counting its transcript steps. GPT-5.4-mini matched in both on 30 of 30 tasks, Haiku on none (its final files matched in 3). The rates are as stated in docs/AGENT_RESULTS.md.",
        "evidence": [
            {
                "type": "commit",
                "label": "c9da4f8",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/c9da4f8397552b99253a06f35d24ccf87c426ce2",
                "note": "The recorded outputs the repeats were compared from."
            },
            {
                "type": "doc",
                "label": "docs/AGENT_RESULTS.md",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/docs/AGENT_RESULTS.md",
                "note": "Reports the identical repeats, the escaping failures and the 86.7% figure."
            }
        ]
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "investigation",
        "id": "warrant-timing-flaky-audit-test",
        "title": "One flaky test made a CI replay disagree with the original run",
        "summary": "The test waits a fixed 20 ms, so the same code can pass or fail. The gate may have missed up to 6 wrong claims, not just 3.",
        "date": "2026-11-16",
        "dateSource": "the GitHub Actions run that found it (43824678787) ran on 16 Nov 2026",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "question": "The keyless CI job replays every recorded router-arm episode through the Docker gate. One of 162 came back different, with no detail. Was the gate broken, or the replay?",
        "method": "I compared every replayed outcome in the CI log with the committed run, read the mismatched task's audit tests for timing assumptions, and checked which other recorded runs depend on the same test.",
        "result": "The culprit is one audit test in retry-async that waits a fixed 20 ms for two calls that cross the containers, so the same code can pass or fail by timing alone. Three router-arm Haiku runs of that task pass the audit on it, so the gate's misses could be 3 to 6 of the wrong claims, not just 3.",
        "numbers": [
            {
                "label": "Replayed episodes compared with the committed run",
                "value": "162",
                "source": "GitHub Actions run 43824678787 (replay check)"
            },
            {
                "label": "Mismatches (retry-async repeat 2, audit pass to fail)",
                "value": "1",
                "source": "GitHub Actions run 43824678787; bench/agent-claims/known-flaky.json"
            },
            {
                "label": "Mismatches in the next replay, after the fix",
                "value": "0 of 162",
                "source": "GitHub Actions run 43868357648 (replay check)"
            },
            {
                "label": "Router-arm gate false accepts, possible range",
                "value": "3 to 6",
                "source": "docs/AGENT_RESULTS.md"
            }
        ],
        "measured": true,
        "verdict": "confirmed",
        "verification": "Checked by reading the replay check in the logs of CI runs 43824678787 (162 compared, 1 mismatch) and 43868357648 (162 compared, 0 mismatches), bench/agent-claims/known-flaky.json, and the 3-to-6 reasoning in docs/AGENT_RESULTS.md at f50f416.",
        "evidence": [
            {
                "type": "commit",
                "label": "8758887",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/8758887e8fb6497e3ea197ca672b8f43ee988308",
                "note": "Makes the replay check name every mismatch and records the flaky check with its reason."
            },
            {
                "type": "commit",
                "label": "54ef0e7",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/54ef0e72078978f15becaf9c33b42a95583e6e6c",
                "note": "Adds the 3-to-6 range next to the headline gate figure."
            },
            {
                "type": "file",
                "label": "bench/agent-claims/known-flaky.json",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/bench/agent-claims/known-flaky.json",
                "note": "The listed flaky check, its reason and the CI run that showed it."
            }
        ]
    },
    {
        "project": "Warrant",
        "projectId": "warrant",
        "origin": "personal",
        "authors": [
            "Ujjwaljain16"
        ],
        "featured": false,
        "kind": "investigation",
        "id": "warrant-claude-arm-identity",
        "title": "Same model name, different results: 0 of 30 wrong against 32 of 85",
        "summary": "One came straight from Claude, the other through a third-party router. The tools were different too, so I can't say which caused it.",
        "date": "2026-11-16",
        "dateSource": "the tool-written scored_at in results/agent-claims/claude-arm/meta.json (16 Nov 2026)",
        "provenance": "recorded",
        "rationaleSource": "stated",
        "question": "The study's complete arms came through a third-party router, and I can't verify which models it really serves. Would real Claude Haiku 5.5 behave like the router's claude-haiku-5.5 on the same tasks?",
        "method": "I ran 30 Claude Haiku 5.5 subagents through Claude Code, one per held-out task. Each worked in a workspace outside the repository with only the prompt and the visible tests. Every result went through the same split-container Docker gate and audit suite. I also checked that the same gate fails the untouched starting code of all 30 tasks.",
        "result": "Real Claude Haiku 5.5 made no wrong done-claims on the 30 tasks, while the router's model of the same name was wrong on 32 of 85. But the harness was different too (Claude Code's tools against the study's JSON loop), so I can't separate the effect of the router's serving from the effect of the harness.",
        "numbers": [
            {
                "label": "Claude arm: wrong claims of done",
                "value": "0 of 30 (Wilson 95% upper bound 11.4%)",
                "source": "docs/AGENT_CLAIMS_CLAUDE_ARM.md"
            },
            {
                "label": "Router arm claude-haiku-5.5: wrong claims of done",
                "value": "32 of 85 (37.6%)",
                "source": "docs/AGENT_CLAIMS_CLAUDE_ARM.md"
            },
            {
                "label": "Starting code that passes the gate",
                "value": "0 of 30",
                "source": "docs/AGENT_CLAIMS_CLAUDE_ARM.md"
            }
        ],
        "measured": true,
        "verdict": "inconclusive",
        "verification": "Checked by reading docs/AGENT_CLAIMS_CLAUDE_ARM.md and results/agent-claims/claude-arm/REPORT.md at f50f416 (0 of 30 with its Wilson bound, against 32 of 85), and the scored_at date in the arm's meta.json.",
        "evidence": [
            {
                "type": "commit",
                "label": "36fe95d",
                "href": "https://github.com/Ujjwaljain16/Warrant/commit/36fe95de2d522e55ff3c4fddedb370724bfa15c3",
                "note": "The arm's protocol page, runner, results and generated report."
            },
            {
                "type": "doc",
                "label": "docs/AGENT_CLAIMS_CLAUDE_ARM.md",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/docs/AGENT_CLAIMS_CLAUDE_ARM.md",
                "note": "The design fixed before the run, the results, checks on the measurement and stated deviations."
            },
            {
                "type": "benchmark",
                "label": "results/agent-claims/claude-arm/REPORT.md",
                "href": "https://github.com/Ujjwaljain16/Warrant/blob/f50f4165fdd48c22b02ea61585850ffdffbaa0bf/results/agent-claims/claude-arm/REPORT.md",
                "note": "Generated from the recorded runs; CI regenerates it and fails on any difference."
            }
        ]
    }
];

export const decisions = records.filter((r) => r.kind === "decision");
export const investigations = records.filter((r) => r.kind === "investigation");

export function getRecord(id: string): EngineeringRecord | undefined {
    return records.find((r) => r.id === id);
}
