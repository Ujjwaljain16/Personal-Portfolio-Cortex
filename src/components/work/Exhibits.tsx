"use client";

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { ReplayIcon } from "@/components/site/icons";
import { canary, fuzeSearch, measurementFor } from "@/data/work";

/**
 * One exhibit per project, each showing what was actually slow or wrong. They are complete as they stand; the button only
 * plays the recorded difference again. Nothing here talks to a server.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function Exhibit({ run, ms, note, said, children }: { run: string; ms: number; note: ReactNode; said: string; children: ReactNode }) {
    const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
    useEffect(() => {
        if (phase !== "running") return;
        const t = setTimeout(() => setPhase("done"), ms);
        return () => clearTimeout(t);
    }, [phase, ms]);
    return (
        <div className="exhibit" data-phase={phase}>
            {children}
            <div className="exhibit-foot">
                <button type="button" className="run needs-js" onClick={() => setPhase("running")} disabled={phase === "running"}>
                    <ReplayIcon className="h-4 w-4" />
                    {run}
                </button>
                <p className="note">{note}</p>
            </div>
            <p role="status" className="sr-only">
                {phase === "done" ? said : ""}
            </p>
        </div>
    );
}

/** A labelled line of an exhibit: what it is on the left, the drawing, and its number. */
function Lane({ title, detail, value, children, style }: { title: string; detail: string; value?: string; children: ReactNode; style?: Vars }) {
    return (
        <div className="lane" style={style}>
            <p className="lane-label">
                <strong>{title}</strong> {detail}
            </p>
            <div className="lane-body">{children}</div>
            {value && <p className="lane-value">{value}</p>}
        </div>
    );
}

/* ---------- Fuze: trips to the database, along a time axis ---------- */

const TOP = 6;
const BOTTOM = 94;

/** The path of a search in time: down to the database, up with the answer. `wait` is time spent before the answer comes back. */
function tripPath(total: number, trips: number, wait: number) {
    const half = fuzeSearch.roundTrip / 2;
    let x = 60;
    let d = `M0 ${TOP}H${x}`;
    for (let i = 0; i < trips; i++) {
        d += `L${x + half} ${BOTTOM}${wait ? `H${x + half + wait}` : ""}L${x + 2 * half + wait} ${TOP}`;
        x += 2 * half + wait;
    }
    return `${d}H${total}`;
}

function Trips({ total, trips, wait = 0, span }: { total: number; trips: number; wait?: number; span: number }) {
    const from = 60 + fuzeSearch.roundTrip / 2;
    return (
        <div className="trips">
            <span className="trips-end">Fuze</span>
            <div className="trips-field">
                {wait > 0 && (
                    <span className="trips-unknown" style={{ left: `${(from / span) * 100}%`, width: `${(wait / span) * 100}%` }}>
                        <span>about {wait}&nbsp;ms unexplained</span>
                    </span>
                )}
                <svg viewBox={`0 0 ${span} 100`} preserveAspectRatio="none" aria-hidden="true">
                    <path d={`M0 ${TOP}H${span}M0 ${BOTTOM}H${span}`} className="trips-rail" />
                    <path d={tripPath(total, trips, wait)} className="trips-line" />
                </svg>
            </div>
            <span className="trips-end">Database</span>
        </div>
    );
}

function Fuze() {
    const m = measurementFor("fuze")!;
    return (
        <Exhibit
            run="Run both searches"
            ms={m.before}
            said={`Both searches finished: ${m.beforeText} before, ${m.afterText} after.`}
            note={
                <>
                    Time runs left to right, to scale. Replayed at the recorded speed, not a live benchmark. Each trip is drawn at {fuzeSearch.roundTrip} ms
                    (measured: 213 to 228). When each trip starts, and what fills the rest of the first line, were not recorded. Postgres runs the
                    statement in about 2 ms and the embedding takes 15 ms, so neither explains the {fuzeSearch.unexplained} ms.
                </>
            }
        >
            <Lane title="Before." detail="About ten trips for every search." value={m.beforeText} style={{ "--ms": `${m.before}ms` }}>
                <Trips total={m.before} trips={fuzeSearch.tripsBefore} span={m.before} />
            </Lane>
            <Lane title="After." detail="One trip brings everything back." value={m.afterText} style={{ "--ms": `${m.after}ms`, "--end": `${(m.after / m.before) * 100}%` }}>
                <Trips total={m.after} trips={fuzeSearch.tripsAfter} wait={fuzeSearch.unexplained} span={m.before} />
            </Lane>
        </Exhibit>
    );
}

