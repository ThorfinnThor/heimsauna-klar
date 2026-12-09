import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import {
  collectionSectionLabels,
  collections,
  countFittingProducts,
  fillCollectionText,
  getCollectionDescription,
  getCollectionPath,
  getCollectionPicks,
  getCollectionProducts,
  getDimensionProfile,
  getFootprintSquareMeters,
  getLowestPrice,
  type Collection,
  type CollectionBlock,
  type DimensionProfileRow,
} from "@/lib/collections";
import { getPlanningGuide, type PlanningGuide } from "@/lib/planning-guides";
import { shortPrice } from "@/lib/product-facts";
import type { Product } from "@/lib/products";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";
import { Breadcrumbs, LinkCards, TextSection } from "./Blocks";
import { ProductPicks, ProductRows } from "./ProductRows";

const squareMetres = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const kilowatts = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

export function ProductCollectionPage({ collection }: { collection: Collection }) {
  const products = getCollectionProducts(collection);
  const fill = (text: string) => fillCollectionText(text, products);
  const path = getCollectionPath(collection);
  const related = collection.related_ids.flatMap((id) => collections.find((item) => item.id === id) ?? []);
  const guides = collection.guide_ids.flatMap((slug): PlanningGuide[] => {
    const guide = getPlanningGuide(slug);
    return guide ? [guide] : [];
  });
  const prices = products.map(getLowestPrice).filter((price): price is number => price !== null);
  const smallest = Math.min(...products.map(getFootprintSquareMeters));

  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title: collection.title, description: getCollectionDescription(collection), path })} />
      <StructuredData data={breadcrumbJsonLd([
        { name: "Start", path: "/de/" },
        { name: "Vergleiche", path: "/de/vergleiche/" },
        { name: collection.title, path },
      ])} />
      <SiteHeader />
      <article
        data-page-kind="collection"
        data-page-id={collection.id}
        data-page-status={collection.indexable === false ? "draft" : "published"}
      >
        <header className="collection-hero collection-hero-editorial page-shell">
          <Breadcrumbs items={[
            { label: "Start", href: "/de/" },
            { label: "Vergleiche", href: "/de/vergleiche/" },
            ...(collection.section === "vergleiche" ? [] : [{ label: collectionSectionLabels[collection.section], href: `/de/vergleiche/#${collection.section}` }]),
            { label: collection.title },
          ]} />
          <div className="collection-hero-copy">
            <p className="eyebrow">{collectionSectionLabels[collection.section]}</p>
            <h1>{collection.title}</h1>
            {collection.intro.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{fill(paragraph)}</p>)}
          </div>
          <div className="collection-metrics" aria-label="Die Liste in Zahlen">
            <span><strong>{products.length}</strong> Modelle</span>
            <span><strong>{smallest.toLocaleString("de-DE", { maximumFractionDigits: 2 })} m²</strong> kleinste Stellfläche</span>
            <span><strong>{prices.length > 0 ? `ab ${shortPrice(Math.min(...prices))}` : "–"}</strong> günstigstes Angebot</span>
          </div>
        </header>
        {collection.blocks.map((block, index) => (
          <Block block={block} collection={collection} products={products} fill={fill} key={`${block.type}-${index}`} />
        ))}
        <aside className="collection-related page-shell" aria-labelledby="collection-related-title" data-page-module="related">
          <div><p className="eyebrow">Weiterlesen</p><h2 id="collection-related-title">Ähnliche Vergleiche und Ratgeber</h2></div>
          <div>
            <LinkCards links={related.map((item) => ({ href: getCollectionPath(item), label: item.title }))} />
            <LinkCards label="Ratgeber" action="Lesen ↗" links={guides.map((guide) => ({ href: `/de/planung/${guide.slug}/`, label: guide.title }))} />
          </div>
        </aside>
      </article>
      <SiteFooter />
    </main>
  );
}

