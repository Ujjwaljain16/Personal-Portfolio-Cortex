/**
 * Spells out what a pair of recorded numbers says: which way it moved and by how much. The assistant reads records as
 * text, and a bare "116.34/70.90" was once described as the gap closing when it had widened.
 */

const NUMBER = String.raw`(?:about )?(-?[\d,]+(?:\.\d+)?)`;
const TWO = new RegExp(String.raw`^${NUMBER}\s*([^\d/(]*?)\s*/\s*${NUMBER}\s*([^\d/(]*?)(?:\s*\(.*\))?$`);
const PAIRS = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?(?:, \d+(?:\.\d+)?\/\d+(?:\.\d+)?)+$/;
/** Labels whose two values are the same thing at two times, so "went up" and "went down" mean something. */
const IN_TIME = /\b(before|original|old|baseline)\b[^/]*\/[^/]*\b(after|fixed|now|current|new)\b/i;

const toNumber = (s: string) => Number(s.replace(/,/g, ""));

function change(from: number, to: number, unit: string): string {
    if (from === to) return "no change";
    const direction = to > from ? "an increase" : "a decrease";
    if (unit.startsWith("%")) return `${direction} of ${Number(Math.abs(to - from).toFixed(1))} percentage points`;
    const ratio = to / from;
    if (ratio >= 2) return `${direction}, ${ratio >= 10 ? Math.round(ratio).toLocaleString("en-US") : ratio.toFixed(1)} times the first value`;
    const percent = Math.abs(ratio - 1) * 100;
    return `${direction}, ${percent > 99.5 ? percent.toFixed(2) : Number(percent.toFixed(1))}% ${to > from ? "higher" : "lower"}`;
}

/** A sentence to put after the value, or "" when the label doesn't say enough to compare the numbers safely. */
export function readNumbers(label: string, value: string): string {
    if (PAIRS.test(value)) {
        const ratios = value.split(", ").map((pair) => {
            const [a, b] = pair.split("/").map(Number);
            return a / b;
        });
        const [low, high] = [Math.min(...ratios), Math.max(...ratios)].map((r) => r.toFixed(2));
        return `computed: first divided by second is ${ratios.map((r) => r.toFixed(2)).join(", ")}, so ${low} to ${high} times`;
    }
    const two = IN_TIME.test(label) ? TWO.exec(value) : null;
    if (!two) return "";
    const [, a, unitA, b, unitB] = two;
    if (unitA && unitB && unitA !== unitB) return "";
    const from = toNumber(a);
    return from > 0 ? `computed: ${change(from, toNumber(b), unitB || unitA)}` : "";
}
