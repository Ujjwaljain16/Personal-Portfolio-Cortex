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
    /** Drawn on the home page only: the project's own page and the archive lead with something that matters more. */
    homeOnly?: true;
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
        context: "Live app, 30 samples a run from one machine in India. The latest run gave 1,663 ms.",
        href: "/investigations#fuze-semantic-search-latency-series",
    },
    {
        projectId: "campussync",
        homeOnly: true,
        what: "Finding one of 280,000 credentials when one is issued or taken back",
        cut: "less lookup time",
        before: 1172,
        after: 0.207,
        beforeText: "1,172 ms",
        afterText: "0.2 ms",
        context: "Offline benchmark on PostgreSQL 17, 8 clients at once, median of 3 rounds, database time only. It runs when a certificate is issued or reverted. The synthetic database holds about a million certificates; the lookup searches its table of 280,000 credentials.",
        href: "/investigations#campus-credential-lookup-json-scan-benchmark",
    },
    {
        projectId: "campusslot",
        what: "Failed requests when I shipped a broken release on purpose",
        cut: "fewer failed requests",
        before: 535,
        after: 27,
        beforeText: "535",
        afterText: "27",
        context: "The same release, failing 30% of its requests, shipped both ways to a test cluster. 1,800 requests each time.",
        href: "/projects/campusslot#evidence",
    },
    {
        projectId: "firebreak",
        what: "Tokens against a team of six, which beat it 4 to 1 on harder incidents",
        cut: "fewer tokens",
        // Thousands of tokens.
        before: 86,
        after: 8.7,
        beforeText: "86k",
        afterText: "8.7k",
        context: "Nine runs of three tricky incidents. Each got 8 right. On four more, modelled on real outages, the team got 4 and one agent got 1.",
        href: "/projects/firebreak#evidence",
    },
    {
        projectId: "warrant",
        what: "Wrong “done” claims that got through, out of 77",
        cut: "fewer wrong claims accepted",
        before: 56,
        after: 3,
        beforeText: "56",
        afterText: "3",
        context: "Two AI models, 30 small coding tasks, three tries each. The agent's own tests missed 56 wrong claims. The hidden ones missed 3.",
        href: "/projects/warrant#evidence",
    },
    {
        projectId: "sse-observatory",
        approximate: true,
        what: "How late the page ran while 20,000 events hit it (p95)",
        cut: "lower timer delay",
        before: 600,
        after: 31,
        beforeText: "600 ms",
        afterText: "31 ms",
        context: "Measured in my own browser. The 600 is approximate; a later re-run of the fixed version gave 20 ms.",
        href: "/investigations#sse-doctor-overhead-and-the-resorting-bug",
    },
];

/** The five drawn on the home page, in the mark and in the footer. The others still lead their own case study. */
const ON_HOME = ["fuze", "campussync", "campusslot", "firebreak", "sse-observatory"];
export const homeMeasurements = measurements.filter((m) => ON_HOME.includes(m.projectId));

export const measurementFor = (projectId: string) => measurements.find((m) => m.projectId === projectId);

/** The measurement that leads a project's own page, if one does. */
export const leadMeasurement = (projectId: string) => measurements.find((m) => m.projectId === projectId && !m.homeOnly);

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
        limit: "My search benchmark uses scientific abstracts, not real saved pages.",
        follow: "Follow a saved page",
    },
    campussync: {
        pitch: "Certificates are checked by hand and easy to forge. CampusSync issues signed ones that anyone can check.",
        decision: "I found the lookup searching inside a JSON column with no index for it. I gave the certificate id its own indexed column, filled in by a trigger.",
        limit: "I haven't run it through the official credentials conformance tests yet.",
        follow: "Follow a certificate",
    },
    campusslot: {
        pitch: "A small booking service is easy to make work once. I use this one to see what happens when it is deployed, changed and broken.",
        decision: "I tried sending the same bad release to 10% of the traffic first. When its error rate went over the limit, the rollout stopped itself.",
        limit: "It has never run in production or had real users.",
        follow: "Follow a release",
    },
    firebreak: {
        pitch: "When an alert fires, someone has to dig through metrics, logs and traces. Firebreak does the digging, shows its evidence, and asks before it fixes anything.",
        decision: "One agent looked as good as six, for a tenth of the tokens. Then I tried incidents modelled on real outages, and it got 1 of 4. So one agent goes first, and I can have the team step in when its answer looks weak.",
        limit: "I've only tested it on faults I injected into a small app, never on a real incident.",
        follow: "Follow an alert",
    },
    warrant: {
        pitch: "When an AI agent says it's done, most tools believe it. Warrant checks first.",
        decision: "I run tests the agent never sees, in a separate container. If they fail, the task isn't done, whatever the agent says.",
        limit: "It's only as good as the checks you give it. In simulation, one that looked only at the format let every wrong answer through.",
        follow: "Follow a task",
    },
    "sse-observatory": {
        pitch: "Devtools show you the events, but not why a stream got stuck. This tells you why, and turns the answer into a test.",
        decision: "I profiled my own tool and found it sorting the same 256 samples again for every new event. Now each one goes straight into its place.",
        limit: "I wanted it to use under 2% CPU. It's a bit over.",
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
        found: "It was about 6% when I tested it properly. So I dropped it.",
        project: "CampusSync",
        href: "/investigations#campus-credential-lookup-json-scan-benchmark",
    },
    {
        thought: "I expected tracing to cost a few percent.",
        found: "With the server running flat out, it added 53 to 61% to p95 latency, so it stays off by default.",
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
    campussync: { line: "Signed certificates that anyone can check.", result: ["Change one letter", "and the check fails"] },
    campusslot: { line: "A room-booking service, and the platform that keeps it running.", result: ["535 → 27", "failed requests from the same bad release"] },
    firebreak: { line: "Investigates an alert, cites its evidence, and asks before it fixes.", result: ["8.7k, not 86k tokens", "one agent vs a team of six, until harder incidents"] },
    warrant: { line: "An AI agent's work counts only after Warrant has checked it.", result: ["56 → 3", "of 77 wrong “done” claims got through"] },
    "sse-observatory": { line: "Says why an event stream is stuck, late or losing events.", result: ["600 → 31 ms", "timer delay (p95) in a 20,000-event burst"] },
    minidb: { line: "A relational database from scratch, built by two people.", result: ["1.0–2.3×", "speed-up, against the 5–10× I aimed for"] },
    typeaheadx: { line: "Autocomplete over three Redis nodes, hardened by breaking it." },
    agentbrake: { line: "Checks every tool call an AI agent makes before it goes through." },
    vaulttabs: { line: "Open tabs on all your devices, with end-to-end encryption." },
    recoveryos: { line: "Decides what to do about a failed payment. AI advises, fixed rules decide.", result: ["58.8%", "of test rows were copies, so the fancier model lost its lead"] },
    flashflow: { line: "Gives six routing policies the same traffic to see which ones fall over, and why.", result: ["10 / 10 runs", "round-robin beat a smarter policy on eight busy servers"] },
    spentsmart: { line: "A UPI expense tracker that keeps its data on your phone.", result: ["34 of 36", "new phrases filed fully right"] },
    "ecommerce-backend": { line: "Six Go services that keep orders, stock and payments consistent.", result: ["0 errors at ~1,800 req/s", "one 30-second run on one laptop"] },
};

/** The class that gives a project its colour (--c-<id> in globals.css). Anything without a project uses ink. */
export const hue = (projectId: string) => (projectId in archive ? `hue hue-${projectId}` : "hue");
