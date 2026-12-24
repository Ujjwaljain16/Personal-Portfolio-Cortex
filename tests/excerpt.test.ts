import { describe, expect, it } from "vitest";
import { tidyExcerpt } from "@/lib/writing";

describe("tidyExcerpt", () => {
    it("drops the sentence the feed cut off", () => {
        expect(tidyExcerpt("T", "It broke. Then I looked and…")).toBe("It broke.");
    });
    it("leaves a finished excerpt alone, and one with no finished sentence", () => {
        expect(tidyExcerpt("T", "It broke. I fixed it.")).toBe("It broke. I fixed it.");
        expect(tidyExcerpt("T", "It broke when I…")).toBe("It broke when I…");
    });
    it("does not repeat the title", () => {
        expect(tidyExcerpt("My post", "My post It broke. Then…")).toBe("It broke.");
    });
});
