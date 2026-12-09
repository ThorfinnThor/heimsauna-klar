import Link from "next/link";
import home from "@/content/de/home.json";
import archetypes from "@/data/sauna-archetypes.json";
import { getCatalogStats, products } from "@/lib/products";
import { ProductRow } from "./ProductRows";
import { SaunaFinder } from "./SaunaFinder";
import { SiteFooter, SiteHeader } from "./SiteChrome";

const Arrow = () => <span aria-hidden="true">↗</span>;
const featuredProducts = home.featured_product_ids
  .map((productId) => products.find((product) => product.product_id === productId))
  .filter((product): product is (typeof products)[number] => Boolean(product));

export function HomePage() {
  const stats = getCatalogStats(products);
  return (
    <main>
      <SiteHeader />

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Saunen für zu Hause im Vergleich</p>
          <h1 id="hero-title">
            Welche Sauna passt{" "}
            <span>zu deinem Zuhause?</span>
          </h1>
          {home.intro.map((paragraph) => <p className="hero-lede" key={paragraph}>{paragraph.replace("{total}", String(stats.total))}</p>)}
          <div className="hero-actions">
            <a className="button button-primary" href="#finder">
              Passende Saunen finden <Arrow />
            </a>
            <Link className="text-link" href="/de/produkte/">Alle {stats.total} Saunen <Arrow /></Link>
          </div>
          <ul className="constraint-list" aria-label="Zentrale Auswahlkriterien">
            {home.constraints.map((item, index) => (
              <li key={item.title}>
                <span>0{index + 1}</span>
                <div><strong>{item.title}</strong><small>{item.copy}</small></div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="hero-visual" aria-label="Planungsbeispiel für eine kompakte Sauna">
          <div className="visual-kicker"><span /> Planungsansicht · 1,8 m²</div>
          <div className="room-plan">
            <div className="dimension dimension-top">150 cm</div>
            <div className="dimension dimension-side">120 cm</div>
            <div className="sauna-shape">
              <div className="sauna-glow" />
              <div className="sauna-door" />
              <div className="sauna-bench" />
            </div>
            <div className="plan-note note-power"><span>230 V</span> normale Steckdose*</div>
            <div className="plan-note note-capacity"><span>1–2</span> Personen</div>
          </div>
          <p className="visual-footnote">* Je nach Modell und Herstellervorgabe. Netzspannungsarbeiten gehören in Fachhände.</p>
        </aside>
      </section>

      <section className="entry-points page-shell" aria-labelledby="entry-points-title">
        <div className="collection-index-head">
          <div><p className="eyebrow">Vergleiche</p><h2 id="entry-points-title">Direkt zur passenden Liste</h2></div>
          <p>Jede Liste beantwortet eine Frage: wie groß, wie teuer, wie angeschlossen. Darin stehen alle Modelle mit Preis und Händler.</p>
        </div>
        <div className="entry-point-grid">
          {home.entry_points.groups.map((group, index) => (
            <section key={group.title} aria-labelledby={`entry-group-${index + 1}`}>
              <h3 id={`entry-group-${index + 1}`}>{group.title}</h3>
              <ul>{group.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label} <span aria-hidden="true">↗</span></Link></li>)}</ul>
            </section>
          ))}
        </div>
        <Link className="text-link" href={home.entry_points.all_href}>{home.entry_points.all_label} <Arrow /></Link>
      </section>

      <section className="catalog-preview" aria-labelledby="catalog-title">
        <div className="catalog-preview-head">
          <div>
            <p className="eyebrow">Zum Einstieg</p>
            <h2 id="catalog-title">Ein paar Modelle aus der Liste.</h2>
          </div>
          <Link className="text-link" href="/de/produkte/">Alle Saunen <span aria-hidden="true">↗</span></Link>
        </div>
        <ul className="plist">{featuredProducts.map((product) => <ProductRow product={product} key={product.product_id} />)}</ul>
        <p className="catalog-note">{home.featured_intro}</p>
      </section>

      <section className="finder-section" id="finder" aria-labelledby="finder-title">
        <div className="section-heading">
          <p className="eyebrow">Sauna-Finder</p>
          <h2 id="finder-title">Was passt zu deinem Platz?</h2>
            <p>Gib an, wo die Sauna stehen soll, für wie viele sie sein soll und was sie kosten darf. Danach siehst du alle Modelle, die passen.</p>
        </div>
        <SaunaFinder />
      </section>

      <section className="comparison-section" id="vergleich" aria-labelledby="comparison-title">
        <div className="comparison-intro">
          <p className="eyebrow">Sauna oder Infrarot</p>
          <h2 id="comparison-title">Vier Arten, zu Hause zu saunieren.</h2>
          {home.types.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <Link className="text-link" href="/de/planung/">Alle Ratgeber <Arrow /></Link>
        </div>
        <div className="type-grid">
          {archetypes.map((item, index) => (
            <article className="type-card" key={item.id}>
              <div className="type-number">0{index + 1}</div>
              <p className="type-label">{item.label}</p>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <dl>
                <div><dt>Platz</dt><dd>{item.space}</dd></div>
                <div><dt>Strom</dt><dd>{item.power}</dd></div>
                <div><dt>Ideal für</dt><dd>{item.idealFor}</dd></div>
              </dl>
              {"href" in item && item.href ? <Link className="text-link" href={item.href}>{item.link_label} <Arrow /></Link> : null}
            </article>
          ))}
        </div>
      </section>

      <section className="principles" id="prinzipien" aria-labelledby="principles-title">
        <div>
          <p className="eyebrow eyebrow-light">Über die Angaben</p>
          <h2 id="principles-title">Woher die Zahlen kommen.</h2>
        </div>
        <ol>
          {home.principles.map((item, index) => (
            <li key={item.title}>
              <span>0{index + 1}</span>
              <div><h3>{item.title}</h3><p>{item.copy}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <SiteFooter />
    </main>
  );
}
