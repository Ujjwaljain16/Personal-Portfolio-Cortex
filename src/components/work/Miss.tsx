import Link from "next/link";
import { Split } from "@/components/site/Split";
import { charts, type RangesChart } from "@/data/charts";
import { miss } from "@/data/work";

const x = (n: number) => `${(n / miss.goalTo) * 100}%`;
const times = (n: number) => n.toFixed(1);

/** The measured speed-up at each table size, from the lowest run to the highest, on one axis with the target. */
const sizes = (charts["minidb-volcano-vs-vectorized-benchmark"][0] as RangesChart).rows;

export function MissChart() {
    return (
        <figure className="miss-chart">
            <div className="miss-goal" style={{ left: x(miss.goalFrom) }}>
                <strong>
                    {miss.goalFrom}–{miss.goalTo}×
                </strong>
                <span>where I aimed</span>
            </div>
            <ul>
                {sizes.map((s) => (
                    <li key={s.label}>
                        <span className="miss-bar" style={{ width: x(s.max) }}>
                            <span className="miss-range" style={{ left: `${(s.min / s.max) * 100}%` }} />
                        </span>
                        <strong style={{ left: x(s.max) }}>
                            {times(s.min)}–{times(s.max)}×<small>{s.label}</small>
                        </strong>
                    </li>
                ))}
            </ul>
            <figcaption>
                <span className="miss-one" style={{ left: x(1) }}>
                    1×, no faster
                </span>
                <span className="miss-end">10×</span>
            </figcaption>
        </figure>
    );
}

export function Miss() {
    return (
        <div className="miss hue hue-minidb">
            <Split id="missed" title="And one that missed">
                <p className="miss-title">
                    I aimed for {miss.goalFrom}–{miss.goalTo}× faster queries. <span>I got {miss.best}× at best.</span>
                </p>
                <p className="lead">
                    MiniDB is a relational database a teammate and I built from scratch. The plan was to speed it up by processing rows in batches. The
                    bigger the table, the less it helped.
                </p>
            </Split>
            <MissChart />
            <p className="miss-key">Each bar is six runs of the same benchmark. The paler end runs from the slowest to the fastest.</p>
            <dl className="miss-facts">
                <div>
                    <dt>What happened</dt>
                    <dd>The gain shrank as tables grew: 1.5 to 2.3 times at 10,000 rows, and 1.0 to 1.3 times at 100,000.</dd>
                </div>
                <div>
                    <dt>What held it back</dt>
                    <dd>
                        Locking every row was part of it: at 100,000 rows, the gain rose to 1.6 to 1.9 times with row locks stubbed out. With the timing code
                        removed as well, it was only 1.1 to 1.4.
                    </dd>
                </div>
                <div>
                    <dt>What I can&apos;t claim</dt>
                    <dd>
                        It isn&apos;t a like-for-like race. The ordinary version builds a full result, while the batched one only counts the rows that
                        match.
                    </dd>
                </div>
            </dl>
            <p className="miss-links">
                <Link href="/minidb" className="button">
                    Run MiniDB in your browser
                </Link>
                <Link href="/investigations#minidb-volcano-vs-vectorized-benchmark" className="text-link">
                    Read the investigation
                </Link>
                <Link href="/projects/minidb" className="text-link">
                    Case study
                </Link>
            </p>
        </div>
    );
}
