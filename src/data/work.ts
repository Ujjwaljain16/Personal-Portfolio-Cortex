/**
 * The before-and-after measurements the site is drawn from: the home page bands, the timing comparison, the case
 * study headers and the share cards all read this list, so a number is written once. Every value is copied from the
 * project's evidence or from the record in `href`; tests check it against the project's headline.
 */
export interface Measurement {
    projectId: string;
    what: string;
    before: number;
    after: number;
    beforeText: string;
    afterText: string;
    /** How it was measured, said next to the number wherever there is room. */
    context: string;
    href: string;
    /** What became smaller, worded to follow a percentage: "45% lower search latency". */
    cut: string;
    /** The first number was only recorded approximately. */
    approximate?: boolean;
}

export const measurements: Measurement[] = [
    {
        projectId: "fuze",
        what: "Median semantic search time",
        cut: "lower search latency",
        before: 3026,
        after: 1661,
        beforeText: "3,026 ms",
        afterText: "1,661 ms",
        context: "Live app, 30 samples a run from one machine in India. This is the best run; the two after it gave 1,686 and 1,663 ms.",
        href: "/investigations#fuze-semantic-search-latency-series",
    },
    {
        projectId: "campussync",
        what: "Finding one credential among 280,000",
        cut: "less lookup time",
        before: 1172,
        after: 0.207,
        beforeText: "1,172 ms",
        afterText: "0.2 ms",
        context: "Offline benchmark on PostgreSQL 17, median of 3 rounds, database time only. The synthetic database holds about a million certificates; the lookup searches its table of 280,000 credentials.",
        href: "/investigations#campus-credential-lookup-json-scan-benchmark",
    },
    {
        projectId: "campusslot",
        what: "Failed requests from the same bad release",
        cut: "fewer failed requests",
        before: 535,
        after: 27,
        beforeText: "535",
        afterText: "27",
        context: "A drill on a local cluster with a release that fails 30% of its requests, 1,800 requests each time: a plain deployment, then a canary that stopped itself after 79 seconds.",
        href: "/projects/campusslot#evidence",
    },
    {
        projectId: "firebreak",
        what: "Tokens per incident, a team of agents against one",
        cut: "fewer tokens for the same score",
        // Thousands of tokens.
        before: 86,
        after: 8.7,
        beforeText: "86k",
        afterText: "8.7k",
        context: "The same nine runs of three hard incidents, on one laptop. Each named the right service in 8 of 9 (paired difference 0, interval −33 to +33 points). Median tokens, as estimated by the model gateway.",
        href: "/projects/firebreak#evidence",
    },
    {
        projectId: "warrant",
        what: "Wrong “done” claims accepted from AI models",
        cut: "fewer wrong claims accepted",
        before: 77,
        after: 3,
        beforeText: "100%",
        afterText: "3.9%",
        context: "77 wrong claims from real models over 180 episodes. The gate let 3 through (95% interval 0% to 10.1%).",
        href: "/projects/warrant#evidence",
    },
    {
        projectId: "sse-observatory",
        approximate: true,
        what: "Timer delay (p95) in a 20,000-event burst",
        cut: "lower timer delay",
        before: 600,
        after: 31,
        beforeText: "600 ms",
        afterText: "31 ms",
        context: "Local browser benchmark. The first figure is approximate, and a later re-run on another setup did not reproduce the table exactly.",
        href: "/investigations#sse-doctor-overhead-and-the-resorting-bug",
    },
];

/** The five drawn on the home page, in the mark and in the footer. The others still lead their own case study. */
const ON_HOME = ["fuze", "campussync", "campusslot", "firebreak", "sse-observatory"];
export const homeMeasurements = measurements.filter((m) => ON_HOME.includes(m.projectId));

export const measurementFor = (projectId: string) => measurements.find((m) => m.projectId === projectId);

/** The share of the original value that is left, from 0 to 1. Each project is only ever compared with itself. */
export const remaining = (m: Pick<Measurement, "before" | "after">) => m.after / m.before;

