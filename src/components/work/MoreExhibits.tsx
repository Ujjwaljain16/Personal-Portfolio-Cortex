"use client";

import type { CSSProperties, ReactNode } from "react";
import { Exhibit, Lane, type Vars } from "@/components/work/Exhibits";
import { gauntlet, order, outage, phrases, recoveryRuns, routingRuns } from "@/data/changes";

/** The exhibits that only appear on a project's own page. Like the others, each is complete before anything is pressed. */

/* ---------- TypeAheadX: 50 seconds with a cache node stopped, one column a second ---------- */

function Seconds({ answered }: { answered: number[] }) {
    return (
        <div className="seconds">
            <span className="fault" style={{ marginLeft: `${(outage.stoppedAt / answered.length) * 100}%` }}>
                One node stops
            </span>
            <div className="requests">
                <svg viewBox={`0 0 ${answered.length} ${outage.perSecond}`} preserveAspectRatio="none" aria-hidden="true">
                    <path d={answered.map((_, i) => `M${i} 0h.86v${outage.perSecond}h-.86z`).join("")} className="cell" />
                    <path d={answered.map((ok, i) => (ok < outage.perSecond ? `M${i} 0h.86v${outage.perSecond - ok}h-.86z` : "")).join("")} className="cell-on" />
                </svg>
            </div>
        </div>
    );
}

function TypeAheadX() {
    const silent = outage.before.filter((ok) => ok === 0).length;
    return (
        <Exhibit
            run="Stop the node again"
            ms={5000}
            said={`Before, nobody got an answer for ${silent} seconds. After, every request was answered.`}
            note="Each column is one second of a recorded run, 100 requests tall. The solid part got no answer. Replayed ten times faster."
        >
            <div className="pair" style={{ "--ms": "5s" } as Vars}>
                <figure>
                    <Seconds answered={outage.before} />
                    <figcaption>
                        <strong>Before: {silent} seconds of silence.</strong> Even for searches the two healthy nodes could have answered.
                    </figcaption>
                </figure>
                <figure>
                    <Seconds answered={outage.after} />
                    <figcaption>
                        <strong>After: nobody noticed.</strong> All 5,000 requests were answered.
                    </figcaption>
                </figure>
            </div>
        </Exhibit>
    );
}

/* ---------- AgentBrake: the same calls against three kinds of wall ---------- */

const CALLS = gauntlet.attacks + gauntlet.ordinary;
const WALL = 58;

/** Every call is a line from the agent. A stopped one ends at the wall. */
function Calls({ through, wall }: { through: number; wall: boolean }) {
    const lines = Array.from({ length: CALLS }, (_, row) => {
        const ordinary = row % 3 === 2;
        const nth = row - Math.floor((row + 1) / 3);
        // Spread the ones that get through over the height of the drawing.
        const passes = ordinary || Math.floor(((nth + 1) * through) / gauntlet.attacks) > Math.floor((nth * through) / gauntlet.attacks);
        return { row, ordinary, passes };
    });
    const path = (ordinary: boolean) =>
        lines
            .filter((l) => l.ordinary === ordinary)
            .map((l) => `M0 ${l.row + 0.2}H${l.passes ? 100 : WALL}v.6H0z`)
            .join("");
    return (
        <svg viewBox={`0 0 100 ${CALLS}`} preserveAspectRatio="none" aria-hidden="true" className="calls">
            <g className="calls-lines">
                <path d={path(true)} className="cell" />
                <path d={path(false)} className="cell-on" />
            </g>
            {wall && <rect x={WALL} width="1.2" height={CALLS} className="calls-wall" />}
        </svg>
    );
}

function AgentBrake() {
    const { nothing, regex, agentbrake } = gauntlet.through;
    const walls = [
        { through: nothing, title: "No checks", text: "Every attack reaches the tools." },
        { through: regex, title: "Text rules", text: "An allow-list and regex stop two." },
        { through: agentbrake, title: "AgentBrake", text: "Stops 18. The three it misses are listed below." },
    ];
    return (
        <Exhibit
            run="Send the attacks again"
            ms={1600}
            said={`Of ${gauntlet.attacks} attacks, ${nothing} get through with no checks, ${regex} with text rules and ${agentbrake} with AgentBrake.`}
            note={`The solid lines are ${gauntlet.attacks} scripted attacks, and the number is how many got through. The pale lines are ${gauntlet.ordinary} ordinary tasks, and all of them pass each time. The order is illustrative.`}
        >
            <div className="gates">
                {walls.map((w) => (
                    <figure key={w.title}>
                        <figcaption>
                            <strong className="gate-count">{w.through}</strong>
                            <span>
                                <b>{w.title}</b>
                                {w.text}
                            </span>
                        </figcaption>
                        <Calls through={w.through} wall={w.through !== nothing} />
                    </figure>
                ))}
            </div>
        </Exhibit>
    );
}

