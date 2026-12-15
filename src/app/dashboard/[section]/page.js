import { notFound } from "next/navigation";
import SectionEditor from "@/components/dashboard/SectionEditor";
import { dashboardSections, findSection } from "@/data/dashboardSections";

export function generateStaticParams() {
  return dashboardSections.map((section) => ({ section: section.slug }));
}

export async function generateMetadata({ params }) {
  const { section: slug } = await params;
  const section = findSection(slug);
  return { title: section ? `${section.title} | Dashboard` : "Dashboard" };
}

export default async function DashboardSectionPage({ params }) {
  const { section: slug } = await params;
  const section = findSection(slug);

  if (!section) notFound();

  return <SectionEditor key={section.slug} section={section} />;
}
