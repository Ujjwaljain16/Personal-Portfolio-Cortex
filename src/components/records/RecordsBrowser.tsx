"use client";

import { useId, useMemo, useState } from "react";

const ALL = "all";

/** A small labelled select, for the filter by project. */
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

/**
 * One entry per record: only the fields the filters need, plus the card,
 * which is rendered on the server. The record text itself never enters the
 * client bundle.
 */
export interface RecordListItem {
    id: string;
    project: string;
    card: React.ReactNode;
}

export function RecordsBrowser({ records }: { records: RecordListItem[] }) {
    const [project, setProject] = useState(ALL);

    const projects = useMemo(() => [...new Set(records.map((r) => r.project))].sort().map((v) => ({ value: v, label: v })), [records]);
    const visible = useMemo(() => records.filter((r) => project === ALL || r.project === project), [records, project]);
    const filtered = project !== ALL;

    return (
        <div className="split is-small">
            <form role="search" aria-label="Filter records" className="split-label" onSubmit={(e) => e.preventDefault()}>
                <FilterSelect label="Project" value={project} onChange={setProject} options={projects} />
            </form>

            <div className="split-body">
            <div className="flex items-center justify-between gap-4 border-b border-(--border-default) pb-3">
                <p role="status" className="font-mono text-[14px] text-(--text-muted)">
                    Showing {visible.length} of {records.length}
                    {!filtered && ", newest first"}
                </p>
                {filtered && (
                    <button type="button" onClick={() => setProject(ALL)} className="font-mono text-[14px] text-(--accent-primary) hover:underline">
                        Show all
                    </button>
                )}
            </div>

            {visible.length === 0 ? (
                <p className="text-[15px] text-(--text-secondary) py-8">Nothing here yet.</p>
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