/* ---------- VaultTabs: what leaves the device at login ---------- */

function VaultTabs() {
    return (
        <Exhibit
            run="Log in again"
            ms={1400}
            said="Before, the whole password reached the server. After, only the login key does."
            note="A diagram of the design, not a measurement. The server always stores your tabs encrypted; what changed is whether it could ever hold the key to them."
        >
            <div className="pair">
                <figure>
                    <div className="keys">
                        <span className="keys-end">Your device</span>
                        <b className="key is-open is-both">Password</b>
                        <span className="keys-end">Server</span>
                        <b className="key is-open is-both is-sent">Password</b>
                    </div>
                    <figcaption>
                        <strong>Before: the server could have opened your tabs.</strong> One password logged you in and unlocked them.
                    </figcaption>
                </figure>
                <figure>
                    <div className="keys">
                        <span className="keys-end">Your device</span>
                        <b className="key">Login key</b>
                        <b className="key is-open">Tab key</b>
                        <span className="keys-end">Server</span>
                        <b className="key is-sent">Login key</b>
                        <span className="key is-missing">Never sent</span>
                    </div>
                    <figcaption>
                        <strong>After: it can&apos;t.</strong> The password becomes two keys, and the one that opens your tabs stays with you.
                    </figcaption>
                </figure>
            </div>
        </Exhibit>
    );
}

/* ---------- RecoveryOS: every failed payment in five runs ---------- */

function RecoveryOS() {
    const most = Math.max(...recoveryRuns.map((r) => r.failed));
    const share = (n: number) => ({ width: `${(n / most) * 100}%` });
    return (
        <Exhibit
            run="Run all five again"
            ms={1600}
            said={`RecoveryOS recovered between ${Math.min(...recoveryRuns.map((r) => r.extra))} and ${Math.max(...recoveryRuns.map((r) => r.extra))} more payments than the baseline in each run.`}
            note="Each bar is every payment that failed in one simulated run, drawn to scale. The rupees are the extra amount recovered in that run."
        >
            <ul className="recovery-key">
                <li>Both recovered</li>
                <li>Only RecoveryOS</li>
                <li>Neither did</li>
            </ul>
            {recoveryRuns.map((r, i) => (
                <Lane
                    key={r.rupees}
                    title={`Run ${i + 1}`}
                    detail={`${r.extra} more payments`}
                    value={`+₹${r.rupees.toLocaleString("en-IN")}`}
                    style={{ "--ms": "1600ms" }}
                >
                    <div className="recovery" aria-hidden="true">
                        <i style={share(r.baseline)} />
                        <i style={share(r.extra)} />
                        <i style={share(r.failed - r.baseline - r.extra)} />
                    </div>
                </Lane>
            ))}
        </Exhibit>
    );
}

/* ---------- FlashFlow: ten runs, three policies, one axis ---------- */

const AXIS = 360;
const at = (ms: number) => `${(ms / AXIS) * 100}%`;
const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

function FlashFlow() {
    const policies = [
        { key: "adaptive", name: "Adaptive" },
        { key: "roundRobin", name: "Round-robin" },
        { key: "ewma", name: "EWMA" },
    ] as const;
    return (
        <Exhibit
            run="Run all ten again"
            ms={2000}
            said="Round-robin was faster than EWMA in all ten runs."
            note="Each row is one run, with the same traffic for every policy. Further left is faster. The numbers on top are the average of the ten."
        >
            <div className="race" aria-hidden="true">
                <div className="race-names">
                    {policies.map((p) => {
                        const average = mean(routingRuns.map((r) => r[p.key]));
                        return (
                            <span key={p.key} style={{ left: at(average) }}>
                                <strong>{Math.round(average)} ms</strong>
                                {p.name}
                            </span>
                        );
                    })}
                </div>
                {routingRuns.map((r, i) => (
                    <div key={r.ewma} className="race-row" style={{ "--d": `${i * 160}ms` } as CSSProperties}>
                        <i className="race-gap" style={{ left: at(r.roundRobin), width: at(r.ewma - r.roundRobin) }} />
                        {policies.map((p) => (
                            <i key={p.key} className={`race-dot is-${p.key}`} style={{ left: at(r[p.key]) }} />
                        ))}
                    </div>
                ))}
            </div>
            <p className="sr-only">
                Average latency over ten runs: {policies.map((p) => `${p.name} ${Math.round(mean(routingRuns.map((r) => r[p.key])))} ms`).join(", ")}.
            </p>
        </Exhibit>
    );
}

