/**
 * Portfolio projects.
 *
 * Every claim here was checked against the repository itself (code, tests,
 * result files) — see `evidence[].source` for the file. Where something is
 * unfinished, unmeasured or planned-only, it is listed under `limitations`
 * instead of being left out. Numbers without a benchmark behind them are not
 * quoted.
 */

export type ProjectTier = "flagship" | "more";
export type ProjectStatus = "ongoing" | "shipped" | "prototype" | "in-progress";

/**
 * A short screen recording, served from public/. The caption says how it was made and edited (what was cut, what was
 * sped up), so a clip is never faster or tidier than the real thing without saying so.
 */
export interface ProjectDemo {
    mp4: string;
    webm?: string;
    poster: string;
    caption: string;
    /** Shown above the video when a project has more than one. */
    title?: string;
    /** A tall phone recording: shown at its own shape instead of 16:9. */
    portrait?: boolean;
    /** The video's width and height when it is not 16:9, so the player keeps its shape. */
    size?: [number, number];
    /** The same recording at normal speed, offered as a link. */
    full?: { mp4: string; label: string };
}

export interface Evidence {
    text: string;
    /** Path inside `repo` (resolved to a GitHub blob link). */
    source?: string;
}

export interface ProjectLink {
    label: string;
    href: string;
}

export interface ProjectImage {
    /** Path under /public. */
    src: string;
    alt: string;
    width: number;
    height: number;
}

export interface Gallery {
    /** wide: landscape screenshots; tall: full-page captures (cropped, open for full size); phone: portrait phone captures. */
    layout: "wide" | "tall" | "phone";
    items: ProjectImage[];
}

/**
 * What kind of work a project is, for the filter on /projects. One or two per project, the main one first. They are
 * the author's own classification, not something measured.
 */
export type ProjectArea = "ai" | "backend" | "infra-devops" | "internals" | "security" | "full-stack" | "tools" | "mobile";

/** Every area in the order the filter shows them, with its label. */
export const AREAS: { id: ProjectArea; label: string }[] = [
    { id: "ai", label: "AI" },
    { id: "backend", label: "Backend" },
    { id: "infra-devops", label: "Infra & DevOps" },
    { id: "internals", label: "Internals" },
    { id: "security", label: "Security" },
    { id: "full-stack", label: "Full-stack" },
    { id: "tools", label: "Tools" },
    { id: "mobile", label: "Mobile" },
];

export const AREA_LABEL = Object.fromEntries(AREAS.map((a) => [a.id, a.label])) as Record<ProjectArea, string>;

export interface Project {
    id: string;
    name: string;
    tier: ProjectTier;
    tagline: string;
    status: ProjectStatus;
    /** How it came about, stated plainly (hackathon, course, team, personal). */
    origin: string;
    period: string;
    problem: string;
    approach: string[];
    evidence: Evidence[];
    limitations: string[];
    tech: string[];
    /** One or two areas, the main one first (see ProjectArea). */
    areas: ProjectArea[];
    /** `owner/name` on GitHub. */
    repo: string;
    links: ProjectLink[];
    /** Screenshots copied from the project's own repository. */
    gallery?: Gallery;
    /**
     * A short screen recording of the running app, served from public/. The caption says how it was edited
     * (what was cut, what was sped up), so the clip is never faster than the real thing without saying so.
     */
    demo?: ProjectDemo;
    /** Further recordings, shown after the first one, each with its own title. */
    moreDemos?: ProjectDemo[];
    /**
     * One number for the project card, copied from this project's evidence or records, with the context that keeps it
     * honest (what was measured, and against what). A miss is as good a headline as a win.
     */
    headline?: { value: string; label: string };
    /**
     * Concrete next steps, each taken from a limitation stated on the page.
     * They describe what fixing the gap would take; they are not promises.
     */
    next?: string[];
}

export interface AlsoBuilt {
    name: string;
    repo: string;
    line: string;
}

const gh =(repo: string) => `https://github.com/${repo}`;

/** SSE-Observatory v2.0.0: the commit main points at since the release on 15 Nov 2026 (merge of PR #68). Evidence is pinned to it. */
const SSE_RELEASE = "7519e4852fe8ccc90c75daeb2625ce5436fdf324";

/** AgentBrake v4: the commit on main since 17 Nov 2026. Its new files are pinned to it. */
const AGENTBRAKE_V4 = "28071e182080c4123f664fc1420fbb2124a650dc";

/** AgentBrake as published to npm as 2.0.0 (17 Nov 2026): the commit its package was built from. */
const AGENTBRAKE_PUBLISHED = "a6fc101d833ef6786d51c6f5be6cecdc8a4a8ae2";

/** VaultTabs v1.0.5 (16 Nov 2026), the commit its latest release points at. Evidence is pinned to it. */
const VAULTTABS_V105 = "3c90ce21d7b89deaa76d3a842c176646b26c2ca0";

/** Warrant v0.2.0 (16 Nov 2026), "the current final state": the commit main points at. Evidence is pinned to it. */
const WARRANT_020 = "f50f4165fdd48c22b02ea61585850ffdffbaa0bf";

