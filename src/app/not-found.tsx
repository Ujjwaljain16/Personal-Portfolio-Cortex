import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
    return (
        <main id="main" tabIndex={-1} className="main-panel">
            <h1 className="page-title">This page isn&apos;t here</h1>
            <p className="lead mt-7">The address may be mistyped, or the page may have moved. Here is what does exist.</p>
            <div className="missing hue hue-fuze">
                <span className="band" style={{ "--left": "0%" } as React.CSSProperties}>
                    <span className="band-face">
                        <span className="band-name wide">404</span>
                        <span className="band-what">What remains of this page</span>
                        <span className="band-value">
                            <span className="band-now">0%</span>
                        </span>
                    </span>
                    <span className="band-solid" aria-hidden="true" />
                </span>
            </div>
            <p className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
                <Link href="/" className="button">
                    Go home
                </Link>
                <Link href="/projects" className="text-link">
                    See the work
                </Link>
                <Link href="/ask" className="text-link">
                    Ask my site
                </Link>
            </p>
        </main>
    );
}
