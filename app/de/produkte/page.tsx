import Link from "next/link";
import { Breadcrumbs } from "@/app/_components/Blocks";
import { ProductCatalog } from "@/app/_components/ProductCatalog";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { collections, getCollectionPath, getCollectionProducts } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";
import { getCatalogStats, products } from "@/lib/products";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";

const title = "Alle Saunen und Infrarotkabinen";
const description = "Über 500 Saunen und Infrarotkabinen durchsuchen: nach Größe, Personenzahl, Stromanschluss und Preis filtern und Händler vergleichen.";
const featuredIds = ["mini-sauna", "1-person-sauna", "2-personen-sauna", "finnish-two-person", "infrared-one-person", "infrared-two-person", "kleine-gartensauna", "fasssauna", "sauna-bis-2500-euro", "outdoor-under-5000", "voltage-400", "finnische-sauna"];
const featured = featuredIds.flatMap((id) => collections.find((collection) => collection.id === id) ?? []);

export const metadata = createPageMetadata({ title, description, path: "/de/produkte/" });

export default function ProductsPage() {
  const { total, categoryCounts } = getCatalogStats(products);
  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title, description, path: "/de/produkte/" })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Produkte", path: "/de/produkte/" }])} />
      <SiteHeader />
      <section className="page-hero page-shell">
        <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Produkte" }]} />
        <p className="eyebrow">Alle Modelle</p>
        <h1>Saunen und{" "}<span>Infrarotkabinen.</span></h1>
        <p>{total} Modelle: {categoryCounts.indoor} Innensaunen, {categoryCounts.outdoor} Gartensaunen, {categoryCounts.infrared} Infrarotkabinen und {categoryCounts.mobile} Saunazelte. Unten kannst du filtern und sortieren.</p>
      </section>

      <section className="collection-index page-shell" aria-labelledby="collection-index-title">
        <div className="collection-index-head">
          <div><p className="eyebrow">Vorsortiert</p><h2 id="collection-index-title">Lieber eine fertige Liste?</h2></div>
          <p>Hier ist schon nach Größe, Personenzahl oder Preis gefiltert.</p>
        </div>
        <div className="collection-index-grid">
          {featured.map((collection) => (
            <Link href={getCollectionPath(collection)} key={collection.id}>
              <small>Vergleich</small>
              <strong>{collection.title}</strong>
              <span>{getCollectionProducts(collection).length} Modelle ↗</span>
            </Link>
          ))}
        </div>
        <div className="collection-index-actions">
          <Link className="button button-primary" href="/de/vergleiche/">Alle Vergleiche</Link>
          <a className="text-link" href="#catalog-results">Direkt zu den Saunen ↓</a>
        </div>
      </section>

      <ProductCatalog products={products} />
      <SiteFooter />
    </main>
  );
}
