import Link from "next/link";
import type { Metadata } from "next";
import { ViewTransition, type CSSProperties } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { FileText } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { Chapters } from "@/components/projects/Chapters";
import { Split } from "@/components/site/Split";
import { RelatedRecords } from "@/components/projects/RelatedRecords";
import { RecordChart } from "@/components/records/RecordChart";
import { Band } from "@/components/work/Band";
import { Flow } from "@/components/work/Flow";
import { ProjectExhibit } from "@/components/work/Exhibits";
import { SealedCertificate } from "@/components/work/SealedCertificate";
import { MissChart } from "@/components/work/Miss";
import { ChangeExhibit } from "@/components/work/MoreExhibits";
import { changes } from "@/data/changes";
import { charts } from "@/data/charts";
import { hue, leadMeasurement, miss, previews } from "@/data/work";
import { diagrams } from "@/data/diagrams";
import { lastCommitBranch, lastCommitDate } from "@/data/openSource";
import { records } from "@/data/records";
import { STATUS_LABEL, getProject, orderedProjects, projects, sourceUrl, splitPeriod, type ProjectDemo } from "@/data/projects";
import { pageMetadata } from "@/lib/seo";

/** A project id that used to have its own page. Visiting it redirects instead of 404ing. */
const REMOVED_PROJECT_IDS: Record<string, string> = {
    "lexis-ai": "/projects", // now a one-line entry under "Also built"
    gitissue: "/projects", // removed from the portfolio (Nov 2026)
    migratedb: "/projects", // now a one-line entry under "Also built"
    "bhttp-1": "/projects", // now a one-line entry under "Also built"
};

export function generateStaticParams() {
    return [...projects.map((p) => ({ id: p.id })), ...Object.keys(REMOVED_PROJECT_IDS).map((id) => ({ id }))];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const project = getProject(id);
    if (!project || REMOVED_PROJECT_IDS[id]) return {};
    return pageMetadata({
        title: project.name,
        description: `${project.tagline} ${project.origin}, ${project.period}.`,
        path: `/projects/${project.id}`,
        ownImage: true,
    });
}

/** Listed before the rest fold away. */
const RECORDS_SHOWN = 4;
const EVIDENCE_SHOWN = 3;

