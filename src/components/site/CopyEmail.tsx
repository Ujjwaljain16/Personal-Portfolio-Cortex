"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
    return (
        <span className="needs-js">
            <button
                type="button"
                className="text-link"
                onClick={async () => {
                    try {
                        await navigator.clipboard.writeText(email);
                        setState("copied");
                    } catch {
                        setState("failed");
                    }
                    setTimeout(() => setState("idle"), 2500);
                }}
            >
                Copy the address
            </button>
            <span role="status" className="ml-3">
                {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy. Select it above instead." : ""}
            </span>
        </span>
    );
}
