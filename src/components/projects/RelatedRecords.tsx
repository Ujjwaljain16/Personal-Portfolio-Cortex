import Link from "next/link";
import { takeaway } from "@/lib/takeaway";
import type { EngineeringRecord } from "@/data/records";

export { takeaway };

/** The decisions and findings that shaped a project, each with its kind and the one-line result. */
export function RelatedRecords({ records }: { records: EngineeringRecord[] }) {
    return (
        <ul className="rows">
            {records.map((r) => (
                <li key={r.id}>
                    <Link href={`/${r.kind}s#${r.id}`}>
                        <span>
                            <span className="row-title">{r.title}</span>
                            <span className="row-detail">{takeaway(r)}</span>
                        </span>
                        <span className="row-side">
                            {r.kind === "decision" ? "Decision" : "Investigation"}
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
