import { describe, expect, it } from "vitest";
import { cardText } from "@/lib/ogCard";

describe("cardText", () => {
    it("drops emoji so the image renderer never needs to fetch glyphs during a build", () => {
        expect(cardText("Fixed it \u{1F44D}")).toBe("Fixed it");
        expect(cardText("a \u{1F44D} b \u{1F44D}")).toBe("a b");
    });

    it("keeps ordinary text and the en dash used in project periods", () => {
        expect(cardText("Aug–Sep 2026")).toBe("Aug–Sep 2026");
        expect(cardText("How AgentBrake Intercepts MCP Tool Calls")).toBe("How AgentBrake Intercepts MCP Tool Calls");
    });

    it("spells out characters the bundled font does not have", () => {
        expect(cardText("3,026 → 1,661 ms")).toBe("3,026 to 1,661 ms");
        expect(cardText("₹73,182")).toBe("INR 73,182");
    });

    it("collapses the gaps a removed character leaves", () => {
        expect(cardText("one  \u{1F600}  two")).toBe("one two");
    });
});
