/**
 * A sample certificate, signed and checked for real with the browser's own crypto. The key is made on the visitor's
 * device and never leaves it.
 */
export interface Certificate {
    name: string;
    title: string;
}

export const sample: Certificate = { name: "Sample Student", title: "Introduction to Databases" };

const RS256 = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

const bytes = (c: Certificate) => new TextEncoder().encode(JSON.stringify([c.name, c.title]));

/** The certificate's SHA-256 hash as 256 ones and zeros. */
async function fingerprint(c: Certificate): Promise<boolean[]> {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes(c)));
    return [...hash].flatMap((byte) => Array.from({ length: 8 }, (_, i) => ((byte >> (7 - i)) & 1) === 1));
}

export interface Check {
    genuine: boolean;
    signed: boolean[];
    now: boolean[];
}

/** Signs `original` once and returns a function that checks any certificate against that signature. */
export async function seal(original: Certificate): Promise<(c: Certificate) => Promise<Check>> {
    const keys = await crypto.subtle.generateKey({ ...RS256, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, false, ["sign", "verify"]);
    const [signature, signed] = await Promise.all([crypto.subtle.sign(RS256, keys.privateKey, bytes(original)), fingerprint(original)]);
    return async (c) => {
        const [genuine, now] = await Promise.all([crypto.subtle.verify(RS256, keys.publicKey, signature, bytes(c)), fingerprint(c)]);
        return { genuine, signed, now };
    };
}
