import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CabinetPage from "../../components/records/CabinetPage";
import { PROJECTS, getProject } from "../../data/projects";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: project.title, description: project.summary },
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  // An unknown slug goes home, like every other unmatched URL.
  if (!project) redirect("/");

  // The shareable link to one project: the cabinet, with this record already
  // playing. "Back in the cabinet" shelves it and the address becomes /projects.
  return <CabinetPage playing={project.slug} />;
}