/** How much smaller the value became, relative to where it started, such as "45% lower search latency". Never rounded up to a whole 100. */
export function reduction(m: Measurement) {
    const cut = (1 - remaining(m)) * 100;
    return `${m.approximate ? "Approximately " : ""}${cut > 99.5 ? cut.toFixed(2) : Math.round(cut)}% ${m.cut}`;
}

/** The MiniDB target and result, as multiples of the ordinary executor's speed. */
export const miss = { projectId: "minidb", low: 1, best: 2.3, goalFrom: 5, goalTo: 10 } as const;

/** Short copy for an opened band. Each line restates the project page. */
export const previews: Record<string, { pitch: string; decision: string; limit: string; follow: string }> = {
    fuze: {
        pitch: "I kept saving useful pages, then struggled to find them again. Fuze finds the few that are relevant to what I'm working on.",
        decision: "I found that every search was making roughly ten round trips to a database more than 200 ms away. I changed the query to fetch the required details alongside the passages, bringing that down to a single round trip.",
        limit: "I haven't found what causes the unexplained 900 ms. I've written up moving the database closer to the app, but haven't done it.",
        follow: "Follow a saved page",
    },
    campussync: {
        pitch: "Certificates are checked by hand and easy to forge. CampusSync issues signed ones that anyone can check.",
        decision: "I found the lookup scanning a JSON column that no index could help with. I moved the certificate id into its own indexed column, filled in by a trigger.",
        limit: "The same cleanup made the production pending list about 9% slower.",
        follow: "Follow a certificate",
    },
    campusslot: {
        pitch: "A small booking service is easy to make work once. I use this one to see what happens when it is deployed, changed and broken.",
        decision: "I send a new release 10% of the traffic first. If its error ratio goes over the limit, the rollout stops itself.",
        limit: "I've declared production and tested it in CI, but never deployed it.",
        follow: "Follow a release",
    },
    firebreak: {
        pitch: "When an alert fires, someone has to dig through metrics, logs and traces. Firebreak does the digging, shows its evidence, and asks before it fixes anything.",
        decision: "I also built a team of specialist agents. It scored the same as one agent for ten times the tokens, so I kept one agent as the default.",
        limit: "I've only tested it on faults I injected into a small app, never on a real incident.",
        follow: "Follow an alert",
    },
    warrant: {
        pitch: "When an AI agent says it's done, most tools believe it. Warrant checks first.",
        decision: "I run hidden tests the model never sees, in a separate sandbox. Only that check can mark a task as done.",
        limit: "It refuses to guess, so it completes fewer tasks when work can't be safely repeated.",
        follow: "Follow a task",
    },
    "sse-observatory": {
        pitch: "Devtools show you the events, but not why a stream got stuck. This tells you why, and turns the answer into a test.",
        decision: "I profiled my own tool and found it re-sorting a 256-sample window on every query. I now keep the window sorted as samples arrive, and the stall is gone.",
        limit: "I still haven't shown that it stays under 2% CPU, which was my goal.",
        follow: "Follow an event",
    },
};

/** One agent and the team on the same nine runs, medians per incident: Firebreak's evals/reports/20261128T0511Z-m3.md. */
export const agents = { runs: 9, right: 8, teamSeconds: 382, oneSeconds: 61 } as const;

/** The release drill behind CampusSlot's numbers: docs/engineering/canary-releases.md, the run after the pause was lengthened. */
export const canary = { seconds: 180, perSecond: 10, abortedAt: 78.7, share: 10, plainFailed: 535, canaryFailed: 27 } as const;

/**
 * Where the best recorded Fuze search spent its time, in milliseconds (docs/perf, run 6; fuze-semantic-search-latency-series).
 * The benchmark recorded the whole request, the server's total and the wait for the one SQL statement; the rest is subtraction.
 */