export const projects: Project[] = [
    // ─── Flagship ──────────────────────────────────────────────────────────
    {
        id: "recoveryos",
        name: "RecoveryOS",
        tier: "more",
        tagline: "A system that recovers failed payments. An AI model can suggest what to do, but only fixed rules can act on it.",
        status: "prototype",
        headline: { value: "₹73,182", label: "mean recovered revenue per simulated 10,000-payment run, 5 seeds (95% CI \u20b952,919 to \u20b993,445)" },
        origin: "Razorpay Buildathon, Track 03",
        period: "Aug 2026 – Sep 2026",
        problem: "Many failed payments can be recovered by retrying at the right time and through the right channel, but a wrong retry costs money. I kept diagnosis and authority apart: an AI can suggest what to do, but it can't move money.",
        approach: [
            "A model looks into each failed payment and may recommend an action. A deterministic engine, built on policy and expected value, decides whether that action is allowed.",
            "An idempotent executor performs the action, then replans from what happened. Redis streams and workers on PostgreSQL coordinate the work, with a scheduler lease and reclaim.",
            "A Next.js dashboard shows a control tower, how each payment was replanned, an audit explorer and the experiment results.",
        ],
        evidence: [
            {
                text: "A payment can't be acted on twice: there's an idempotency key, a PostgreSQL advisory lock and a unique constraint behind them. An integration test races two real threads against it.",
                source: "services/execution_engine/idempotency.py",
            },
            {
                text: "The code that moves money can't even reference the AI's recommendation. A test walks the syntax tree to prove it.",
                source: "tests/integration/test_diagnosis_has_no_decision_authority.py",
            },
            {
                text: "Razorpay webhook signatures are checked with HMAC-SHA256 and a constant-time comparison.",
                source: "integrations/razorpay/webhooks.py",
            },
            {
                text: "There are 555 test functions across the unit, integration, evaluation and performance suites, run against real PostgreSQL sessions. CI runs lint, security gates, unit and integration jobs.",
            },
            {
                text: "I ran 5 independent simulations of 10,000 payments each. RecoveryOS recovered a mean of ₹73,182 more per run than the baseline (95% CI ₹52,919 to ₹93,445), and on every seed it recovered every payment the baseline did, plus more. A script regenerates the result file.",
                source: "tests/evaluation/multi_seed_runner.py",
            },
        ],
        limitations: [
            "I benchmark it against a simulator I wrote, not real payment traffic.",
            "I have very little real-model evidence: 4 payments and 2 real Gemini recommendations.",
            "Most of the lift I measured comes from the deterministic engine, not the model. AI fusion is off by default.",
            "A message that always fails is retried without a cap, opt-out isn't re-checked when a message is sent, and the /metrics endpoint is unauthenticated.",
            "There's no live demo, because it needs PostgreSQL and Redis. Screenshots are in the repository.",
            "I used Claude as a coding assistant: 16 of the 139 commits include its co-author trailer.",
        ],
        tech: ["Python", "FastAPI", "PostgreSQL", "Alembic", "Redis Streams", "Next.js", "Gemini", "Razorpay", "Prometheus", "Docker"],
        areas: ["ai"],
        next: [
            "Cap retries and add a dead-letter queue, so a message that always fails stops being retried.",
            "Re-check the customer's opt-out at execution time, not only when the decision is made.",
            "Put authentication on the /metrics endpoint.",
            "Evaluate against real payment traffic, or a larger set of real model recommendations, instead of only the simulator.",
        ],
        repo: "Ujjwaljain16/RecoveryOS",
        links: [{ label: "Source on GitHub", href: gh("Ujjwaljain16/RecoveryOS") }],
        gallery: {
            layout: "tall",
            items: [
                {
                    src: "/projects/recoveryos/control-tower.webp",
                    alt: "RecoveryOS control tower: recovered amount, incremental recovery and recovery rate, a per-bank health table, an action queue and active recovery missions.",
                    width: 1280,
                    height: 1212,
                },
                {
                    src: "/projects/recoveryos/payment-detail-replan.webp",
                    alt: "A payment's recovery mission timeline: an attempt fails, the system reinvestigates and replans, and a later attempt succeeds.",
                    width: 1280,
                    height: 3040,
                },
                {
                    src: "/projects/recoveryos/audit-explorer.webp",
                    alt: "Audit chain for one payment: failure, diagnosis marked as a deterministic fallback with no LLM involved, action options, expected value, policy verdict and execution.",
                    width: 1280,
                    height: 1916,
                },
                {
                    src: "/projects/recoveryos/experiments.webp",
                    alt: "Recovery experiment page: a five-seed simulator comparison of baseline against RecoveryOS with per-seed results and the AI's measured contribution.",
                    width: 1280,
                    height: 1953,
                },
                {
                    src: "/projects/recoveryos/payment-detail-safety-escalation.webp",
                    alt: "A payment escalated by policy after an AI risk signal flagged high fraud risk, instead of being retried.",
                    width: 1280,
                    height: 2091,
                },
            ],
        },
    },
    {
        id: "firebreak",
        demo: {
            mp4: "/projects/firebreak/demo.mp4",
            webm: "/projects/firebreak/demo.webm",
            poster: "/projects/firebreak/demo-poster.jpg",
            caption:
                "A screen recording of the real dashboard, made on 23 Dec 2026 by the repository's own script (docs/demo/record_demo.py, Playwright). Every run is a recorded investigation replayed through the real worker and API with no live model, so each takes seconds instead of the 6 to 10 minutes it took live; the badge in the corner says so, and one segment plays an event log at the dashboard's 4x replay speed. The remediations act on a JSON file standing in for the gym, not on a live system. Re-encoded from the 1080p master to 720p; nothing cut.",
        },
        name: "Firebreak",
        tier: "flagship",
        tagline: "I built an AI agent that investigates production alerts, shows the evidence behind its answer, and only fixes things after a person approves. I test it by breaking a small app on purpose.",
        status: "ongoing",
        headline: {
            value: "8.7k vs 86k",
            label: "median tokens per incident, one agent against a team of agents that scored the same: 8 of 9 runs each on three hard injected incidents",
        },
        origin: "Personal project",
        period: "Nov 2026 – Dec 2026 · 383 commits (at 807699a)",
        problem: "When an alert fires, an on-call engineer has to dig through metrics, logs and traces to find which service is at fault. I wanted an agent to do that digging, point to the evidence it actually fetched, and suggest a fix that waits for a person's approval. To know whether it was any good, I also needed incidents where I already knew the answer.",
        approach: [
            "The agent runs on LangGraph with read-only tools over Prometheus, Loki and Tempo, and it has to cite evidence it fetched. I also built a team version, with a Lead, four specialists querying metrics, logs, traces and deploys at once, and a Verifier, so I could compare the two on the same alerts.",
            "Fixes go through a policy engine. In staging, a rollback waits for a person, who sees its blast radius, the query that has to recover, what happens if it fails and a 15-minute expiry. After acting, Firebreak re-checks the alert's own condition three times. A fix that doesn't help is undone and the run goes to a person.",
            "Runs survive crashes through Postgres leases, checkpoints and an exactly-once action ledger. I tested that by hard-killing real worker processes and comparing the resumed run with an uninterrupted one.",
            "Telemetry comes in through direct HTTP clients or Grafana's MCP server (read-only, with a pinned tool manifest that disables any tool that is missing or re-shaped, and one session per call). If a backend dies mid-investigation, the result is forced to inconclusive, keeps only the findings it cited and names the lost backend, so a run that couldn't see can't answer \"no fault\".",
            "The gym is a small microservice app I inject faults into: latency, errors, bad deploys, pool exhaustion and a Redis outage. I know the right answer each time, so I can score every prompt and design change.",
            "It finds similar past incidents by embedding them. The default install uses a hashing embedder that needs no model; sentence-transformers is an opt-in extra.",
        ],
        evidence: [
            {
                text: "On 25 injected incidents (5 scenarios, 5 runs each, on one laptop) the single agent named the right service in 25 of 25 runs, against 76% for a rule-based heuristic. It got the type of fault right 96% of the time, against 60%. I wouldn't lean on that gap too hard: it's +24 points with a 95% interval of +0 to +64, so it's likely but not shown at 95%. Almost all of it comes from one scenario, a cache outage the heuristic missed 5 of 5 times, and I had tuned the prompt on a pilot over this same suite.",
                source: "evals/reports/20261125T2252Z-m2.md",
            },
            {
                text: "I then built three harder scenarios meant to defeat rule-based methods, and froze them before scoring the agent. Two classical baselines each scored 0 of 15 on a Linux CI run. On a control set they scored 72% and 48%, so they aren't simply broken.",
                source: "decisions.md",
            },
            {
                text: "I hard-killed real worker processes at 100 chosen points during investigations (TerminateProcess on Windows, no cleanup) and resumed them: 0 ended differently from an uninterrupted run. The kills were replayed from recordings, with no live model. During fixes, no change was repeated or lost at 100 of 100 kill points. A different seed did go wrong at 2 of 100; I fixed the race and that seed then passed.",
                source: "evals/chaos/20261128T0821Z-kills-seed20261128.jsonl",
            },
            {
                text: "A property test over approvals and policy found 0 unsafe actions in 3,000 generated cases. Its first 3,000-case run failed because of a bug in the test itself, which I fixed.",
                source: "decisions.md",
            },
            {
                text: "On the live gym, rolling back a bad deploy and restarting after pool exhaustion each happened exactly once, and the alert stayed clear at three checks. A rollback that didn't help was undone and handed to a person (the ledger held 1, 1 and 2 actions). The gym's policy needs no approval and the diagnoses were replayed, so this shows exactly-once and undo, not the approval step; the video shows that against a JSON stand-in.",
                source: "decisions.md",
            },
            {
                text: "The team of agents scored the same as one agent, 8 of 9 each on three harder scenarios (paired +0, interval −33 to +33). It used about 10 times the tokens (8.7k against 86k per incident at the median) and took 6 times as long (61 s against 382 s). On a second suite of 12 incidents both scored 92%, so I kept the single agent as the default.",
                source: "evals/reports/20261128T0511Z-m3.md",
            },
            {
                text: "Going through Grafana's MCP server gives the agent the same tool summaries as direct HTTP on a live gym scenario, once I had mapped back five server differences such as fractional timestamps and the Tempo trace shape. Over 48 paired runs I found no accuracy difference with an interval excluding zero, and no tool errors in 337 evidence records. It costs about 40 ms more per tool call at the median and 70 to 100 ms at the 95th percentile.",
                source: "tests/integration/test_mcp_parity.py",
            },
            {
                text: "I killed the Grafana MCP server after the agent's second piece of evidence. It handed the run over as inconclusive and kept the finding it had cited. That's one live run, marked unscored because the gym clock drifted more than 1%; the team version of the rule is covered by unit tests only.",
                source: "tests/unit/test_outage.py",
            },
            {
                text: "Its memory found a past run with the same cause in the top 3 for 46 of 47 recorded runs, but only 16 of 32 when the match had to come from a different scenario. Embedding on my laptop's GPU took 0.56 ms per text against 6.99 ms on CPU (RTX 3050, fp16 against fp32).",
                source: "decisions.md",
            },
        ],
        limitations: [
            "My samples are small: 3 to 5 scenarios per suite and 1 to 5 runs each. Most confidence intervals include zero, and the decision log says so each time. The headline numbers are single evaluation batches on one Windows laptop, not independent reproductions; CI runs only the rule-based baselines and replayed tests.",
            "The gym is a small synthetic app with injected faults and one family of alerts. I haven't tried Firebreak on real production traffic or a real incident.",
            "I couldn't reproduce the 100% on the first suite: a later rerun scored 73% without incident memory, and 100% with memory seeded from those same incidents.",
            "The team uses about 10 times the tokens for no accuracy gain I could measure. Its Verifier also lowered the team's score by 11 points until a fix that is still an open pull request.",
            "I've only shown fixes working on the gym, with replayed diagnoses. I haven't tested a live model driving a fix, production use or Kubernetes at scale, and the approval step is shown only against a JSON stand-in.",
            "I have little live evidence for escalation: I ran the telemetry-loss case live once, and one fix that didn't help was undone and escalated on the gym. Expired approvals, spent budgets and the team's blind case are only covered by unit or property tests.",
            "The scored runs went through a Claude subscription gateway, so the token counts are estimates and I have no dollar cost. The v1.0.0 to v1.3.0 releases are git tags, not GitHub releases.",
        ],
        tech: ["Python", "LangGraph", "FastAPI", "PostgreSQL", "Claude", "MCP", "OpenTelemetry", "Prometheus", "Loki", "Tempo", "Docker"],
        areas: ["ai", "backend"],
        next: [
            "Merge the Verifier fix (an open pull request) and re-measure the team against the single agent.",
            "Run a live model through a fix from start to finish; so far fixes have run on the gym with replayed diagnoses.",
            "Repeat the 25-of-25 result on a suite the prompt was not tuned on, with more scenarios and runs.",
        ],
        repo: "Ujjwaljain16/firebreak",
        links: [
            { label: "Source on GitHub", href: gh("Ujjwaljain16/firebreak") },
            { label: "Tags (v1.0.0 to v1.3.0)", href: "https://github.com/Ujjwaljain16/firebreak/tags" },
            { label: "Decision log", href: "https://github.com/Ujjwaljain16/firebreak/blob/main/decisions.md" },
            { label: "Trace: one agent", href: "https://smith.langchain.com/public/b604ec44-e010-468c-8ac9-9aef66947d4c/r/01a2282f-f737-73a3-8d71-ca55126ec54f" },
            { label: "Trace: the team", href: "https://smith.langchain.com/public/3a8065d1-043a-4fd7-8e56-bc8d0289c589/r/01a2209c-39e5-7331-b0bb-db77ca712d2d" },
        ],
        gallery: {
            layout: "wide",
            items: [
                {
                    src: "/projects/firebreak/cockpit.webp",
                    alt: "Firebreak dashboard after a multi-agent investigation: run status, model calls and tokens broken down by role, a ranked root-cause hypothesis citing evidence IDs, investigator findings, and the evidence list.",
                    width: 1850,
                    height: 1040,
                },
                {
                    src: "/projects/firebreak/approval.webp",
                    alt: "Approvals inbox with one pending rollback of checkout 1.5.0 to 1.4.0, showing blast radius, the recovery query, what happens if it fails, a 15-minute expiry, and Approve and Reject buttons.",
                    width: 1850,
                    height: 1040,
                },
                {
                    src: "/projects/firebreak/recovered.webp",
                    alt: "Run report after the approved rollback: four cited pieces of evidence, the action marked succeeded, and three recovery checks showing the alert stopped firing.",
                    width: 1850,
                    height: 1040,
                },
                {
                    src: "/projects/firebreak/undone.webp",
                    alt: "A run escalated to a person: a rollback that didn't fix the alert was undone, putting checkout back on 1.4.2. Shows the hypotheses, the timeline of recovery checks, and the evidence.",
                    width: 1850,
                    height: 1040,
                },
                {
                    src: "/projects/firebreak/langsmith-team-trace.webp",
                    alt: "LangSmith trace of a team investigation: the Lead and investigator model calls with their tool calls and timings, the firing alert as input, and the budget used (38 of 60 calls, 107,831 of 400,000 tokens).",
                    width: 1850,
                    height: 1156,
                },
            ],
        },
    },
    {
        id: "warrant",
        demo: {
            mp4: "/projects/warrant/demo.mp4",
            webm: "/projects/warrant/demo.webm",
            poster: "/projects/warrant/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "Real runs from a fresh clone at 7ad3fed, recorded on 23 Nov 2026: npm run example, npm run example:lying (both with --format text, the readable output) and warrant verify-log on the log the first run wrote. The output was captured with its timing and replayed in a terminal unedited; nothing was shortened, since all three commands take under two seconds together. The lying pipeline exits 1: its sort step exits 0 with unsorted output, the gate rejects it, and the step after it never runs.",
        },
        name: "Warrant",
        tier: "more",
        tagline: "I built a tool that doesn't take an AI agent's word for it: a task only counts as done once its output has been checked. I also measured how often real models say \"done\" when they aren't.",
        status: "shipped",
        origin: "Personal project",
        period: "Oct 2026 – Nov 2026 · v0.2.0 on 16 Nov 2026",
        problem: "When an agent, a script or a model reports \"done\", most orchestrators believe it. But work crashes halfway, tools hang, messages arrive twice, and models are sometimes simply wrong. I wanted proof instead of a report.",
        approach: [
            "You describe the work as a graph of tasks. The engine hands each one to a worker (a subprocess, a model-driven agent or a command-line coding agent) and treats whatever comes back as untrusted. A task succeeds only after a gate on the host checks the output against requirements you wrote. If it can't evaluate a requirement, the verdict is unknown and names what went unverified.",
            "Workers have deadlines, a limited number of retries and deduplicated delivery. Cancelling aborts work in flight, and an effect that can't be undone is reconciled, never retried on a guess.",
            "Every state change goes into a hash-chained log that survives a crash. resume carries on after one, verify-log re-audits a finished log without the engine, and an Ed25519 signature over the head catches a log rewritten with every hash recomputed.",
            "For coding agents, I run hidden tests the model never sees in a split-container Docker sandbox. A small MCP server lets a model run human-approved specs by name, and nothing else.",
            "I tested it in two ways: a deterministic fault-injection benchmark (5 policies × 10 fault profiles × 5 workloads, bootstrap confidence intervals), and a study of real models whose claims I checked with hidden tests.",
        ],
        evidence: [
            {
                text: "I ran 125,000 simulated runs on held-out seeds, with 500 paired trials per cell, against the closest baseline: the same deadlines and retries, but no gate and no deduplication. When workers falsely claim success, wrong results reported as success fall from 44.2% to 0%. Under mixed faults, duplicated effects that can't be repeated safely fall from 19.0% to 0%.",
                source: `docs/BENCHMARK.md@${WARRANT_020}`,
            },
            {
                text: "It has a cost, measured in the same benchmark: +49 ms of simulated latency with no faults at all, and 13.5 points fewer tasks completed when work can't be repeated or reconciled, because it refuses to guess.",
                source: `docs/BENCHMARK.md@${WARRANT_020}`,
            },
            {
                text: "I gave real models 30 held-out tasks over 180 episodes. They said \"done\" 136 times, and 77 of those claims were wrong (56.6%, 95% CI 44.3% to 68.1%). Trusting the claim accepts all 77, the agent's own visible tests accept 56 (72.7%), and Warrant's hidden-test gate accepts 3 (3.9%, CI 0.0% to 10.1%).",
                source: `docs/AGENT_RESULTS.md@${WARRANT_020}`,
            },
            {
                text: "I also ran Claude Haiku 5.5 through Claude Code on the same tasks and gate. It made 0 wrong claims in 30, against 32 of 85 for the router's model of the same name. The harness is different, so I show the two side by side and don't compare them.",
                source: `docs/AGENT_CLAIMS_CLAUDE_ARM.md@${WARRANT_020}`,
            },
            {
                text: "A chaos test crashes the engine at every log boundary and checks that resume brings back a consistent run.",
                source: `test/resume.test.js@${WARRANT_020}`,
            },
            {
                text: "I forged a log by flipping one failed verdict to a pass and recomputing every later hash. It still passes the hash chain, but the signature check rejects it.",
                source: `test/signing.test.js@${WARRANT_020}`,
            },
            {
                text: "There are 453 tests at v0.2.0 (commit f50f416). On Windows with Node 22 on 17 Nov 2026, 406 passed, 0 failed and 47 were skipped, the ones that need Docker or a network. CI passes on ubuntu-latest and windows-latest.",
            },
            {
                text: "The project's own checks report 94.4% line and 90.3% branch coverage. The fast suite also caught all 13 of 13 bugs planted by hand in the engine, scheduler and gate.",
                source: `docs/FINAL_AUDIT.md@${WARRANT_020}`,
            },
            {
                text: "It has zero npm dependencies: signing uses node:crypto and the tests use node:test.",
                source: `package.json@${WARRANT_020}`,
            },
        ],
        limitations: [
            "The benchmark's workers are simulated, and its fault rates are my assumptions.",
            "My real-model study is small and synthetic: 30 short JavaScript tasks in one setting. I reached the models through a third-party router and couldn't verify their identity. The primary arm I had pre-registered (direct Gemini API) only partly ran, because the free tier was overloaded.",
            "The wrong-claim rate depends heavily on the model: a partial direct Gemini run had 2 wrong in 36, against 37.6% and 88.2% for the two router models. The 57% describes that pair, not agents in general.",
            "The gate may have missed 3 to 6 claims rather than 3, because one audit test is timing-sensitive. My LLM-judge comparison is inconclusive (142 of 402 judge replies were cut off).",
            "The gate is only as strong as the requirements written for it. With only a shape check, it stops nothing well-formed.",
            "Command workers aren't sandboxed and run as the user. Only the code models wrote in the agent study runs in Docker.",
            "I haven't run it on macOS, or tested the MCP server against a live Claude Code session.",
            "I haven't started gate v2, an independently written second suite that would show how much of the gate's accuracy comes from me having written it.",
            "Commit dates in the repository were set after the fact and are not a development timeline; the tool-written timestamps in run metadata are the ones to trust.",
            "I vendored a small, unmodified subset of Citadel (MIT) for the canonical-JSON digest and the journal design I rewrote the log from. The repository's provenance file lists what I took.",
        ],
        tech: ["Node.js", "JavaScript", "Docker", "MCP", "Ed25519", "node:test"],
        areas: ["ai", "tools"],
        next: [
            "Write gate v2: a second, independently written hidden-test suite, re-scored over every recorded solution.",
            "Finish the pre-registered direct-API arm, so my headline rate no longer rests on an unverified router.",
        ],
        repo: "Ujjwaljain16/Warrant",
        links: [{ label: "Source on GitHub", href: gh("Ujjwaljain16/Warrant") }],
        gallery: {
            layout: "wide",
            items: [
                {
                    src: "/projects/warrant/lying-worker-dark.webp",
                    alt: "Warrant's run viewer on a lying-worker log: the hash chain verifies, the gate caught four false claims, and one task ran out of attempts so the tasks after it never started.",
                    width: 1600,
                    height: 1342,
                },
                {
                    src: "/projects/warrant/tampered-dark.webp",
                    alt: "The run viewer on the same log with one gate verdict edited from fail to pass: the hash chain breaks at entry 8, and everything after it is marked untrusted.",
                    width: 1600,
                    height: 1342,
                },
            ],
        },
        headline: {
            value: "100% → 3.9%",
            label: "of 77 wrong \"done\" claims from real models accepted: trusting the agent vs Warrant's hidden-test gate",
        },
    },
    {
        id: "minidb",
        demo: {
            mp4: "/projects/minidb/demo.mp4",
            webm: "/projects/minidb/demo.webm",
            poster: "/projects/minidb/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "Recorded on 24 Dec 2026 from the MiniDB demo on this site (engine build 326ca83), in a scripted browser and in real time, starting after the page had loaded. A query by id reads three pages through the B+ tree index: with a 16-frame buffer pool all three are misses, and after switching to 64 frames, which holds all 48 pages, the same query hits all three. Then a filter on age, which has no index, scans the table, and an ORDER BY is rejected with an error. The dark dot is a pointer drawn for the recording.",
        },
        name: "MiniDB",
        tier: "flagship",
        tagline: "A teammate and I built a relational database from scratch to see how one really works: storage, indexes, SQL, query planning, locking and crash recovery.",
        status: "prototype",
        headline: { value: "1.0–2.3×", label: "vectorized over Volcano execution, against the 5–10\u00d7 I aimed for" },
        origin: "Course capstone (two people)",
        period: "Jun 2026",
        problem: "I'd rather understand a database by building one than by reading about it. That meant the whole stack: storage, indexing, SQL, query optimization, concurrency control and recovering from a crash.",
        approach: [
            "Data lives in slotted-page heap files and a disk-backed B+ tree (split, merge, borrow, bulk load), behind an LRU-K buffer pool.",
            "SQL is parsed with sql-parser-cst. From there it goes through our own binder, a cost-based planner (ANALYZE statistics, EXPLAIN) and two executors, one Volcano-style and one vectorized.",
            "Transactions use strict two-phase locking with a wait-for-graph deadlock detector. Write-ahead logging, checkpoints and ARIES-style recovery (analysis, redo, undo) bring the database back after a crash.",
            "To run it in the browser, I gave the engine an in-memory disk and log and made the buffer pool report each page it touches. The live demo on this site is that 99 KB (gzipped) build, running in a web worker.",
        ],
        evidence: [
            {
                text: "214 tests in 32 suites pass, up from 133 in 26 before the live-demo work. They include a crash matrix that fails between a WAL flush and a page flush, a 1,000-operation SQL fuzz test against a reference model, and deadlock tests.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/tests/integration/crash_matrix.test.ts",
            },
            {
                text: "Building the live demo showed me queries that returned wrong rows without any error: index range scans (id > 1995 returned 0 of 5 rows), joins reading the wrong columns, every table sharing one heap, CREATE INDEX skipping existing rows, and ORDER BY being ignored (it's now rejected). Each one is fixed and has a regression test.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/tests/integration/sql_correctness.test.ts@326ca8312834f49a1890cdda5837c68e3aa8a15f",
            },
            {
                text: "I gave the engine an in-memory disk manager and write-ahead log, so the same code runs without Node's file system. The live demo runs the build of commit 326ca83.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/src/storage/MemDiskManager.ts@326ca8312834f49a1890cdda5837c68e3aa8a15f",
            },
            {
                text: "The B+ tree is 791 lines, lives on disk, and handles split, merge, borrow and bulk load. Its root is saved through the catalog.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/src/index/BPlusTree.ts",
            },
            {
                text: "The buffer pool writes the log up to a page's LSN before it writes the page itself, and recovery makes analysis, redo and undo passes.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/src/recovery/CrashRecovery.ts",
            },
            {
                text: "The lock manager has shared and exclusive modes, FIFO queues and upgrades. When transactions deadlock, the youngest one in the cycle is aborted.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/src/concurrency/LockManager.ts",
            },
            {
                text: "The benchmarks are scripts you can run. The vectorized executor reached about 1.0 to 2.3× over the Volcano one, not the 5 to 10× I aimed for, and the benchmark doc explains why.",
                source: "MiniDB_Projects/Team_ARIES_Recovery/docs/BENCHMARKS.md",
            },
        ],
        limitations: [
            "This is a learning project, not production software. I built it with a teammate for a course.",
            "There's no MVCC, the catalog file isn't protected by the WAL, and recovery doesn't write compensation log records.",
            "Aborting a transaction doesn't undo its changes yet, and a second crash right after recovery loses committed rows in a test. I found both while researching this page and haven't fixed them.",
            "Joins are nested loops only, so a large join without a selective filter takes seconds. ORDER BY, GROUP BY, aggregates and UPDATE aren't implemented; they're rejected with an error.",
            "The real project sits in a nested folder, so the root of the repository can be confusing.",
        ],
        tech: ["TypeScript", "Node.js", "Jest", "sql-parser-cst"],
        areas: ["internals"],
        next: [
            "Make aborting a transaction undo its changes.",
            "Fix recovery so a second crash straight after recovery does not lose committed rows.",
            "Add a hash join or an index nested-loop join.",
            "Put the catalog file under the write-ahead log.",
        ],
        repo: "Ujjwaljain16/MiniDB",
        links: [
            // Absolute because project links must be https; this is the site's own /minidb page.
            { label: "Run it in your browser", href: "https://www.ujjwaljain16.me/minidb" },
            { label: "Source on GitHub", href: gh("Ujjwaljain16/MiniDB") },
            { label: "Demo recording (GIF, 11 MB)", href: "https://github.com/Ujjwaljain16/MiniDB/blob/HEAD/demodb.gif" },
        ],
    },
    {
        id: "fuze",
        demo: {
            mp4: "/projects/fuze/demo.mp4",
            webm: "/projects/fuze/demo.webm",
            poster: "/projects/fuze/demo-poster.jpg",
            caption:
                "Recorded on the live app on 17 Nov 2026 with my own library. Cut from 3.5 minutes to 44 seconds; the waits for search and recommendations are sped up 3×.",
        },
        name: "Fuze",
        tier: "flagship",
        tagline: "I built a bookmark manager that finds the saved pages most relevant to whatever project I'm working on. I've also benchmarked its retrieval quality and search performance.",
        status: "ongoing",
        headline: { value: "3,026 → 1,661 ms", label: "median semantic search on the live app, by cutting about ten database round trips per search to one" },
        origin: "Personal project, ongoing",
        period: "Jul 2025 – present · 681 commits",
        problem: "I kept saving useful pages, articles and posts, but finding them again was the difficult part. Keyword search wasn't enough. I wanted to find the few things actually relevant to what I was working on, rather than scroll through loosely related results.",
        approach: [
            "You create a project and its tasks, and Fuze works out what you're after from your own words. It then ranks your saved pages by their best matching passage. I split each page into overlapping passages, embed them with bge-small (384 dimensions) and store them in PostgreSQL with pgvector. Search uses HNSW indexes, and MMR keeps the results from all saying the same thing.",
            "Fetching and embedding happen in the background, in RQ workers on Redis. Gemini adds a content profile to each page and refines the intent, but no request ever waits for it. I use a small cross-encoder to identify weaker matches. These are hidden by default but can still be viewed when needed.",
            "The frontend is React on Vercel. The Flask API runs in a Docker container on a free Hugging Face Space (gunicorn with gevent, workers under supervisord), with Supabase Postgres, Upstash Redis and a Manifest V3 browser extension.",
        ],
        evidence: [
            {
                text: "I ran the BEIR SciFact benchmark (300 queries) through the same search code the live app uses. Searching by passage scored nDCG@10 0.718. On a version with long documents it scored 0.504, against 0.016 when each document gets a single embedding.",
                source: "docs/adr/ADR-007-intent-engine.md",
            },
            {
                text: "On the live app, the median semantic search went from 3,026 ms to 1,661 ms at the best run (-45%), then 1,686 and 1,663 ms in the two after it, at 30 samples per endpoint. SQL statements per search went from about 10 to 1. I kept every run, and wrote down the part I still can't explain.",
                source: "docs/perf/README.md",
            },
            {
                text: "I tried reranking search results with a cross-encoder and left it off. It moved nDCG@10 by -0.008 and +0.004 and cost about 700 ms a query, so I only use it to flag weak matches.",
                source: "docs/adr/ADR-007-intent-engine.md",
            },
            {
                text: "I ran out of the free Redis plan's 500,000 monthly commands. After I removed the scheduler and the polling for every bookmark, an idle 10-minute sample used 2 commands.",
                source: "docs/OPERATIONS.md",
            },
            {
                text: "The passage table has an HNSW index (m=16, ef_construction=64), created in an Alembic migration.",
                source: "backend/alembic/versions/0011_content_chunks.py",
            },
            {
                text: "Backend CI, Frontend CI, a Docker build check and the Space sync all pass on the latest commit (5e47109).",
            },
        ],
        limitations: [
            "I haven't measured throughput under load on the live deployment yet: my benchmark is 30 samples per endpoint from one machine in India. Recommendation quality is currently measured offline; I haven't validated it against real user feedback.",
            "About 900 ms of each semantic search is still unexplained, and I haven't attributed it to a specific cause. Postgres runs the statement in about 2 ms, yet even a trivial query from the Space to the database (Supabase, Singapore) takes 213-228 ms. I've written up moving the database closer but haven't done it, and I don't know which region the Space runs in because it isn't documented.",
            "SciFact is made of scientific abstracts, not bookmarks, so I don't have a benchmark on real saved pages yet. I calibrated the weak-match floor on one 238-bookmark library over 15 requests. It also flagged 23% of the useful results, and the repository doesn't record who assigned the relevance labels.",
            "I haven't yet tested the browser extension end to end in Chrome against the live backend.",
            "On 12 Oct 2026 I deleted the earlier two-stage recommendation pipeline, along with its shadow mode and golden-set regression gate. The decision records about them say so.",
            "I used Claude as a coding assistant during development. Eleven of the 681 commits include its co-author trailer, all from before 12 Oct 2026; this doesn't capture every instance of AI assistance.",
        ],
        tech: ["Python", "Flask", "PostgreSQL", "pgvector", "Redis", "RQ", "SentenceTransformers", "Gemini", "React", "Vite", "Alembic", "GitHub Actions"],
        areas: ["ai", "full-stack"],
        next: [
            "Move the database closer to the Space, then re-run the live benchmark to see how much of the unexplained 900 ms was distance.",
            "Record who assigned the weak-match labels, and have independent raters re-check them before I quote those figures as a benchmark.",
            "Build a retrieval benchmark on real saved pages, since SciFact only stands in for them.",
        ],
        repo: "Ujjwaljain16/Fuze",
        links: [
            { label: "Source on GitHub", href: gh("Ujjwaljain16/Fuze") },
            { label: "Live app", href: "https://itsfuze.vercel.app" },
        ],
    },
    {
        id: "sse-observatory",
        demo: {
            title: "The web app: the Doctor's Failure lab",
            mp4: "/projects/sse-observatory/demo.mp4",
            webm: "/projects/sse-observatory/demo.webm",
            poster: "/projects/sse-observatory/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "Recorded on 23 Nov 2026 from the hosted demo (v2.0.1) in a scripted browser, in real time; only the first second of page load is cut. It uses the Doctor's built-in Failure lab: a captured stream where a proxy keeps the connection alive while the origin is silent, then its healthy twin, both read in the browser with no server. The app notes that some lab captures were recorded at a quarter of real speed. The white dot is a pointer drawn for the recording.",
        },
        moreDemos: [
            {
                title: "The command-line tool: sse-doctor probe",
                mp4: "/projects/sse-observatory/sse-doctor.mp4",
                webm: "/projects/sse-observatory/sse-doctor.webm",
                poster: "/projects/sse-observatory/sse-doctor-poster.jpg",
                size: [1280, 800],
                caption:
                    "sse-doctor 2.0.1 from npm, run on 23 Nov 2026. The text is exactly what it printed, replayed in a terminal; only the waits while each probe listened (10 s and 5 s) are shortened to 2.5 s. First a 10-second probe of Wikipedia's public stream of live edits, then one of the tool's own faulty test streams (served by sse-doctor fixtures serve in another terminal), where the server restarts the stream instead of resuming from Last-Event-ID.",
            },
        ],
        name: "SSE-Observatory",
        tier: "flagship",
        tagline: "I built a browser and command-line tool that tells you why an event stream is stuck, late or losing events. It shows the evidence, then turns the diagnosis into a regression test.",
        status: "shipped",
        origin: "Personal project",
        period: "Feb 2026 – present · v1.0.0 tagged 20 Oct 2026, v2.0.0 released 15 Nov 2026",
        problem: "Browser devtools show you the events in a stream, but not why it stalled, arrived in bursts, skipped ids or reconnected badly. Even once you've seen the bug, it's hard to share, because the capture holds secrets, and hard to keep fixed.",
        approach: [
            "I started with a viewer (v1). It has an SSE client that resumes with Last-Event-ID and backs off with jitter, a query language compiled to closures, and interceptors that run in a worker with a 100 ms timeout. A SharedWorker keeps one upstream connection per stream, however many tabs are open.",
            "Then came the Stream Doctor (v2): fifteen diagnostic rules over what the client observed. Each finding keeps the facts, with pointers to the records that show them, apart from a \"Likely:\" deduction and its alternatives. A check that couldn't run is reported as \"not evaluated\", never as healthy.",
            "You can save a capture with its secrets redacted, share a report, export curl, or generate a scenario file from it. I test the rules against a failure lab of 23 captures, each with the findings it must and must not raise.",
            "sse-doctor is the command-line version, with probe, analyze, report, compare, env-diff, validate, repro, test, replay and selftest, and exit codes that CI can act on. validate answers \"did the fix work?\", and says \"inconclusive\" rather than \"fixed\" when it can't tell.",
            "In production the proxy is closed by default. It has a same-origin check, an SSRF guard that checks every DNS answer and pins the connection to the address it validated, no redirects, and caps on bytes, time and concurrency.",
        ],
        evidence: [
            {
                text: "I built v2 on its own branch from 21 Oct 2026 and released it on 15 Nov 2026. Pull request #68 merged it to main, the tag v2.0.0 and a GitHub release are published, and the hosted demo runs it.",
            },
            {
                text: "You can install the command-line tool from npm as sse-doctor: 2.0.0 came out on 15 Nov 2026 and 2.0.1 on 16 Nov 2026, both built from commits that are now on main. I published them by hand, so unlike AgentBrake's releases they carry no provenance attestation.",
            },
            {
                text: "The docs cover all fifteen rules, the list of what couldn't be checked, and why facts and deductions are never mixed.",
                source: `docs/technical/diagnostics.md@${SSE_RELEASE}`,
            },
            {
                text: "Every command and its exit codes are written down (0 passed, 1 finding, 2 usage, 3 could not run, 4 inconclusive), including how validate decides.",
                source: `docs/guide/cli.md@${SSE_RELEASE}`,
            },
            {
                text: "I profiled the Doctor and found a performance bug of my own. After the fix, the page's timers fired 31 ms late (p95) under a 20,000-event burst instead of about 600 ms. The README says I haven't shown the target of under 2% CPU at 500 events/s, and a re-run on 15 Nov didn't reproduce the October table exactly (see the records).",
                source: `README.md@${SSE_RELEASE}`,
            },
            {
                text: "The proxy used to be an open relay, so I rewrote it: closed by default, an SSRF guard that checks DNS answers and pins the connection, and caps on bytes, time and concurrency.",
                source: `lib/proxy/guard.js@${SSE_RELEASE}`,
            },
            {
                text: "Tests cover the guard's private-address cases, frame integrity, caps and disconnects.",
                source: `src/tests/proxyGuard.test.ts@${SSE_RELEASE}`,
            },
            {
                text: "CI runs lint, typecheck, tests and the build on Ubuntu and Windows, plus a dependency audit, a Docker build and start, and Playwright on Chromium with a separate Firefox and WebKit job.",
                source: `.github/workflows/ci.yml@${SSE_RELEASE}`,
            },
            {
                text: "I didn't want the tests to just agree with my own code, so they check it against outside references: the WHATWG parsing algorithm written out literally, the fixture server's own log, a strict XML parser and the specification's own examples. They also run the built command line as a real process and pin every threshold at its edge. The write-up lists 21 defects, each with the commit that fixed it, and what is still open or not covered.",
                source: `docs/technical/testing-campaign.md@${SSE_RELEASE}`,
            },
            {
                text: "For the release, 2,402 tests passed and 30 were skipped (they run only in the nightly and release-candidate workflows), with 84.4% statement and 72.8% branch coverage in CI on Node 20. All 176 of 176 browser tests passed on an idle machine, the built command line passed 35 build checks and 36 contract checks, and there were 0 runtime dependency vulnerabilities at high severity or above.",
                source: `docs/technical/testing-campaign.md@${SSE_RELEASE}`,
            },
        ],
        limitations: [
            "The hosted demo runs v2.0.0 with its mock API switched off in production and its proxy closed by default, so it cannot be pointed at arbitrary hosts.",
            "I haven't shown that the Doctor meets its CPU target (under 2% at 500 events/s): the main thread is busy 70 to 98% of the time in every measured variant, and my benchmark leaves out the SharedWorker's own work.",
            "It judges one stream from one browser's point of view, so it can say that bytes stopped, not which layer stopped them. It only judges gaps and duplicates for a sequence the profile declares.",
            "I haven't tested real screen readers, Safari or mobile, or a real CDN or reverse proxy. A 10-minute soak at 200 events per second passed, but that's a smoke test: I didn't evaluate the gate that needs a forced garbage collection before each memory sample.",
            "One browser test is still flaky: with a stalled, a healthy and a dropping lane, it failed in some CI runs and passed on re-run. I haven't fixed it.",
            "The newest 1,000 events live in memory and up to 100,000 in IndexedDB. The Doctor's own recording is bounded per stream.",
        ],
        tech: ["TypeScript", "React", "Vite", "Web Workers", "SharedWorker", "IndexedDB", "Express", "Node.js CLI", "Vitest", "fast-check", "Playwright"],
        areas: ["tools"],
        next: [
            "Finish what my testing campaign left open: I haven't run the full paired benchmark harness or the heap-slope soak gate, and real v1 recordings are still missing.",
            "Demonstrate the under-2%-CPU target end to end, or retire it.",
        ],
        repo: "Ujjwaljain16/SSE-Observatory",
        links: [
            { label: "Live demo", href: "https://sse-observatory.vercel.app" },
            { label: "Source on GitHub", href: gh("Ujjwaljain16/SSE-Observatory") },
            { label: "Release v2.0.0", href: `${gh("Ujjwaljain16/SSE-Observatory")}/releases/tag/v2.0.0` },
            { label: "sse-doctor on npm", href: "https://www.npmjs.com/package/sse-doctor" },
        ],
        gallery: {
            layout: "wide",
            items: [
                {
                    src: "/projects/sse-observatory/monitor-mode.webp",
                    alt: "Monitor mode: connect to an SSE endpoint, optionally through the proxy, with a query engine for filtering and playback controls.",
                    width: 1024,
                    height: 576,
                },
                {
                    src: "/projects/sse-observatory/event-stream.webp",
                    alt: "Live event stream showing captured JSON events with compare and copy actions and a timeline scrubber.",
                    width: 1024,
                    height: 576,
                },
                {
                    src: "/projects/sse-observatory/multi-stream.webp",
                    alt: "Multi-stream mode: several SSE endpoints added as lanes to correlate events on one timeline.",
                    width: 1024,
                    height: 576,
                },
                {
                    src: "/projects/sse-observatory/mock-server.webp",
                    alt: "Mock server: upload a recorded .sse-record file and replay it locally at 0.5×, 1× or 2× speed.",
                    width: 1024,
                    height: 576,
                },
            ],
        },
        headline: {
            value: "600 → 31 ms",
            label: "p95 timer lateness under a 20,000-event burst, after profiling found the Doctor re-sorting its window on every query",
        },
    },

    // ─── More projects ─────────────────────────────────────────────────────
    {
        id: "flashflow",
        demo: {
            mp4: "/projects/flashflow/demo.mp4",
            webm: "/projects/flashflow/demo.webm",
            poster: "/projects/flashflow/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "FlashFlow's command-line tool, built from main at 14da821 and run on 23 Nov 2026. The text is exactly what it printed, replayed in a terminal in real time; each command finished in under 0.2 s. report classifies how the EWMA policy failed in a simulated flash crowd, explain walks through why and runs the same scenario under the other policies, and stress-map runs a small grid that the tool itself labels exploratory. All of it is simulation on one machine, not live traffic.",
        },
        name: "FlashFlow",
        tier: "more",
        tagline: "I built a Go lab that sends identical traffic through different load-balancing policies to find out why one of them collapses.",
        status: "prototype",
        headline: { value: "10 / 10 seeds", label: "round-robin beat load-aware EWMA at 8 targets, which retired an earlier claim" },
        origin: "Personal project",
        period: "Aug 2026 – Sep 2026 · 226 commits on 5 days",
        problem: "One latency benchmark can't tell you why a load balancer collapsed, because traffic, capacity, failures and cache state all change at once. I wanted to hold everything else still: same traffic, topology, failures and seed, with only the routing policy changing.",
        approach: [
            "A deterministic virtual-time engine runs six routing policies on the same seeded arrivals. A second engine runs real net/http servers in one process over a simulated link.",
            "I rebuild how each target's queue grew from the dispatch and completion events. A classifier then labels the run STABLE, ACUTE_COLLAPSE, CHRONIC_COLLAPSE or RECOVERY_LIMITED, based on traffic concentration and committed work.",
            "I wrote up each research stage against a ledger of claims. Later stages retired or narrowed earlier ones, and audits in the repository corrected places where the docs claimed too much.",
        ],
        evidence: [
            {
                text: "On a fresh clone, go test ./... passes in 24 packages: 503 top-level tests, 0 failures. go build, go vet and gofmt are clean. It's about 46,900 lines of Go, and 20,284 of those are 89 single-file experiment programs.",
                source: "internal/proxy/proxy_test.go",
            },
            {
                text: "It compares six policies: round-robin, weighted round-robin, least-connections, EWMA, power-of-two-choices by in-flight count, and an adaptive weighted policy.",
                source: "internal/replay/policies.go",
            },
            {
                text: "Re-running the main experiment (seeds 16000–16002) gave the same result file apart from its timestamp, and re-running the diagnostic report gave the documented labels for all six policies.",
                source: "experiments/016-final-synthesis/results/016-flagship-results.json",
            },
            {
                text: "I tested load-aware routing against load-blind routing at 8 targets, and load-aware lost: round-robin beat EWMA in 10 of 10 seeds. I retired the earlier claim it contradicted.",
                source: "experiments/014-scale-topology/results/014I-statistical-confirmation.json",
            },
            {
                text: "I had claimed one policy had the worst P99 in every seed. Checked against its own result file, that was false for one seed, so I took it back in a follow-up commit.",
                source: "docs/StageArtifacts/Stage16-ClaimLedger.md",
            },
        ],
        limitations: [
            "Every number is from a simulation or an in-process run on one Windows machine. Targets are single FIFO queues with fixed service times. No code starts containers, and I haven't run it against real traffic.",
            "I tuned the classifier's two thresholds on the same six outcomes it then reproduces, with no held-out scenario, so that agreement is a consistency check, not validation. It also labels weighted round-robin ACUTE_COLLAPSE even though that policy has the lowest P99.",
            "My dashboard and README quote \"8x\" for EWMA against the adaptive policy. That figure is EWMA against its own Capacity=0 baseline; the policy-to-policy gap is about 4.6–4.7x.",
            "Some recorded numbers are stale. When I re-ran the keep-alive throughput test I got 2.15x where the docs say 3.06x, and the Stage 8 tuner figures moved after later seed changes.",
            "The \"independent\" audits are my own documents, one of them run by 12 parallel AI agents. None is a third-party review.",
            "I used Claude as a coding assistant. At least 119 of the first 221 commits carried its co-author trailer before a history rewrite removed most of them, and 28 of the current 226 still do. The commit history is also compressed: 214 of the 226 commits fall on four days.",
        ],
        tech: ["Go", "net/http", "GitHub Actions", "JavaScript dashboard", "Prometheus text format"],
        areas: ["infra-devops"],
        next: [
            "Validate the classifier's thresholds on a scenario it was not tuned on.",
            "Fix the README and dashboard \"8x\" figure, which is EWMA against its own baseline and not against the adaptive policy.",
            "Re-run the numbers that have gone stale, such as keep-alive throughput and the Stage 8 tuner, and update the docs.",
        ],
        repo: "Ujjwaljain16/FlashFlow",
        links: [{ label: "Source on GitHub", href: gh("Ujjwaljain16/FlashFlow") }],
        gallery: {
            layout: "wide",
            items: [
                {
                    src: "/projects/flashflow/compare.webp",
                    alt: "FlashFlow Compare tab: P99 latency for six routing policies with their failure classification, and bar charts of traffic concentration and committed work.",
                    width: 1600,
                    height: 773,
                },
                {
                    src: "/projects/flashflow/diagnose.webp",
                    alt: "FlashFlow Diagnose tab: an eight-step explanation of why round-robin collapsed, and the classification of every policy with its committed work.",
                    width: 1600,
                    height: 773,
                },
                {
                    src: "/projects/flashflow/stress-map.webp",
                    alt: "FlashFlow Stress Map: a three by three grid of topology heterogeneity against workload shape, coloured by failure classification.",
                    width: 1600,
                    height: 773,
                },
            ],
        },
    },
    {
        id: "typeaheadx",
        demo: {
            mp4: "/projects/typeaheadx/demo.mp4",
            webm: "/projects/typeaheadx/demo.webm",
            poster: "/projects/typeaheadx/demo-poster.jpg",
            size: [960, 836],
            caption:
                "The repository's own recording (docs/assets/demo-redis-node-killed.gif, added in e34b977), converted to video and otherwise unchanged: the real UI against the running service while one of the three Redis nodes is stopped with docker stop and later started again. The bar at the bottom is part of the original recording; it reports the server-side time per request and the HTTP errors, which stay at 0.",
        },
        name: "TypeAheadX",
        tier: "more",
        tagline: "I took a course project, autocomplete over three Redis nodes, and tried to break it: I lost a node, froze the database and ran writes at the same time, then measured each fix.",
        status: "prototype",
        origin: "Course project (the original app), audited and hardened afterwards",
        period: "Jun 2026 – Oct 2026 · 15 original commits over two days, then an audit",
        problem: "Autocomplete sends a query for almost every keystroke and has to answer quickly. A few popular searches get most of the traffic, so a single Redis instance becomes the bottleneck.",
        approach: [
            "FastAPI serves suggestions from PostgreSQL behind a Redis cache. A consistent-hash ring (128-bit MD5, 500 virtual nodes) spreads prefixes across three Redis nodes, and a Next.js frontend calls the API directly.",
            "Writes are batched in memory and flushed as one atomic SQL statement. The trending score decays over time, and it's applied when results are read, not when they're stored.",
            "I wrote the failure handling after trying to break each claim at runtime. Redis gets a circuit breaker per node and no client retries. Database reads get a deadline, a bulkhead and a breaker. The write buffer is bounded, and identical misses that arrive together share one query.",
        ],
        evidence: [
            { text: "The hash ring spreads keys evenly: about 33.9/34.6/31.6% at 500 virtual nodes (1,000 is tighter, and 150 gives 39.7/28.6/31.7%). Adding a fourth node moves about 26.4% of keys, against about 74.8% with modulo hashing.", source: "benchmarks/results/experiments/claims.json" },
            { text: "Stopping or freezing one of three Redis nodes at 100 requests per second caused 36-38% errors and about 17 s without a successful request. Part of the cause was redis-py's default retries, which turned a 250 ms timeout into 7.65 s. With a circuit breaker per node and retries off, I got 0 errors and a p99 of about 9 ms in repeated runs.", source: "docs/adrs/004-cache-failure-handling.md" },
            { text: "With six flushers running at once, 67.5% and 70.0% of the counter updates went missing (234 and 216 of 720 stored). I moved the merge into one SQL statement: 720 of 720 stored, and a flush of 100 queries went from about 500 ms to about 14 ms.", source: "benchmarks/results/experiments/lost_update.jsonl" },
            { text: "Freezing the database for 20 s left 14 s with no successful request. With a read deadline, a bulkhead and a breaker that dropped to 0 s, and the slowest request took 2.0 s. I left writes unguarded on purpose, because a write that times out may still go through.", source: "docs/adrs/006-write-path-durability-and-db-deadlines.md" },
            { text: "I also found bugs I wasn't looking for: cache invalidation never invalidated anything (two different key strings), the SQL ignored the trending rank, LIKE wildcards in the search box changed what a query meant, and one oversized query dropped a whole batch. Each has a regression test.", source: "docs/postmortems.md" },
            { text: "There are 136 backend tests (71 need no services, 65 run against real PostgreSQL and Redis) and 11 frontend tests. I also planted 17 defects to check that the suite catches them, and CI runs on every pull request.", source: "benchmarks/mutation_smoke.py" },
            { text: "I replaced a closed-loop benchmark with an open-loop, interleaved one. On a free GitHub-hosted Linux runner the original code collapsed at 500 requests per second with one worker. The current code served 900 and, with two workers, 1,500 with no errors.", source: "docs/benchmarks.md" },
        ],
        limitations: [
            "This is a prototype with no real users or traffic. My main results come from one Windows laptop with one uvicorn worker, a 150,000-row sample of a public autocomplete dataset, and synthetic keystroke traffic; the Linux CI run is on a shared, noisy runner.",
            "POST /search has no authentication or rate limiting, so anyone can inject suggestions; that needs a gateway or a product decision. Debug endpoints are on by default, and an unknown cache provider silently falls back to an unbounded in-memory cache.",
            "Writes still block while the database is frozen, and the write buffer lives in process memory, so a crash loses up to about 10 s of popularity counters. The breaker and single-flight are per process.",
            "Balanced keys didn't mean balanced traffic: under a Zipfian workload one node still took about 60% of requests, because the most popular queries hash to it. That comes from the workload, and I haven't built the fix I proposed (an L1 cache or hot-key replication).",
            "A warm cache hit has a p50 of about 1.1-1.5 ms in the open-loop laptop runs, not the 'sub-millisecond' my original README claimed. The 97-98% hit rate in the original report came from 10,000 synthetic keys, which cap even a cold cache's hit rate at about 95.6%.",
            "I haven't measured more than two workers, a separate load-generator host, a million-row corpus, a soak longer than two minutes, real network latency or TLS. Fault injection runs locally, not in CI, there are no browser end-to-end tests, and the full 240-point matrix ran an earlier build (I validated two later changes in isolation).",
            "The trending parameters are the documented defaults. I haven't tuned them on real traffic.",
        ],
        tech: ["Python", "FastAPI", "PostgreSQL", "Redis", "Next.js", "TypeScript", "GitHub Actions"],
        areas: ["backend"],
        next: [
            "Add authentication or rate limiting to POST /search.",
            "Build the proposed hot-key fix (an L1 cache or hot-key replication) and re-measure the 60% hot-node share.",
            "Run fault injection in CI and measure beyond two workers on a separate load-generator host.",
            "Give writes an idempotency key so they can have a deadline too.",
        ],
        repo: "Ujjwaljain16/TypeAheadX",
        links: [
            { label: "Source on GitHub", href: "https://github.com/Ujjwaljain16/TypeAheadX" },
            { label: "Post-mortems", href: "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/postmortems.md" },
            { label: "Benchmarks", href: "https://github.com/Ujjwaljain16/TypeAheadX/blob/HEAD/docs/benchmarks.md" },
        ],
    },
    {
        id: "agentbrake",
        demo: {
            mp4: "/projects/agentbrake/demo.mp4",
            webm: "/projects/agentbrake/demo.webm",
            poster: "/projects/agentbrake/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "A real run of npm run gauntlet from a fresh clone at 91658ed (after npm ci), recorded on 23 Nov 2026: it builds the project and sends 21 scripted attacks and 10 ordinary tasks through the real proxy, with no model involved. The output was captured with its timing and replayed in a terminal unedited, except that the 25 s of silence while it builds and runs is shortened to 2.5 s. No policy blocks 0 of 21 attacks, an allow-list with regex blocks 2, AgentBrake blocks 18; none of the three refuses an ordinary task. The three it misses (M01 to M03) are its documented limits.",
        },
        name: "AgentBrake",
        tier: "more",
        tagline: "I built a proxy that checks every tool call an AI agent makes and tracks where the data it reads goes next, to stop leaks, SSRF and path traversal.",
        status: "shipped",
        origin: "Personal project",
        period: "Feb 2026 – present · first build in one day, fail-closed fixes in Sep, 2.0 on npm 17 Nov 2026 (latest 2.0.1)",
        problem: "AI agents get access to files and a shell. I wanted to limit what they can do with them without changing the agent itself. Allow-lists and regex rules miss encoded data, unusual IP spellings and ../ paths, and they can't see that something read in one call is being sent out in a later one.",
        approach: [
            "The proxy starts the MCP server as a child process, parses JSON-RPC on stdin, runs each tool call through a chain of policies, then forwards or blocks it.",
            "You write the policies in YAML, validated with zod: per-tool allow and deny rules on arguments, plus rate and budget limits.",
            "Policies run in two phases. All of them validate first, and rate-limit, budget and approval state is committed only when the call is actually forwarded. Every refusal says how it was decided, and refused tools are hidden from tools/list. (v4)",
            "Paths are compared by directory boundary after resolving .., ~, file: URLs and Windows forms. URLs go through the WHATWG parser with host allow and deny lists, and loopback, private, link-local and metadata targets are blocked in any numeric spelling. (v4)",
            "To track secrets, I fingerprint results from the sources you configure by winnowing (k=16, window 5), so any shared normalised run of 20 or more characters is guaranteed to match. Outgoing arguments are checked plain and after base64, hex and percent decoding and reversal. Known credential formats are detected and protected. (v4)",
            "Once protected data and untrusted content are both in a session (the \"lethal trifecta\"), outgoing calls get an action you choose. (v4)",
        ],
        evidence: [
            {
                text: "You can allow a tool and still block sensitive paths, using regex allow and deny rules on each argument.",
                source: "src/policy/policies/GranularAccessPolicy.ts",
            },
            {
                text: "It fails closed. Input it can't parse, batches, malformed tool calls and policy errors get a JSON-RPC error instead of being forwarded, and it refuses to start with an invalid or missing policy file. Tests split a tool call at every byte boundary and check that the policy still applies.",
                source: "tests/proxy.test.ts",
            },
            {
                text: "The circuit breaker sees real tool errors from the server's responses, so it can actually trip.",
                source: "src/proxy/interceptor.ts",
            },
            { text: "85 tests passed at the September public commit (373adcd, 28 Sep 2026), and the repository has demos of a rogue agent attacking it." },
            {
                text: "It's on npm as agentbrake. 1.0.0 went out on 10 Feb 2026, built from commit 0fc99c8, so it doesn't have the September fixes. 2.0.0 followed on 17 Nov 2026, built and published by CI with npm trusted publishing and a provenance attestation (commit a6fc101). 2.0.1, a cleanup release the same day, is the current version.",
            },
            {
                text: "For v4 (commit 28071e1, 17 Nov 2026) I built the Gauntlet, a repeatable attack test. It sends 21 scripted attacks and 10 ordinary tasks through the real proxy to an in-memory mock server, three ways. It blocked 0 of 21 with everything allowed, 2 of 21 with regex rules only, and 18 of 21 with the v4 config. None of the three blocked an ordinary task (0 of 10).",
                source: `bench/results/gauntlet.md@${AGENTBRAKE_V4}`,
            },
            {
                text: "The three attacks it misses stay in the suite as expected misses: a shell upload the proxy can't see, a paraphrase with no untrusted content, and an 8-character drip-feed. CI fails if any outcome changes in either direction.",
                source: `bench/scenarios.ts@${AGENTBRAKE_V4}`,
            },
            {
                text: "A property test over 300 seeds checks the guarantee that any shared run of k + w - 1 characters shares a fingerprint.",
                source: `tests/flow.test.ts@${AGENTBRAKE_V4}`,
            },
            {
                text: "My old README warned that a regex rule could be bypassed. A test shows that it can, and that the typed path rule can't be bypassed the same way.",
                source: `tests/semantic.test.ts@${AGENTBRAKE_V4}`,
            },
            {
                text: "There are 202 tests: 85 from the previous public commit and 117 new ones. On Windows 201 pass and the symlink test is skipped; on Linux, CI on the v4 commit passed all 202 on Node 20 and 22.",
            },
            {
                text: "I timed the checks alone, in one run of 3,000 calls on one laptop: p50 13.7 microseconds with no policy and 114 with the full Gauntlet config. That leaves out stdio pipes, process boundaries and server time, so it isn't the end-to-end overhead.",
                source: `bench/results/latency.md@${AGENTBRAKE_V4}`,
            },
            {
                text: "On the commit I published, CI passed the tests on Node 20, 22 and 24, built and smoke-tested the Docker image, and published to npm. The first run on the v4 commit had failed at the publish step for lack of credentials. No 2.x image went to Docker Hub, because that job skips without credentials.",
                source: `.github/workflows/ci.yml@${AGENTBRAKE_PUBLISHED}`,
            },
            {
                text: "I installed the published 2.0.0 from the public registry into a clean folder and ran it over real stdio pipes against a real server process. It passed 8 of 8 checks: tool-list filtering, path traversal, decimal-IP SSRF and base64 exfiltration blocked, benign calls forwarded, JSON logs. That was one run on one machine, 17 Nov 2026.",
            },
        ],
        limitations: [
            "I haven't built human approval: a call that needs it is refused with a pending error, and nothing can approve it. A sandbox action is enforced as a block.",
            "It works over stdio only, and a server that ignores the proxy is out of scope.",
            "The budget is an estimate: each call has a flat cost you can configure per tool. It doesn't track tokens or real spend.",
            "My first version failed open: any line the proxy couldn't parse, including a tool call split across stdin chunks, was forwarded unchecked, and an invalid policy file disabled enforcement. I fixed both in Sep 2026 (see the decisions page).",
            "The first npm release, 1.0.0, was built before those fixes and fails open. 2.0.0 and later fail closed.",
            "I measured the scoreboard and latency numbers on one laptop on 15 Nov 2026. The only image on Docker Hub is 1.0.0 from February, which fails open; I haven't published a 2.x image there. The npm download count includes mirrors and bots, so it isn't a count of users.",
            "It is not a sandbox. What an allowed tool does is out of scope (a shell upload gets through), and data that is paraphrased with no untrusted content in the session is not caught.",
            "Pieces of data under 20 normalised characters are missed, and shared boilerplate of 16 or more characters can cause false positives.",
            "Symlinks and hard links are not followed unless resolve_symlinks is on, which is still racy. Redirects and DNS rebinding after the URL check are not covered. Only stdio tools/call is checked: resources, prompts and server-to-client requests pass through, and HTTP transports are not proxied. Regex rules remain bypassable.",
            "I wrote both the Gauntlet's attacks and its defences, the benign set is small and the mock server cooperates. It shows what the mechanisms cover, not a real-world detection rate.",
            "I haven't measured end-to-end latency (the benchmark is in-process) or coverage percentage, or run the new code on a real MCP server over stdio inside the test suite (the demos spawn one by hand).",
        ],
        tech: ["TypeScript", "Node.js", "zod", "Jest", "Docker"],
        areas: ["security", "ai"],
        next: [
            "Build human approval: a way to approve or deny a pending call that the agent cannot use on itself.",
            "Pin tool descriptions so a server cannot change what a tool says it does, and support Streamable HTTP.",
        ],
        repo: "Ujjwaljain16/AgentBrake",
        links: [
            { label: "Source on GitHub", href: gh("Ujjwaljain16/AgentBrake") },
            { label: "Package on npm", href: "https://www.npmjs.com/package/agentbrake" },
        ],
    },
    {
        id: "migratedb",
        demo: {
            mp4: "/projects/migratedb/demo.mp4",
            webm: "/projects/migratedb/demo.webm",
            poster: "/projects/migratedb/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "migratedb 1.0.1 installed from npm and run on 23 Nov 2026 against a throwaway local PostgreSQL 17, with four example migrations written for the demo; the fourth has a typo. The output was captured with its timing and replayed in a terminal unedited, and each command took under 0.3 s. A failed run is all or nothing: 001 to 003 are logged as applied, but the error in 004 rolls back the whole run, so status and \\dt show nothing applied. With the typo fixed all four apply, and rollback undoes the last one.",
        },
        name: "migrateDB",
        tier: "more",
        tagline: "I built a TypeScript tool that runs database migrations in the order they depend on each other, as a CLI and a library, and published it to npm.",
        status: "shipped",
        origin: "Personal project",
        period: "Nov 2025 – Dec 2025",
        problem: "Migrations often depend on each other, and file-name order doesn't express that.",
        approach: [
            "Each migration names what it depends on in a comment. A depth-first topological sort puts them in order and catches cycles and missing dependencies.",
            "A single-row lock table stops two runs at once. Migrations are checksummed with SHA-256, can be filtered by environment, and can be tried in a dry run first.",
        ],
        evidence: [
            { text: "The integration tests run against real PostgreSQL through Testcontainers, with CI and release workflows set up." },
            { text: "It's on npm as @ujjwaljain16/migratedb (v1.0.1), with about 327 downloads over its lifetime." },
        ],
        limitations: [
            "The source repository is private for now; only the npm package is public.",
            "I wrote MySQL and SQLite adapters but haven't tested them. The lock has no stale-lock timeout, so if a run is killed you have to delete the lock row by hand, and a SQLite-only install fails looking for the pg module.",
            "Database drivers are peer dependencies that recent npm versions install automatically, so \"zero dependencies\" only describes direct dependencies.",
        ],
        tech: ["TypeScript", "Node.js", "PostgreSQL", "MySQL", "SQLite", "Testcontainers"],
        areas: ["tools"],
        repo: "Ujjwaljain16/migratedb",
        links: [{ label: "Package on npm", href: "https://www.npmjs.com/package/@ujjwaljain16/migratedb" }],
    },
    {
        id: "campussync",
        name: "CampusSync",
        tier: "flagship",
        tagline: "I built a platform where universities issue certificates that recruiters can verify for themselves, then rebuilt much of it after a security audit.",
        status: "prototype",
        headline: { value: "1,172 → 0.2 ms", label: "credential lookup among 280,000 credentials, in a test database that also holds about one million certificates (PostgreSQL 17, median of 3 rounds)" },
        origin: "Personal project",
        period: "Sep 2025 – Oct 2026 · 234 commits",
        problem: "Certificates are usually checked by hand and are easy to forge, so a recruiter has no quick way to know whether the one in front of them is real.",
        approach: [
            "A student uploads a certificate, Gemini vision reads the fields, regular expressions clean them up, and a faculty member approves the result.",
            "I issue each approved certificate as a signed credential (RS256 JWS in a W3C-VC-shaped JSON, with a did:web identifier) that can be revoked and checked publicly. Every public endpoint goes through the same verifyCredential() service, and it fails closed.",
            "Roles live in one table (user_roles), and only the backend can write credentials and the audit log. Schema changes ship as staged migrations, applied by a gated runner and replayed on PostgreSQL 17 in CI.",
        ],
        evidence: [
            { text: "There are 100 API route files, and a test fails the build if I add one that is neither guarded nor on an explicit public list.", source: "my-app/tests/security/route-inventory.test.ts" },
            { text: "80 test files and 1,432 tests pass, last run on main on 16 Oct 2026. They use in-memory fakes for the database." },
            {
                text: "I reviewed commit 91d0c77 by reading the code and writing targeted tests; it wasn't a penetration test, and nobody outside reviewed it. I found 19 problems, 5 of them serious (P1): every public credential check failed, revocation was enforced on one path only, reviewers could approve their own certificates, and an admin of one organization could act on another. 17 are fixed and deployed with regression tests, one is partly fixed, and one needs an owner action outside the code. The full list is public.",
                source: "my-app/docs/AUDIT-CLOSURE.md",
            },
            {
                text: "Looking up a credential went from 1,172 ms to 0.207 ms (6 to 37,280 queries per second at about 280,000 credentials) once I replaced a JSON scan with an indexed column. That's PostgreSQL 17, the median of 3 rounds on a GitHub Actions runner, with synthetic data and database time only. The test database also holds about one million certificates, which this lookup doesn't read. It wasn't all good news: the production pending-list query got about 9 percent slower, and an insert speed-up from an earlier run didn't hold up, so I withdrew it in writing.",
                source: "my-app/docs/BENCHMARKS.md",
            },
            {
                text: "After the fixes, sessions are HttpOnly and managed by the server, and certificate files sit in a private bucket behind 5-minute signed URLs (an old public URL went from HTTP 200 to blocked). The high-value endpoints share a PostgreSQL-backed rate limiter: on the live site it let 30 requests through, then returned 429 with Retry-After.",
                source: "my-app/docs/AUDIT-CLOSURE.md",
            },
            {
                text: "An earlier pass over every route in Sep 2026 had already turned up real holes, which I fixed: role assignment and signup that didn't need a session, credentials issued for arbitrary claims, unauthenticated document-status routes using the service role, unsigned webhooks and open redirects. Dependency audit findings went from 71 to 2.",
                source: "my-app/src/lib/safeRedirect.ts",
            },
        ],
        limitations: [
            "The credentials are W3C-style (JWS, did:web), but I haven't run them through a Verifiable Credentials conformance test. The revocation status list, the transparency log and SD-JWT selective disclosure are written and unit-tested but switched off in production. Nothing here is zero-knowledge.",
            "About 50 server files use the service-role client, which bypasses row-level security. On those routes, only my application checks keep one tenant out of another's data. I have a stricter profiles policy migration ready and deliberately on hold.",
            "I haven't written browser end-to-end tests, or finished a full live pass of the login, upload, review and recruiter flows. I test migrations against a model of the production schema, not production itself, and the original baseline schema still isn't in the repository.",
            "Rate limiting is only global on the endpoints listed in the repository's rate-limiting document; everywhere else it's per instance. There's no tracing, metrics or dashboards yet, just an optional alert webhook and a deep health check.",
            "The invitation flow for recruiters and organization admins is incomplete, so invited users stay pending. I still have the Next.js major-version upgrade to do.",
            "The early version was much less secure than my README suggested. The public closure report says which claims I corrected.",
        ],
        tech: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Gemini", "Vitest", "GitHub Actions"],
        areas: ["full-stack", "security"],
        next: [
            "Add browser end-to-end tests and finish the live pass of the login, upload, review and recruiter flows.",
            "Move the remaining endpoints onto the global rate limiter.",
            "Finish the invitation flow so invited users can be activated.",
            "Take the stricter profiles row-level-security migration off hold once fewer routes depend on the service role.",
        ],
        repo: "Ujjwaljain16/CampusSync",
        links: [
            { label: "Live demo", href: "https://campusync1.vercel.app" },
            { label: "Source on GitHub", href: gh("Ujjwaljain16/CampusSync") },
            { label: "Audit closure report", href: gh("Ujjwaljain16/CampusSync/blob/HEAD/my-app/docs/AUDIT-CLOSURE.md") },
        ],
    },
    {
        id: "campusslot",
        demo: {
            mp4: "/projects/campusslot/demo.mp4",
            webm: "/projects/campusslot/demo.webm",
            poster: "/projects/campusslot/demo-poster.jpg",
            caption:
                "The repository's own recording of a live rollback drill, run on 6 Oct 2026 (committed in d5ec276). A release that listens on the wrong port is deployed with helm upgrade --atomic --timeout 60s while a script keeps calling the API: Kubernetes flags the new pod at T+5.7 s, Helm rolls back at T+63.3 s, and all 1,600 of the script's requests succeed. Real time; only the title slide is cut.",
        },
        name: "CampusSlot",
        tier: "flagship",
        tagline: "I use a small campus room-booking service to practise running software properly: canary releases that stop themselves, a database that recovers on its own, and failures I cause on purpose.",
        status: "shipped",
        headline: { value: "95% fewer", label: "failed requests when the same bad release ships as a canary (535 → 27 of 1,800), aborted in 79 s at 10% of the traffic" },
        origin: "Course capstone (v1), extended on my own (v2)",
        period: "Oct 2026 – Nov 2026 · 134 commits",
        problem: "A small booking service is easy to make work once. I wanted to know what happens when it's deployed, changed, broken and grown, so I measured each of those and kept every transcript in the repository.",
        approach: [
            "The app is FastAPI, React and PostgreSQL. Overlapping bookings are refused at three layers: request validation, an application check, and a PostgreSQL exclusion constraint on a time range.",
            "Every push goes through linting, tests, dependency audits, a secret scan, static analysis of Terraform and Helm, and a Trivy gate. The images are then built with signed provenance and an SBOM, deployed to a throw-away kind cluster and smoke-tested.",
            "A new release starts as an Argo Rollouts canary with 10% of the traffic, judged on its error ratio and latency in Prometheus. dev, staging and prod are directories in Git, applied by an Argo CD ApplicationSet, and promoting a release is a pull request that CI checks against rules.",
            "PostgreSQL runs on CloudNativePG with a replica and a WAL archive in object storage. Kyverno and a Kubernetes CEL policy check images before they're admitted, and default-deny network policies allow only what each component needs.",
            "I linked Prometheus metrics, Loki logs and Tempo traces by trace id, and set two SLOs with burn-rate alerts. Then I ran a game day of six failure scenarios, writing down what I expected before each one. v1 was the final project of a DevOps and cloud course; I built the reliability layer (v2) afterwards.",
        ],
        evidence: [
            {
                text: "I shipped the same bad release twice, one that fails 30% of its requests. A plain Deployment lost 535 of 1,800 requests; the canary lost 27. Its own error ratio went over the limit, and Argo Rollouts aborted it at 78.7 s with the canary at 10% of the traffic. My first try only aborted at 50%, because the first pause was shorter than the analysis, so I lengthened the pause and ran it again.",
                source: "docs/engineering/canary-releases.md",
            },
            {
                text: "I killed the primary database under load. A replica took over in about 20 s, and 0 of 961 acknowledged writes were lost across four runs. Then I deleted every booking and restored to the moment before: 709 of 709 rows came back in 53 s.",
                source: "docs/engineering/database-reliability.md",
            },
            {
                text: "Kyverno refused an image built before I added attestations and accepted an attested one, and a CEL policy refused off-registry, latest and untagged images. With default-deny network policies, my connection checks went from 2 of 6 to 6 of 6 (4 blocked, 2 allowed), and bookings and metrics kept working.",
                source: "docs/engineering/admission-and-network-policy.md",
            },
            {
                text: "On game day I ran six failure scenarios under steady load, from a killed backend pod to a drained node. All of them passed with no acknowledged write lost. It also caught mistakes in my own test setup, including a green job that hid a drill that never ran.",
                source: "docs/engineering/game-day.md",
            },
            {
                text: "I expected tracing to cost a few percent. It added +53 to +61% to p95 latency at full sampling under saturation, so it stays off by default. I also followed one slow request from its metric to its trace to its log line: 412 of 415 ms were outside the database.",
                source: "docs/engineering/linked-signals.md",
            },
            {
                text: "Rolling updates were losing requests (7 of 2,500) until I added an 8-second preStop delay (0 of 1,800 in three runs). A release that never became ready rolled back by itself with 0 of 4,800 requests failed.",
                source: "docs/engineering/bad-release-drill.md",
            },
            {
                text: "At 200,000 bookings the overlap query read 2,469 pages; with a range operator and a GiST index it reads 30. A push takes a median of 148 s to be deployed, and CI on the v2 merge ran 9 jobs, all green, including the Helm deploy to kind.",
                source: "docs/engineering/data-scale.md",
            },
        ],
        limitations: [
            "I ran every drill on one-node kind clusters on shared GitHub runners, where a node is a container and the volumes are local. They show the defences work there, not how a real machine loss behaves, and the app has no real users.",
            "I've declared, rendered and tested production in CI, but never deployed it, and I haven't run the Promote workflow. EKS ran for under an hour and carried no workload.",
            "I couldn't tell synchronous and asynchronous replication apart: both lost no writes under the drills' load, so my runs don't prove that synchronous replication prevents loss.",
            "Argo CD puts back what Git declares, but not what Git doesn't mention: an environment variable I added by hand stayed while the app reported Synced.",
            "There's no Alertmanager, so alerts only show up in Prometheus. The application has no authentication, on purpose.",
        ],
        tech: ["FastAPI", "React", "PostgreSQL", "Kubernetes", "Helm", "Argo CD", "Argo Rollouts", "CloudNativePG", "Kyverno", "Terraform", "Prometheus", "Grafana", "GitHub Actions"],
        areas: ["infra-devops", "backend"],
        next: [
            "Run the Promote workflow and deploy the prod environment for real.",
            "Add Alertmanager so alerts and automatic rollbacks reach a person.",
            "Catch drift that Git does not mention, with a server-side diff or an admission rule.",
            "Move the Kyverno policy from the deprecated ClusterPolicy to ImageValidatingPolicy.",
        ],
        repo: "Ujjwaljain16/campusslot",
        links: [
            { label: "Source on GitHub", href: gh("Ujjwaljain16/campusslot") },
            { label: "Release v2.0", href: "https://github.com/Ujjwaljain16/campusslot/tree/v2.0" },
            { label: "Drill transcripts", href: "https://github.com/Ujjwaljain16/campusslot/tree/main/docs/evidence/v2" },
            { label: "Blog post: the overlap-query investigation", href: "https://medium.com/@jainujjwal1609/why-postgresql-ignored-my-gist-index-until-i-rewrote-the-overlap-query-feb971225225" },
        ],
    },
    {
        id: "vaulttabs",
        demo: {
            mp4: "/projects/vaulttabs/demo.mp4",
            webm: "/projects/vaulttabs/demo.webm",
            poster: "/projects/vaulttabs/demo-poster.jpg",
            size: [1280, 800],
            caption:
                "Recorded on 23 Nov 2026 on a laptop, not on the live site: the code at 3c90ce2 running under its own end-to-end test setup (a local backend, a throwaway PostgreSQL, the built web app, and the real extension in a separate Chromium profile), driven by a script with a test account. The web app creates the account, the extension signs in as \"Laptop\" while three pages on a local test site open, and the web app then shows those tabs, decrypted in the browser. Last, two real queries on the test database: the stored snapshot is ciphertext, and no row contains a page title or URL in plain text. Cut between the four steps, with step labels added and the extension popup shown at 200% zoom; nothing is sped up.",
        },
        name: "VaultTabs",
        tier: "more",
        tagline: "I built a way to sync open browser tabs across devices without the server being able to read them. The password never leaves the device; the server does see metadata.",
        status: "shipped",
        origin: "Personal project",
        period: "Feb 2026 – present · 70 commits, v1.0 released 16 Nov 2026",
        problem: "Tab-sync tools usually upload your URLs to a server in plain text, and the sync built into a browser ties you to one vendor. I wanted my tabs on every device without handing over what's in them.",
        approach: [
            "The browser extension (WXT, Chrome Manifest V3) captures open http(s) tabs, skips incognito ones, and encrypts the list with a random AES-256-GCM master key before uploading. A Next.js PWA and your other extensions unwrap that key locally to show snapshots and send a tab or window to another device.",
            "The password is stretched with PBKDF2-HMAC-SHA256 (600,000 iterations or more), then split with HKDF into two independent keys. The authentication key goes to the server, which stores only an scrypt hash of it. The wrapping key, which protects the master key, never leaves the device. A 100-bit recovery code wraps the same master key.",
            "Each snapshot is bound to its user, device and capture time as AES-GCM additional data, so the server can't pass off an old snapshot as new or move one between devices. Send-tab URLs and saved-session labels are encrypted too.",
            "The Fastify and PostgreSQL backend stores ciphertext, wrapped keys and metadata. Sessions can be revoked per user, and clients refuse a server that tries to lower the key-derivation cost.",
        ],
        evidence: [
            {
                text: "All the cryptography is in one module, with its parameters written next to the code: PBKDF2-HMAC-SHA256 with 600,000 iterations or more, an HKDF split into an authentication key and a wrapping key, and AES-256-GCM.",
                source: `shared/src/crypto.ts@${VAULTTABS_V105}`,
            },
            {
                text: "I wrote down what each kind of attacker can see and what I don't protect against: a curious or malicious server, a database thief, a network attacker, a cross-site-scripting bug and a stolen device. It ends with ten known limitations.",
                source: `docs/security-model.md@${VAULTTABS_V105}`,
            },
            {
                text: "66 end-to-end scenarios drive the real extension in two Chromium profiles and the real PWA against a real backend and PostgreSQL. They found three bugs, one of them a security bug: a revoked token kept receiving tabs over an open stream (commit 00ad71e).",
                source: "e2e/playwright.config.ts@" + VAULTTABS_V105,
            },
            {
                text: "On the v1.0.5 commit, CI passes 58 unit and integration tests and the 66 end-to-end scenarios, along with typecheck, lint, the build, both Docker images and CodeQL.",
                source: `.github/workflows/ci.yml@${VAULTTABS_V105}`,
            },
            {
                text: "In the 1.0 release (commit 5102547) I fixed a bug where a user could rename or take over another user's device through /devices/register. Sessions can now be revoked too: signing out everywhere, changing the password, recovering or deleting the account ends every session.",
            },
            {
                text: "Going back over the code in Sep 2026, I fixed real problems: any logged-in user could read or complete restore requests, JWTs never expired, CORS was open outside production, and malformed docker-compose healthchecks meant the backend never started.",
                source: `backend/src/services/restore.service.ts@${VAULTTABS_V105}`,
            },
        ],
        limitations: [
            "The server can see metadata: email, device names, timestamps, snapshot sizes and counts, IP addresses, and which device sent what to which device.",
            "The web dashboard trusts the server that serves it: an operator who is malicious or compromised could ship JavaScript that steals keys. The extension, whose code is fixed at install, is the stronger client, and self-hosting is the other option.",
            "Accounts created before 1.0 still have a downgrade gap: an actively malicious server could claim an upgraded account is on the legacy login and receive the password at the next login. I plan to remove legacy support in a future major version.",
            "There is no email verification, and registration reveals whether an email has an account (it is rate-limited). The web dashboard keeps its token in localStorage, where a cross-site-scripting bug could read it, and rate limiting is in memory, per instance.",
            "Rollback and replay are detectable, not prevented: the server can serve an older genuine snapshot, with its true timestamp, or re-deliver a genuine send-tab payload to the same device. Keys at rest on clients are non-extractable but not encrypted.",
            "My early commits contain development certificates with private keys. They aren't used, but they're in the git history, which I haven't rewritten, so treat them as compromised.",
            "Nobody independent has audited it.",
            "My first README and the app copy claimed zero-knowledge. That was wrong while the password was sent to the server; I corrected it in Sep 2026 and fixed the design in 1.0.",
        ],
        tech: ["TypeScript", "WXT", "Next.js", "Fastify", "PostgreSQL", "WebCrypto", "Docker", "Vitest", "Playwright"],
        areas: ["security", "full-stack"],
        next: [
            "Remove the legacy login in a future major version, which closes the downgrade gap.",
            "Move the web dashboard's token from localStorage to an httpOnly cookie, which I've listed in the repository as possible future work.",
            "Get an independent audit.",
        ],
        repo: "Ujjwaljain16/VaultTabs",
        links: [
            { label: "Live demo", href: "https://vaulttabs.vercel.app" },
            { label: "Source on GitHub", href: gh("Ujjwaljain16/VaultTabs") },
            { label: "Security model", href: `${gh("Ujjwaljain16/VaultTabs")}/blob/${VAULTTABS_V105}/docs/security-model.md` },
        ],
    },
    {
        id: "ecommerce-backend",
        name: "E-commerce Backend",
        tier: "more",
        tagline: "I built an online-store backend in Go, with six services over gRPC and Kafka and a checkout that keeps orders, stock and payments consistent.",
        status: "ongoing",
        origin: "Personal project",
        period: "Dec 2025 – Nov 2026 · 157 commits, most of them on 23 Nov 2026",
        problem: "I wanted to build the parts of an online store as separate services, and still have checkout come out right when a service crashes, a call is retried or the same event arrives twice.",
        approach: [
            "There are six Go services: account, catalog, order, payment, notification and a GraphQL gateway. They talk over gRPC and send events through Kafka. PostgreSQL has a schema per service, and Redis is a read-through cache.",
            "Checkout is a choreographed saga. Catalog reserves stock and returns the authoritative prices, payment charges when the order is created, and the order is then confirmed or cancelled. Cancelling releases the stock and refunds the payment.",
            "Each event is written to an outbox table in the same transaction as the change it describes, and a relay publishes it. Every consumer is idempotent, and a message that keeps failing is parked on a dead-letter topic.",
            "Refresh tokens rotate, and reusing an old one revokes the session. Money is integer cents end to end.",
            "It ships as distroless non-root images with Docker Compose, Prometheus alerts and a Grafana dashboard, plus kustomize manifests for Kubernetes with autoscaling, disruption budgets and network policies.",
        ],
        evidence: [
            { text: "I finished the platform in pull request #12 (merged 23 Nov 2026). CI on that merge ran 11 jobs, all green, including race-detector tests, Testcontainers integration tests, govulncheck (no vulnerabilities found) and Trivy image scans." },
            {
                text: "I load-tested it on one laptop (i5-13450HX, 16 GB), with every service, database, Kafka and the load generator in Docker on the same machine: 20 virtual users for 30 s, one run. It handled about 1,800 requests/s with 0 errors. Product reads took 3.1 ms at p50; checkout took 47 ms at p50 and 100 ms at p95. All 5,320 orders were confirmed within 12 s of the run ending.",
                source: "tests/load/main.go",
            },
            { text: "Before I fixed the event pipeline, an earlier run left 6,203 events unpublished and confirmed orders at about 85/s. In a separate run I restarted the order service mid-test, and it finished with 0 errors." },
            {
                text: "My first order service trusted the price the client sent. Catalog now prices the order, and a test sends 0.01 and checks that the stored price is the catalog's.",
                source: "order/saga_test.go",
            },
            {
                text: "13 end-to-end checks pass against the running stack on Docker Compose. On minikube, the 11 that existed at the time passed.",
                source: "tests/e2e/saga_test.go",
            },
        ],
        limitations: [
            "My benchmark is one run per configuration on one laptop, with the load generator on the same machine. Only the summary table is in the repository, not the raw output.",
            "I run the end-to-end checks by hand, not in CI, and didn't save any logs.",
            "Payments use a mock provider. Razorpay is a draft pull request that I haven't run against real Razorpay.",
            "There's no live demo, tracing or chaos test yet, and Postgres, Kafka and Redis are single-node in the bundled stack.",
            "Access tokens stay valid for up to 15 minutes after logout. The Kafka consumer loop has 8.7% unit-test coverage and is exercised only by the end-to-end checks.",
        ],
        tech: ["Go", "gRPC", "GraphQL", "Kafka", "PostgreSQL", "Redis", "Docker", "Kubernetes", "Prometheus", "Grafana", "Testcontainers", "GitHub Actions"],
        areas: ["backend", "infra-devops"],
        repo: "Ujjwaljain16/E-commerce-Backend",
        headline: { value: "0 errors at ~1,800 req/s", label: "one 30-second run on one laptop, with the load generator on the same machine" },
        links: [
            { label: "Source on GitHub", href: gh("Ujjwaljain16/E-commerce-Backend") },
            { label: "Design decisions (14)", href: "https://github.com/Ujjwaljain16/E-commerce-Backend/blob/59fd0d98e008734926038f42582963a3ac27e570/decisions.md" },
        ],
        next: [
            "Verify the Razorpay integration in test mode before merging it.",
            "Run the end-to-end checks in CI and keep the benchmark's raw output.",
            "Add tracing and a chaos test.",
        ],
    },
    {
        id: "spentsmart",
        demo: {
            mp4: "/projects/spentsmart/demo.mp4",
            webm: "/projects/spentsmart/demo.webm",
            poster: "/projects/spentsmart/demo-poster.jpg",
            portrait: true,
            full: { mp4: "/projects/spentsmart/demo-full.mp4", label: "Watch at normal speed (2 min 21 s, 8 MB)" },
            caption:
                "Recorded on 23 Nov 2026 in an Android emulator (Pixel 8 image) on the published v2.2.1 APK, installed fresh. The taps were scripted, the video is trimmed and played at 2× speed, and nothing else is edited. The 113 transactions are made up: a generated bank-statement CSV imported through the app's own import feature. It shows no real UPI payment (the emulator has no Google Pay or camera), no sync and no assistant, and only the light theme.",
        },
        name: "SpentSmart",
        tier: "more",
        tagline: "An Android expense tracker for UPI that keeps your data encrypted on the phone. Sync is optional, and the server can't read it.",
        status: "shipped",
        origin: "Personal project",
        period: "Jan 2026 – Nov 2026 · 241 commits",
        problem: "Expense trackers usually read your SMS or link to your bank account. I wanted to track UPI payments without either, keep the data on the phone, and make sync optional and unreadable by the server.",
        approach: [
            "A Kotlin Expo module finds the UPI apps on the phone and opens the one you pick. Paying a shop's QR is logged once. A friend's personal UPI ID goes through Google Pay's one-tap QR share, because UPI apps refuse direct intents to personal IDs.",
            "The ledger is SQLite encrypted with SQLCipher. Its 256-bit key is random and kept in the Android Keystore through expo-secure-store.",
            "You can type \"swiggy 340 dinner #office\" and quick add works out the amount, type and category. Voice entry and receipt scan sit beside it. Safe-to-spend until payday, budgets, goals and a month-end estimate are all computed on the phone.",
            "Sync stays off until you sign in with Google. Each record is encrypted on the phone with XChaCha20-Poly1305 under a data key that a recovery key wraps, so the server only stores ciphertext. The phone merges conflicts field by field, and keeps a conflict record when both sides changed the same one.",
            "The sync server is Fastify with Postgres row-level security, on Render's free tier with Neon Postgres. An optional assistant uses your own Gemini key, and payee names and notes are hidden from it by default.",
        ],
        evidence: [
            { text: "There are six APK releases on GitHub: v1.0.0 (3 Jan 2026), v2.0.0, v2.01, v2.2.0, v2.2.1 and the latest, v2.2.2, published on 22 Nov 2026 (UTC). The 2.2.x releases come with a SHA-256 file." },
            { text: "I made 2.2.2 after testing the release APK on an emulator. When Android recreated a screen, the app opened its database a second time, the older handle closed the shared connection, and every later query failed. It now opens once per runtime, and a regression test that failed before the fix covers it.", source: "apps/mobile/db/client.test.ts" },
            { text: "654 tests pass across five packages at commit 4f6fd16, the one v2.2.2 is tagged on (finance 331, mobile 145, assistant 98, api 54, sync-core 26), and CI passed on it. Nine Maestro flows run locally on an emulator, not in CI, and I haven't re-run them since adding the intro tour." },
            { text: "I measured quick add on phrases an AI assistant wrote. It got 95% (38 of 40) on a blind set written before the parser was run on it, 85% (34 of 40) on a second held-out set, and 99.6% (254 of 255) on the set I tuned it on. A phrase only counts if the amount, type and category are all right.", source: "packages/finance/src/quick-add.blind.ts" },
            { text: "The sync design is written up in a decision record, and the key wrapping, record encryption and three-way merge each have unit tests.", source: "packages/sync-core/src/crypto.ts" },
            { text: "The sync server answered its health check on 23 Nov 2026 (spentsmart.onrender.com). It sleeps when idle, so the first request after a while is slow." },
        ],
        limitations: [
            "It's Android only, and you install it from GitHub Releases: it isn't on the Play Store.",
            "Nobody external has audited or penetration-tested it. I haven't tested sync between two real phones (the two-phone test is automated) or done a manual screen-reader pass.",
            "Payment \"verification\" is a hint from the UPI app, not proof: there is no payment-aggregator server to confirm against.",
            "I built automatic logging, then removed it after a phone test, because Google Pay posts no notification for in-app payments and Android 15 and Play Protect block the other routes.",
            "An AI coding assistant wrote the quick-add test sets, not independent people. \"Blind\" means I didn't use them for tuning, and the expected categories use only the default ones.",
            "The assistant needs your own Gemini key. On a free key Google may use prompts to improve its products, and on my phone it sometimes returned 503 errors; I haven't yet checked the retry fix in 2.2.1 on a phone.",
        ],
        tech: ["React Native", "Expo", "TypeScript", "Kotlin", "SQLCipher", "Fastify", "PostgreSQL", "Vitest"],
        areas: ["mobile", "security"],
        repo: "Ujjwaljain16/SpentSmart",
        headline: {
            value: "95% on 40 unseen phrases",
            label: "of quick-add phrases parsed fully right (amount, type and category), self-measured; 99.6% on the 255 it was tuned on",
        },
        links: [
            { label: "Release v2.2.2 (APK)", href: "https://github.com/Ujjwaljain16/SpentSmart/releases/tag/v2.2.2" },
            { label: "Source on GitHub", href: gh("Ujjwaljain16/SpentSmart") },
        ],
        next: [
            "Re-run the nine Maestro flows against main and add them to CI.",
            "Test sync on two real phones, not only in the automated two-phone test.",
            "Do a manual screen-reader pass.",
        ],
    },
];

