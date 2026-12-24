import type { ReactNode } from "react";

/** The header of the record and reference pages: title, lead and, where it helps, a strip of facts. */
export function RecordsHeader({
    title,
    children,
    facts,
}: {
    title: string;
    children: ReactNode;
    facts?: { label: string; value: string | number; note?: ReactNode }[];
}) {
    return (
        <header className="page-head">
            <h1 className="page-title">{title}</h1>
            <div className="on-axis lead">{children}</div>
            {facts && <dl className="on-axis facts-strip grid grid-cols-2 lg:grid-cols-4">
                {facts.map((f) => (
                    <div key={f.label}>
                        <dt>{f.label}</dt>
                        <dd>
                            <span className="metric-value block text-[22px] leading-tight">{f.value}</span>
                            {f.note && <span className="mt-1.5 block text-[14px] leading-relaxed text-(--text-secondary)">{f.note}</span>}
                        </dd>
                    </div>
                ))}
            </dl>}
        </header>
    );
}
