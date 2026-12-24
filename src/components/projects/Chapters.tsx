"use client";

import { useEffect, useState } from "react";

/** The sections of a case study. The line stays under the header and marks the one being read. */
export function Chapters({ name, sections }: { name: string; sections: { id: string; label: string }[] }) {
    const [at, setAt] = useState<string>();
    useEffect(() => {
        const seen = new IntersectionObserver(
            (entries) => {
                for (const e of entries) if (e.isIntersecting) setAt(e.target.id);
            },
            { rootMargin: "-25% 0px -74% 0px" }
        );
        for (const s of sections) {
            const el = document.getElementById(s.id);
            if (el) seen.observe(el);
        }
        return () => seen.disconnect();
    }, [sections]);

    return (
        <nav aria-label="On this page" className="chapters">
            <p>{name}</p>
            <ul>
                {sections.map((s) => (
                    <li key={s.id}>
                        <a href={`#${s.id}`} aria-current={at === s.id ? "location" : undefined}>
                            {s.label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
