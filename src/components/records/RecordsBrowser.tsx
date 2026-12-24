"use client";

import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const ALL = "all";

/** A small labelled select, for the filters with many values (project) or few that rarely matter. */
function FilterSelect({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    options: { value: string; label: string }[];
}) {
    const id = useId();
    return (
        <div className="flex items-center gap-2">
            <label htmlFor={id} className="font-mono text-[14px] text-(--text-muted)">
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="min-h-10 max-w-[14rem] border border-(--border-default) bg-(--bg-primary) px-3 text-[14px] text-foreground hover:border-(--border-hover) transition-colors"
            >
                <option value={ALL}>All</option>
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </div>
    );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={cn(
                "inline-flex min-h-10 items-center gap-2 border px-3.5 text-[14px] transition-colors",
                pressed
                    ? "border-(--text-primary) bg-(--text-primary) text-(--bg-primary)"
                    : "border-(--border-default) text-(--text-secondary) hover:border-(--border-hover) hover:text-foreground",
            )}
        >
            {children}
        </button>
    );
}

/**
 * One entry per record: only the fields the filters need, plus the card,
 * which is rendered on the server. The record text itself never enters the
 * client bundle.
 */
export interface RecordListItem {
    id: string;
    project: string;
    outcome: string;
    card: React.ReactNode;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function RecordsBrowser({ records }: { records: RecordListItem[] }) {
    const [project, setProject] = useState(ALL);
    const [outcome, setOutcome] = useState(ALL);

    const options = useMemo(() => {
        const outcomes = new Map<string, number>();
        for (const r of records) outcomes.set(r.outcome, (outcomes.get(r.outcome) ?? 0) + 1);
        return {
            projects: [...new Set(records.map((r) => r.project))].sort().map((v) => ({ value: v, label: v })),
            // Most common first, so "adopted" or "confirmed" leads and the rarer outcomes follow.
            outcomes: [...outcomes.entries()].sort((a, b) => b[1] - a[1]).map(([value, count]) => ({ value, count })),
        };
    }, [records]);

    const visible = useMemo(
        () =>
            records.filter(
                (r) =>
                    (project === ALL || r.project === project) &&
                    (outcome === ALL || r.outcome === outcome),
            ),
        [records, project, outcome],
    );

    const filtered = project !== ALL || outcome !== ALL;
    const reset = () => {
        setProject(ALL);
        setOutcome(ALL);
    };

    return (
        <div className="split is-small">
            <form role="search" aria-label="Filter records" className="split-label space-y-5" onSubmit={(e) => e.preventDefault()}>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Outcome">
                    <Chip
                        pressed={outcome === ALL} onClick={() => setOutcome(ALL)}
                    >
                        All <span className="font-mono text-[14px] opacity-90">{records.length}</span>
                    </Chip>
                    {options.outcomes.map((o) => (
                        <Chip key={o.value} pressed={outcome === o.value} onClick={() => setOutcome(outcome === o.value ? ALL : o.value)}>
                            {cap(o.value)} <span className="font-mono text-[14px] opacity-90">{o.count}</span>
                        </Chip>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <FilterSelect label="Project" value={project} onChange={setProject} options={options.projects} />
                </div>
            </form>

            <div className="split-body">
            <div className="flex items-center justify-between gap-4 border-b border-(--border-default) pb-3">
                <p role="status" className="font-mono text-[14px] text-(--text-muted)">
                    Showing {visible.length} of {records.length}
                    {!filtered && ", newest first"}
                </p>
                {filtered && (
                    <button type="button" onClick={reset} className="font-mono text-[14px] text-(--accent-primary) hover:underline">
                        Clear filters
                    </button>
                )}
            </div>

            {visible.length === 0 ? (
                <p className="text-[15px] text-(--text-secondary) py-8">No records match these filters.</p>
            ) : (
                <ol className="record-list">
                    {visible.map((r) => (
                        <li key={r.id}>{r.card}</li>
                    ))}
                </ol>
            )}
            </div>
        </div>
    );
}
