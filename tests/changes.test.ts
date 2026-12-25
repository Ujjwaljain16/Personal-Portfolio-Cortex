import { describe, expect, it } from "vitest";
import { changes, gauntlet, order, outage, phrases, recoveryRuns, routingRuns } from "@/data/changes";
import { getProject, projects } from "@/data/projects";
import { getRecord } from "@/data/records";
import { measurementFor, miss } from "@/data/work";

const proof = (id: string) => getProject(id)!.evidence.map((e) => e.text).join(" ");

describe("what changed", () => {
    it("is told once for every project", () => {
        for (const p of projects) {
            const told = [!!measurementFor(p.id), p.id === miss.projectId, !!changes[p.id]].filter(Boolean);
            expect(told.length, p.id).toBe(1);
        }
    });

    it("links to an entry about the same project, or to its proof", () => {
        for (const [id, c] of Object.entries(changes)) {
            const [path, anchor] = c.href.split("#");
            if (path === `/projects/${id}`) expect(anchor).toBe("evidence");
            else {
                expect(getRecord(anchor)?.projectId, c.href).toBe(id);
                expect(path, c.href).toBe(`/${getRecord(anchor)!.kind}s`);
            }
        }
    });
});

describe("the data behind the drawings", () => {
    it("TypeAheadX: matches the errors and silence it reports", () => {
        const sent = outage.before.length * outage.perSecond;
        const answered = outage.before.reduce((a, b) => a + b, 0);
        expect(outage.after).toHaveLength(outage.before.length);
        expect(outage.before.filter((n) => n === 0)).toHaveLength(17);
        expect((sent - answered) / sent).toBeGreaterThanOrEqual(0.36);
        expect((sent - answered) / sent).toBeLessThan(0.385);
        expect(proof("typeaheadx")).toContain("36-38% of requests failed, with about 17 seconds of silence");
    });

    it("AgentBrake: matches the attacks it reports", () => {
        const { attacks, through } = gauntlet;
        expect(proof("agentbrake")).toContain(
            `blocked ${attacks - through.nothing} attacks, with regex rules ${attacks - through.regex}, and with AgentBrake ${attacks - through.agentbrake}`,
        );
    });

    it("RecoveryOS: averages to the headline", () => {
        const mean = recoveryRuns.reduce((a, r) => a + r.rupees, 0) / recoveryRuns.length;
        expect(getProject("recoveryos")!.headline!.value).toBe(`₹${Math.round(mean).toLocaleString("en-IN")}`);
    });

    it("FlashFlow: round-robin wins every run", () => {
        expect(routingRuns).toHaveLength(10);
        expect(routingRuns.every((r) => r.roundRobin < r.ewma)).toBe(true);
    });

    it("SpentSmart: matches the scores it reports", () => {
        const [first, second] = phrases.sets.map((wrong) => phrases.perSet - wrong.length);
        expect(proof("spentsmart")).toContain(`${first} of ${phrases.perSet} fully right`);
        expect(proof("spentsmart")).toContain(`${second} of ${phrases.perSet} on a second unseen set`);
    });

    it("E-commerce: uses the prices in the test it describes", () => {
        const record = getRecord("ecommerce-server-side-pricing")!;
        expect(record.kind === "decision" && record.consequences).toContain(`a price of ${order.sent} for an item the catalog prices at ${order.catalog}`);
    });
});