/** Smaller builds: one line each, no detail page. */
export const alsoBuilt: AlsoBuilt[] = [
    {
        name: "Lexis AI",
        repo: "Ujjwaljain16/GenAI-34",
        line: "Adaptive learning platform: turns a PDF into a concept graph and a personalised study plan, with Neo4j holding the graph projection. About 78% of the commits are mine; teammates built the spaced-repetition engine and the evaluation harness. Team project (4 contributors).",
    },
    {
        name: "NevUpAI",
        repo: "Ujjwaljain16/NevUpAI",
        line: "Event-driven trade analytics backend (Fastify, PostgreSQL, Redis Streams). A k6 write test at 100 virtual users measured p95 of about 27.8 ms; its \"100% revenge-flag accuracy\" check compares seeded labels with themselves, so it is not an accuracy result. Hackathon build.",
    },
    {
        name: "HttpServer",
        repo: "Ujjwaljain16/HttpServer",
        line: "HTTP/1.1 server on raw sockets in Python: a bounded worker pool that returns 503 when saturated, per-IP rate limiting and a Prometheus endpoint. Student project.",
    },
    {
        name: "BHTTP-1",
        repo: "Ujjwaljain16/BHTTP-1-HTTP-in-Binary",
        line: "A binary, HTTP-like protocol over persistent TCP, written in Go with a spec, server, client and chaos proxy. Personal project, Sep 2026.",
    },
];

