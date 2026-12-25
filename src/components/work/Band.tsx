import { ViewTransition, type CSSProperties } from "react";
import { ArrowIcon } from "@/components/site/icons";
import { reduction, remaining, type Measurement } from "@/data/work";

/** One line of text drawn twice: once on the pale track and once on the solid part, so it stays readable at the edge. */
function Face({ name, is, m }: { name: string; is?: string; m: Measurement }) {
    return (
        <span className="band-face">
            <span className="band-name wide">{name}</span>
            <span className="band-what">
                {is && <span className="band-is">{is} </span>}
                {m.what}
                <span className="sr-only">: </span> <span className="band-cut">{reduction(m)}</span>
            </span>
            <span className="band-value">
                <span className="band-was">
                    <span className="sr-only">, from </span>
                    {m.beforeText}
                    <span className="sr-only"> to </span>
                </span>
                <ArrowIcon className="band-arrow" />
                <span className="band-now">{m.afterText}</span>
            </span>
        </span>
    );
}

/**
 * A measurement drawn to scale: the full track is the original value, the solid part is what is left of it. On the way to
 * its case study the band grows into the page's coloured header.
 */
export function Band({ name, is, m, index = 0, morph = false }: { name: string; /** What the project is, where the page doesn't already say. */ is?: string; m: Measurement; index?: number; morph?: boolean }) {
    const band = (
        <span className="band" style={{ "--left": `${remaining(m) * 100}%`, "--i": index } as CSSProperties}>
            <Face name={name} is={is} m={m} />
            <span className="band-solid" aria-hidden="true">
                <Face name={name} is={is} m={m} />
            </span>
        </span>
    );
    return morph ? (
        <ViewTransition name={`case-${m.projectId}`} share="case" default="none">
            {band}
        </ViewTransition>
    ) : (
        band
    );
}
