import Link from "next/link";
import { RecordsHeader } from "@/components/records/RecordsHeader";
import { RecordsList } from "@/components/records/RecordsList";
import { investigations } from "@/data/records";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Investigations",
    description: "Benchmarks, root causes and controlled comparisons from my projects and open-source work, with the numbers and the method.",
    path: "/investigations",
    ownImage: true,
});

export default function InvestigationsPage() {
    return (
        <div className="pb-16">
            <div className="page-stack">
                <RecordsHeader title="Investigations">
                    <p>
                        When something was slow, broken or unclear, I went and checked. Not everything worked out, and those are here too. What I did
                        about them is under{" "}
                        <Link
                            href="/decisions"
                            className="text-foreground underline decoration-(--border-hover) underline-offset-4 hover:decoration-(--accent-primary)"
                        >
                            decisions
                        </Link>
                        .
                    </p>
                </RecordsHeader>
                <RecordsList records={investigations} noun="investigations" />
            </div>
        </div>
    );
}
