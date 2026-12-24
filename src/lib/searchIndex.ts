import { projects } from "@/data/projects";
import { BLOG_POSTS } from "@/data/blogPosts";
import { mergedPRs, openPRs } from "@/data/openSource";
import { decisions, investigations } from "@/data/records";
import { measurements } from "@/data/work";

/**
 * The slim list the command palette searches. It is built on the server and
 * passed down as a prop, so the palette (mounted on every page) never imports
 * the full record, project or blog-post data into the client bundle.
 */

export type SearchCategory = "Projects" | "Results" | "Writing" | "Decisions" | "Investigations" | "Open source";

export interface SearchEntry {
    id: string;
    label: string;
    sublabel: string;
    category: SearchCategory;
    href: string;
    keywords: string[];
}

export function buildSearchIndex(): SearchEntry[] {
    return [
        ...projects.map((p) => ({
            id: `proj-${p.id}`,
            label: p.name,
            sublabel: p.tagline,
            category: "Projects" as const,
            href: `/projects/${p.id}`,
            keywords: [...p.tech.map((t) => t.toLowerCase()), p.status],
        })),
        ...measurements.map((m) => ({
            id: `res-${m.projectId}`,
            label: `${m.what}: ${m.beforeText} to ${m.afterText}`,
            sublabel: projects.find((p) => p.id === m.projectId)!.name,
            category: "Results" as const,
            href: m.href,
            keywords: ["benchmark", "measurement", "performance"],
        })),
        ...BLOG_POSTS.map((post) => ({
            id: `post-${post.slug}`,
            label: post.title,
            sublabel: post.date,
            category: "Writing" as const,
            href: post.migratedTo ?? `/blogs/${post.slug}`,
            keywords: post.tags.map((t) => t.toLowerCase()),
        })),
        ...decisions.map((d) => ({
            id: `dec-${d.id}`,
            label: d.title,
            sublabel: d.project,
            category: "Decisions" as const,
            href: `/decisions#${d.id}`,
            keywords: [d.project.toLowerCase(), d.status ?? ""],
        })),
        ...investigations.map((e) => ({
            id: `inv-${e.id}`,
            label: e.title,
            sublabel: e.project,
            category: "Investigations" as const,
            href: `/investigations#${e.id}`,
            keywords: [e.project.toLowerCase(), e.verdict ?? ""],
        })),
        ...[...mergedPRs, ...openPRs].map((p) => ({
            id: `pr-${p.url}`,
            label: p.title,
            sublabel: `${p.project} #${p.number}`,
            category: "Open source" as const,
            href: p.url,
            keywords: ["pull request", "pr", "contribution"],
        })),
    ];
}
