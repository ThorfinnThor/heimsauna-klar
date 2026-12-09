import Link from "next/link";
import { Breadcrumbs, LinkCards } from "@/app/_components/Blocks";
import { ProductPicks, ProductRows } from "@/app/_components/ProductRows";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { getFootprintSquareMeters, getLowestPrice } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";
import { products, type Product } from "@/lib/products";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";

const title = "Saunen für 230 Volt im Vergleich";
const description = "Saunen und Infrarotkabinen, die laut Hersteller an 230 Volt laufen: Größe, Leistung, Personenzahl und Preise im Vergleich.";
const path = "/de/vergleiche/230-v-sauna/";

export const metadata = createPageMetadata({ title, description, path });

const price = (product: Product) => getLowestPrice(product) ?? Number.POSITIVE_INFINITY;

export default function PlugInComparisonPage() {
  const models = products
    .filter((product) => product.power.voltage === 230)
    .toSorted((a, b) => getFootprintSquareMeters(a) - getFootprintSquareMeters(b) || a.model.localeCompare(b.model, "de"));
  const infrared = models.filter((product) => product.category === "infrared");
  const withHeater = models.filter((product) => product.sauna.type === "Finnische Sauna").toSorted((a, b) => price(a) - price(b));
  const cheapestInfrared = infrared.toSorted((a, b) => price(a) - price(b))[0];

  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title, description, path })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Vergleiche", path: "/de/vergleiche/" }, { name: title, path }])} />
      <SiteHeader />
      <article>
        <header className="comparison-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Vergleiche", href: "/de/vergleiche/" }, { label: "Saunen für 230 Volt" }]} />
          <p className="eyebrow">Anschluss</p>
          <h1>Saunen für 230 Volt{" "}<span>im Vergleich.</span></h1>
          <p>{models.length} Modelle laufen laut Hersteller an 230 Volt. Die meisten davon sind Infrarotkabinen. Wer eine richtige Sauna mit Ofen will, findet {withHeater.length} finnische Modelle, fast alle klein und mit einem Ofen um 3,6 kW.</p>
        </header>
        <div className="picks-section page-shell">
          <ProductPicks picks={[
            { label: "Günstigste Infrarotkabine", product: cheapestInfrared },
            { label: "Günstigste finnische Sauna", product: withHeater[0] },
            { label: "Am kleinsten", product: models[0] },
          ].filter((pick, index, list) => pick.product && list.findIndex((other) => other.product?.product_id === pick.product.product_id) === index)} />
        </div>
        <section className="collection-insight text-section page-shell">
          <div><h2>Stecker oder fester Anschluss</h2></div>
          <div className="collection-insight-reading">
            <p>230 Volt heißt nicht immer Schukostecker. Manche Öfen müssen fest angeschlossen werden, und auch bei einem Stecker sollte auf dem Stromkreis noch genug frei sein.</p>
            <p>Was dahintersteckt, erklären wir unter <Link className="text-link" href="/de/saunatechnik/230-v-sauna/">230-Volt-Sauna erklärt</Link>.</p>
          </div>
        </section>
        <section className="collection-results page-shell">
          <div className="collection-results-head">
            <div><p className="eyebrow">Alle Modelle</p><h2>Alle {models.length} Modelle für 230 Volt</h2></div>
            <p>Sortiert nach Stellfläche. Der Preis ist das günstigste Angebot, das wir kennen.</p>
          </div>
          <ProductRows products={models} />
        </section>
        <aside className="collection-related page-shell">
          <div><p className="eyebrow">Weiterlesen</p><h2>Mehr dazu</h2></div>
          <LinkCards label="Ratgeber" action="Lesen ↗" links={[
            { href: "/de/planung/230-v-vs-400-v-sauna/", label: "230 V oder 400 V für die Sauna?" },
            { href: "/de/planung/saunagroesse-3-6-kw/", label: "Wie groß darf eine Sauna mit 3,6 kW sein?" },
            { href: "/de/planung/platzbedarf/", label: "Wie viel Platz braucht eine Sauna?" },
          ]} />
        </aside>
      </article>
      <SiteFooter />
    </main>
  );
}