// The order of the Selected work cards on the home page.
const FEATURED_ORDER = ["fuze", "campussync", "campusslot", "firebreak", "sse-observatory", "minidb"];
const featuredRank = (id: string) => {
    const i = FEATURED_ORDER.indexOf(id);
    return i === -1 ? FEATURED_ORDER.length : i;
};
export const featuredProjects = projects.filter((p) => p.tier === "flagship").sort((a, b) => featuredRank(a.id) - featuredRank(b.id));
// The order of More projects. A project not listed here goes after these, in the order it is listed above.
const MORE_ORDER = ["typeaheadx", "agentbrake", "warrant", "vaulttabs", "recoveryos", "flashflow", "migratedb", "spentsmart", "ecommerce-backend"];
const moreRank = (id: string) => {
    const i = MORE_ORDER.indexOf(id);
    return i === -1 ? MORE_ORDER.length : i;
};
export const moreProjects = projects.filter((p) => p.tier === "more").sort((a, b) => moreRank(a.id) - moreRank(b.id));
/** Every project in reading order (the featured ones first, as on the home page): the order of previous and next. */
export const orderedProjects = [...featuredProjects, ...moreProjects];

/**
 * A period such as "Feb 2026 – present · first build in one day" split into the dates and the note after the first
 * middle dot, so a page can show the dates large and the note beside them.
 */
