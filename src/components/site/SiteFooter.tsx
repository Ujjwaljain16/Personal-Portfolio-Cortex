import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyEmail } from "@/components/site/CopyEmail";
import { CONTACT_LINKS, EMAIL, MAIN_NAV, RECORD_NAV } from "@/components/layout/nav";
import { profile } from "@/data/profile";
import { hue, homeMeasurements, remaining } from "@/data/work";

export function SiteFooter() {
    const groups = [
        { title: "Site", links: [...MAIN_NAV.filter((n) => n.href !== "#contact"), { href: "/ask", label: "Ask my site" }] },
        { title: "Engineering record", links: RECORD_NAV },
        { title: "Elsewhere", links: CONTACT_LINKS.filter((l) => l.label !== "Email") },
    ];
    return (
        <footer className="site-footer">
            <section id="contact" aria-labelledby="contact-heading">
                <h2 id="contact-heading" className="footer-title">
                    Hiring an intern? <span>Write to me.</span>
                </h2>
                <div className="footer-write">
                    <a href={`mailto:${EMAIL}`} className="footer-email">
                        {EMAIL}
                    </a>
                    <CopyEmail email={EMAIL} />
                </div>
                <p className="footer-note">
                    I&apos;m in {profile.location}, looking for SDE internships in full-stack, backend, AI, and forward-deployed engineering roles.
                </p>
            </section>
            <nav aria-label="Footer" className="footer-nav split">
                <a href="#top" className="split-label text-link">
                    Back to top
                </a>
                <div className="split-body facts-row">
                    {groups.map((g) => (
                        <div key={g.title}>
                            <h3>{g.title}</h3>
                            <ul>
                                {g.links.map((l) => (
                                    <li key={l.label}>
                                        {/^http|pdf$/.test(l.href) ? (
                                            <a href={l.href} target="_blank" rel="noopener noreferrer">
                                                {l.label}
                                            </a>
                                        ) : (
                                            <Link href={l.href}>{l.label}</Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </nav>
            {/* The five results once more, as the site's signature. */}
            <div className="signature" aria-hidden="true">
                {homeMeasurements.map((m) => (
                    <i key={m.projectId} className={hue(m.projectId)} style={{ "--left": `${remaining(m) * 100}%` } as CSSProperties} />
                ))}
            </div>
        </footer>
    );
}
