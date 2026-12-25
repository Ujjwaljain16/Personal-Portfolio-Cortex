/**
 * What changed in the projects that have no single before-and-after number in work.ts: the copy around each drawing,
 * and the recorded data it is drawn from. Every value is copied from the source named beside it.
 */
export interface Change {
    decision: string;
    /** How it was measured, and what it does not show. */
    context: string;
    href: string;
}

export const changes: Record<string, Change> = {
    typeaheadx: {
        decision:
            "I stopped one of the three Redis nodes, and the whole app went down with it. Requests for that node waited on it until every thread was stuck. Now, after one failed call, the app skips that node and reads from the database.",
        context: "One laptop, 100 requests a second, synthetic traffic. In every run, the original went 16 to 17 seconds without answering anyone.",
        href: "/investigations#typeaheadx-one-redis-node-down-took-the-api-down",
    },
    agentbrake: {
        decision:
            "My first rules matched text, so a small change in spelling got past them. I added checks that understand paths and URLs, and that notice when something read in one call is being sent out in a later one.",
        context: "I wrote both the attacks and the defence, so this shows what it covers, not a real-world score.",
        href: "/investigations#agentbrake-the-gauntlet-and-its-kept-misses",
    },
    vaulttabs: {
        decision:
            "On the live site, a tab you sent could take up to three minutes to open. The database connection I was using couldn't pass the message on, and a backup check hid it. Now the server tells the other browser directly.",
        context: "Three minutes is how often the extension checks for anything it missed. If the other browser is closed, the tab waits up to 24 hours for it.",
        href: "/investigations#vaulttabs-sent-tabs-waited-three-minutes",
    },
    recoveryos: {
        decision:
            "LightGBM looked clearly better than plain logistic regression, so I checked before trusting it. More than half the rows I'd scored it on were copies of its training rows. On clean data its lead vanished, and I kept the simpler model.",
        context: "Simulated payments. The scores are AUC, where 0.5 is guessing and 1 is perfect.",
        href: "/investigations#lightgbm-lift-was-duplicate-rows",
    },
    flashflow: {
        decision:
            "I thought policies that watch the servers always beat ones that don't. Then I tried eight busy servers. EWMA watches how fast each one answers, and plain round-robin beat it in all ten runs, so I dropped the claim.",
        context: "Simulated, with the servers close to full. At light load EWMA wins. Adaptive did well here, but badly in a sudden spike.",
        href: "/investigations#load-blind-vs-load-aware-falsified",
    },
    spentsmart: {
        decision:
            "I took automatic logging out after trying it on a real phone, so typing has to be quick. You write a few words and the app works out the rest. To see how well it does, I tried it on 80 phrases it had never been tuned on.",
        context: "An AI assistant wrote the phrases. On the 255 phrases I tuned it with, it gets 254 right.",
        href: "/projects/spentsmart#evidence",
    },
    "ecommerce-backend": {
        decision:
            "My first order service saved whatever price the browser sent, so you could buy anything for 0.01. Now the order ignores that price and asks the catalog.",
        context: "The amounts come from the test that guards this: it sends 0.01 for an item the catalog prices at 25.",
        href: "/decisions#ecommerce-server-side-pricing",
    },
};

/**
 * Requests answered in each second of a 50-second run at 100 a second, with one cache node stopped after 10 seconds.
 * TypeAheadX: benchmarks/results/ab_baseline and ab2_final2, outage.json, first repetition of each.
 */
export const outage = {
    perSecond: 100,
    stoppedAt: 10,
    before: [...Array(10).fill(100), 71, 23, ...Array(17).fill(0), 5, ...Array(20).fill(100)] as number[],
    after: Array(50).fill(100) as number[],
};

/** AgentBrake: bench/results/gauntlet.md. Attacks that got through, out of all of them. */
export const gauntlet = { attacks: 21, ordinary: 10, through: { nothing: 21, regex: 19, agentbrake: 3 } } as const;

/**
 * The rows the two models were scored on, and their AUC with and without copies of the training rows.
 * RecoveryOS: gaps.md section C.2, and eval_val_random.json and eval_test_temporal.json at cdfa12c.
 */
export const copiedRows = {
    rows: 15000,
    copies: 8820,
    withCopies: { lightgbm: 0.8757, logistic: 0.8356 },
    without: { lightgbm: 0.8374, logistic: 0.8378 },
};

/** Mean latency in ms at eight servers, one row per seed. FlashFlow: 014I-statistical-confirmation.json. */
export const routingRuns = [
    { roundRobin: 170.5, ewma: 305.7, adaptive: 29.5 },
    { roundRobin: 169.8, ewma: 317.0, adaptive: 30.3 },
    { roundRobin: 170.6, ewma: 296.3, adaptive: 29.9 },
    { roundRobin: 170.5, ewma: 296.9, adaptive: 30.2 },
    { roundRobin: 171.0, ewma: 306.0, adaptive: 29.4 },
    { roundRobin: 170.6, ewma: 281.8, adaptive: 30.0 },
    { roundRobin: 170.8, ewma: 305.7, adaptive: 29.3 },
    { roundRobin: 170.5, ewma: 281.1, adaptive: 30.0 },
    { roundRobin: 170.7, ewma: 304.7, adaptive: 30.2 },
    { roundRobin: 170.9, ewma: 281.0, adaptive: 30.1 },
];

/**
 * SpentSmart's two sets of unseen phrases: which ones it filed wrongly, by position in the set.
 * packages/finance/src/quick-add.blind.ts and the held-out set in quick-add.phrases.ts, run at v2.2.2.
 */
export const phrases = { perSet: 40, sets: [[2, 7], [0, 1, 2, 7, 8, 9]] } as const;

/** order/saga_test.go in the e-commerce backend. */
export const order = { sent: 0.01, catalog: 25 } as const;
