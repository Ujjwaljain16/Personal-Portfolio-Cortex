import { describe, expect, it } from "vitest";
import { readNumbers } from "@/lib/readNumbers";

describe("readNumbers", () => {
    it("says which way a value moved", () => {
        expect(readNumbers("Lookup median, before / after", "1,172 ms / 0.207 ms")).toBe("computed: a decrease, 99.98% lower");
        expect(readNumbers("Throughput, before / after", "6 / 37,280 per second")).toBe("computed: an increase, 6,213 times the first value");
        expect(readNumbers("Wait before / after trimming", "1,122 / 1,138 ms")).toBe("computed: an increase, 1.4% higher");
        expect(readNumbers("Rows, before / after", "30 / 30")).toBe("computed: no change");
    });

    it("uses percentage points for two percentages", () => {
        expect(readNumbers("Errors, before / after", "38% / 4%")).toBe("computed: a decrease of 34 percentage points");
    });

    it("gives the ratio of each repeated pair", () => {
        expect(readNumbers("Locks stubbed out (Volcano / Vectorized ms)", "116.34/70.90, 108.27/56.72, 99.72/57.31")).toBe(
            "computed: first divided by second is 1.64, 1.91, 1.74, so 1.64 to 1.91 times"
        );
    });

    it("stays silent when the numbers can't be compared safely", () => {
        expect(readNumbers("statement / branch coverage", "84.4% / 72.8%")).toBe("");
        expect(readNumbers("Insert throughput, run 1 / run 2", "5.3x claimed / about 6 percent (withdrawn)")).toBe("");
        expect(readNumbers("Flush, original / fixed", "500 ms / 2 s")).toBe("");
        expect(readNumbers("Errors with one node stopped, original / now", "36-38% / 0%")).toBe("");
    });
});
