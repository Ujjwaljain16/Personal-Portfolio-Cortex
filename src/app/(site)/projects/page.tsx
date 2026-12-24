import Link from "next/link";
import { ViewTransition } from "react";
import { AreaFilter } from "@/components/projects/AreaFilter";
import { ArrowIcon } from "@/components/site/icons";
import { AREAS, STATUS_LABEL, alsoBuilt, orderedProjects, projects, splitPeriod } from "@/data/projects";
import { archive, hue, measurementFor, remaining } from "@/data/work";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Projects",
    description: "Projects with the evidence behind each claim and what isn't done yet: databases, protocols, data pipelines and AI systems.",
    path: "/projects",
});

export default function ProjectsPage() {
    const areaCounts = AREAS.map((a) => ({ ...a, count: projects.filter((p) => p.areas.includes(a.id)).length })).filter((a) => a.count > 0);

    return (
        <div>
            <header className="archive-head split">
                <h1 className="page-title">Work</h1>
                <p className="lead">
                    Everything I&apos;ve built that&apos;s worth reading about, with the evidence behind each claim and what isn&apos;t done yet. Several were
                    course, team or hackathon work, and each page says which.
                </p>
            </header>

            <section aria-label="Projects" data-filter-section>
                <AreaFilter areas={areaCounts} total={projects.length} />
                <ul className="archive">
                    {orderedProjects.map((p) => {
                        const { line, result } = archive[p.id];
                        const m = measurementFor(p.id);
                        return (
                            <li key={p.id} data-areas={p.areas.join(" ")}>
                                <article className={`archive-row ${hue(p.id)}`}>
                                    <h2>
                                        <ViewTransition name={`case-${p.id}`} share="case" default="none">
                                            <span className="swatch" aria-hidden="true" />
                                        </ViewTransition>
                                        <Link href={`/projects/${p.id}`}>{p.name}</Link>
                                    </h2>
                                    <p className="archive-line">{line}</p>
                                    {result ? (
                                        <p className="archive-result">
                                            <strong>{result[0]}</strong>
                                            {m && (
                                                <span className="archive-scale" aria-hidden="true">
                                                    <i style={{ width: `${remaining(m) * 100}%` }} />
                                                </span>
                                            )}
                                            {result[1]}
                                        </p>
                                    ) : (
                                        <p className="archive-result">{p.tech.slice(0, 4).join(", ")}</p>
                                    )}
                                    <p className="archive-side">
                                        {STATUS_LABEL[p.status]}
                                        <br />
                                        {splitPeriod(p.period).dates}
                                    </p>
                                    <ArrowIcon className="archive-arrow" />
                                </article>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section aria-labelledby="also-heading" data-filter-section className="mt-24">
                <h2 id="also-heading" className="wide mb-6 text-[clamp(26px,2.6vw,42px)] font-semibold tracking-[-0.04em]">
                    Also built
                </h2>
                <ul className="archive">
                    {alsoBuilt.map((a) => (
                        <li key={a.name}>
                            <article className="archive-row is-plain">
                                <h3>
                                    <a href={a.href ?? `https://github.com/${a.repo}`} target="_blank" rel="noopener noreferrer">
                                        {a.name}
                                    </a>
                                </h3>
                                <p className="archive-line">{a.line}</p>
                                <p className="archive-side break-words">{a.href ? "npm package" : a.repo}</p>
                            </article>
                        </li>
                    ))}
                </ul>
            </section>

            <p className="mt-10">
                <Link href="/system" className="text-link">
                    See recent activity across these repositories
                </Link>
            </p>
        </div>
    );
}
