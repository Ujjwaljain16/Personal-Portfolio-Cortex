import { describe, expect, it } from "vitest";
import { cleanTitle, formatStars, normalize, projectName, render } from "../scripts/lib/github-sync.mjs";
import { mergedPRs, openPRs, orphanedCurated } from "@/data/openSource";
import { nowItems, nowSyncedAt } from "@/data/now";

const NOW = new Date("2026-11-14T12:00:00Z");

function node(over: Record<string, unknown> = {}) {
    return {
        number: 1,
        title: "fix(core): handle the thing",
        url: "https://github.com/acme/widgets/pull/1",
        state: "MERGED",
        isDraft: false,
        updatedAt: "2026-11-10T00:00:00Z",
        mergedAt: "2026-11-10T00:00:00Z",
        reviewDecision: "APPROVED",
        repository: { nameWithOwner: "acme/widgets", stargazerCount: 1500, isPrivate: false, owner: { login: "acme" } },
        ...over,
    };
}

describe("formatStars", () => {
    it("rounds down to thousands and leaves small counts exact", () => {
        expect(formatStars(75523)).toBe("75k");
        expect(formatStars(3048)).toBe("3k");
        expect(formatStars(999)).toBe("999");
        expect(formatStars(29)).toBe("29");
    });
});

describe("cleanTitle", () => {
    it("drops a conventional-commit prefix and capitalises a plain word", () => {
        expect(cleanTitle("fix(ci): fall back to the lean Dockerfile target")).toBe("Fall back to the lean Dockerfile target");
        expect(cleanTitle("feat!: add a thing")).toBe("Add a thing");
    });
    it("leaves identifiers and unprefixed titles alone", () => {
        expect(cleanTitle("conformance: avoid nil Group panic")).toBe("conformance: avoid nil Group panic"); // a project's own scope prefix
        expect(cleanTitle("parentRefToString prints a pointer")).toBe("parentRefToString prints a pointer");
        expect(cleanTitle("Publish the recovered log end")).toBe("Publish the recovered log end");
    });
});

describe("projectName", () => {
    it("uses the known display name, else Title Case of the repository", () => {
        expect(projectName("apache/superset")).toBe("Apache Superset");
        expect(projectName("Kubernetes-Sigs/Gateway-API")).toBe("Kubernetes Gateway API");
        expect(projectName("someone/cool-new_tool")).toBe("Cool New Tool");
    });
});

describe("normalize", () => {
    it("lists merged pull requests newest first with cleaned titles and rounded stars", () => {
        const { merged } = normalize(
            [node({ number: 2, mergedAt: "2026-10-01T00:00:00Z" }), node({ number: 3, mergedAt: "2026-11-10T00:00:00Z" })],
            NOW,
        );
        expect(merged.map((p: { number: number }) => p.number)).toEqual([3, 2]);
        expect(merged[0]).toMatchObject({ project: "Widgets", stars: "1k", title: "Handle the thing", merged: "2026-11-10" });
    });

    it("skips my own repositories, private ones, small projects and the deny list", () => {
        const { merged } = normalize(
            [
                node({ number: 10, repository: { nameWithOwner: "Ujjwaljain16/Fuze", stargazerCount: 90, isPrivate: false, owner: { login: "Ujjwaljain16" } } }),
                node({ number: 11, repository: { nameWithOwner: "acme/secret", stargazerCount: 900, isPrivate: true, owner: { login: "acme" } } }),
                node({ number: 12, repository: { nameWithOwner: "acme/tiny", stargazerCount: 5, isPrivate: false, owner: { login: "acme" } } }),
                node({ number: 13, repository: { nameWithOwner: "KnightKnight27/scaler-Adv-DBMS", stargazerCount: 500, isPrivate: false, owner: { login: "KnightKnight27" } } }),
                node({ number: 14 }),
            ],
            NOW,
        );
        expect(merged.map((p: { number: number }) => p.number)).toEqual([14]);
    });

    it("lists only fresh, non-draft open pull requests, and says where each one stands", () => {
        const base = { state: "OPEN", mergedAt: null, reviewDecision: "REVIEW_REQUIRED" };
        const { open, merged } = normalize(
            [
                node({ ...base, number: 20 }),
                node({ ...base, number: 21, isDraft: true }),
                node({ ...base, number: 22, updatedAt: "2026-08-01T00:00:00Z" }),
                node({ ...base, number: 23, reviewDecision: "APPROVED" }),
                node({ ...base, number: 24, reviewDecision: "CHANGES_REQUESTED" }),
            ],
            NOW,
        );
        expect(merged).toEqual([]);
        expect(open.map((p: { number: number }) => p.number)).toEqual([24, 23, 20]);
        expect(open.map((p: { note: string }) => p.note)).toEqual(["In review", "Approved, waiting to merge", "In review"]);
    });

    it("renders byte-identical text for identical data, so an unchanged day makes no commit", () => {
        const a = normalize([node()], NOW);
        const b = normalize([node()], NOW);
        expect(render(a)).toBe(render(b));
    });
});

