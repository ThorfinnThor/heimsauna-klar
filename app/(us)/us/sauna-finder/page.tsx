import { createUsPageMetadata } from "@/lib/us/seo";
import {
  getUsPublicConfigurations,
  getUsPublicOffers,
  getUsPublicProducts,
  getUsResearchConfigurations,
  getUsResearchOffers,
  getUsResearchProducts,
  usPublication,
} from "@/lib/us/catalog";
import { isUsResearchPreview } from "@/lib/us/content";
import { projectUsFinderConfigurations, projectUsFinderProducts } from "@/lib/us/finder";
import { UsSaunaFinder } from "../_components/UsSaunaFinder";

export const metadata = createUsPageMetadata({
  title: "Sauna finder",
  description: "Find home saunas that fit your room, your electrical panel and your budget.",
  path: "/us/sauna-finder/",
  pageClass: "tool",
});

export default function UsSaunaFinderPage() {
  const isResearchPreview = isUsResearchPreview();
  const products = projectUsFinderProducts(isResearchPreview ? getUsResearchProducts() : getUsPublicProducts());
  const configurations = projectUsFinderConfigurations(isResearchPreview ? getUsResearchConfigurations() : getUsPublicConfigurations());
  const offers = isResearchPreview ? getUsResearchOffers() : getUsPublicOffers();
  const asOf = process.env.NEXT_PUBLIC_OFFER_POLICY_AS_OF ?? usPublication.updated_at;

  return (
    <>
      <section className="page-hero page-shell us-finder-hero">
        <p className="eyebrow">Find a sauna</p>
        <h1>Sauna finder</h1>
        <p>Tell us how much room and power you have. Leave anything blank that doesn’t matter to you.</p>
      </section>
      <section className="page-shell us-finder-section">
        <UsSaunaFinder products={products} configurations={configurations} offers={offers} asOf={asOf} />
      </section>
    </>
  );
}
