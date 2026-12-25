import { describe, expect, it, vi } from "vitest";
import { mergedPRs, openPRs } from "@/data/openSource";
import { selectCorpus } from "@/lib/corpus";
import { buildSystemPrompt } from "@/lib/askPrompt";

vi.mock("server-only", () => ({}));

/** What the model is given must already hold the right answer, however the question is worded. */
const cases: { about: string; questions: string[]; facts: RegExp[] }[] = [
    {
        about: "MiniDB without row locks",
        questions: ["Did removing row locks close the gap in MiniDB?", "what happend to minidb speedup when u stubbed the locks", "Volcano vs vectorized at 100k rows with no locking"],
        facts: [/with row locks off[^\n]*1\.64-1\.91x/, /lead grew from about 1\.2x to 1\.6-1\.9x/, /without my timing code as well it was only 1\.1 to 1\.4x/],
    },
    {
        about: "MiniDB's target",
        questions: ["Did you hit the MiniDB performance target?", "was the vectorized engine as quick as planned", "What did you aim for and miss?"],
        facts: [/goal of 5 to 10 times was missed/, /1\.0 to 2\.3 times as fast/],
    },
    {
        about: "Fuze's unexplained time",
        questions: ["What is the unexplained 900 ms in Fuze?", "is fuze slow because of its database query?"],
        facts: [/900 ms isn't query execution, and I don't have an explanation for it/, /1,661 \/ 1,358 \/ 1,122/],
    },
    {
        about: "CampusSync's data sizes",
        questions: ["How big was the CampusSync dataset?", "did campus sync search a million credentials", "Which lookup got 99.98% faster?"],
        facts: [/holds about a million certificates; the lookup searches its table of 280,000 credentials/],
    },
    {
        about: "Firebreak's team of agents",
        questions: ["Was the multi-agent team in Firebreak better than a single agent?", "firebreak how accurate is it really"],
        facts: [/86k before, 8\.7k after\. 90% fewer tokens for the same score/, /one agent and the team each got 8 right/, /the team got 4 and one agent got 1/],
    },
    {
        about: "Warrant's wrong claims",
        questions: ["How often do models wrongly claim to be done?", "how many false claims got past warrant"],
        facts: [/got through, out of 77/, /own tests missed 56 wrong claims\. The hidden ones missed 3/],
    },
    {
        about: "CampusSlot's deployment experiment",
        questions: ["What happened with the bad release in CampusSlot?", "does a canary actually help"],
        facts: [/535 before, 27 after\. 95% fewer failed requests/, /same release, failing 30% of its requests, shipped both ways to a test cluster/],
    },
    {
        about: "which CampusSlot drill was not a canary",
        questions: ["What happened when you shipped the bad release in CampusSlot as a canary?"],
        facts: [/ordinary rolling update, not a canary/, /535 before, 27 after/],
    },
    {
        about: "SSE-Observatory's limits",
        questions: ["How reliable is the 600 to 31 ms figure in SSE-Observatory?", "can I trust your timer delay benchmark"],
        facts: [/The 600 is approximate; a later re-run of the fixed version gave 20 ms/],
    },
    {
        about: "open-source counts",
        questions: ["How many PRs have you merged?", "whats ur oss count", "Tell me about yourself"],
        facts: [new RegExp(`${mergedPRs.length} merged across \\d+ projects`), new RegExp(`${openPRs.length} still open`)],
    },
];

describe("the evidence Ask is given", () => {
    for (const { about, questions, facts } of cases) {
        it.each(questions)(`covers ${about}: %s`, (question) => {
            const { text } = selectCorpus(question);
            for (const fact of facts) expect(text).toMatch(fact);
        });
    }

    it("says who built a project next to each of its records", () => {
        const { text } = selectCorpus("Did you build MiniDB alone?");
        expect(text).toMatch(/Project: MiniDB \(Course capstone \(two people\)\)/);
        expect(text).toContain("I built it with a teammate");
    });

    it("comes with rules on direction, conditions, percentages and unproven causes", () => {
        const prompt = buildSystemPrompt("", { kind: "none" });
        for (const rule of [/narrowed, widened/, /Keep a number with its conditions/, /percentage points/, /several similar experiments/, /measured from what was only suspected/, /which part is missing/, /two records or runs disagree/, /Repository notes never supply a number/])
            expect(prompt).toMatch(rule);
    });
});
