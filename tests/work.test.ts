import { describe, expect, it } from "vitest";
import { diagrams } from "@/data/diagrams";
import { featuredProjects, getProject, projects } from "@/data/projects";
import { getRecord } from "@/data/records";
import { agents, archive, canary, fuzeParts, fuzeSearch, homeMeasurements, measurements, miss, previews, reduction, remaining, revisions } from "@/data/work";
import { charts, type RangesChart } from "@/data/charts";

const digits = (s: string) => s.replace(/[^\d.]/g, "");

describe("measurements drawn on the site", () => {
    it("are all improvements, with text that matches the numbers", () => {
        for (const m of measurements) {
            expect(remaining(m), m.projectId).toBeGreaterThan(0);
            expect(remaining(m), m.projectId).toBeLessThan(1);
            if (m.beforeText.endsWith("%")) {
                expect(parseFloat(m.afterText), m.projectId).toBeCloseTo(remaining(m) * 100, 1);
            } else {
                expect(Number(digits(m.beforeText)), m.projectId).toBe(m.before);
                expect(Number(digits(m.afterText)), m.projectId).toBeCloseTo(m.after, 1);
            }
        }
    });

    it("agree with the project's own headline, where they lead its page", () => {
        for (const m of measurements.filter((x) => !x.homeOnly)) {
            const { headline } = getProject(m.projectId)!;
            const text = `${headline!.value} ${headline!.label}`;
            expect(text, m.projectId).toContain(digits(m.beforeText) === "3026" ? "3,026" : m.beforeText.replace(/ ms$/, ""));
            expect(text, m.projectId).toContain(m.afterText);
        }
    });

    it("link to a record or project page that exists", () => {
        for (const m of measurements) {
            const [path, anchor] = m.href.split("#");
            if (path === "/investigations") expect(getRecord(anchor)?.kind, m.href).toBe("investigation");
            else expect(path).toBe(`/projects/${m.projectId}`);
        }
    });

    it("have a preview and a diagram each", () => {
        for (const m of measurements) {
            expect(previews[m.projectId], m.projectId).toBeDefined();
            expect(diagrams[m.projectId]?.steps.length, m.projectId).toBeGreaterThan(2);
        }
    });
});

describe("the missed target", () => {
    it("matches MiniDB's headline", () => {
        const { headline } = getProject(miss.projectId)!;
        expect(headline!.value).toBe(`${miss.low.toFixed(1)}–${miss.best}×`);
        expect(headline!.label).toContain(`${miss.goalFrom}–${miss.goalTo}×`);
    });
});

describe("featured projects", () => {
    it("each have a headline number with its context", () => {
        for (const p of featuredProjects) {
            expect(p.headline!.value.length, p.id).toBeGreaterThan(0);
            expect(p.headline!.label.length, p.id).toBeGreaterThan(20);
        }
    });
});

describe("the project archive", () => {
    it("has a line for every project and no others", () => {
        expect(Object.keys(archive).sort()).toEqual(projects.map((p) => p.id).sort());
    });

    it("repeats the measured numbers exactly", () => {
        for (const m of measurements.filter((x) => !x.homeOnly)) {
            const [value] = archive[m.projectId].result!;
            expect(value, m.projectId).toContain(m.beforeText.replace(/ ms$/, ""));
            expect(value, m.projectId).toContain(m.afterText);
        }
    });
});

describe("percentages", () => {
    it("never round a remaining amount away", () => {
        const cut = Object.fromEntries(measurements.map((m) => [m.projectId, reduction(m)]));
        expect(cut).toEqual({
            fuze: "45% lower search latency",
            campussync: "99.98% less lookup time",
            campusslot: "95% fewer failed requests",
            firebreak: "90% fewer tokens",
            warrant: "95% fewer wrong claims accepted",
            "sse-observatory": "Approximately 95% lower timer delay",
        });
    });
});

describe("the home page", () => {
    it("draws five featured projects, so the mark keeps its shape", () => {
        expect(homeMeasurements.map((m) => m.projectId)).toEqual(["fuze", "campussync", "campusslot", "firebreak", "sse-observatory"]);
        for (const m of homeMeasurements) expect(getProject(m.projectId)!.tier).toBe("flagship");
    });
});

describe("numbers inside the exhibits", () => {
    it("repeat Firebreak's team comparison from its evidence", () => {
        const text = getProject("firebreak")!.evidence.map((e) => e.text).join(" ");
        expect(text).toContain(`On nine runs of three tricky incidents, one agent and the team each got ${agents.right} right.`);
        expect(agents.runs).toBe(9);
        const m = measurements.find((x) => x.projectId === "firebreak")!;
        expect(m.context).toContain(`Each got ${agents.right} right`);
        // The number it loses on is said wherever the number it wins on is drawn.
        expect(text).toContain("the team got 4 and one agent got 1");
        for (const t of [m.what, m.context, getProject("firebreak")!.headline!.label]) expect(t).toMatch(/1 of 4|4 to 1|one agent got 1/);
    });

    it("agree with the measurement they explain", () => {
        const slot = measurements.find((m) => m.projectId === "campusslot")!;
        expect([canary.plainFailed, canary.canaryFailed]).toEqual([slot.before, slot.after]);
        expect(canary.seconds * canary.perSecond).toBe(1800);
        const fuze = measurements.find((m) => m.projectId === "fuze")!;
        expect(fuzeSearch.roundTrip * fuzeSearch.tripsBefore).toBeLessThan(fuze.before);
    });

    it("split Fuze's best search into parts that add up, using the recorded values", () => {
        const fuze = measurements.find((m) => m.projectId === "fuze")!;
        const parts = fuzeParts();
        expect(Object.values(parts).reduce((a, b) => a + b)).toBe(fuze.after);
        expect(Math.round(parts.unexplained / 100) * 100).toBe(900);
        const recorded = getRecord("fuze-semantic-search-latency-series")!.numbers!.find((n) => n.label.startsWith("Where the time goes"))!.value;
        for (const ms of [fuze.after, fuzeSearch.server, fuzeSearch.statementWait]) expect(recorded).toContain(ms.toLocaleString("en-US"));
    });

    it("describe the same CampusSync data everywhere", () => {
        const sync = measurements.find((m) => m.projectId === "campussync")!;
        const record = getRecord("campus-credential-lookup-json-scan-benchmark")!;
        for (const text of [sync.context, record.kind === "investigation" ? record.method : ""]) {
            expect(text).toMatch(/280,000 credentials/);
            expect(text).toMatch(/about (a|one) million certificates/);
        }
        expect(sync.what).toContain("280,000");
    });

    it("draw MiniDB's bars from its benchmark record", () => {
        const { rows } = charts["minidb-volcano-vs-vectorized-benchmark"][0] as RangesChart;
        expect(Math.max(...rows.map((r) => r.max)).toFixed(1)).toBe(String(miss.best));
        expect(Math.min(...rows.map((r) => r.min))).toBeCloseTo(miss.low, 1);
    });
});

describe("the times I was wrong", () => {
    it("link to a record or project that exists", () => {
        for (const r of revisions) {
            const [path, anchor] = r.href.split("#");
            if (path.startsWith("/projects/")) expect(getProject(path.split("/")[2]), r.href).toBeDefined();
            else expect(getRecord(anchor), r.href).toBeDefined();
        }
    });
});