describe("the generated data as the site uses it", () => {
    it("has no hand-written summary that matches nothing", () => {
        expect(orphanedCurated).toEqual([]);
    });

    it("still has the Stop button fix, written up, to open the section on", () => {
        const stop = mergedPRs.find((p) => p.url === "https://github.com/apache/superset/pull/47541");
        expect(stop?.summary).toMatch(/Stop/);
    });

    it("lists every open pull request in the Now section, marked approved or in review", () => {
        for (const pr of openPRs) {
            const status = pr.note.includes("Approved") ? "Approved" : "In review";
            expect(nowItems.some((i) => i.href === pr.url && i.status === status), pr.url).toBe(true);
        }
    });

    it("never shows a pull request from the coursework repository, whatever the data holds", () => {
        for (const pr of [...mergedPRs, ...openPRs]) expect(pr.url.toLowerCase(), pr.url).not.toContain("scaler-adv-dbms");
    });

    it("dates the generated items", () => {
        expect(nowSyncedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
});

describe("sourceUrl and sourceLabel", () => {
    it("links the default branch, or a pinned commit when the path ends in @sha", async () => {
        const { sourceUrl, sourceLabel } = await import("@/data/projects");
        expect(sourceUrl("o/r", "docs/a.md")).toBe("https://github.com/o/r/blob/HEAD/docs/a.md");
        expect(sourceUrl("o/r", "docs/a.md@20ab806ee1949ff58acbfad11d8d679a53094ef6")).toBe(
            "https://github.com/o/r/blob/20ab806ee1949ff58acbfad11d8d679a53094ef6/docs/a.md",
        );
        expect(sourceLabel("docs/a.md@20ab806")).toBe("a.md");
        expect(sourceLabel("docs/a.md")).toBe("a.md");
    });

    it("does not mistake an @ in a file name for a pin", async () => {
        const { sourceUrl } = await import("@/data/projects");
        expect(sourceUrl("o/r", "docs/@types/index.d.ts")).toBe("https://github.com/o/r/blob/HEAD/docs/@types/index.d.ts");
    });
});

describe("SSE-Observatory content", () => {
    it("says v2.1.0 is released, links npm, and admits the missed CPU target", async () => {
        const { getProject } = await import("@/data/projects");
        const p = getProject("sse-observatory")!;
        expect(p.period).toMatch(/v2\.1\.0 released/);
        const limits = p.limitations.join(" ");
        // sse-doctor has been on npm since 15 Nov 2026: the page links it and doesn't call it unpublished.
        expect(p.links.some((l) => l.href.endsWith("/package/sse-doctor"))).toBe(true);
        expect(limits).not.toMatch(/not published to npm/i);
        expect(limits).toMatch(/under 2% of a CPU core .* about 3%, or 11%/i);
    });
});
