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
    "minidb-volcano-vs-vectorized-benchmark": [
        {
            kind: "ranges",
            title: "How much faster batches were, by table size",
            caption: "Six runs of the same benchmark. Each bar goes from the slowest run to the fastest.",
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
    ],
    "campusslot-overlap-query-range-gist-index": [
        {
            kind: "bars",
            title: "Pages read with 200,000 bookings, before and after the rewrite",
            caption: "How much PostgreSQL had to read to check one booking for a clash. The bookings are made up.",
            unit: "pages",
            max: 2600,
            rows: [
                { label: "Before", value: 2469, display: "2,469", tag: "19.47 ms", tone: "bad" },
                { label: "After", value: 30, display: "30", tag: "0.41 ms", tone: "good" },
            ],
            source: "docs/engineering/data-scale.md in the CampusSlot repository (result table; times are medians of three runs)",
        },
    ],
};