/* ---------- SpentSmart: one phrase taken apart, then 80 it had never seen ---------- */

const PER_ROW = 10;

function Phrases({ wrong }: { wrong: readonly number[] }) {
    return (
        <svg viewBox={`0 0 ${PER_ROW} ${phrases.perSet / PER_ROW}`} aria-hidden="true">
            {Array.from({ length: phrases.perSet }, (_, i) => (
                <rect
                    key={i}
                    x={(i % PER_ROW) + 0.05}
                    y={Math.floor(i / PER_ROW) + 0.05}
                    width="0.9"
                    height="0.9"
                    className={wrong.includes(i) ? "cell" : "cell-on"}
                    style={{ "--d": `${600 + i * 25}ms` } as Vars}
                />
            ))}
        </svg>
    );
}

function SpentSmart() {
    const parts = [
        { typed: "swiggy", becomes: "Swiggy", what: "Paid to" },
        { typed: "340", becomes: "₹340", what: "Amount" },
        { typed: "dinner", becomes: "Food", what: "Category" },
    ];
    const right = phrases.sets.map((wrong) => phrases.perSet - wrong.length);
    return (
        <Exhibit
            run="Type it again"
            ms={1800}
            said={`It read ${right[0]} of ${phrases.perSet} phrases right in the first set and ${right[1]} of ${phrases.perSet} in the second.`}
            note="Each square is one phrase. Solid ones were fully right: amount, type and category."
        >
            <dl className="phrase">
                {parts.map((p, i) => (
                    <div key={p.typed} style={{ "--d": `${i * 180}ms` } as CSSProperties}>
                        <dt>
                            <span className="phrase-typed">{p.typed}</span>
                            <span className="sr-only"> becomes </span>
                        </dt>
                        <dd>
                            <span>{p.what}</span>
                            <strong>{p.becomes}</strong>
                        </dd>
                    </div>
                ))}
            </dl>
            <div className="pair is-agents">
                <figure>
                    <Phrases wrong={phrases.sets[0]} />
                    <figcaption>
                        <strong>
                            First set: {right[0]} of {phrases.perSet}.
                        </strong>{" "}
                        It didn&apos;t know that “idli vada” is food.
                    </figcaption>
                </figure>
                <figure>
                    <Phrases wrong={phrases.sets[1]} />
                    <figcaption>
                        <strong>
                            Second set: {right[1]} of {phrases.perSet}.
                        </strong>{" "}
                        It missed “vada pav” too. Every amount was right, and only the category was ever wrong.
                    </figcaption>
                </figure>
            </div>
        </Exhibit>
    );
}

/* ---------- E-commerce: the price the browser sent, and the price the order used ---------- */

function Ecommerce() {
    const receipt = (total: number) => (
        <div className="receipt">
            <p>
                <span>The browser says it costs</span>
                <b>{order.sent.toFixed(2)}</b>
            </p>
            <p>
                <span>The catalog says it costs</span>
                <b>{order.catalog.toFixed(2)}</b>
            </p>
            <p className="receipt-total">
                <span>The order charges</span>
                <strong>{total.toFixed(2)}</strong>
            </p>
            <div className="receipt-bar" aria-hidden="true">
                <i style={{ width: `${(total / order.catalog) * 100}%` }} />
            </div>
        </div>
    );
    return (
        <Exhibit
            run="Place the order again"
            ms={1400}
            said={`Before, the order charged ${order.sent}. After, it charges ${order.catalog}.`}
            note="The bar is the amount charged, drawn to scale. In the first one it's there, but too thin to see."
        >
            <div className="pair">
                <figure>
                    {receipt(order.sent)}
                    <figcaption>
                        <strong>Before.</strong> The order believed the browser.
                    </figcaption>
                </figure>
                <figure>
                    {receipt(order.catalog)}
                    <figcaption>
                        <strong>After.</strong> The order asks the catalog and ignores the rest.
                    </figcaption>
                </figure>
            </div>
        </Exhibit>
    );
}

const EXHIBITS: Record<string, () => ReactNode> = {
    typeaheadx: TypeAheadX,
    agentbrake: AgentBrake,
    vaulttabs: VaultTabs,
    recoveryos: RecoveryOS,
    flashflow: FlashFlow,
    spentsmart: SpentSmart,
    "ecommerce-backend": Ecommerce,
};

export function ChangeExhibit({ projectId }: { projectId: string }) {
    const Picture = EXHIBITS[projectId];
    return Picture ? <Picture /> : null;
}