/* ---------- CampusSync: reading everything, against going straight there ---------- */

function CampusSync() {
    const m = measurementFor("campussync")!;
    return (
        <Exhibit
            run="Run both lookups"
            ms={m.before}
            said={`Both lookups finished: ${m.beforeText} before, ${m.afterText} after.`}
            note={
                <>
                    Each square stands for about 1,000 of the 280,000 credentials. The narrowing lines illustrate how an index works; the times are the
                    recorded ones, replayed. {m.afterText} is shorter than one frame on your screen, so it looks instant.
                </>
            }
        >
            <Lane title="Before." detail="Read every credential until the right one turns up." value={m.beforeText} style={{ "--ms": `${m.before}ms` }}>
                <div className="creds is-read" aria-hidden="true">
                    <i />
                </div>
            </Lane>
            <Lane title="After." detail="Follow the index straight to it." value={m.afterText}>
                <div className="narrow" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="creds is-found" aria-hidden="true">
                    <i />
                </div>
            </Lane>
        </Exhibit>
    );
}

/* ---------- CampusSlot: 1,800 requests in the order they arrived ---------- */

const ROWS = 30;
const COLS = (canary.seconds * canary.perSecond) / ROWS;

/** `count` squares scattered over the columns from `from` to `to`, always the same ones. */
function scatter(count: number, from: number, to: number) {
    const cells = Array.from({ length: (to - from) * ROWS }, (_, i) => i);
    let seed = 7;
    for (let i = cells.length - 1; i > 0; i--) {
        seed = (seed * 16807) % 2147483647;
        const j = seed % (i + 1);
        [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    return cells
        .slice(0, count)
        .map((c) => `M${from + Math.floor(c / ROWS) + 0.1} ${(c % ROWS) + 0.1}h.8v.8h-.8z`)
        .join("");
}

function Requests({ failed, to, children }: { failed: number; to: number; children?: ReactNode }) {
    const id = useId();
    return (
        <div className="requests">
            <svg viewBox={`0 0 ${COLS} ${ROWS}`} aria-hidden="true">
                <defs>
                    <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
                        <rect x="0.1" y="0.1" width="0.8" height="0.8" className="cell" />
                    </pattern>
                </defs>
                <rect width={COLS} height={ROWS} fill={`url(#${id})`} />
                <path d={scatter(failed, 2, to)} className="cell-on" />
            </svg>
            {children}
        </div>
    );
}

function CampusSlot() {
    const at = canary.abortedAt / canary.seconds;
    return (
        <Exhibit
            run="Ship the bad release again"
            ms={6000}
            said={`${canary.plainFailed} requests failed without a canary, ${canary.canaryFailed} with one.`}
            note={
                <>
                    Every square is one of 1,800 requests over three minutes, left to right in time; the dark ones failed. The counts and the 79 seconds
                    were measured. Which squares failed inside each stretch is illustrative. Replays 30 times faster.
                </>
            }
        >
            <div className="pair" style={{ "--ms": "6s" } as Vars}>
                <figure>
                    <Requests failed={canary.plainFailed} to={COLS} />
                    <figcaption>
                        <strong>{canary.plainFailed} failed.</strong> Shipped to everyone at once. The new version looked healthy, so nothing stopped it.
                    </figcaption>
                </figure>
                <figure>
                    <Requests failed={canary.canaryFailed} to={Math.floor(at * COLS)}>
                        <span className="stopped" style={{ left: `${at * 100}%` }}>
                            <span>stopped itself at 79 s</span>
                        </span>
                    </Requests>
                    <figcaption>
                        <strong>{canary.canaryFailed} failed.</strong> Shipped to {canary.share}% of the traffic first. Its error rate gave it away.
                    </figcaption>
                </figure>
            </div>
        </Exhibit>
    );
}

/* ---------- Warrant: 77 wrong claims, three ways of checking ---------- */

const CLAIMS = 77;

function Claims({ left, delay }: { left: number; delay: number }) {
    return (
        <svg viewBox="0 0 11 7" aria-hidden="true" className="claims">
            {Array.from({ length: CLAIMS }, (_, i) => (
                <rect
                    key={i}
                    x={(i % 11) + 0.07}
                    y={Math.floor(i / 11) + 0.07}
                    width="0.86"
                    height="0.86"
                    className={i < left ? "cell-on" : "cell"}
                    style={i < left ? undefined : ({ "--d": `${delay + (CLAIMS - i) * 14}ms` } as Vars)}
                />
            ))}
        </svg>
    );
}

function Warrant() {
    const gates = [
        { left: 77, title: "Trust the agent", text: "Take its word that the task is done." },
        { left: 56, title: "Run its own tests", text: "The ones the agent can see." },
        { left: 3, title: "Run hidden tests", text: "Warrant's check, which the agent never sees." },
    ];
    return (
        <Exhibit
            run="Check the claims again"
            ms={2600}
            said="Of 77 wrong claims, trusting the agent accepts 77, its own tests accept 56 and hidden tests accept 3."
            note="Every square is one real claim of “done” that was wrong. A filled one was accepted anyway. The squares are counts: they don't follow the same claim from one check to the next."
        >
            <div className="gates">
                {gates.map((g, i) => (
                    <figure key={g.title}>
                        <figcaption>
                            <strong className="gate-count">{g.left}</strong>
                            <span>
                                <b>{g.title}</b>
                                {g.text}
                            </span>
                        </figcaption>
                        <Claims left={g.left} delay={i === 2 ? 700 : 200} />
                    </figure>
                ))}
            </div>
        </Exhibit>
    );
}

/* ---------- SSE-Observatory: a window sorted again and again, against one kept in order ---------- */

const WINDOW = 256;

/** Bars rising from left to right, or the same bars out of order. */
function bars(sorted: boolean) {
    return Array.from({ length: WINDOW }, (_, i) => {
        const rank = sorted ? i : (i * 101 + 37) % WINDOW;
        const h = 6 + 90 * (rank / WINDOW) ** 1.7;
        return `M${i} 100h.7v-${h.toFixed(1)}h-.7z`;
    }).join("");
}
const NEW_SAMPLE = 171;

function Sse() {
    const m = measurementFor("sse-observatory")!;
    const timer = (ms: number) => (
        <div className="timer" style={{ "--ms": `${ms}ms`, "--late": `${(ms / 660) * 100}%` } as Vars} aria-hidden="true">
            <i />
        </div>
    );
    return (
        <Exhibit
            run="Set off both timers"
            ms={m.before}
            said={`Both timers fired: about ${m.beforeText} late before, ${m.afterText} late after.`}
            note="The bars illustrate the window of 256 samples; their heights are made up. The two delays are the recorded ones, to scale, and the first is approximate. A later re-run on another setup did not reproduce the table exactly."
        >
            <div className="pair is-sorting">
                <figure>
                    <svg viewBox={`0 0 ${WINDOW} 100`} preserveAspectRatio="none" aria-hidden="true">
                        <path d={bars(false)} className="cell-on" />
                    </svg>
                    <figcaption>
                        <strong>Before.</strong> Every question sorted all 256 samples again, which held up the page.
                    </figcaption>
                </figure>
                <figure>
                    <svg viewBox={`0 0 ${WINDOW} 100`} preserveAspectRatio="none" aria-hidden="true">
                        <path d={bars(true)} className="cell" />
                        <path d={`M${NEW_SAMPLE - 1} 100h2.7v-${(6 + 90 * (NEW_SAMPLE / WINDOW) ** 1.7).toFixed(1)}h-2.7z`} className="cell-on new-sample" />
                    </svg>
                    <figcaption>
                        <strong>After.</strong> Each new sample goes straight to its place, so the list is always in order.
                    </figcaption>
                </figure>
            </div>
            <Lane title="Before." detail="A timer on the page fired this late." value={m.beforeText}>
                {timer(m.before)}
            </Lane>
            <Lane title="After." detail="The same timer, same burst." value={m.afterText}>
                {timer(m.after)}
            </Lane>
        </Exhibit>
    );
}

const EXHIBITS: Record<string, () => ReactNode> = { fuze: Fuze, campussync: CampusSync, campusslot: CampusSlot, warrant: Warrant, "sse-observatory": Sse };

export function ProjectExhibit({ projectId }: { projectId: string }) {
    const Picture = EXHIBITS[projectId];
    return Picture ? <Picture /> : null;
}
