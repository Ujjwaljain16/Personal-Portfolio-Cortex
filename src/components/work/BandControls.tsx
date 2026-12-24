"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ReplayIcon } from "@/components/site/icons";

const OPEN_KEY = "open-work";
type View = "before" | "after";

/** Where the page was when a link inside the bands was followed, and whether the visitor has since pressed Back. */
let leftAt = 0;
let cameBack = false;
const onBack = () => {
    cameBack = true;
};

/**
 * Shows the bands as they were or as they are, and plays the opening again. It also keeps the opened rows across a visit to
 * a case study, opens the row named in the address, and keeps a row in place when it is closed from further down.
 */
export function BandControls() {
    const ref = useRef<HTMLDivElement>(null);
    const [view, setView] = useState<View>("after");

    useLayoutEffect(() => {
        const bands = ref.current!.closest<HTMLElement>(".bands")!;
        const items = [...bands.querySelectorAll<HTMLDetailsElement>(".work-item")];
        const store = () => {
            try {
                sessionStorage.setItem(OPEN_KEY, JSON.stringify(items.filter((d) => d.open).map((d) => d.id)));
            } catch {
                /* storage unavailable: rows simply start closed */
            }
        };
        let saved: string[] = [];
        try {
            saved = JSON.parse(sessionStorage.getItem(OPEN_KEY) ?? "[]");
        } catch {
            /* same */
        }
        const wanted = new Set([...saved, location.hash.slice(1)]);
        // Rows open at full height at once here, so the browser can restore the scroll position.
        bands.classList.add("is-restoring");
        for (const d of items) if (wanted.has(d.id)) d.open = true;
        window.removeEventListener("popstate", onBack);
        if (cameBack) {
            cameBack = false;
            requestAnimationFrame(() => window.scrollTo({ top: leftAt, behavior: "instant" }));
        }
        const settled = setTimeout(() => bands.classList.remove("is-restoring"), 400);

        const onToggle = (e: Event) => {
            const d = e.target as HTMLDetailsElement;
            if (!items.includes(d)) return;
            store();
            if (bands.classList.contains("is-restoring")) return;
            history.replaceState(history.state, "", d.open ? `#${d.id}` : location.pathname + location.search);
            if (!d.open && d.getBoundingClientRect().top < 0) d.scrollIntoView();
        };
        const onHash = () => {
            const d = items.find((x) => x.id === location.hash.slice(1));
            if (d) d.open = true;
        };
        const onLeave = (e: MouseEvent) => {
            if (!(e.target as Element).closest("a")) return;
            leftAt = window.scrollY;
            // Without the row's name in the address, the router has no reason to jump to it on the way back.
            history.replaceState(history.state, "", location.pathname + location.search);
            window.addEventListener("popstate", onBack, { once: true });
        };
        bands.addEventListener("click", onLeave);
        bands.addEventListener("toggle", onToggle, true);
        window.addEventListener("hashchange", onHash);
        return () => {
            clearTimeout(settled);
            bands.removeEventListener("click", onLeave);
            bands.removeEventListener("toggle", onToggle, true);
            window.removeEventListener("hashchange", onHash);
        };
    }, []);

    const show = (next: View) => {
        setView(next);
        ref.current!.closest<HTMLElement>(".bands")!.dataset.view = next;
    };
    const replay = () => {
        show("after");
        const root = document.documentElement;
        root.classList.add("bands-seen");
        // Reading a layout value makes the browser drop the finished animation before it starts again.
        root.getBoundingClientRect();
        root.classList.remove("bands-seen");
    };

    return (
        <div ref={ref} className="band-controls needs-js" role="group" aria-label="Compare the measurements">
            <button type="button" aria-pressed={view === "before"} onClick={() => show("before")}>
                Before
            </button>
            <button type="button" aria-pressed={view === "after"} onClick={() => show("after")}>
                After
            </button>
            <button type="button" className="replay" onClick={replay}>
                <ReplayIcon className="h-4 w-4" />
                Replay
            </button>
        </div>
    );
}
