"use client";

import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { ReplayIcon } from "@/components/site/icons";
import { agents, canary, fuzeParts, fuzeSearch, measurementFor } from "@/data/work";

/**
 * One exhibit per project, each showing what was actually slow or wrong. They are complete as they stand; the button only
 * plays the recorded difference again. Nothing here talks to a server.
 */

export type Vars = CSSProperties & Record<`--${string}`, string | number>;

export function Exhibit({ run, ms, note, said, children }: { run: string; ms: number; note: ReactNode; said: string; children: ReactNode }) {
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
export function Lane({ title, detail, value, children, style }: { title: string; detail: string; value?: string; children: ReactNode; style?: Vars }) {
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

/* ---------- Fuze: how often a search asks the database, and separately where its time goes ---------- */

const TOP = 6;
const BOTTOM = 94;

/** Trips down to the database and back, evenly spaced. It counts them; it is not a time axis. */
function Trips({ trips }: { trips: number }) {
    const span = 1000;
    const step = span / fuzeSearch.tripsBefore;
    const d = Array.from({ length: trips }, (_, i) => `L${(i + 0.5) * step} ${BOTTOM}L${(i + 1) * step} ${TOP}`).join("");
    return (
        <div className="trips" aria-hidden="true">
            <span className="trips-end">Fuze</span>
            <svg viewBox={`0 0 ${span} 100`} preserveAspectRatio="none">
                <path d={`M0 ${TOP}H${span}M0 ${BOTTOM}H${span}`} className="trips-rail" />
                <path d={`M0 ${TOP}${d}`} className="trips-line" />
            </svg>
            <span className="trips-end">Database</span>
        </div>
    );
}

function Fuze() {
    const m = measurementFor("fuze")!;
    const parts = fuzeParts();
    const round = (ms: number) => `${Math.round(ms / 10) * 10}\u00a0ms`;
    const share = (ms: number) => ({ width: `${(ms / m.before) * 100}%` });
    return (
        <Exhibit
            run="Run both searches"
            ms={m.before}
            said={`Both searches finished: ${m.beforeText} before, ${m.afterText} after.`}
            note="The trips are a count, not a timeline. The bars are recorded medians, drawn to scale and replayed at recorded speed. The parts of the second bar are in no particular order, and the first was never broken down."
        >
            <div className="pair is-trips">
                <figure>
                    <Trips trips={fuzeSearch.tripsBefore} />
                    <figcaption>
                        <strong>Before.</strong> About ten trips to the database for every search.
                    </figcaption>
                </figure>
                <figure>
                    <Trips trips={fuzeSearch.tripsAfter} />
                    <figcaption>
                        <strong>After.</strong> One trip brings everything back.
                    </figcaption>
                </figure>
            </div>
            <Lane title="Before." detail="The whole search." value={m.beforeText} style={{ "--ms": `${m.before}ms` }}>
                <div className="elapsed" aria-hidden="true">
                    <i style={share(m.before)} />
                </div>
            </Lane>
            <Lane title="After." detail="The same search, by where the time went." value={m.afterText} style={{ "--ms": `${m.after}ms` }}>
                <div className="elapsed" aria-hidden="true">
                    <i style={share(parts.internet)} />
                    <i style={share(parts.server)} />
                    <i style={share(parts.trip)} />
                    <i className="is-unknown" style={share(parts.unexplained)} />
                </div>
            </Lane>
            <ul className="elapsed-key">
                <li>
                    <strong>{round(parts.internet)}</strong> between the visitor and Fuze
                </li>
                <li>
                    <strong>{round(parts.server)}</strong> of work in Fuze itself
                </li>
                <li>
                    <strong>{round(parts.trip)}</strong> for one trip to the database and back
                </li>
                <li className="is-unknown">
                    <strong>About {round(parts.unexplained)} unexplained.</strong> I haven&apos;t found the cause. It isn&apos;t the query: Postgres runs that in about {fuzeSearch.postgres} ms.
                </li>
            </ul>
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
                    Each square is about 1,000 of the 280,000 credentials searched. The narrowing lines are illustrative. The times are recorded, and{" "}
                    {m.afterText} is too short to see.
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
                    Each square is one of 1,800 requests over three minutes; the dark ones failed. The counts and the 79 seconds are recorded. The exact
                    position of each failure is illustrative. Replayed 30 times faster.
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

/* ---------- Firebreak: the tokens a team of agents used, and one agent's, for the same score ---------- */

const TOKEN_COLS = 22;
const TOKEN_ROWS = 4;
const SPEED = 100;

/** One square per thousand tokens, filled over the time the investigation took. */
function Tokens({ thousands, seconds }: { thousands: number; seconds: number }) {
    const each = (seconds * 1000) / SPEED / thousands;
    return (
        <svg viewBox={`0 0 ${TOKEN_COLS} ${TOKEN_ROWS}`} aria-hidden="true">
            {Array.from({ length: TOKEN_COLS * TOKEN_ROWS }, (_, i) => {
                const at = { x: (i % TOKEN_COLS) + 0.07, y: Math.floor(i / TOKEN_COLS) + 0.07, height: 0.86 };
                const part = Math.min(1, thousands - i);
                return (
                    <g key={i}>
                        <rect {...at} width="0.86" className="cell" />
                        {part > 0 && <rect {...at} width={0.86 * part} className="cell-on" style={{ "--d": `${Math.round(i * each)}ms` } as Vars} />}
                    </g>
                );
            })}
        </svg>
    );
}

function Firebreak() {
    const m = measurementFor("firebreak")!;
    const lane = (seconds: number) => (
        <div className="timer" style={{ "--ms": `${(seconds * 1000) / SPEED}ms`, "--late": `${(seconds / 420) * 100}%` } as Vars} aria-hidden="true">
            <i />
        </div>
    );
    const score = `${agents.right} of ${agents.runs}`;
    return (
        <Exhibit
            run="Investigate again"
            ms={(agents.teamSeconds * 1000) / SPEED}
            said={`The team used ${m.beforeText} tokens in ${agents.teamSeconds} seconds, one agent ${m.afterText} in ${agents.oneSeconds}. Both were right in ${score} runs.`}
            note={`Each square is about 1,000 tokens. Tokens and times are medians per incident. Replayed ${SPEED} times faster; the pace inside each run is illustrative.`}
        >
            <div className="pair is-agents">
                <figure>
                    <Tokens thousands={m.before} seconds={agents.teamSeconds} />
                    <figcaption>
                        <strong>A team: {score} right.</strong> A lead, four specialists and a verifier, {m.beforeText} tokens.
                    </figcaption>
                </figure>
                <figure>
                    <Tokens thousands={m.after} seconds={agents.oneSeconds} />
                    <figcaption>
                        <strong>One agent: {score} right.</strong> The same tools and the same incidents, {m.afterText} tokens.
                    </figcaption>
                </figure>
            </div>
            <Lane title="A team." detail="Time to an answer." value={`${agents.teamSeconds} s`}>
                {lane(agents.teamSeconds)}
            </Lane>
            <Lane title="One agent." detail="The same incidents." value={`${agents.oneSeconds} s`}>
                {lane(agents.oneSeconds)}
            </Lane>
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
            note="Each square is one wrong claim of “done” from a real model. Filled squares were accepted. They are counts, so a square is not the same claim in all three."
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
            note="Illustrative sample values. Timer delays use recorded benchmark results, drawn to scale; the first is approximate."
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

const EXHIBITS: Record<string, () => ReactNode> = { fuze: Fuze, campussync: CampusSync, campusslot: CampusSlot, firebreak: Firebreak, warrant: Warrant, "sse-observatory": Sse };

export function ProjectExhibit({ projectId }: { projectId: string }) {
    const Picture = EXHIBITS[projectId];
    return Picture ? <Picture /> : null;
}
