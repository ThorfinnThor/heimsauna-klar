import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/app/_components/Blocks";
import { OfferLink } from "@/app/_components/OfferLink";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { collections, getCollectionPath, getCollectionProducts } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";
import { dimensions, knownText, listPrice, plainPoints, powerText, shortPrice } from "@/lib/product-facts";
import {
  formatCapacity,
  formatGermanDate,
  formatPower,
  formatVoltage,
  getEligibleOffers,
  getProduct,
  getProductEditorialOverride,
  getProductFamily,
  getProductSourceUrl,
  isProductIndexable,
  products,
  type Product,
} from "@/lib/products";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ productId: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ productId: product.product_id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) return {};
  return createPageMetadata({
    title: `${product.brand} ${product.model}: Maße, Anschluss, Preis`,
    description: `${product.brand} ${product.model}: ${product.sauna.type}, ${dimensions(product)}, ${formatCapacity(product)}. ${powerText(product)}`,
    path: `/de/produkte/${product.product_id}/`,
    indexable: isProductIndexable(product),
  });
}

export default async function ProductPage({ params }: Props) {
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) notFound();
  const offers = [...getEligibleOffers(product)].sort((a, b) => a.price - b.price);
  const family = getProductFamily(product);
  const override = getProductEditorialOverride(product.product_id);
  const pros = plainPoints(product.editorial.pros);
  const cons = plainPoints(product.editorial.cons);
  const lists = collections
    .filter((collection) => getCollectionProducts(collection).some((candidate) => candidate.product_id === product.product_id))
    .slice(0, 3);
  const outdoor = product.sauna.indoor_outdoor === "outdoor";
  const path = `/de/produkte/${product.product_id}/`;
  const guides = [
    { href: "/de/planung/platzbedarf/", title: "Wie viel Platz braucht eine Sauna?" },
    outdoor ? { href: "/de/planung/boden-und-fundament/", title: "Boden und Fundament" } : { href: "/de/planung/lueftung/", title: "Sauna-Lüftung planen" },
    product.power.voltage === 230 ? { href: "/de/saunatechnik/230-v-sauna/", title: "230-Volt-Sauna erklärt" } : { href: "/de/planung/230-v-vs-400-v-sauna/", title: "230 V oder 400 V?" },
  ];

  return (
    <main>
      <StructuredData data={productJsonLd(product)} />
      <StructuredData data={breadcrumbJsonLd([
        { name: "Start", path: "/de/" },
        { name: "Produkte", path: "/de/produkte/" },
        { name: product.model, path },
      ])} />
      <SiteHeader />
      <article>
        <header className="product-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Produkte", href: "/de/produkte/" }, { label: product.model }]} />
          <div className="product-title-grid">
            <div>
              <p className="eyebrow">{product.brand} · {product.sauna.type}</p>
              <h1>{product.model}</h1>
              <p className="product-lede">{outdoor ? "Für draußen" : "Für drinnen"}, {formatCapacity(product)}, {dimensions(product)}.</p>
              {override ? <p className="product-lede" data-product-copy="true">{override.intro}</p> : null}
            </div>
            <OfferCard product={product} offers={offers} />
          </div>
        </header>

        <section className="spec-section page-shell">
          <div>
            <p className="eyebrow">Daten</p>
            <h2>Maße und Technik</h2>
            <Drawing product={product} />
          </div>
          <div>
            <dl className="spec-grid">
              <div><dt>Außenmaß</dt><dd>{dimensions(product)}</dd></div>
              <div><dt>Platz für</dt><dd>{formatCapacity(product)}{product.people.lying_places ? `, ${product.people.lying_places} liegend` : ""}</dd></div>
              <div><dt>Spannung</dt><dd>{formatVoltage(product.power.voltage)}</dd></div>
              <div><dt>Leistung</dt><dd>{formatPower(product.power.kw)}</dd></div>
              {knownText(product.sauna.heater_type) ? <div><dt>Heizung</dt><dd>{product.sauna.heater_type}</dd></div> : null}
              {knownText(product.sauna.wood_type) ? <div><dt>Holz</dt><dd>{product.sauna.wood_type}</dd></div> : null}
            </dl>
            <p className="power-evidence-note" data-product-copy="true"><strong>Strom und Ofen:</strong> {override?.detail ?? powerText(product)}</p>
          </div>
        </section>

        {pros.length > 0 || cons.length > 0 ? (
          <section className="editorial-fit page-shell">
            {pros.length > 0 ? <div className="fit-column fit-positive"><p className="eyebrow">Gut daran</p><ul>{pros.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
            {cons.length > 0 ? <div className="fit-column fit-negative"><p className="eyebrow">Nicht so gut</p><ul>{cons.map((item) => <li key={item}>{item}</li>)}</ul></div> : null}
          </section>
        ) : null}

        {family.length > 1 && product.family ? (
          <section className="variant-section page-shell" aria-labelledby="variant-title">
            <div className="variant-intro">
              <p className="eyebrow">Andere Ausführungen</p>
              <h2 id="variant-title">{product.family.name} in {family.length} Varianten</h2>
            </div>
            <div className="variant-grid">
              {family.map((variant) => {
                const current = variant.product_id === product.product_id;
                const content = (
                  <>
                    <small>{current ? "Diese Ausführung" : "Andere Ausführung"}</small>
                    <strong>{variant.family?.variant}</strong>
                    <span>{dimensions(variant)}</span>
                    <span>{formatCapacity(variant)} · {listPrice(variant) ?? "kein aktueller Preis"}</span>
                  </>
                );
                return current
                  ? <div className="variant-card variant-card-current" key={variant.product_id}>{content}</div>
                  : <Link className="variant-card" href={`/de/produkte/${variant.product_id}/`} key={variant.product_id}>{content}</Link>;
              })}
            </div>
          </section>
        ) : null}

        {offers.length > 0 ? (
          <section className="offer-repeat page-shell" aria-label="Angebote">
            <OfferCard product={product} offers={offers} />
          </section>
        ) : null}

        <section className="source-section page-shell">
          <div>
            <p className="eyebrow">Quellen</p>
            <h2>Woher die Angaben stammen</h2>
          </div>
          <div>
            <p>Wir haben diese Sauna nicht selbst aufgebaut. Die Angaben stammen von hier:</p>
            <ul className="source-list">
              {product.sources.map((source) => <li key={source.url}><a href={getProductSourceUrl(product, source.url)} rel="noreferrer" target="_blank">{source.title} ↗</a></li>)}
            </ul>
          </div>
        </section>

        <aside className="collection-related page-shell" aria-labelledby="product-next-title">
          <div><p className="eyebrow">Weiterlesen</p><h2 id="product-next-title">Vor dem Kauf</h2></div>
          <div className="collection-related-grid">
            {guides.map((guide) => <Link href={guide.href} key={guide.href}><small>Ratgeber</small><strong>{guide.title}</strong><span>Lesen ↗</span></Link>)}
            {lists.map((collection) => <Link href={getCollectionPath(collection)} key={collection.id}><small>Vergleich</small><strong>{collection.title}</strong><span>Ähnliche Modelle ↗</span></Link>)}
          </div>
        </aside>
      </article>
      <SiteFooter />
    </main>
  );
}

