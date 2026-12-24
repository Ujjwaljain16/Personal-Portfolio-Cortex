import type { CSSProperties } from "react";
import { homeMeasurements, remaining } from "@/data/work";

const UNIT = 14;
/** Nothing is drawn thinner than this, or it would vanish at 16 pixels. */
const THINNEST = 3;

/** The five results from smallest to largest, set flush right. At their real lengths they draw a J. */
export const markBars = [...homeMeasurements]
    .sort((a, b) => remaining(a) - remaining(b))
    .map((m, i) => ({ id: m.projectId, y: 1 + i * 3, width: Math.max(THINNEST, Math.round(remaining(m) * UNIT * 10) / 10) }));

export function Mark({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 16 16" className={`mark ${className}`} aria-hidden="true">
            {markBars.map((b) => (
                <rect key={b.id} x={12 - b.width} y={b.y} width={b.width} height="2" fill="currentColor" style={{ "--full": 8 / b.width } as CSSProperties} />
            ))}
        </svg>
    );
}
