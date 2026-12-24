import Link from "next/link";
import { Band } from "@/components/work/Band";
import { BandControls } from "@/components/work/BandControls";
import { Contributions } from "@/components/work/Contributions";
import { ProjectExhibit } from "@/components/work/Exhibits";
import { Flow } from "@/components/work/Flow";
import { Miss } from "@/components/work/Miss";
import { StopFigure } from "@/components/work/StopStory";
import { Masthead } from "@/components/site/Masthead";
import { EMAIL } from "@/components/layout/nav";
import { aboutMe } from "@/data/about";
import { diagrams } from "@/data/diagrams";
import { mergedPRs, openPRs } from "@/data/openSource";
import { ossLogo } from "@/data/ossLogos";
import { playbook } from "@/data/playbook";
import { profile } from "@/data/profile";
import { getProject, projects } from "@/data/projects";
import { decisions, getRecord, investigations, type EngineeringRecord } from "@/data/records";
import { hue, homeMeasurements, previews, reduction, revisions } from "@/data/work";
import { jsonLd, personJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { getWritingItems, type WritingItem } from "@/lib/writing";

// The latest posts come from the same list as /blogs (native posts and the Medium feed), so this page
// refreshes on the same schedule.
export const revalidate = 3600;

/** Records worth opening first, across different projects. */
const FOUND = ["load-test-redis-pool-mass-logout", "typeaheadx-one-redis-node-down-took-the-api-down", "campusslot-rolling-updates-dropped-requests"];
const DECIDED = ["campusslot-booking-rule-in-three-layers", "warrant-gate-verdict-capability", "sse-evidence-apart-from-deduction"];

/** The contribution told in full, and the post about the question behind it. */
const STORY_PR = "https://github.com/apache/superset/pull/47541";
const STORY_POST = "The Stop Button Is a Distributed Systems Problem";
/** The post shown large. The newest one is used if it ever disappears. */
const FEATURED_POST = "Why PostgreSQL Ignored My GiST Index Until I Rewrote the Overlap Query";

/** Every repository with its pull requests, merged first, most contributions first. */
function contributions() {
    const names = [...new Set([...mergedPRs, ...openPRs].map((p) => p.project))];
    return names
        .map((name) => {
            const merged = mergedPRs.filter((p) => p.project === name).map((p) => ({ url: p.url, number: p.number, title: p.title, text: p.summary, merged: p.merged }));
            const open = openPRs.filter((p) => p.project === name).map((p) => ({ url: p.url, number: p.number, title: p.title, text: p.note }));
            const prs = [...merged, ...open];
            return { name, logo: ossLogo(prs[0].url), prs, merged: merged.length };
        })
        .sort((a, b) => b.merged - a.merged || b.prs.length - a.prs.length)
        .map(({ name, logo, prs }) => ({ name, logo, prs }));
}

function Work() {
    return (
        <section id="projects" aria-label="Selected work" className="bands">
            <div className="bands-key split">
                <h2 className="split-label">Selected work</h2>
                <div className="split-body">
                    <p>Full bar: before. Solid part: after.</p>
                    <BandControls />
                </div>
            </div>
            {homeMeasurements.map((m, i) => {
                const project = getProject(m.projectId)!;
                const copy = previews[m.projectId];
                return (
                    <details key={m.projectId} id={m.projectId} className={`work-item ${hue(m.projectId)}`}>
                        <summary>
                            <Band name={project.name} m={m} index={i} morph />
                            <span className="plus" aria-hidden="true" />
                        </summary>
                        <div className="preview">
                            <div className="split">
                                <p className="split-label preview-cut">{reduction(m)}</p>
                                <div className="split-body">
                                    <p className="preview-pitch">{copy.pitch}</p>
                                    <p className="preview-decision">{copy.decision}</p>
                                </div>
                            </div>
                            <ProjectExhibit projectId={m.projectId} />
                            <div className="preview-foot">
                                <div className="preview-links">
                                    <Link href={`/projects/${m.projectId}`} className="button">
                                        Read the case study
                                    </Link>
                                    {project.links.slice(0, 2).map((l) => (
                                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-link">
                                            {l.label}
                                        </a>
                                    ))}
                                </div>
                                <div>
                                    <h3>How it was measured</h3>
                                    <p>{m.context}</p>
                                </div>
                                <div>
                                    <h3>Still open</h3>
                                    <p>{copy.limit}</p>
                                </div>
                            </div>
                            <details className="fold">
                                <summary>How {project.name} works, step by step</summary>
                                <Flow steps={diagrams[m.projectId].steps} follow={copy.follow} />
                            </details>
                        </div>
                    </details>
                );
            })}
            <div className="bands-end split">
                <Link href="/projects" className="text-link split-label">
                    See all {projects.length} projects
                </Link>
                <p className="split-body note">
                    CampusSync&apos;s bar is so short I had to widen it to make it visible.
                </p>
            </div>
        </section>
    );
}

function OpenSource({ posts }: { posts: WritingItem[] }) {
    const story = mergedPRs.find((p) => p.url === STORY_PR);
    const post = posts.find((p) => p.title === STORY_POST);
    return (
        <section id="open-source" aria-labelledby="open-source-heading" className="oss">
            <div className="oss-head">
                <p className="oss-number" aria-hidden="true">
                    {mergedPRs.length}
                </p>
                <div>
                    <h2 id="open-source-heading" className="oss-title">
                        <span className="sr-only">{mergedPRs.length} </span>
                        pull requests merged into projects I don&apos;t own.
                    </h2>
                    <p className="lead">
                        Mostly bug fixes with tests, in codebases I had to learn first. Maintainers reviewed and merged each one. Outlined bars are still in review.
                    </p>
                </div>
            </div>
            <Contributions repos={contributions()} />
            {story && (
                <article className="story">
                    <div className="story-text">
                        <h3>The Stop button that didn&apos;t stop</h3>
                        <p>
                            In Apache Superset, clicking Stop ended the chart but left the Trino query running. Superset couldn&apos;t cancel it, because it only
                            learned the query&apos;s ID after it had started waiting for the results.
                        </p>
                        <p>
                            My change registers the ID the moment Trino&apos;s driver receives it, so Stop can reach the query. It isn&apos;t perfect: if you click Stop too late, some work can still run.
                        </p>
                        <p className="story-links">
                            <a href={story.url} target="_blank" rel="noopener noreferrer" className="text-link">
                                Pull request #{story.number}, merged {formatDate(story.merged)}
                            </a>
                            {post && (
                                <a href={post.href} target="_blank" rel="noopener noreferrer" className="text-link">
                                    What I learned from it
                                </a>
                            )}
                        </p>
                    </div>
                    <StopFigure />
                </article>
            )}
        </section>
    );
}

const outward = (p: WritingItem) => (p.external ? { target: "_blank", rel: "noopener noreferrer" } : {});

function Writing({ posts }: { posts: WritingItem[] }) {
    const lead = posts.find((p) => p.title === FEATURED_POST) ?? posts.find((p) => p.title !== STORY_POST) ?? posts[0];
    const rest = posts.filter((p) => p !== lead);
    return (
        <section id="writing" aria-labelledby="writing-heading" className="writing">
            <h2 id="writing-heading" className="writing-label">
                Writing
            </h2>
            <a href={lead.href} {...outward(lead)} className="feature">
                <span className="feature-title">{lead.title}</span>
                <span className="feature-foot split">
                    <span className="split-label">
                        {lead.date}
                        <br />
                        {lead.readTime}
                        {lead.external && ", on Medium"}
                    </span>
                    <span className="split-body lead">{lead.excerpt}</span>
                </span>
            </a>
            <ul className="more-posts">
                {rest.slice(0, 3).map((p) => (
                    <li key={p.href}>
                        <a href={p.href} {...outward(p)}>
                            <span>{p.title}</span>
                            <small>
                                {p.date}, {p.readTime}
                            </small>
                        </a>
                    </li>
                ))}
            </ul>
            <Link href="/blogs" className="text-link mt-8">
                All writing
            </Link>
        </section>
    );
}

function Record() {
    const column = (title: string, about: string, ids: string[], href: string, all: string) => {
        const rows = ids.map(getRecord).filter((r): r is EngineeringRecord => r !== undefined);
        return (
            <div>
                <h3>{title}</h3>
                <p>{about}</p>
                <ul>
                    {rows.map((r) => (
                        <li key={r.id} className={hue(r.projectId ?? "")}>
                            <Link href={`/${r.kind}s#${r.id}`}>
                                <span>{r.title}</span>
                                <small>
                                    {r.project}, {formatDate(r.date)}
                                </small>
                            </Link>
                        </li>
                    ))}
                </ul>
                <Link href={href} className="text-link">
                    {all}
                </Link>
            </div>
        );
    };
    return (
        <section aria-labelledby="record-heading" className="findings">
            <h2 id="record-heading">Bugs and trade-offs</h2>
            <div className="findings-columns">
                {column("What I found", "Things that broke, and how I tracked them down.", FOUND, "/investigations", `All ${investigations.length} investigations`)}
                {column("What I decided", "What I picked, what I didn't, and what it cost me.", DECIDED, "/decisions", `All ${decisions.length} decisions`)}
            </div>
        </section>
    );
}

function About() {
    const focus = aboutMe.find((a) => a.category === "Current focus");
    const [first, ...rest] = aboutMe.filter((a) => a !== focus && a.category !== "How I explore ideas");
    return (
        <section id="about" aria-labelledby="about-heading" className="about">
            <h2 id="about-heading" className="sr-only">
                About
            </h2>
            <p className="about-line">{first.text}</p>
            <div className="split about-body">
                <dl className="split-label about-facts">
                    <div>
                        <dt>Studying</dt>
                        <dd>
                            {profile.degree}, {profile.school}, {profile.years}. CGPA {profile.cgpa}. On campus at {profile.campus}.
                        </dd>
                    </div>
                    <div>
                        <dt>AI help</dt>
                        <dd>{profile.aiUse}</dd>
                    </div>
                    {focus && (
                        <div>
                            <dt>Right now</dt>
                            <dd>{focus.text}</dd>
                        </div>
                    )}
                    <div>
                        <dt>Based in</dt>
                        <dd>{profile.location}</dd>
                    </div>
                </dl>
                <div className="split-body">
                    {rest.map((a) => (
                        <p key={a.category} className="lead">
                            {a.text}
                        </p>
                    ))}
                    <p className="lead">When a number surprises me, I want to know why before I trust it. Sometimes I&apos;m the one who was wrong:</p>
                    <ul className="revisions">
                        {revisions.map((r) => (
                            <li key={r.href}>
                                <p className="thought">{r.thought}</p>
                                <p className="found">{r.found}</p>
                                <Link href={r.href} className="text-link">
                                    {r.project}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="principles">
                <h3>How I work</h3>
                <ul>
                    {playbook.slice(0, 4).map((p) => {
                        const r = getRecord(p.recordIds[0])!;
                        return (
                            <li key={p.title}>
                                <h4>{p.title}</h4>
                                <p>{p.detail}</p>
                                <Link href={`/${r.kind}s#${r.id}`} className="text-link">
                                    When it mattered: {r.project}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}

export default async function HomePage() {
    const posts = await getWritingItems();
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(personJsonLd()) }} />
            <main id="main" tabIndex={-1}>
                <div className="hero-top">
                    <Masthead />
                    <div className="hero-intro split">
                        <p className="split-label">
                            {profile.degree}, {profile.school}
                            <br />
                            {profile.campus}
                            <br />
                            {profile.years}
                        </p>
                        <div className="split-body">
                            <p className="hero-line">
                                I build software end to end, measure how it behaves, and write down what broke.
                            </p>
                            <p className="hero-oss">
                                <a href="#open-source" className="text-link">
                                    {mergedPRs.length} pull requests merged
                                </a>{" "}
                                into Apache Superset, Kubernetes Gateway API, Vitest and others.
                            </p>
                            <p className="hero-ask">
                                <span>
                                    <b>Looking for SDE internships</b> in full-stack, backend, AI, and forward-deployed engineering roles.
                                </span>
                                <a href={`mailto:${EMAIL}`} className="text-link">
                                    Email me
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
                <Work />
                <Miss />
                <OpenSource posts={posts} />
                <Writing posts={posts} />
                <Record />
                <About />
            </main>
        </>
    );
}
