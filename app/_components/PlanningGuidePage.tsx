import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { formatSquareMetres, getFootprintGroups } from "@/lib/footprint";
import {
  getFootprintLink,
  getNicheFit,
  getPlanningGuide,
  getPlanningJourney,
  getPriceByBrand,
  getPriceByCapacity,
  getPriceSnapshot,
  type PlanningBlock,
  type PlanningGuide,
} from "@/lib/planning-guides";
import { shortPrice } from "@/lib/product-facts";
import { formatGermanDate } from "@/lib/products";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";
import { Breadcrumbs, Checklist, InlineLinks, LinkCards } from "./Blocks";

export function PlanningGuidePage({ guide }: { guide: PlanningGuide }) {
  const journey = getPlanningJourney(guide.slug);
  const related = journey?.related_slugs.flatMap((slug) => getPlanningGuide(slug) ?? []) ?? [];
  const path = `/de/planung/${guide.slug}/`;
  const numbers = guide.blocks.map((block, index) => guide.blocks.slice(0, index + 1).filter((item) => item.type === "text").length);

  return (
    <main>
      <StructuredData data={articleJsonLd({
        title: guide.title,
        description: guide.description,
        path,
        updatedAt: guide.updated_at,
        sources: guide.sources.map((source) => source.url),
      })} />
      <StructuredData data={breadcrumbJsonLd([
        { name: "Start", path: "/de/" },
        { name: "Ratgeber", path: "/de/planung/" },
        { name: guide.title, path },
      ])} />
      <SiteHeader />
      <article data-page-kind="planning-guide">
        <header className="guide-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Ratgeber", href: "/de/planung/" }, { label: guide.title }]} />
          <div className="guide-hero-copy">
            <p className="eyebrow">Ratgeber</p>
            <h1>{guide.title}</h1>
            <p className="content-byline">Aktualisiert am {formatGermanDate(guide.updated_at)}</p>
          </div>
          <div className="quick-answer"><strong>Kurz gesagt</strong><div>{guide.intro.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{paragraph}</p>)}</div></div>
        </header>
        {guide.blocks.map((block, index) => <Block block={block} guide={guide} number={numbers[index]} key={`${block.type}-${index}`} />)}
        <section className="guide-sources page-shell" aria-labelledby="planning-sources-title" data-page-module="sources">
          <div><p className="eyebrow">Quellen</p><h2 id="planning-sources-title">Woher die Angaben stammen</h2></div>
          <div>
            <ol>{guide.sources.map((source) => (
              <li key={source.url}>
                <a className="guide-source-link" href={source.url} target="_blank" rel="noreferrer">
                  <span className="guide-source-title">{source.title}</span>
                  <span className="guide-source-arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}</ol>
          </div>
        </section>
        <aside className="collection-related page-shell" aria-labelledby="related-planning-title" data-page-module="related">
          <div><p className="eyebrow">Weiterlesen</p><h2 id="related-planning-title">Passt dazu</h2></div>
          <div>
            <LinkCards label="Ratgeber" action="Lesen ↗" links={related.map((item) => ({ href: `/de/planung/${item.slug}/`, label: item.title }))} />
            {journey && journey.collection_links.length > 0 ? <LinkCards links={journey.collection_links} /> : null}
          </div>
        </aside>
      </article>
      <SiteFooter />
    </main>
  );
}

function Block({ block, guide, number }: { block: PlanningBlock; guide: PlanningGuide; number: number }) {
  if (block.type === "text") {
    return (
      <section className="planning-sections planning-sections-staggered page-shell" data-page-module="text">
        <section className="planning-section planning-section-staggered">
          <span>{String(number).padStart(2, "0")}</span>
          <div>
            <h2>{block.heading}</h2>
            <div className="planning-section-body">
              {block.paragraphs.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{paragraph}</p>)}
              {block.points ? <ul>{block.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
              <InlineLinks lead={block.links_lead} links={block.links} />
            </div>
          </div>
        </section>
      </section>
    );
  }
  if (block.type === "checklist") return <Checklist block={block} />;
  if (block.type === "prices") return <PriceSnapshot />;
  if (block.type === "footprint") return <FootprintTables />;
  return <NicheTable guide={guide} />;
}

const RANGE_SCALE = 10_000;
const RANGE_TICKS = [0, 2_500, 5_000, 7_500, 10_000];

// One horizontal range on a shared 0 to 10.000 € scale, drawn with SVG attributes
// because the content security policy forbids inline styles.
function PriceRange({ lower, median, upper, minimum, maximum, axis = false }: { lower: number; median: number; upper: number; minimum?: number; maximum?: number; axis?: boolean }) {
  const x = (price: number) => Math.min(price, RANGE_SCALE) / RANGE_SCALE * 300 + 10;
  const height = axis ? 40 : 22;
  return (
    <svg className="price-range" viewBox={`0 0 320 ${height}`} role="img" aria-label={`Mittlere Hälfte ${shortPrice(Math.round(lower))} bis ${shortPrice(Math.round(upper))}, typisch ${shortPrice(Math.round(median))}`}>
      <line className="price-range-track" x1={10} x2={310} y1={11} y2={11} />
      {minimum !== undefined && maximum !== undefined && <line className="price-range-whisker" x1={x(minimum)} x2={x(maximum)} y1={11} y2={11} />}
      <rect className="price-range-box" x={x(lower)} y={4} width={Math.max(x(upper) - x(lower), 2)} height={14} rx={3} />
      <line className="price-range-median" x1={x(median)} x2={x(median)} y1={1} y2={21} />
      {maximum !== undefined && maximum > RANGE_SCALE && <path className="price-range-more" d="M306 6 L314 11 L306 16" />}
      {axis && RANGE_TICKS.map((tick) => <text key={tick} className="price-range-tick" x={x(tick)} y={36} textAnchor={tick === 0 ? "start" : tick === RANGE_SCALE ? "end" : "middle"}>{tick === 0 ? "0 €" : `${tick.toLocaleString("de-DE")} €`}</text>)}
    </svg>
  );
}

function PriceRangeLegend() {
  return (
    <p className="price-range-legend">
      <span className="price-range-key price-range-key-box" aria-hidden="true" /> mittlere Hälfte der Modelle
      <span className="price-range-key price-range-key-median" aria-hidden="true" /> typischer Preis
      <span className="price-range-key price-range-key-whisker" aria-hidden="true" /> günstigstes bis teuerstes Modell, Pfeil: geht über 10.000 € hinaus
    </p>
  );
}

function PriceSnapshot() {
  const range = (row: { lower: number; upper: number }) => `${shortPrice(Math.round(row.lower))} bis ${shortPrice(Math.round(row.upper))}`;
  return (
    <section className="price-snapshot page-shell" aria-labelledby="price-snapshot-title" data-page-module="prices">
      <div className="price-snapshot-head"><div><p className="eyebrow">Aktuelle Preise</p><h2 id="price-snapshot-title">Was die Saunen gerade kosten</h2></div><p>Für jedes Modell zählt das günstigste aktuelle Angebot. Lieferung, Aufbau und Elektriker sind nicht dabei. Die Zahlen werden bei jeder Veröffentlichung neu aus unserer Liste berechnet.</p></div>
      <div className="price-snapshot-grid">{getPriceSnapshot().map((item) => (
        <article key={item.id}><small>{item.label} · {item.count} Modelle</small><strong>{shortPrice(Math.round(item.median))}</strong><PriceRange lower={item.lower} median={item.median} upper={item.upper} minimum={item.minimum} maximum={item.maximum} axis /><span>Jedes zweite Modell kostet zwischen {shortPrice(Math.round(item.lower))} und {shortPrice(Math.round(item.upper))}. Spanne {shortPrice(Math.round(item.minimum))} bis {shortPrice(Math.round(item.maximum))}.</span></article>
      ))}</div>
      <PriceRangeLegend />
      <div className="footprint-data">
        {getPriceByCapacity().map((group) => (
          <div className="footprint-group" key={group.id}>
            <h3>{group.label} nach Personenzahl</h3>
            <div className="collection-table-wrap"><table className="footprint-table">
              <thead><tr><th scope="col">Größe</th><th scope="col">Modelle</th><th scope="col">Typischer Preis</th><th scope="col">Mittlere Hälfte</th></tr></thead>
              <tbody>{group.rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.count}</td><td>{shortPrice(Math.round(row.median))}</td><td className="price-range-cell"><PriceRange lower={row.lower} median={row.median} upper={row.upper} /><span>{range(row)}</span></td></tr>)}</tbody>
            </table></div>
          </div>
        ))}
        <div className="footprint-group">
          <h3>Nach Marke</h3>
          <div className="collection-table-wrap"><table className="footprint-table">
            <thead><tr><th scope="col">Marke</th><th scope="col">Modelle</th><th scope="col">Typischer Preis</th><th scope="col">Mittlere Hälfte</th></tr></thead>
            <tbody>{getPriceByBrand().map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.count}</td><td>{shortPrice(Math.round(row.median))}</td><td className="price-range-cell"><PriceRange lower={row.lower} median={row.median} upper={row.upper} /><span>{range(row)}</span></td></tr>)}</tbody>
          </table></div>
          <p>Typischer Preis heißt: Die Hälfte der Modelle ist günstiger, die Hälfte teurer. In der mittleren Hälfte liegt jedes zweite Modell. Marken mit weniger als acht Modellen in unserer Liste fehlen hier.</p>
        </div>
      </div>
    </section>
  );
}

