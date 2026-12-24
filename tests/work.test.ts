import { describe, expect, it } from "vitest";
import { diagrams } from "@/data/diagrams";
import { featuredProjects, getProject, projects } from "@/data/projects";
import { getRecord } from "@/data/records";
import { archive, canary, fuzeSearch, measurements, miss, previews, reduction, remaining, revisions } from "@/data/work";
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

    it("agree with the project's own headline", () => {
        for (const m of measurements) {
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
        for (const m of measurements) {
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
            fuze: "45% less",
            campussync: "99.98% less",
            campusslot: "95% less",
            warrant: "96% less",
            "sse-observatory": "about 95% less",
        });
    });
});

describe("numbers inside the exhibits", () => {
    it("agree with the measurement they explain", () => {
        const slot = measurements.find((m) => m.projectId === "campusslot")!;
        expect([canary.plainFailed, canary.canaryFailed]).toEqual([slot.before, slot.after]);
        expect(canary.seconds * canary.perSecond).toBe(1800);
        const fuze = measurements.find((m) => m.projectId === "fuze")!;
        expect(fuzeSearch.roundTrip * fuzeSearch.tripsBefore).toBeLessThan(fuze.before);
        expect(fuzeSearch.roundTrip + fuzeSearch.unexplained).toBeLessThan(fuze.after);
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
