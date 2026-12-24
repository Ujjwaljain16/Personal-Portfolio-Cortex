import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { markBars } from "@/components/site/Mark";
import { SITE_HOST } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** The site's palette (globals.css), written out because share images are rendered outside the page's CSS. */
const INK = "#181918";
const PAPER = "#F8F7F3";
const COLOUR: Record<string, { c: string; on: string }> = {
    fuze: { c: "#343FC4", on: "#FFFFFF" },
    campussync: { c: "#D9856D", on: INK },
    campusslot: { c: "#D9A52E", on: INK },
    firebreak: { c: "#1D5C70", on: "#FFFFFF" },
    warrant: { c: "#176451", on: "#FFFFFF" },
    "sse-observatory": { c: "#CF819C", on: INK },
    minidb: { c: "#561E33", on: "#FFFFFF" },
    typeaheadx: { c: "#B23A48", on: "#FFFFFF" },
    agentbrake: { c: "#5F6B1F", on: "#FFFFFF" },
    vaulttabs: { c: "#6B3F8F", on: "#FFFFFF" },
    recoveryos: { c: "#6FA06A", on: INK },
    flashflow: { c: "#5590B8", on: INK },
    spentsmart: { c: "#D0713C", on: INK },
    "ecommerce-backend": { c: "#8A5A2B", on: "#FFFFFF" },
};
export const ogColour = (projectId: string) => COLOUR[projectId] ?? { c: INK, on: PAPER };

interface CardInput {
    title: string;
    subtitle?: string;
    /** One measured number with its context, shown large (a project's headline). */
    metric?: { value: string; label: string };
    /** A project id, for its colour. */
    projectId?: string;
    /** Share of the original value left (0 to 1): draws the card's band to scale. */
    left?: number;
}

/**
 * The image renderer fetches missing glyphs from a CDN at build time. A build must not depend on the network, so cards
 * only carry characters the bundled font has: arrows and the rupee sign are spelled out, anything else is dropped.
 */
export function cardText(text: string): string {
    return text
        .replace(/→/g, "to")
        .replace(/₹/g, "INR ")
        .replace(/[^\u0020-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2026]/g, "")
        .replace(/\s{2,}/g, " ")
        .trim();
}

export async function ogFonts() {
    const load = (file: string) => readFile(join(process.cwd(), "src/assets", file));
    const [wide, text] = await Promise.all([load("archivo-expanded.ttf"), load("archivo.ttf")]);
    return [
        { name: "Wide", data: wide, weight: 600 as const },
        { name: "Text", data: text, weight: 500 as const },
    ];
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 3).replace(/\s+\S*$/, "")}...` : text);

/** Titles get smaller as they get longer so they never overflow the card. */
function titleSize(title: string) {
    if (title.length <= 16) return Math.min(200, Math.round(1480 / title.length));
    if (title.length <= 34) return 82;
    if (title.length <= 70) return 62;
    return 48;
}

/** The site's mark, drawn with boxes because the image renderer has no CSS classes. */
function OgMark({ colour }: { colour: string }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", width: 18, marginRight: 14 }}>
            {markBars.map((b) => (
                <div key={b.id} style={{ width: b.width * 2, height: 4, marginTop: 2, backgroundColor: colour }} />
            ))}
        </div>
    );
}

/** The share card used for project, post and record pages: a small poster. Generated at build time. */
export async function renderCard(input: CardInput) {
    const title = cardText(input.title);
    const subtitle = input.subtitle ? clip(cardText(input.subtitle), 130) : undefined;
    const { c, on } = input.projectId ? ogColour(input.projectId) : { c: INK, on: PAPER };
    const metric = input.metric;
    return new ImageResponse(
        (
            <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", backgroundColor: PAPER, color: INK, fontFamily: "Text" }}>
                <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "52px 64px 40px", backgroundColor: c, color: on }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}>
                        <div style={{ display: "flex", alignItems: "center" }}>
                            <OgMark colour={on} />
                            Ujjwal Jain
                        </div>
                        <div style={{ display: "flex" }}>{SITE_HOST}</div>
                    </div>
                    <div style={{ display: "flex", flex: 1, alignItems: "center", fontFamily: "Wide", fontSize: titleSize(title), letterSpacing: "-0.05em", lineHeight: 1.02 }}>
                        {title}
                    </div>
                    {subtitle && <div style={{ display: "flex", fontSize: 29, lineHeight: 1.35, maxWidth: 960 }}>{subtitle}</div>}
                </div>
                {metric && (
                    <div style={{ display: "flex", position: "relative", height: 150, alignItems: "center", padding: "0 64px" }}>
                        {input.left !== undefined && (
                            <div style={{ display: "flex", position: "absolute", left: 0, top: 0, height: 14, width: Math.max(2, input.left * OG_SIZE.width), backgroundColor: c }} />
                        )}
                        <div style={{ display: "flex", flexShrink: 0, fontFamily: "Wide", fontSize: 44, letterSpacing: "-0.04em", marginRight: 40 }}>{cardText(metric.value)}</div>
                        <div style={{ display: "flex", flex: 1, fontSize: 23, lineHeight: 1.35 }}>{clip(cardText(metric.label), 105)}</div>
                    </div>
                )}
            </div>
        ),
        { ...OG_SIZE, fonts: await ogFonts() }
    );
}