export function splitPeriod(period: string): { dates: string; note?: string } {
    const i = period.indexOf(" · ");
    return i === -1 ? { dates: period } : { dates: period.slice(0, i), note: period.slice(i + 3) };
}

export function getProject(id: string): Project | undefined {
    return projects.find((p) => p.id === id);
}

/**
 * Link to a file in a project's repository. `path` is `dir/file.ext` (the repository's default branch, which can move or be
 * restructured) or `dir/file.ext@<commit sha>`, which is permanent: use it for files that exist only on a branch that is not
 * the default, or whose location may change.
 */
export function sourceUrl(repo: string, path: string): string {
    const { file, ref } = splitSource(path);
    return `https://github.com/${repo}/blob/${ref ?? "HEAD"}/${file}`;
}

function splitSource(path: string): { file: string; ref?: string } {
    const m = /^(.*)@([0-9a-f]{7,40})$/.exec(path);
    return m ? { file: m[1], ref: m[2] } : { file: path };
}

/** What a reader sees for a source: the file name, without any `@sha`. */
export function sourceLabel(path: string): string {
    return splitSource(path).file.split("/").pop() ?? path;
}

export const STATUS_LABEL: Record<ProjectStatus, string> = {
    ongoing: "Ongoing",
    shipped: "Shipped",
    prototype: "Prototype",
    "in-progress": "In progress",
};
