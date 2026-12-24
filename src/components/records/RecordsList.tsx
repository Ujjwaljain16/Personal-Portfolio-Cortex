import { RecordCard } from "@/components/records/RecordCard";
import { RecordsBrowser } from "@/components/records/RecordsBrowser";
import { toListItem } from "@/components/records/toListItem";
import type { EngineeringRecord } from "@/data/records";
import { orderRecords } from "@/lib/recordsOrder";

/** The strongest records in the open, and every other one, with filters, folded behind one line. */
export function RecordsList({ records, noun }: { records: EngineeringRecord[]; noun: string }) {
    const ordered = orderRecords(records);
    const best = ordered.filter((r) => r.featured);
    const rest = ordered.filter((r) => !r.featured);
    return (
        <>
            <ol className="record-list">
                {best.map((r) => (
                    <li key={r.id}>
                        <RecordCard record={r} />
                    </li>
                ))}
            </ol>
            <details className="fold">
                <summary>
                    The other {rest.length} {noun}
                </summary>
                <RecordsBrowser records={rest.map((r) => toListItem(r, <RecordCard record={r} />))} />
            </details>
        </>
    );
}