function Block({ block, collection, products, fill }: {
  block: CollectionBlock;
  collection: Collection;
  products: Product[];
  fill: (text: string) => string;
}) {
  if (block.type === "text") return <TextSection block={block} fill={fill} />;
  if (block.type === "links") return <div className="picks-section page-shell" data-page-module="links"><LinkCards links={block.links} action="Liste öffnen ↗" /></div>;
  if (block.type === "picks") return <div className="picks-section page-shell" data-page-module="picks"><ProductPicks picks={getCollectionPicks(products)} /></div>;
  if (block.type === "table") return <SizeTable collection={collection} products={products} />;
  return (
    <section className="collection-results page-shell" data-page-module="products">
      <div className="collection-results-head">
        <div><p className="eyebrow">Alle Modelle</p><h2>{fill(block.heading)}</h2></div>
        <p>Sortiert nach {collection.sort === "price" ? "Preis" : "Stellfläche"}. Der Preis ist das günstigste Angebot, das wir kennen, ohne Versand und Zubehör.</p>
      </div>
      <ProductRows products={products} />
    </section>
  );
}

function SizeRow({ row }: { row: DimensionProfileRow }) {
  return (
    <tr>
      <th scope="row">{row.label}</th>
      <td>{row.count}</td>
      <td>{Math.round(row.medianWidth)} × {Math.round(row.medianDepth)} cm</td>
      <td>{row.minFootprint === row.maxFootprint ? squareMetres.format(row.minFootprint) : `${squareMetres.format(row.minFootprint)} bis ${squareMetres.format(row.maxFootprint)}`} m²</td>
      <td>bis {Math.round(row.maxHeight)} cm</td>
      <td>{row.plugCount} von {row.count}</td>
      <td>{row.lyingCount} von {row.count}</td>
      <td>{row.medianKw === null ? "–" : `${kilowatts.format(row.medianKw)} kW`}{row.medianKw !== null && row.kwCount < row.count ? <small>bei {row.kwCount} Modellen bekannt</small> : null}</td>
      <td>{row.lowestPrice === null ? "–" : `ab ${shortPrice(Math.round(row.lowestPrice))}`}</td>
    </tr>
  );
}

function SizeTable({ collection, products }: { collection: Collection; products: Product[] }) {
  const profile = collection.profile;
  if (!profile) return null;
  const { rows, total } = getDimensionProfile(products, profile.group_by);
  const group = profile.group_by === "voltage" ? "Anschluss" : profile.group_by === "people" ? "Personen" : "Art";
  return (
    <section className="collection-profile page-shell" aria-labelledby="collection-profile-title" data-page-module="table">
      <div className="collection-profile-head">
        <div><p className="eyebrow">Größen im Überblick</p><h2 id="collection-profile-title">{profile.title}</h2></div>
        <div>{profile.paragraphs.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{paragraph}</p>)}</div>
      </div>
      <div className="collection-table-wrap"><table className="collection-table collection-profile-table">
        <caption className="visually-hidden">{collection.title}: Maße, Anschluss und Preise nach {group}</caption>
        <thead><tr><th scope="col">{group}</th><th scope="col">Modelle</th><th scope="col">Übliche Größe</th><th scope="col">Stellfläche</th><th scope="col">Höhe</th><th scope="col">230 Volt</th><th scope="col">Liegeplatz</th><th scope="col">Übliche Leistung</th><th scope="col">Preis</th></tr></thead>
        <tbody>{rows.map((row) => <SizeRow row={row} key={row.label} />)}</tbody>
        {rows.length > 1 ? <tfoot><SizeRow row={total} /></tfoot> : null}
      </table></div>
      <ul className="collection-profile-fits">
        {profile.fit_checks.map(({ width, depth }) => <li key={`${width}x${depth}`}><strong>{countFittingProducts(products, width, depth)} von {products.length}</strong> Modellen passen auf {width} × {depth} cm.</li>)}
      </ul>
    </section>
  );
}
