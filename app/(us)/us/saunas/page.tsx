import { getUsPublicCatalogItems, getUsResearchCatalogItems } from "@/lib/us/catalog-index";
import { isUsResearchPreview } from "@/lib/us/content";
import { createUsPageMetadata } from "@/lib/us/seo";
import { UsCatalog } from "../_components/UsCatalog";

export const metadata = createUsPageMetadata({
  title: "Home saunas: all models",
  description: "Browse home saunas sold in the US by size, seats, indoor or outdoor use and voltage. Traditional, infrared, cabins and kits.",
  path: "/us/saunas/",
  pageClass: "overview",
  hasPublishedContent: getUsPublicCatalogItems().length > 0,
});

export default function UsSaunaCatalogPage() {
  const isResearchPreview = isUsResearchPreview();
  const products = isResearchPreview ? getUsResearchCatalogItems() : getUsPublicCatalogItems();
  return (
    <>
      <section className="page-hero page-shell us-catalog-hero">
        <p className="eyebrow">All saunas</p>
        <h1>Home saunas</h1>
        <p>Saunas sold in the US, with size, seats and voltage. If something is missing, the manufacturer doesn’t state it.</p>
      </section>
      <section className="page-shell us-catalog-section">
        <UsCatalog items={products} />
      </section>
    </>
  );
}
