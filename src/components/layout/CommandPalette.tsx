"use client";

import { useState, useEffect, useRef, useCallback, useMemo, useId } from "react";
import { useRouter } from "next/navigation";
import { ArrowIcon, SearchIcon } from "@/components/site/icons";
import type { SearchEntry } from "@/lib/searchIndex";

export const PALETTE_EVENT = "cortex:palette";

interface CommandItem {
    id: string;
    label: string;
    sublabel?: string;
    category: string;
    action: () => void;
    keywords?: string[];
}

/**
 * Site search / command palette (Ctrl or Cmd + K, or the visible Search
 * button). Semantics: a modal dialog containing a combobox input that controls
 * a listbox; the active option is exposed through aria-activedescendant, focus
 * stays in the input, Escape closes, and focus returns to whatever opened it.
 */

export function CommandPalette({ entries }: { entries: SearchEntry[] }) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const router = useRouter();
    const listId = useId();
    const openRef = useRef(false);

    const close = useCallback(() => {
        setOpen(false);
        // Return focus to the control that opened the palette.
        const opener = openerRef.current;
        openerRef.current = null;
        setTimeout(() => opener?.focus(), 0);
    }, []);

    const show = useCallback(() => {
        openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setQuery("");
        setSelectedIndex(0);
        setOpen(true);
    }, []);

    const commands = useMemo<CommandItem[]>(() => {
        const go = (href: string) => () => {
            if (/^https?:\/\//.test(href)) window.open(href, "_blank", "noopener");
            else router.push(href);
        };

        const nav: CommandItem[] = [
            { id: "nav-home", label: "Home", category: "Pages", action: go("/"), keywords: ["landing", "about"] },
            { id: "nav-projects", label: "Work", category: "Pages", action: go("/projects"), keywords: ["work", "portfolio", "projects"] },
            { id: "nav-system", label: "System", category: "Pages", action: go("/system"), keywords: ["github", "activity", "status"] },
            { id: "nav-decisions", label: "Decisions", category: "Pages", action: go("/decisions"), keywords: ["adr", "architecture", "tradeoff"] },
            { id: "nav-investigations", label: "Investigations", category: "Pages", action: go("/investigations"), keywords: ["experiments", "benchmark", "root cause"] },
            { id: "nav-deployments", label: "Deployments", category: "Pages", action: go("/deployments"), keywords: ["deploy", "release", "live"] },
            { id: "nav-blogs", label: "Writing", category: "Pages", action: go("/blogs"), keywords: ["blog", "articles", "posts"] },
            { id: "nav-ask", label: "Ask my site", category: "Pages", action: go("/ask"), keywords: ["chat", "ai", "question"] },
        ];

        const contentCmds: CommandItem[] = entries.map((e) => ({
            id: e.id,
            label: e.label,
            sublabel: e.sublabel,
            category: e.category,
            action: go(e.href),
            keywords: e.keywords,
        }));

        const actions: CommandItem[] = [
            { id: "act-resume", label: "Open resume (PDF)", category: "Actions", action: () => window.open("/resume.pdf", "_blank", "noopener"), keywords: ["cv", "pdf"] },
            { id: "act-github", label: "Open GitHub profile", category: "Actions", action: () => window.open("https://github.com/Ujjwaljain16", "_blank", "noopener"), keywords: ["code", "repo"] },
        ];

        return [...nav, ...contentCmds, ...actions];
    }, [router, entries]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return commands.filter((c) => c.category === "Pages" || c.category === "Projects" || c.category === "Actions");
        // A few from every category, so one long list never hides the others.
        const taken: Record<string, number> = {};
        return commands.filter((cmd) => {
            const hit =
                cmd.label.toLowerCase().includes(q) ||
                cmd.sublabel?.toLowerCase().includes(q) ||
                cmd.category.toLowerCase().includes(q) ||
                cmd.keywords?.some((k) => k.includes(q));
            return hit && (taken[cmd.category] = (taken[cmd.category] ?? 0) + 1) <= 6;
        });
    }, [query, commands]);

    const grouped = useMemo(() => {
        const groups: { category: string; items: { cmd: CommandItem; index: number }[] }[] = [];
        filtered.forEach((cmd, index) => {
            let g = groups.find((x) => x.category === cmd.category);
            if (!g) {
                g = { category: cmd.category, items: [] };
                groups.push(g);
            }
            g.items.push({ cmd, index });
        });
        return groups;
    }, [filtered]);

    // Open with Ctrl/Cmd+K or the custom event fired by the visible Search buttons.
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                if (openRef.current) close();
                else show();
            }
        }
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener(PALETTE_EVENT, show);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener(PALETTE_EVENT, show);
        };
    }, [show, close]);

    useEffect(() => {
        openRef.current = open;
    }, [open]);

    useEffect(() => {
        if (open) inputRef.current?.focus();
    }, [open]);

    const execute = useCallback(
        (cmd: CommandItem) => {
            setOpen(false);
            openerRef.current = null;
            cmd.action();
        },
        []
    );

    const activeId = filtered[selectedIndex] ? `${listId}-opt-${filtered[selectedIndex].id}` : undefined;

    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIndex((prev) => Math.max(prev - 1, 0));
            } else if (e.key === "Home") {
                e.preventDefault();
                setSelectedIndex(0);
            } else if (e.key === "End") {
                e.preventDefault();
                setSelectedIndex(Math.max(filtered.length - 1, 0));
            } else if (e.key === "Enter") {
                e.preventDefault();
                if (filtered[selectedIndex]) execute(filtered[selectedIndex]);
            } else if (e.key === "Escape") {
                e.preventDefault();
                close();
            } else if (e.key === "Tab") {
                // The input is the only focus stop inside the modal; keep focus there.
                e.preventDefault();
            }
        },
        [filtered, selectedIndex, execute, close]
    );

    // Keep the active option in view.
    useEffect(() => {
        if (!open || !activeId) return;
        document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    }, [open, activeId]);

    return (
        <>
            {open && (
                <>
                    <div className="search-veil fade-in" onClick={close} aria-hidden="true" />
                    <div role="dialog" aria-modal="true" aria-label="Search the site" className="search">
                        <div className="search-field">
                            <SearchIcon className="h-6 w-6" />
                            <input
                                ref={inputRef}
                                type="text"
                                role="combobox"
                                aria-expanded="true"
                                aria-controls={listId}
                                aria-activedescendant={activeId}
                                aria-autocomplete="list"
                                aria-label="Search the site"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setSelectedIndex(0);
                                }}
                                onKeyDown={handleKeyDown}
                                placeholder="Search everything here"
                                autoComplete="off"
                                spellCheck={false}
                            />
                            <button type="button" className="search-close" tabIndex={-1} onClick={close}>
                                Esc<span className="sr-only">, close search</span>
                            </button>
                        </div>

                        <div id={listId} role="listbox" aria-label="Results" ref={listRef} className="search-results">
                            {filtered.length === 0 ? (
                                <p className="search-empty">
                                    Nothing here matches &ldquo;{query.trim()}&rdquo;. Try a project, a technology like Postgres, or a word like cache.
                                </p>
                            ) : (
                                grouped.map((group) => (
                                    <div key={group.category} role="group" aria-labelledby={`${listId}-g-${group.category.replace(" ", "-")}`} className="search-group">
                                        <p id={`${listId}-g-${group.category.replace(" ", "-")}`}>{group.category}</p>
                                        <div>
                                            {group.items.map(({ cmd, index }) => (
                                                <div
                                                    key={cmd.id}
                                                    id={`${listId}-opt-${cmd.id}`}
                                                    role="option"
                                                    aria-selected={index === selectedIndex}
                                                    onClick={() => execute(cmd)}
                                                    onMouseMove={() => setSelectedIndex(index)}
                                                    className="search-option"
                                                >
                                                    <span>
                                                        <b>{cmd.label}</b>
                                                        {cmd.sublabel && <small>{cmd.sublabel}</small>}
                                                    </span>
                                                    <ArrowIcon className="h-4 w-4" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <p role="status" aria-live="polite" className="sr-only">
                            {filtered.length === 0 ? "No results" : `${filtered.length} result${filtered.length === 1 ? "" : "s"}`}
                        </p>
                        <p className="search-help">
                            <kbd>↑</kbd> <kbd>↓</kbd> to move, <kbd>Enter</kbd> to open, <kbd>Ctrl</kbd> or <kbd>⌘</kbd> <kbd>K</kbd> from any page
                        </p>
                    </div>
                </>
            )}
        </>
    );
}

/** Visible trigger for the search (also reachable with Ctrl/Cmd+K). */
export function PaletteButton() {
    return (
        <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(PALETTE_EVENT))}
            aria-haspopup="dialog"
            aria-label="Search the site"
            title="Search (Ctrl K)"
            className="icon-button needs-js"
        >
            <SearchIcon />
        </button>
    );
}
