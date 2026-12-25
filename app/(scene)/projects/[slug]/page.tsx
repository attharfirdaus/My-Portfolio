import type { Metadata } from "next";
import { ProjectPage } from "@/components/Project";
import { project, projects } from "@/content/projects";
import { share } from "@/lib/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, name, title, summary } = project((await params).slug);
  return share(slug, title ?? name, summary);
}

export default async function Page({ params }: Props) {
  return <ProjectPage project={project((await params).slug)} />;
}
