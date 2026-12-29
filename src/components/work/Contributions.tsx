"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { formatDate } from "@/lib/utils";

export interface Contribution {
    url: string;
    number: number;
    title: string;
    text: string;
    /** Missing while the pull request is still open. */
    merged?: string;
}
export interface Repo {
    name: string;
    logo?: string;
    prs: Contribution[];
}

const tally = (r: Repo) => {
    const merged = r.prs.filter((p) => p.merged).length;
    return [merged && `${merged} merged`, r.prs.length - merged && `${r.prs.length - merged} open`].filter(Boolean).join(", ");
};

/** Every pull request as one bar, grouped by project. Choosing a bar shows what it was about. */
export function Contributions({ repos, start }: { repos: Repo[]; /** The pull request shown first, by URL. */ start?: string }) {
    const all = repos.flatMap((r) => r.prs.map((p) => ({ ...p, repo: r.name })));
    const [at, setAt] = useState(() => Math.max(0, all.findIndex((p) => p.url === start)));
    const strip = useRef<HTMLDivElement>(null);
    const chosen = all[at];

    // One tab stop for the whole strip; the arrow keys move along it.
    const onKeyDown = (e: KeyboardEvent) => {
        const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: all.length - 1 }[e.key];
        if (next === undefined || !all[next]) return;
        e.preventDefault();
        setAt(next);
        strip.current?.querySelectorAll<HTMLElement>("[role=radio]")[next].focus();
    };

    return (
        <div className="prs">
            <div className="pr-strip needs-js" role="radiogroup" aria-label="Pull requests" ref={strip} onKeyDown={onKeyDown}>
                {repos.map((r, g) => {
                    const first = repos.slice(0, g).reduce((n, x) => n + x.prs.length, 0);
                    return (
                        <div key={r.name} className="pr-group">
                            <div className="pr-bars">
                                {r.prs.map((p, i) => (
                                    <button
                                        key={p.url}
                                        type="button"
                                        role="radio"
                                        aria-checked={at === first + i}
                                        aria-label={`${r.name}: ${p.title}${p.merged ? "" : " (open)"}`}
                                        tabIndex={at === first + i ? 0 : -1}
                                        className={p.merged ? "" : "is-open"}
                                        onClick={() => setAt(first + i)}
                                        onPointerEnter={(e) => e.pointerType === "mouse" && setAt(first + i)}
                                    />
                                ))}
                            </div>
                            <p className="pr-repo">
                                {r.logo && <Image src={r.logo} alt="" width={22} height={22} className="oss-logo" />}
                                <span>
                                    {r.name}
                                    <small>{tally(r)}</small>
                                </span>
                            </p>
                        </div>
                    );
                })}
            </div>
            <div className="pr-panel split needs-js" aria-live="polite">
                <p className="split-label">
                    {chosen.repo} #{chosen.number}
                    <br />
                    {chosen.merged ? `Merged ${formatDate(chosen.merged)}` : "Still open"}
                </p>
                <div className="split-body">
                    <p className="pr-title">{chosen.title}</p>
                    {chosen.text && <p className="pr-text">{chosen.text}</p>}
                    <a href={chosen.url} target="_blank" rel="noopener noreferrer" className="text-link">
                        Read it on GitHub
                    </a>
                </div>
            </div>
            <details className="fold on-axis">
                <summary>All {all.length} as a list</summary>
                <ul className="pr-list">
                    {all.map((p) => (
                        <li key={p.url}>
                            <a href={p.url} target="_blank" rel="noopener noreferrer">
                                {p.title}
                            </a>
                            <p>
                                {p.repo} #{p.number}, {p.merged ? `merged ${formatDate(p.merged)}` : "open"}. {p.text}
                            </p>
                        </li>
                    ))}
                </ul>
            </details>
        </div>
    );
}