function OfferCard({ product, offers }: { product: Product; offers: ReturnType<typeof getEligibleOffers> }) {
  return (
    <div className="product-price-card">
      <small>{offers.length > 1 ? `${offers.length} Angebote` : offers.length === 1 ? "Angebot" : "Kein aktueller Preis"}</small>
      <strong>{listPrice(product) ?? "–"}</strong>
      {offers.length > 0 ? (
        <div className="product-offer-list">
          {offers.map((offer) => (
            <div className="product-offer" key={`${offer.merchant}-${offer.url}`}>
              <div>
                <b>{offer.merchant}</b>
                {offer.configuration ? <span>{offer.configuration}</span> : null}
                <span>{shortPrice(offer.price)} · Stand {formatGermanDate(offer.last_checked)}</span>
              </div>
              <OfferLink product={product} offer={offer} placement="product-detail">{offer.selection_required ? "Im Shop konfigurieren ↗" : "Zum Angebot ↗"}</OfferLink>
              {offer.selection_required ? <span className="product-offer-note">Die Ausführung im Shop noch einmal auswählen.</span> : null}
            </div>
          ))}
        </div>
      ) : <span>Gerade kennen wir keinen Shop, der diese Sauna mit aktuellem Preis führt.</span>}
    </div>
  );
}

// Top view with the outer dimensions.
function Drawing({ product }: { product: Product }) {
  const { width, depth, height } = product.dimensions_cm;
  const scale = Math.min(280 / width, 170 / depth);
  const w = width * scale;
  const d = depth * scale;
  const number = (value: number) => value.toLocaleString("de-DE");
  return (
    <svg className="drawing" viewBox="0 0 400 230" role="img" aria-label={`Grundriss: ${number(width)} cm breit, ${number(depth)} cm tief, ${number(height)} cm hoch`}>
      <rect className="cabin" x="10" y="10" width={w} height={d} />
      <text x={10 + w / 2} y={10 + d / 2 + 4} textAnchor="middle">{number(height)} cm hoch</text>
      <line x1="10" y1={d + 22} x2={10 + w} y2={d + 22} />
      <text x={10 + w / 2} y={d + 40} textAnchor="middle">{number(width)} cm</text>
      <line x1={w + 22} y1="10" x2={w + 22} y2={10 + d} />
      <text x={w + 30} y={10 + d / 2 + 4}>{number(depth)} cm</text>
    </svg>
  );
}
