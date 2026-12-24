import type { ReactNode } from "react";

/**
 * The one layout of the site: a title on the left, its content on the right. Every section uses it, so all content
 * starts on the same vertical line, which is also where the bands' second column starts (--rail in site.css).
 */
export function Split({
    id,
    title,
    aside,
    as: Heading = "h2",
    size = "large",
    className = "",
    children,
}: {
    id?: string;
    title: ReactNode;
    /** A short line under the title. */
    aside?: ReactNode;
    as?: "h2" | "h3" | "p";
    size?: "large" | "small";
    className?: string;
    children: ReactNode;
}) {
    return (
        <section id={id} aria-labelledby={id && `${id}-heading`} className={`split is-${size} ${className}`}>
            <div className="split-label">
                <Heading id={id && `${id}-heading`} className="split-title">
                    {title}
                </Heading>
                {aside && <div className="split-aside">{aside}</div>}
            </div>
            <div className="split-body">{children}</div>
        </section>
    );
}
