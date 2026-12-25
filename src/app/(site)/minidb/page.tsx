import Link from "next/link";
import { RecordsHeader } from "@/components/records/RecordsHeader";
import { MiniDBPlayground } from "@/components/minidb/MiniDBPlayground";
import { MINIDB_ENGINE } from "@/data/minidbDemo";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "MiniDB, live",
    description:
        "Run SQL against MiniDB, a database a teammate and I built from scratch, in your browser: see the query plan, the B+ tree pages it reads and every buffer-pool hit and miss.",
    path: "/minidb",
});

const link = "text-foreground underline decoration-(--border-hover) underline-offset-4 hover:decoration-(--accent-primary)";

export default function MiniDBPage() {
    return (
        <div className="pb-16">
            <div className="page-stack">
                <RecordsHeader
                    title="MiniDB in your browser"
                    facts={[
                        { label: "Data", value: "5,000 rows", note: "users and orders, made when the page opens" },
                        { label: "Download", value: `${MINIDB_ENGINE.gzipKb} KB`, note: "only on this page" },
                    ]}
                >
                    <p>
                        This is the real{" "}
                        <Link href="/projects/minidb" className={link}>
                            MiniDB
                        </Link>{" "}
                        engine, running in this tab. Run a query and watch the plan it picks, the index pages it reads, and what&apos;s already in
                        memory. The only thing missing is a real disk, so nothing is saved when you leave.
                    </p>
                </RecordsHeader>

                <MiniDBPlayground />

                <section className="space-y-3 text-[14px] leading-relaxed text-(--text-secondary)">
                    <h2 className="text-[17px] font-semibold text-foreground">What it supports</h2>
                    <ul className="list-disc space-y-1.5 pl-5">
                        <li>Create tables and indexes, insert, delete, and select with WHERE, JOIN and LIMIT.</li>
                        <li>Put EXPLAIN in front of a query to see its plan.</li>
                        <li>No UPDATE, ORDER BY, GROUP BY or totals yet. You&apos;ll get an error, not a wrong answer.</li>
                        <li>Start with BEGIN, change something, then ROLLBACK to undo it.</li>
                    </ul>
                </section>
            </div>
        </div>
    );
}
