import { ImageResponse } from "next/og";
import { getProject } from "@/data/projects";
import { homeMeasurements, remaining } from "@/data/work";
import { cardText, ogColour, ogFonts } from "@/lib/ogCard";

// Generated at build time (no edge runtime), so the page can stay static.
export const alt = "Ujjwal Jain. Five measured results, each drawn as the share of the original that remains.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
    return new ImageResponse(
        (
            <div style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column", backgroundColor: "#F8F7F3", color: "#181918", fontFamily: "Text" }}>
                <div style={{ display: "flex", padding: "30px 0 0 58px", fontFamily: "Wide", fontSize: 194, letterSpacing: "-0.05em", lineHeight: 1 }}>Ujjwal Jain</div>
                <div style={{ display: "flex", padding: "14px 64px 0", fontSize: 29 }}>I build software end to end, measure how it behaves, and write down what broke.</div>
                <div style={{ display: "flex", flex: 1 }} />
                {homeMeasurements.map((m) => {
                    const { c } = ogColour(m.projectId);
                    return (
                        <div key={m.projectId} style={{ display: "flex", position: "relative", height: 58, backgroundColor: `${c}2B`, alignItems: "center", justifyContent: "space-between", padding: "0 64px 0 700px", fontSize: 26 }}>
                            <div style={{ display: "flex", position: "absolute", left: 0, top: 0, height: 58, width: Math.max(2, remaining(m) * 1200), backgroundColor: c }} />
                            <div style={{ display: "flex" }}>{getProject(m.projectId)!.name}</div>
                            <div style={{ display: "flex" }}>{cardText(m.afterText)}</div>
                        </div>
                    );
                })}
            </div>
        ),
        { ...size, fonts: await ogFonts() }
    );
}
