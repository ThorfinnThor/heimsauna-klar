import Link from "next/link";
import { Breadcrumbs } from "@/app/_components/Blocks";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import guide from "@/content/de/guides/230-v-sauna.json";
import { createPageMetadata } from "@/lib/metadata";
import { formatGermanDate, products } from "@/lib/products";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";

const path = "/de/saunatechnik/230-v-sauna/";

export const metadata = createPageMetadata({ title: guide.title, description: guide.description, path, type: "article" });

export default function PlugInSaunaPage() {
  const count = products.filter((product) => product.power.voltage === 230).length;
  return (
    <main>
      <StructuredData data={articleJsonLd({ title: guide.title, description: guide.description, path, updatedAt: guide.updated_at, sources: guide.sources.map((source) => source.url) })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Ratgeber", path: "/de/planung/" }, { name: guide.title, path }])} />
      <SiteHeader />
      <article>
        <header className="guide-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Ratgeber", href: "/de/planung/" }, { label: guide.title }]} />
          <p className="eyebrow">Saunatechnik</p>
          <h1>{guide.title}</h1>
          <p className="content-byline">Aktualisiert am {formatGermanDate(guide.updated_at)}</p>
          <div className="quick-answer"><strong>Kurz gesagt</strong><div>{guide.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></div>
          <div className="guide-path-links"><Link className="button button-primary" href="/de/vergleiche/230-v-sauna/">{count} Saunen für 230 Volt ↗</Link></div>
        </header>
        <section className="guide-checks page-shell" aria-labelledby="checks-title">
          <div><p className="eyebrow">Vier Fragen</p><h2 id="checks-title">Was du über 230 Volt wissen solltest</h2></div>
          <ol>{guide.sections.map((section, index) => <li key={section.heading}><span>0{index + 1}</span><div><h3>{section.heading}</h3>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></li>)}</ol>
        </section>
        <section className="voltage-comparison page-shell" aria-labelledby="comparison-heading">
          <div><p className="eyebrow">230 und 400 Volt</p><h2 id="comparison-heading">Im Vergleich mit 400 Volt</h2></div>
          <table className="comparison-table">
            <caption className="visually-hidden">230 Volt und 400 Volt</caption>
            <thead><tr className="comparison-table-head"><th scope="col"></th><th scope="col">230 V</th><th scope="col">400 V</th></tr></thead>
            <tbody>{guide.comparison.map((row) => <tr className="comparison-table-row" key={row.label}><th scope="row">{row.label}</th><td>{row.v230}</td><td>{row.v400}</td></tr>)}</tbody>
          </table>
        </section>
        <section className="guide-sources page-shell">
          <div><p className="eyebrow">Quellen</p><h2>Woher die Angaben stammen</h2></div>
          <ol>{guide.sources.map((source) => (
            <li key={source.url}>
              <a className="guide-source-link guide-source-link-attributed" href={source.url} target="_blank" rel="noreferrer">
                <span className="guide-source-publisher">{source.publisher}</span>
                <span className="guide-source-title">{source.title}</span>
                <span className="guide-source-arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}</ol>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
