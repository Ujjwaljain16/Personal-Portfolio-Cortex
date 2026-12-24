import { githubSyncedAt, lastCommitBranch, lastCommitDate, openPRs } from "@/data/openSource";
import { formatDate } from "@/lib/utils";

/**
 * What is happening right now. Keep it short and true: every item names something
 * a visitor can check.
 *
 * Two kinds of item:
 *  - Generated, so they never need editing: open pull requests and the "last commit" date on
 *    repositories. They come from src/data/generated/github.json (`npm run sync:github`, run daily by CI).
 *  - Written by hand: the status words about work that has no public signal. `nowUpdated` is the date those were
 *    last reviewed; change it whenever they are edited.
 */

export interface NowItem {
    /** Where the work stands, e.g. "In review". */
    status: string;
    text: string;
    /** Internal path or absolute URL. Leave out for work with nothing public to link to. */
    href?: string;
    linkLabel?: string;
}

/** When the hand-written items below were last reviewed. */
export const nowUpdated = "2026-12-24";
/** When the generated items (pull requests, merges, last-commit dates) last changed. */
export const nowSyncedAt = githubSyncedAt.slice(0, 10);

/** " Last commit Oct 15, 2026." (with the branch, when it is not the default one) for a repository the sync tracks, else nothing. */
function lastCommit(repo: string): string {
    const date = lastCommitDate(repo);
    const branch = lastCommitBranch(repo);
    return date ? ` Last commit ${formatDate(date)}${branch ? ` on the ${branch} branch` : ""}.` : "";
}

export const nowItems: NowItem[] = [
    {
        status: "Current focus",
        text: "Fixing bugs in Apache Superset.",
        href: "/#open-source",
        linkLabel: "My open-source work",
    },
    {
        status: "Learning",
        text: "System design, both high-level and low-level, and more Go.",
    },
    // Open pull requests come from src/data/openSource.ts so the two lists cannot disagree.
    ...openPRs.map((pr) => ({
        status: /\bApproved\b/.test(pr.note) ? "Approved" : "In review",
        text: `${pr.project} #${pr.number}: ${pr.title}. ${pr.note}`,
        href: pr.url,
        linkLabel: "Pull request",
    })),
    {
        status: "Building",
        text: "Firebreak, which investigates an alert, shows its evidence, and asks before it fixes anything." + lastCommit("Ujjwaljain16/firebreak"),
        href: "/projects/firebreak",
        linkLabel: "Project page",
    },
    {
        status: "Just fixed",
        text: "MiniDB's undo. Aborting a transaction now reverses its changes, and a second crash during recovery doesn't bring them back.",
        href: "/decisions#minidb-aries-lite-no-clrs-lsn-as-wal-offset",
        linkLabel: "What was wrong",
    },
];
