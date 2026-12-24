"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { ReplayIcon } from "@/components/site/icons";
import type { DiagramStep } from "@/data/diagrams";

const STEP_MS = 900;

/**
 * A project's stages along a line. Everything is readable as it stands; the button walks a marker through the stages
 * once, at the reader's request.
 */
export function Flow({ steps, follow }: { steps: DiagramStep[]; follow?: string }) {
    const [at, setAt] = useState(-1);
    const running = at >= 0;

    useEffect(() => {
        if (at < 0) return;
        const t = setTimeout(() => setAt(at + 1 < steps.length ? at + 1 : -1), STEP_MS);
        return () => clearTimeout(t);
    }, [at, steps.length]);

    return (
        <div>
            <ol className="flow" data-running={running || undefined} style={{ "--n": steps.length, "--at": Math.max(at, 0) } as CSSProperties}>
                {steps.map((s, i) => (
                    <li key={s.title} data-on={i === at || undefined} data-past={(running && i < at) || undefined}>
                        <strong>{s.title}</strong>
                        <span>{s.detail}</span>
                        {s.holds && <em>{s.holds}</em>}
                    </li>
                ))}
            </ol>
            <button type="button" className="run needs-js mt-7" onClick={() => setAt(0)} disabled={running}>
                <ReplayIcon className="h-4 w-4" />
                {follow ?? "Follow it through"}
            </button>
        </div>
    );
}
