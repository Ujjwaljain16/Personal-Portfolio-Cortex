import github from "./generated/github.json" with { type: "json" };

/**
 * Pull requests to projects I don't own.
 *
 * The list itself is generated: `scripts/sync-github.mjs` reads my pull requests from the GitHub API every day and
 * writes `generated/github.json` (merged, open, and the newest commit date of each repository). Never edit that file.
 *
 * What is written by hand is only `CURATED` below: a better summary (or title) for a pull request, keyed by its URL.
 * Without an entry, a pull request shows its title alone, so a new contribution appears on the site with no work.
 */

export interface MergedPR {
    project: string;
    /** Approximate stars, rounded down (e.g. "75k"). */
    stars: string;
    number: number;
    title: string;
    /** Hand-written, or empty. */
    summary: string;
    merged: string; // YYYY-MM-DD
    url: string;
}

/**
 * Pull requests that are open right now and fresh (not drafts, active within 60 days). They leave this list on
 * their own when they merge, close or go quiet.
 */
export interface OpenPR {
    project: string;
    number: number;
    title: string;
    note: string;
    url: string;
}

/** Hand-written summaries and titles for pull requests worth explaining better than their own description does. */
const CURATED: Record<string, { title?: string; summary: string }> = {
    "https://github.com/apache/superset/pull/48804": {
        summary: "In SQL Lab, selecting your query and pasting the same text over it left the editor blank. Now the query stays.",
    },
    "https://github.com/apache/superset/pull/48639": {
        summary: "When a report failed and its only editor was a group or a role, nobody got the failure email. Now the person who made it and the last person to change it do, if they're still in that group.",
    },
    "https://github.com/apache/superset/pull/48765": {
        summary: "With an SSH tunnel or a Trino login, Superset saved a new database engine on every query and never dropped one, so memory kept growing. Now each connection keeps at most 100.",
    },
    "https://github.com/apache/superset/pull/48373": {
        summary: "On a dataset with its own timezone, \"today\" and \"now\" followed the server's clock. Now its charts follow the dataset's.",
    },
    "https://github.com/apache/superset/pull/47541": {
        summary: "Clicking Stop on a chart left the Trino query running. Now the query gets cancelled too.",
    },
    "https://github.com/apache/superset/pull/46163": {
        summary: "You couldn't delete a user who had created anything, even one dashboard. Now you can: shared work stays, personal leftovers go, and the last admin can't be deleted.",
    },
    "https://github.com/apache/superset/pull/46446": {
        title: "Keep newly added metrics from vanishing after a save",
        summary: "A metric you'd just added could vanish from the editor, and the next save deleted it for real. Now it stays.",
    },
    "https://github.com/apache/superset/pull/44248": {
        title: "Publish Docker images for older releases again",
        summary: "Publishing images for an older release failed, because the workflow expected a build stage that release never had. Now it uses the one it did have.",
    },
    "https://github.com/apache/superset/pull/43985": {
        title: "Keep cached SQL Lab charts separate for people with different access",
        summary: "Charts made straight from a SQL Lab query could share one cached result between people allowed to see different rows. Now they don't.",
    },
    "https://github.com/apache/superset/pull/44142": {
        summary: "Superset kept permissions for features it had dropped. This cleans up 39: 29 move to their replacement and 10 are deleted.",
    },
    "https://github.com/apache/superset/pull/44237": {
        summary: "You can now choose how a dashboard's time filter shows its dates.",
    },
    "https://github.com/apache/superset/pull/43974": {
        title: "Let SQL Server queries name their own database",
        summary: "People were refused for naming the database they were already connected to. Now it works when the connection's settings say which database that is.",
    },
    "https://github.com/apache/superset/pull/38910": {
        title: "Give filter dropdowns their own cache timeout",
        summary: "Dropdowns could show old values for as long as charts stayed cached. Admins can now set a shorter time for them.",
    },
    "https://github.com/apache/superset/pull/37978": {
        title: "Restore arrow key navigation in modal inputs opened from a dropdown",
        summary: "In dialogs opened from a dashboard's menu, the arrow, Home and End keys didn't move the text cursor. Now they do.",
    },
    "https://github.com/apache/superset/pull/38229": {
        summary: "If Superset couldn't reach its own database at startup, the warning printed the password. Now it's masked.",
    },
    "https://github.com/apache/superset/pull/37982": {
        title: "Always use the current SECRET_KEY",
        summary: "Superset could keep using an old key after it changed. This fixed one of two bugs that broke key rotation.",
    },
    "https://github.com/metacoglabs/hypergraph/pull/106": {
        summary: "A retried write could be told \"already done\" before the first try was safely saved. Now the retry waits.",
    },
    "https://github.com/metacoglabs/hypergraph/pull/92": {
        title: "Recover correctly after two crashes in a row",
        summary: "A second crash could bring back a write that never finished, or lose one that did. I reported it, then fixed it.",
    },
    "https://github.com/kubernetes-sigs/gateway-api/pull/5401": {
        title: "Stop a test helper from crashing on an empty list",
        summary: "It could crash where it should have reported a failed check. Now it reports it.",
    },
    "https://github.com/kubernetes-sigs/gateway-api/pull/5398": {
        title: "Print the namespace, not a memory address",
        summary: "Test messages showed a memory address where a Gateway's namespace should be.",
    },
    "https://github.com/vitest-dev/vitest/pull/9214": {
        summary: "With no tsconfig, Vitest's type check printed TypeScript's whole help page as the error. Now it tells you what's missing.",
    },
    "https://github.com/vitest-dev/vitest/pull/9213": {
        title: "Respect nested test.only within describe.only",
        summary: "A test marked .only inside a .only group still ran the whole group. Now it runs just that test.",
    },
    "https://github.com/appwrite/appwrite/pull/10925": {
        summary: "Valid MFA recovery codes were always rejected in 1.8.0, because of one lower-cased word. Fixed in 1.9.0.",
    },
};

/** ISO timestamp of the last time the generated data changed. */
export const githubSyncedAt: string = github.syncedAt;

export const mergedPRs: MergedPR[] = github.merged.map((pr) => {
    const curated = CURATED[pr.url];
    return {
        project: pr.project,
        stars: pr.stars,
        number: pr.number,
        title: curated?.title ?? pr.title,
        summary: curated?.summary ?? "",
        merged: pr.merged,
        url: pr.url,
    };
});

export const openPRs: OpenPR[] = github.open.map((pr) => ({
    project: pr.project,
    number: pr.number,
    title: pr.title,
    note: pr.note,
    url: pr.url,
}));

/** Hand-written entries whose pull request is no longer in the generated list (reverted, or the repository changed). */
export const orphanedCurated: string[] = Object.keys(CURATED).filter((url) => !github.merged.some((pr) => pr.url === url));

/** Date (YYYY-MM-DD) of the newest commit on a portfolio repository's default branch, or undefined for a private or unknown one. */
export function lastCommitDate(repo: string): string | undefined {
    return (github.repos as Record<string, { committed: string }>)[repo]?.committed;
}

/** The branch that date was read from, when it is not the default branch (a project whose released version sits on `main`). */
export function lastCommitBranch(repo: string): string | undefined {
    return (github.repos as Record<string, { branch?: string }>)[repo]?.branch;
}

export function countByProject(): { project: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const pr of mergedPRs) counts.set(pr.project, (counts.get(pr.project) ?? 0) + 1);
    return [...counts.entries()].map(([project, count]) => ({ project, count }));
}