function DemoVideo({ demo }: { demo: ProjectDemo }) {
    const shape = demo.portrait
        ? "mx-auto block h-[min(78vh,42rem)] aspect-[9/20]"
        : demo.size
          ? "w-full"
          : "w-full aspect-video";
    return (
        <figure className="demo">
            {demo.title && <h3 className="text-[20px] font-semibold">{demo.title}</h3>}
            <video
                controls
                muted
                loop
                playsInline
                preload="none"
                poster={demo.poster}
                style={demo.size && !demo.portrait ? { aspectRatio: `${demo.size[0]} / ${demo.size[1]}` } : undefined}
                className={`bg-(--bg-surface-1) ${shape}`}
            >
                {demo.webm && <source src={demo.webm} type="video/webm" />}
                <source src={demo.mp4} type="video/mp4" />
                <a href={demo.mp4}>Download the demo video</a>
            </video>
            <figcaption>
                {demo.caption}
                {demo.full && (
                    <>
                        {" "}
                        <a href={demo.full.mp4} className="underline underline-offset-4">
                            {demo.full.label}
                        </a>
                    </>
                )}
            </figcaption>
        </figure>
    );
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = getProject(id);
    if (!project) {
        const redirectTo = REMOVED_PROJECT_IDS[id];
        if (redirectTo) permanentRedirect(redirectTo);
        notFound();
    }

    const related = records.filter((r) => r.projectId === project.id);
    const diagram = diagrams[project.id];
    const at = orderedProjects.findIndex((p) => p.id === project.id);
    const next = orderedProjects[(at + 1) % orderedProjects.length];
    const { dates, note } = splitPeriod(project.period);
    const committed = lastCommitDate(project.repo);
    const branch = lastCommitBranch(project.repo);
    const [primary, ...secondary] = project.links;
    const m = leadMeasurement(project.id);
    // Charts of the records behind this project, shown where the result is explained.
    const resultCharts = related.flatMap((r) => (charts[r.id] ?? []).map((chart, i) => ({ chart, id: `${r.id}-${i}` })));
    const chartFigure = ({ chart, id: chartId }: (typeof resultCharts)[number]) => (
        <div key={chartId} className="mt-10 first:mt-0">
            <RecordChart chart={chart} id={chartId} heading="h3" />
        </div>
    );
    const missed = project.id === miss.projectId;
    const change = m ? { decision: previews[project.id].decision, context: m.context, href: m.href } : changes[project.id];

    const limited = project.limitations.length > 0;
    const forgeable = project.id === "campussync";

    const sections = [
        { id: "problem", label: "Problem", show: true },
        { id: "try-it", label: "Try it", show: forgeable },
        { id: "result", label: missed ? "Result" : "What changed", show: !!change || missed },
        { id: "how-it-works", label: "How it works", show: project.approach.length > 0 },
        { id: "demo", label: "Demo", show: !!project.demo },
        { id: "evidence", label: "Proof", show: project.evidence.length > 0 },
        { id: "records", label: "Decisions", show: related.length > 0 },
        { id: "not-done", label: limited ? "Limits" : "Next", show: true },
        { id: "stack", label: "Stack", show: project.tech.length > 0 },
    ].filter((x) => x.show);

    // One leftover item isn't worth hiding.
    const evidenceShown = project.evidence.length === EVIDENCE_SHOWN + 1 ? EVIDENCE_SHOWN + 1 : EVIDENCE_SHOWN;
    const evidence = (items: typeof project.evidence) => (
        <ul className="plain-list measure">
            {items.map((e) => (
                <li key={e.text}>
                    <p>{e.text}</p>
                    {e.links && (
                        <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                            {e.links.map((l) => (
                                <a key={l.source} href={sourceUrl(project.repo, l.source)} target="_blank" rel="noopener noreferrer" className="text-link">
                                    {l.label}
                                </a>
                            ))}
                        </p>
                    )}
                    {e.source && (
                        <a href={sourceUrl(project.repo, e.source)} target="_blank" rel="noopener noreferrer" className="source-chip mt-3" title="Open the source file on GitHub">
                            <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="min-w-0 break-all">{e.source.split("@")[0]}</span>
                        </a>
                    )}
                </li>
            ))}
        </ul>
    );

    return (
        <article className={`project-page ${hue(project.id)} [overflow-wrap:anywhere]`}>
            <ViewTransition name={`case-${project.id}`} share="case" default="none">
                <header className="case-hero">
                    <Link href="/projects" className="text-link">
                        All work
                    </Link>
                    {/* The name fills the page: longer names get a smaller size. */}
                    <h1 className="case-name" style={{ "--name-size": `${Math.min(26, 118 / project.name.length)}vw` } as CSSProperties}>
                        {project.name}
                    </h1>
                    <div className="case-intro split">
                        <p className="split-label">
                            {STATUS_LABEL[project.status]}
                            <br />
                            {project.origin.replace(/, ongoing$/, "")}
                            <br />
                            {dates}
                            {note && (
                                <>
                                    <br />
                                    {note}
                                </>
                            )}
                            {committed && (
                                <>
                                    <br />
                                    Last commit {formatDate(committed)}
                                    {branch && ` on ${branch}`}
                                </>
                            )}
                        </p>
                        <div className="split-body">
                            <p className="case-tagline">{project.tagline}</p>
                            {primary && (
                                <p className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                                    <a href={primary.href} target="_blank" rel="noopener noreferrer" className="button">
                                        {primary.label}
                                    </a>
                                    {secondary.map((l) => (
                                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-link">
                                            {l.label}
                                        </a>
                                    ))}
                                </p>
                            )}
                        </div>
                    </div>
                </header>
            </ViewTransition>

            {m ? (
                <div className="case-band">
                    <Band name="Result" m={m} />
                </div>
            ) : (
                project.headline && (
                    <div className="case-headline split">
                        <strong className="split-label">{project.headline.value}</strong>
                        <p className="split-body">{project.headline.label}</p>
                    </div>
                )
            )}

            <Chapters name={project.name} sections={sections} />

            <div className="case-main">
                <Split id="problem" title="The problem">
                    <p className="case-problem">{project.problem}</p>
                </Split>

                {forgeable && (
                    <section id="try-it" aria-labelledby="try-heading" className="chapter-wide">
                        <div className="split is-large">
                            <div className="split-label">
                                <h2 id="try-heading" className="split-title">
                                    Try to fake one
                                </h2>
                            </div>
                            <p className="split-body lead">This certificate is signed. Change the name or the title, even by one letter, and check it.</p>
                        </div>
                        <SealedCertificate />
                    </section>
                )}

                {(change || missed) && (
                    <section id="result" aria-labelledby="result-heading" className={missed ? "chapter-wide is-miss" : "chapter-wide"}>
                        <div className="split is-large">
                            <div className="split-label">
                                <h2 id="result-heading" className="split-title">
                                    {missed ? "Measured" : "What changed"}
                                </h2>
                            </div>
                            <div className="split-body">
                                {change && <p className="lead">{change.decision}</p>}
                                {missed && (
                                    <p className="lead">
                                        I expected processing rows in batches to be {miss.goalFrom} to {miss.goalTo} times faster. Each bar is six runs of the same
                                        benchmark, from the slowest to the fastest.
                                    </p>
                                )}
                            </div>
                        </div>
                        {missed ? <MissChart /> : m ? <ProjectExhibit projectId={project.id} /> : <ChangeExhibit projectId={project.id} />}
                        <div className="on-axis measure">
                            {change && (
                                <p>
                                    {change.context}{" "}
                                    <Link href={change.href} className="underline underline-offset-4">
                                        {m ? "Where this number comes from" : "Where this comes from"}
                                    </Link>
                                </p>
                            )}
                            {!missed && resultCharts.length > 0 && (
                                <details className="fold">
                                    <summary>{m ? "Every recorded run" : "Another measurement"}</summary>
                                    {resultCharts.map(chartFigure)}
                                </details>
                            )}
                        </div>
                    </section>
                )}

                {project.approach.length > 0 && (
                    <section id="how-it-works" aria-labelledby="how-heading" className="chapter">
                        <h2 id="how-heading" className="chapter-title">
                            How it works
                        </h2>
                        {diagram && (
                            <figure id="pipeline" className="mb-16">
                                <Flow steps={diagram.steps} follow={previews[project.id]?.follow} />
                                <figcaption className="note mt-5">{diagram.caption}</figcaption>
                            </figure>
                        )}
                        {!diagram?.whole && (
                            <div className="on-axis measure space-y-5 text-[18px] leading-[1.6]">
                                {project.approach.map((a) => (
                                    <p key={a}>{a}</p>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {project.demo && (
                    <section id="demo" aria-labelledby="demo-heading" className="stage">
                        <h2 id="demo-heading" className="chapter-title">
                            See it run
                        </h2>
                        <div className="space-y-16">
                            {[project.demo, ...(project.moreDemos ?? [])].map((d) => (
                                <DemoVideo key={d.mp4} demo={d} />
                            ))}
                        </div>
                    </section>
                )}

                <Split id="evidence" title="Proof">
                    {evidence(project.evidence.slice(0, evidenceShown))}
                    {project.evidence.length > evidenceShown && (
                        <details className="fold">
                            <summary>{project.evidence.length - evidenceShown} more</summary>
                            {evidence(project.evidence.slice(evidenceShown))}
                        </details>
                    )}
                </Split>

                {related.length > 0 && (
                    <Split id="records" title="Decisions and findings">
                        <RelatedRecords records={related.slice(0, RECORDS_SHOWN)} />
                        {related.length > RECORDS_SHOWN && (
                            <details className="fold">
                                <summary>{related.length - RECORDS_SHOWN} more</summary>
                                <RelatedRecords records={related.slice(RECORDS_SHOWN)} />
                            </details>
                        )}
                    </Split>
                )}

                <Split id="not-done" title={limited ? "Limits" : "What I'd do next"} className="hue-surface">
                    {limited && (
                        <ul className="plain-list measure">
                            {project.limitations.map((l) => (
                                <li key={l}>{l}</li>
                            ))}
                        </ul>
                    )}
                    {project.next && project.next.length > 0 && (
                        <div id="next-steps" className={limited ? "measure mt-14" : "measure"}>
                            {limited && <h3 className="mb-4 text-[24px] font-semibold tracking-[-0.02em]">What I&apos;d do next</h3>}
                            <ul className="plain-list">
                                {project.next.map((n) => (
                                    <li key={n}>{n}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </Split>

                <Split id="stack" title="Built with">
                    <p className="lead">{project.tech.join(", ")}</p>
                </Split>
            </div>

            <ViewTransition name={`case-${next.id}`} share="case" default="none">
                <Link href={`/projects/${next.id}`} className={`next-case ${hue(next.id)}`}>
                    Next project
                    <span className="wide">{next.name}</span>
                </Link>
            </ViewTransition>
        </article>
    );
}
