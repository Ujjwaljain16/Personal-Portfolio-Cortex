import { notFound } from "next/navigation";
import { renderCard, OG_SIZE } from "@/lib/ogCard";
import { getProject, projects } from "@/data/projects";
import { archive, leadMeasurement, remaining } from "@/data/work";

export const alt = "Project by Ujjwal Jain";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
    return projects.map((p) => ({ id: p.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = getProject(id);
    if (!project) notFound();
    const m = leadMeasurement(id);
    return renderCard({ title: project.name, subtitle: archive[project.id]?.line ?? project.tagline, metric: project.headline, projectId: id, left: m && remaining(m) });
}
