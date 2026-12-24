import { Split } from "@/components/site/Split";
import { getWritingItems } from "@/lib/writing";
import { pageMetadata } from "@/lib/seo";

// The Medium feed is fetched with its own long revalidate window (src/lib/medium.ts); this
// only needs to be at least that often, so the page checks for new posts without a rebuild.
export const revalidate = 3600;

export const metadata = pageMetadata({
    title: "Writing",
    description: "Technical deep dives and post-mortems on Medium: a GiST index Postgres ignored, a Unicode bug, shipping a PWA, and more.",
    path: "/blogs",
});

export default async function BlogsPage() {
    const items = await getWritingItems();
    const onSite = items.filter((i) => !i.external).length;
    const byYear = new Map<string, typeof items>();
    for (const item of items) {
        const year = item.published.slice(0, 4);
        byYear.set(year, [...(byYear.get(year) ?? []), item]);
    }
    const years = [...byYear].sort(([a], [b]) => b.localeCompare(a));

    return (
        <div className="pb-16">
            <div className="page-stack">
                <header className="page-head">
                    <h1 className="page-title">Writing</h1>
                    <p className="on-axis lead">
                        Technical deep dives and post-mortems: what I built, what broke and what I learned.
                        {onSite > 0 ? " Some are written for this site; the rest are on " : " They are published on "}
                        <a
                            href="https://medium.com/@jainujjwal1609"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-foreground underline decoration-(--border-hover) underline-offset-4 hover:decoration-(--accent-primary)"
                        >
                            Medium
                        </a>
                        .
                    </p>
                </header>

                {years.map(([year, posts]) => (
                    <Split key={year} id={`y${year}`} title={year} size="small" aside={`${posts.length} ${posts.length === 1 ? "post" : "posts"}`}>
                        <ul className="rows">
                            {posts.map((item) => (
                                <li key={item.href}>
                                    <a href={item.href} {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                        <span>
                                            <span className="row-title is-large">{item.title}</span>
                                            {item.excerpt && <span className="row-detail">{item.excerpt}</span>}
                                        </span>
                                        <span className="row-side">
                                            <time dateTime={item.published}>{item.date}</time>
                                            <br />
                                            {item.readTime}
                                            {item.external && ", on Medium"}
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </Split>
                ))}
            </div>
        </div>
    );
}
