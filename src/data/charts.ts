/**
 * Charts for records whose numbers are worth seeing. Each value is copied from
 * the record it belongs to (or computed from figures in it), and `source` says
 * where it came from. A chart never adds a measurement the record does not have.
 */

export type Tone = "good" | "bad" | "warn" | "neutral";

interface Ref {
    value: number;
    label: string;
}

export interface BarsChart {
    kind: "bars";
    title: string;
    caption: string;
    unit: string;
    max: number;
    rows: { label: string; value: number; display: string; tag?: string; tone: Tone }[];
    refs?: Ref[];
    source: string;
}

export interface RangesChart {
    kind: "ranges";
    title: string;
    caption: string;
    unit: string;
    max: number;
    /** A shaded band, such as a target. */
    band?: { from: number; to: number; label: string };
    rows: { label: string; min: number; max: number; points?: number[] }[];
    refs?: Ref[];
    source: string;
}

export type Chart = BarsChart | RangesChart;

export const charts: Record<string, Chart[]> = {
    "fuze-semantic-search-latency-series": [
        {
            kind: "bars",
            title: "Semantic search p50 on the live Space, by benchmark run",
            caption: "POST /api/search/semantic, 30 samples per run, from one machine in India. Runs 5 and 6 ran the same code and differ by about 170 ms, which is the run-to-run noise. The README marks run 6 as taken during an exhausted Redis quota and says to ignore its two cached-endpoint cells. Run 8 was taken on a slower connection, with a network floor of 411 ms.",
            unit: "ms",
            max: 3500,
            refs: [{ value: 300, label: "Network floor, no database: about 300 ms" }],
            rows: [
                { label: "Baseline", value: 3026, display: "3,026 ms", tag: "p95 3,915 ms", tone: "bad" },
                { label: "Run 1", value: 2104, display: "2,104 ms", tag: "p95 2,569 ms · 3 statements", tone: "neutral" },
                { label: "Run 2", value: 2154, display: "2,154 ms", tag: "p95 2,604 ms", tone: "neutral" },
                { label: "Run 3", value: 2209, display: "2,209 ms", tag: "p95 2,605 ms", tone: "neutral" },
                { label: "Run 4", value: 2167, display: "2,167 ms", tag: "p95 4,310 ms · 2 statements", tone: "neutral" },
                { label: "Run 5", value: 1833, display: "1,833 ms", tag: "p95 2,302 ms · 1 statement", tone: "neutral" },
                { label: "Run 6", value: 1661, display: "1,661 ms", tag: "p95 2,071 ms · best run", tone: "good" },
                { label: "Run 7", value: 1686, display: "1,686 ms", tag: "p95 2,656 ms", tone: "good" },
                { label: "Run 8", value: 1663, display: "1,663 ms", tag: "p95 1,962 ms · latest", tone: "good" },
            ],
            source: "docs/perf/*.json in the Fuze repository (POST /api/search/semantic, p50 and p95 as recorded)",
        },
    ],
    "minidb-volcano-vs-vectorized-benchmark": [
        {
            kind: "ranges",
            title: "Vectorized speedup over Volcano, by table size",
            caption: "Six runs of the unmodified benchmark script: my re-run plus five independent ones. Each bar spans the lowest to the highest speedup seen.",
            unit: "x",
            max: 10,
            band: { from: 5, to: 10, label: "the stated goal of 5-10x" },
            rows: [
                { label: "10,000 rows", min: 1.48, max: 2.26 },
                { label: "50,000 rows", min: 1.12, max: 1.44 },
                { label: "100,000 rows", min: 1.02, max: 1.32 },
            ],
            source: "npx tsx benchmarks/volcano_vs_vectorized.ts, six runs (see the numbers above)",
        },
        {
            kind: "ranges",
            title: "The same 100,000-row query with parts of the engine switched off",
            caption: "Volcano time divided by vectorized time, three runs per variant. Dots are single runs.",
            unit: "x",
            max: 2,
            refs: [{ value: 1, label: "1x: no speedup" }],
            rows: [
                { label: "Default", min: 1.21, max: 1.22, points: [1.21, 1.22, 1.21] },
                { label: "Per-row tracking off", min: 0.95, max: 1.17, points: [1.01, 0.95, 1.17] },
                { label: "Row locks stubbed out", min: 1.64, max: 1.91, points: [1.64, 1.91, 1.74] },
                { label: "Locks stubbed and tracking off", min: 1.14, max: 1.43, points: [1.33, 1.43, 1.14] },
            ],
            source: "Ratios computed from the millisecond figures of the four ablation runs listed in the numbers above",
        },
    ],
    "classifier-thresholds-calibrated-to-six": [
        {
            kind: "bars",
            title: "P99 latency and failure label for six routing policies",
            caption: "One scenario: 5 targets, capacity 1, a flash-crowd workload, seeds 17000-17002. Lower is better, and the label is what the classifier says.",
            unit: "s",
            max: 5,
            rows: [
                { label: "Weighted round-robin", value: 1.21, display: "1.21 s", tag: "ACUTE_COLLAPSE · committed work 163", tone: "bad" },
                { label: "Least connections", value: 2.49, display: "2.49 s", tag: "STABLE · committed work 8", tone: "good" },
                { label: "Power of two choices", value: 2.68, display: "2.68 s", tag: "STABLE · committed work 4", tone: "good" },
                { label: "Adaptive", value: 2.88, display: "2.88 s", tag: "ACUTE_COLLAPSE · committed work 71", tone: "bad" },
                { label: "Round-robin", value: 3.76, display: "3.76 s", tag: "CHRONIC_COLLAPSE · committed work 4", tone: "warn" },
                { label: "EWMA", value: 4.4, display: "4.40 s", tag: "ACUTE_COLLAPSE · committed work 97", tone: "bad" },
            ],
            source: "P99 read from the dashboard's Compare tab; labels and committed work re-run from the report command in a clone",
        },
    ],
    "spentsmart-apk-size-across-releases": [
        {
            kind: "bars",
            title: "Release APK size against the documented reduction",
            caption: "The docs claim the app went from 45 MB to about 15 MB. The published release files do not show a reduction.",
            unit: "MB",
            max: 140,
            refs: [
                { value: 15, label: "Documented size after the change: about 15 MB" },
                { value: 45, label: "Documented size before: 45 MB" },
            ],
            rows: [
                { label: "v1.0.0", value: 115.96, display: "115.96 MB", tone: "neutral" },
                { label: "v2.0.0", value: 126.79, display: "126.79 MB", tag: "+9.33% vs v1.0.0", tone: "bad" },
                { label: "v2.01", value: 126.77, display: "126.77 MB", tag: "+9.32% vs v1.0.0", tone: "bad" },
            ],
            source: "GitHub releases API, asset sizes in bytes divided by 1,000,000",
        },
    ],
    "campusslot-overlap-query-range-gist-index": [
        {
            kind: "bars",
            title: "Pages read at 200,000 bookings, before and after the range index",
            caption: "Pages read is the same on every run, so it is the number to trust; timings vary. Synthetic, regular data on a shared 4-CPU Minikube node.",
            unit: "pages",
            max: 2600,
            rows: [
                { label: "Overlap check, before", value: 2469, display: "2,469", tag: "19.47 ms", tone: "bad" },
                { label: "Overlap check, after", value: 30, display: "30", tag: "0.41 ms", tone: "good" },
                { label: "Day view, all rooms, before", value: 2515, display: "2,515", tag: "9.28 ms", tone: "bad" },
                { label: "Day view, all rooms, after", value: 5, display: "5", tag: "0.11 ms", tone: "good" },
                { label: "Rooms in use now, before", value: 2469, display: "2,469", tag: "81.95 ms", tone: "bad" },
                { label: "Rooms in use now, after", value: 4, display: "4", tag: "0.11 ms", tone: "good" },
            ],
            source: "docs/engineering/data-scale.md in the CampusSlot repository (result table; times are medians of three runs)",
        },
    ],
};