export const fuzeSearch = { tripsBefore: 10, tripsAfter: 1, roundTrip: 220, server: 1358, statementWait: 1122, postgres: 2 } as const;

/** The same request as parts that add up to its median, in no particular order. */
export function fuzeParts() {
    const { after } = measurementFor("fuze")!;
    const { server, statementWait, roundTrip } = fuzeSearch;
    return { internet: after - server, server: server - statementWait, trip: roundTrip, unexplained: statementWait - roundTrip };
}

/** Times a measurement proved me wrong. Each line restates its source. */
export const revisions = [
    {
        thought: "My first benchmark said inserts got 5.3 times faster.",
        found: "About 6% in a controlled repeat. I withdrew the claim in writing.",
        project: "CampusSync",
        href: "/investigations#campus-credential-lookup-json-scan-benchmark",
    },
    {
        thought: "I expected tracing to cost a few percent.",
        found: "It added 53 to 61% to p95 latency at full sampling, so it stays off by default.",
        project: "CampusSlot",
        href: "/projects/campusslot#evidence",
    },
    {
        thought: "The fancier model looked clearly better.",
        found: "58.8% of the rows it was scored on were copies of its training rows. The simple model stayed.",
        project: "RecoveryOS",
        href: "/investigations#lightgbm-lift-was-duplicate-rows",
    },
];

/**
 * One scannable line per project for the archive, with its headline number and what it counts. The full wording, with
 * every condition, is on the project's page.
 */
export const archive: Record<string, { line: string; result?: [value: string, counts: string] }> = {
    fuze: { line: "Finds the saved pages that are relevant to what I'm working on.", result: ["3,026 → 1,661 ms", "median search time on the live app"] },
    campussync: { line: "Signed certificates that anyone can check.", result: ["1,172 → 0.2 ms", "credential lookup, offline benchmark"] },
    campusslot: { line: "A room-booking service, and the platform that keeps it running.", result: ["535 → 27", "failed requests from the same bad release"] },
    firebreak: { line: "Investigates an alert, cites its evidence, and asks before it fixes.", result: ["86k → 8.7k tokens", "team of agents against one, same score"] },
    warrant: { line: "An AI agent's work counts only after the host has checked it.", result: ["100% → 3.9%", "of 77 wrong “done” claims accepted"] },
    "sse-observatory": { line: "Says why an event stream is stuck, late or losing events.", result: ["600 → 31 ms", "timer delay (p95) in a 20,000-event burst"] },
    minidb: { line: "A relational database from scratch, built by two people.", result: ["1.0–2.3×", "speed-up, against the 5–10× I aimed for"] },
    typeaheadx: { line: "Autocomplete over three Redis nodes, hardened by breaking it." },
    agentbrake: { line: "Checks every tool call an AI agent makes before it goes through." },
    vaulttabs: { line: "Open tabs on all your devices, with end-to-end encryption." },
    recoveryos: { line: "Recovers failed payments. AI advises, fixed rules decide.", result: ["₹73,182", "mean recovered per 10,000 simulated payments"] },
    flashflow: { line: "Replays routing policies on identical traffic to see which collapse.", result: ["10 / 10 seeds", "round-robin beat a load-aware policy at 8 targets"] },
    migratedb: { line: "Database migrations that run in dependency order." },
    spentsmart: { line: "A UPI expense tracker that keeps its data on your phone.", result: ["95% on 40 unseen phrases", "read fully right, self-measured"] },
    "ecommerce-backend": { line: "Six Go services that keep orders, stock and payments consistent.", result: ["0 errors at ~1,800 req/s", "one 30-second run on one laptop"] },
};

/** Projects with a colour of their own (--c-<id> in globals.css). The rest use ink. */
export const COLOURED = ["fuze", "campussync", "campusslot", "firebreak", "warrant", "sse-observatory", "minidb"];
export const hue = (projectId: string) => (COLOURED.includes(projectId) ? `hue hue-${projectId}` : "hue");

