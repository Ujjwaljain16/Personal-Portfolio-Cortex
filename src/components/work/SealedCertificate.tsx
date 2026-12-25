"use client";

import { useRef, useState, type FormEvent } from "react";
import { Lane } from "@/components/work/Exhibits";
import { sample, seal, type Certificate, type Check } from "@/lib/seal";

/** 256 squares, one per bit of the hash. Squares that differ from `against` stand out. */
function Fingerprint({ bits, against }: { bits?: boolean[]; against?: boolean[] }) {
    return (
        <div className="fingerprint" aria-hidden="true">
            {Array.from({ length: 256 }, (_, i) => (
                <i key={i} className={bits && against && bits[i] !== against[i] ? "is-changed" : bits?.[i] ? "is-one" : undefined} />
            ))}
        </div>
    );
}

type State = { step: "ready" | "checking" | "unavailable" } | { step: "checked"; check: Check };

/** Change a signed certificate and check it. The signature and the check are real; only the certificate is a sample. */
export function SealedCertificate() {
    const [certificate, setCertificate] = useState<Certificate>(sample);
    const [state, setState] = useState<State>({ step: "ready" });
    const checker = useRef<ReturnType<typeof seal> | null>(null);

    const change = (next: Certificate) => {
        setCertificate(next);
        setState({ step: "ready" });
    };

    async function onCheck(e: FormEvent) {
        e.preventDefault();
        setState({ step: "checking" });
        try {
            checker.current ??= seal(sample);
            const check = await (await checker.current)(certificate);
            setState({ step: "checked", check });
        } catch {
            checker.current = null;
            setState({ step: "unavailable" });
        }
    }

    const edited = certificate.name !== sample.name || certificate.title !== sample.title;
    const check = state.step === "checked" ? state.check : undefined;
    const flipped = check ? check.now.filter((bit, i) => bit !== check.signed[i]).length : 0;
    const checking = state.step === "checking";

    let verdict = edited ? "Edited. Will it still pass?" : "Signed. Change something, then check it.";
    if (checking) verdict = "Checking…";
    if (state.step === "unavailable") verdict = "This browser can't run the check on this page.";
    if (check) verdict = check.genuine ? "Genuine" : "Changed after signing";

    return (
        <div className="exhibit sealed needs-js">
            <form onSubmit={onCheck} className="certificate" data-verdict={check ? (check.genuine ? "genuine" : "changed") : undefined}>
                <label>
                    <span>Awarded to</span>
                    <input
                        className="is-name"
                        value={certificate.name}
                        onChange={(e) => change({ ...certificate, name: e.target.value })}
                        disabled={checking}
                        maxLength={40}
                        autoComplete="off"
                        spellCheck={false}
                    />
                </label>
                <label>
                    <span>For completing</span>
                    <input
                        value={certificate.title}
                        onChange={(e) => change({ ...certificate, title: e.target.value })}
                        disabled={checking}
                        maxLength={60}
                        autoComplete="off"
                        spellCheck={false}
                    />
                </label>
                <div className="certificate-foot">
                    <button type="submit" className="button" disabled={checking}>
                        Check it
                    </button>
                    {edited && !checking && (
                        <button type="button" className="text-link" onClick={() => change(sample)}>
                            Put it back
                        </button>
                    )}
                    <p role="status" className="verdict">
                        {verdict}
                    </p>
                </div>
            </form>
            <Lane title="When it was signed." detail="The certificate's fingerprint, as 256 squares.">
                <Fingerprint bits={check?.signed} />
            </Lane>
            <Lane title="Now." detail={check ? "Squares that changed stand out." : "Check it to compare."} value={check ? `${flipped} changed` : undefined}>
                <Fingerprint bits={check?.now} against={check?.signed} />
            </Lane>
            <p className="note on-axis">
                This is a sample certificate. Your browser signs it with a throwaway key and checks it for real; nothing you type is sent anywhere. CampusSync signs on its server with its
                own key, and also checks that the credential hasn&apos;t been revoked.
            </p>
        </div>
    );
}
