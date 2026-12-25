import { describe, expect, it } from "vitest";
import { sample, seal } from "@/lib/seal";

describe("the sample certificate", () => {
    it("passes untouched, fails after any change, and passes again when put back", async () => {
        const check = await seal(sample);
        expect((await check(sample)).genuine).toBe(true);
        for (const changed of [
            { ...sample, name: "Sample Studant" },
            { ...sample, title: `${sample.title} ` },
            { name: sample.title, title: sample.name },
        ]) {
            const { genuine, signed, now } = await check(changed);
            expect(genuine).toBe(false);
            expect(now).toHaveLength(256);
            expect(now).not.toEqual(signed);
        }
        const again = await check({ ...sample });
        expect(again.genuine).toBe(true);
        expect(again.now).toEqual(again.signed);
    });
});
