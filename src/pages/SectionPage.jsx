import { useParams } from "react-router";
import { findSection } from "@/config/sections";
import FamilyManager from "@/features/families/FamilyManager";
import IngredientManager from "@/features/ingredients/IngredientManager";
import LetsTalkManager from "@/features/lets-talk/LetsTalkManager";
import ProductManager from "@/features/products/ProductManager";
import SectionEditor from "@/features/section-editor/SectionEditor";
import usePageTitle from "@/hooks/usePageTitle";
import NotFoundPage from "@/pages/NotFoundPage";

const managers = {
  products: ProductManager,
  families: FamilyManager,
  ingredients: IngredientManager,
  letsTalk: LetsTalkManager,
};

export default function SectionPage() {
  const { section: slug } = useParams();
  const section = findSection(slug);

  usePageTitle(section ? section.title : "");

  if (!section) return <NotFoundPage />;

  const Manager = managers[section.manager] ?? SectionEditor;

  return <Manager key={section.slug} section={section} />;
}
