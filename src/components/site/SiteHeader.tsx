"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/site/icons";
import { Mark } from "@/components/site/Mark";
import { PaletteButton } from "@/components/layout/CommandPalette";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { MAIN_NAV, RECORD_NAV, isActivePath } from "@/components/layout/nav";

/** Home sections whose menu link leads to a page of its own. */
const SECTION_PAGE: Record<string, string> = { projects: "/projects", writing: "/blogs" };

/** On the home page, the menu link of the section being read. */
function useSection(home: boolean) {
    const [section, setSection] = useState<string>();
    useEffect(() => {
        if (!home) return;
        const seen = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    const href = SECTION_PAGE[e.target.id] ?? MAIN_NAV.find((n) => n.href.endsWith(`#${e.target.id}`))?.href;
                    if (e.isIntersecting) setSection(href);
                    else setSection((s) => (s === href ? undefined : s));
                }
            },
            { rootMargin: "-45% 0px -54% 0px" }
        );
        for (const id of ["projects", "open-source", "writing", "about", "contact"]) {
            const el = document.getElementById(id);
            if (el) seen.observe(el);
        }
        return () => seen.disconnect();
    }, [home]);
    return home ? section : undefined;
}

export function SiteHeader() {
    const pathname = usePathname();
    const menu = useRef<HTMLDialogElement>(null);
    const home = pathname === "/";
    const section = useSection(home);
    const current = (href: string) =>
        !href.includes("#") && isActivePath(pathname, href) ? ("page" as const) : section === href ? ("location" as const) : undefined;
    const close = () => menu.current?.close();

    return (
        <header className="site-header" data-home={home || undefined}>
            <Link href="/" className="site-mark" aria-label="Ujjwal Jain, home">
                <Mark className="h-6 w-6" />
                <span>Ujjwal Jain</span>
            </Link>
            <nav aria-label="Primary" className="site-nav">
                {MAIN_NAV.map((n) => (
                    <Link key={n.href} href={n.href} aria-current={current(n.href)}>
                        {n.label}
                    </Link>
                ))}
            </nav>
            <div className="site-tools">
                {/* Not prefetched: the chat code is larger than all the other scripts of a page together. */}
                <Link href="/ask" prefetch={false} aria-current={current("/ask")} className="site-ask">
                    Ask my site
                </Link>
                <PaletteButton />
                <ThemeToggle />
                <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" className="button site-resume">
                    Resume
                </a>
                <button type="button" className="icon-button site-menu-button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
                    <MenuIcon />
                </button>
            </div>

            {/* A native modal dialog: focus stays inside, Escape closes it, and focus goes back to the button. */}
            <dialog ref={menu} className="site-menu" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}>
                <div className="site-menu-inner">
                    <div className="site-menu-top">
                        <Mark className="h-6 w-6" />
                        <button type="button" className="icon-button" aria-label="Close menu" onClick={close}>
                            <CloseIcon />
                        </button>
                    </div>
                    <nav aria-label="Menu">
                        <ul className="site-menu-main">
                            {[...MAIN_NAV, { href: "/ask", label: "Ask my site" }].map((n) => (
                                <li key={n.href}>
                                    <Link href={n.href} onClick={close} aria-current={current(n.href)}>
                                        {n.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div>
                            <p className="site-menu-label">The engineering record</p>
                            <ul className="site-menu-more">
                                {RECORD_NAV.map((n) => (
                                    <li key={n.href}>
                                        <Link href={n.href} onClick={close} aria-current={current(n.href)}>
                                            {n.label}
                                        </Link>
                                    </li>
                                ))}
                                <li>
                                    <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">
                                        Resume
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </nav>
                </div>
            </dialog>
        </header>
    );
}
