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
            "I stopped one of the three Redis nodes, and the whole app went down with it. The client library was quietly retrying the dead node and tying up every thread. Now, after one failed call, the app skips that node and reads from the database.",
        context: "One laptop, 100 requests a second, synthetic traffic. In every run, the original went 16 to 17 seconds without answering anyone.",
        href: "/investigations#typeaheadx-one-redis-node-down-took-the-api-down",
    },
    agentbrake: {
        decision:
            "My first rules matched text, so a small change in spelling got past them. I added checks that understand paths and URLs, and that notice when something read in one call is being sent out in a later one.",
        context: "I wrote both the attacks and the defence, so this shows what AgentBrake covers. It isn't a real-world detection rate.",
        href: "/investigations#agentbrake-the-gauntlet-and-its-kept-misses",
    },
    vaulttabs: {
        decision:
            "I called the first version zero-knowledge, and it wasn't. The password that protected your tabs also went to the server when you logged in. Now your device splits it into two keys and sends only one.",
        context: "Accounts made before 1.0 still have a gap: a malicious server could get the password at their next login. Nobody independent has audited it.",
        href: "/investigations#vaulttabs-the-zero-knowledge-claim",
    },
    recoveryos: {
        decision:
            "My first comparison wasn't fair: the baseline got one attempt per payment. I gave it the same attempts and the same rules, then ran both on identical payments. RecoveryOS still recovered more, five times out of five.",
        context: "This is my own simulator, not real payments, and the AI was switched off. A baseline that ignores the payment rules recovers more than both.",
        href: "/investigations#compliance-aware-five-seed-campaign",
    },
    flashflow: {
        decision:
            "I had concluded that policies which watch the load beat ones that don't. Then I tried eight servers. EWMA watches how fast each server answers, and plain round-robin beat it every time, so I dropped the claim.",
        context: "Ten simulated runs with different traffic. Adaptive also watches the load and did well, so the problem is EWMA, not watching the load.",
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
 * Per simulated run: failed payments, how many the baseline recovered, how many more RecoveryOS did, and the extra rupees.
 * RecoveryOS: tests/evaluation/artifacts/multi_seed_compliance_aware_aggregate.json.
 */
export const recoveryRuns = [
    { failed: 985, baseline: 413, extra: 22, rupees: 57968 },
    { failed: 1013, baseline: 423, extra: 35, rupees: 84582 },
    { failed: 961, baseline: 400, extra: 43, rupees: 90296 },
    { failed: 999, baseline: 416, extra: 39, rupees: 79237 },
    { failed: 977, baseline: 427, extra: 35, rupees: 53826 },
];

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
