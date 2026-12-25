import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown, FileText, GitCommit, GitPullRequest, Link2 } from "lucide-react";
import type { EngineeringRecord, EvidenceType, RecordStatus } from "@/data/records";
import { RecordDeepLink } from "@/components/records/RecordDeepLink";
import { RecordChart } from "@/components/records/RecordChart";
import { takeaway } from "@/lib/takeaway";
import { charts } from "@/data/charts";

/** Said next to the date when a decision no longer stands. */
const SINCE: Partial<Record<RecordStatus, string>> = { superseded: "since replaced", reverted: "since undone", abandoned: "since dropped" };

export const sinceThen = (record: EngineeringRecord) => (record.kind === "decision" && record.status ? SINCE[record.status] : undefined);

const EVIDENCE_ICON: Partial<Record<EvidenceType, typeof FileText>> = {
    commit: GitCommit,
    pr: GitPullRequest,
};

/** One labelled field of an opened record: the label in a narrow column beside the text on wide screens. */
function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="record-field">
            <h3>{label}</h3>
            <div className="min-w-0">{children}</div>
        </div>
    );
}

function formatDate(iso: string) {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

/**
 * One decision or investigation. Closed, it shows what it is about in one line; open, it tells the
 * story and links to the source. Native <details>, so it works without JavaScript; a link
 * to /decisions#id opens it (RecordDeepLink).
 */
export function RecordCard({ record }: { record: EngineeringRecord }) {
    const recordCharts = charts[record.id] ?? [];

    return (
        <article id={record.id} className="record scroll-mt-6">
            <RecordDeepLink id={record.id} />
            <details className="record-details group/record">
                <summary className="record-summary">
                    <div className="min-w-0 space-y-1.5">
                        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[14px] text-(--text-muted)">
                            <span>{record.project}</span>
                            <span aria-hidden="true">·</span>
                            <time dateTime={record.date}>{formatDate(record.date)}</time>
                            {sinceThen(record) && <span>({sinceThen(record)})</span>}
                        </p>
                        <h2 className="text-[16.5px] md:text-[17px] font-semibold leading-snug tracking-[-0.01em] text-foreground">{record.title}</h2>
                        <p className="text-[14.5px] leading-relaxed text-(--text-secondary) line-clamp-2 group-open/record:hidden">
                            {takeaway(record)}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 pt-0.5 sm:flex-col sm:items-end sm:gap-2">
                        <ChevronDown
                            className="h-4 w-4 text-(--text-muted) transition-transform group-open/record:rotate-180"
                            aria-hidden="true"
                        />
                    </div>
                </summary>

                <div className="record-body">
                    {record.kind === "decision" ? (
                        <>
                            <div className="record-story">
                                <p>{record.context}</p>
                                <p>{record.decision}</p>
                            </div>
                            {record.alternatives && record.alternatives.length > 0 && (
                                <Field label="What else I considered">
                                    <ul className="space-y-3">
                                        {record.alternatives.map((a) => (
                                            <li key={a.option}>
                                                <span className="font-medium text-foreground">{a.option}.</span> {a.whyNot}
                                            </li>
                                        ))}
                                    </ul>
                                </Field>
                            )}
                            <Field label="What happened">{record.consequences}</Field>
                        </>
                    ) : (
                        <>
                            <div className="record-story">
                                <p className="is-question">{record.question}</p>
                                <p>{record.method}</p>
                                <p>{record.result}</p>
                            </div>
                            {record.numbers && record.numbers.length > 0 && (
                                <Field label="The numbers">
                                    <dl className="record-numbers">
                                        {record.numbers.map((n) => (
                                            <div key={n.label}>
                                                <dt>{n.label}</dt>
                                                <dd>{n.value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </Field>
                            )}
                        </>
                    )}

                    {recordCharts.length > 0 && (
                        <Field label={recordCharts.length === 1 ? "Chart" : "Charts"}>
                            <div className="space-y-6">
                                {recordCharts.map((chart, i) => (
                                    <RecordChart key={chart.title} chart={chart} id={`${record.id}-chart-${i}`} />
                                ))}
                            </div>
                        </Field>
                    )}

                    <Field label="In the code">
                        <ul className="flex flex-wrap gap-2.5">
                            {record.evidence.map((e) => {
                                const Icon = EVIDENCE_ICON[e.type] ?? FileText;
                                return (
                                    <li key={`${e.type}-${e.label}-${e.note.slice(0, 20)}`}>
                                        {e.href ? (
                                            <a href={e.href} target="_blank" rel="noopener noreferrer" className="source-chip" title={e.note}>
                                                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                                <span className="min-w-0 break-all">{e.label.split("@")[0]}</span>
                                            </a>
                                        ) : (
                                            <span className="font-mono text-[14px] break-all">{e.label}</span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </Field>

                    <div className="record-footer">
                        {record.projectId ? (
                            <Link href={`/projects/${record.projectId}`} className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
                                About {record.project}
                                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        ) : (
                            <span>{record.origin}</span>
                        )}
                        <a href={`#${record.id}`} className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors">
                            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Link to this
                        </a>
                    </div>
                </div>
            </details>
        </article>
    );
}
