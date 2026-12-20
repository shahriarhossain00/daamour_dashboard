import { notFound } from "next/navigation";
import SectionEditor from "@/components/dashboard/SectionEditor";
import ProductManager from "@/components/dashboard/ProductManager";
import FamilyManager from "@/components/dashboard/FamilyManager";
import IngredientManager from "@/components/dashboard/IngredientManager";
import LetsTalkManager from "@/components/dashboard/LetsTalkManager";
import { dashboardSections, findSection } from "@/data/dashboardSections";

const managers = {
  products: ProductManager,
  families: FamilyManager,
  ingredients: IngredientManager,
  letsTalk: LetsTalkManager,
};

export function generateStaticParams() {
  return dashboardSections.map((section) => ({ section: section.slug }));
}

export async function generateMetadata({ params }) {
  const { section: slug } = await params;
  const section = findSection(slug);
  return { title: section ? section.title + " | Dashboard" : "Dashboard" };
}

export default async function DashboardSectionPage({ params }) {
  const { section: slug } = await params;
  const section = findSection(slug);

  if (!section) notFound();

  const Manager = section.manager ? managers[section.manager] : null;
  if (Manager) return <Manager key={section.slug} section={section} />;

  return <SectionEditor key={section.slug} section={section} />;
}