function FootprintTables() {
  return (
    <section className="footprint-data page-shell" aria-labelledby="footprint-title" data-page-module="footprint">
      <div><p className="eyebrow">Aus unserer Liste</p><h2 id="footprint-title">Stellfläche nach Personenzahl</h2></div>
      {getFootprintGroups().map((group) => (
        <div className="footprint-group" key={group.id}>
          <h3>{group.label}</h3>
          <div className="collection-table-wrap">
            <table className="footprint-table">
              <thead><tr><th scope="col">Personen</th><th scope="col">Üblich</th><th scope="col">Größte</th><th scope="col">Höhe</th><th scope="col">Kleinstes Modell</th><th scope="col">Alle ansehen</th></tr></thead>
              <tbody>{group.rows.map((row) => {
                const link = getFootprintLink(group.id, row.capacity);
                const smallest = row.smallest.product;
                return (
                  <tr key={row.capacity}>
                    <th scope="row">{row.capacity}</th>
                    <td>{formatSquareMetres(row.medianSquareMetres)}</td>
                    <td>{formatSquareMetres(row.largestSquareMetres)}</td>
                    <td>{Math.round(row.medianHeightCm)} cm</td>
                    <td><Link href={`/de/produkte/${smallest.product_id}/`}>{smallest.brand} {smallest.model}</Link> ({smallest.dimensions_cm.width} × {smallest.dimensions_cm.depth} cm, {formatSquareMetres(row.smallest.squareMetres)})</td>
                    <td>{link ? <Link href={link.href}>{link.label}</Link> : "–"}</td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}

function NicheTable({ guide }: { guide: PlanningGuide }) {
  const niches = guide.catalog_niches;
  if (!niches) return null;
  return (
    <section className="footprint-data page-shell" aria-labelledby="niche-fit-title" data-page-module="niches">
      <div>
        <p className="eyebrow">Aus unserer Liste</p>
        <h2 id="niche-fit-title">{niches.title}</h2>
        {niches.paragraphs.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{paragraph}</p>)}
      </div>
      <div className="collection-table-wrap">
        <table className="footprint-table">
          <thead><tr><th scope="col">Nische</th><th scope="col">Modelle</th><th scope="col">Infrarot</th><th scope="col">Sauna mit Ofen</th><th scope="col">Dampfdusche</th><th scope="col">230 Volt</th><th scope="col">bis 2 m hoch</th></tr></thead>
          <tbody>{getNicheFit(niches.sizes).map((row) => (
            <tr key={`${row.width}x${row.depth}`}><th scope="row">{row.width} × {row.depth} cm</th><td>{row.total}</td><td>{row.infrared}</td><td>{row.sauna}</td><td>{row.steamShower}</td><td>{row.plug230}</td><td>{row.upTo200cm}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
