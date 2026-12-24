import Link from "next/link";
import { RecordsHeader } from "@/components/records/RecordsHeader";
import { RecordsList } from "@/components/records/RecordsList";
import { decisions } from "@/data/records";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: "Decisions",
    description: "The engineering decisions behind my projects and open-source work: the problem, the alternatives, and what happened next.",
    path: "/decisions",
    ownImage: true,
});

export default function DecisionsPage() {
    return (
        <div className="pb-16">
            <div className="page-stack">
                <RecordsHeader title="Decisions">
                    <p>
                        The calls that shaped my projects and open-source work: what I chose, what I turned down and what it cost, including the ones
                        that failed. For measured results, see{" "}
                        <Link
                            href="/investigations"
                            className="text-foreground underline decoration-(--border-hover) underline-offset-4 hover:decoration-(--accent-primary)"
                        >
                            investigations
                        </Link>
                        .
                    </p>
                </RecordsHeader>
                <RecordsList records={decisions} noun="decisions" />
            </div>
        </div>
    );
}
