import Link from "next/link";
import { Breadcrumbs } from "@/app/_components/Blocks";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { collectionSectionLabels, getCollectionPath, getCollectionProducts, indexableCollections, type Collection } from "@/lib/collections";
import { createPageMetadata } from "@/lib/metadata";
import { products } from "@/lib/products";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";

const title = "Sauna-Vergleiche nach Größe, Personen und Preis";
const description = "Alle Sauna-Vergleiche im Überblick: Innensaunen, Infrarotkabinen und Gartensaunen nach Personenzahl, Stellfläche, Stromanschluss und Budget.";
const path = "/de/vergleiche/";

export const metadata = createPageMetadata({ title, description, path });

const sections: Array<{ section: Collection["section"]; intro: string }> = [
  { section: "indoor-sauna", intro: "Innensaunen und Infrarotkabinen nach Personenzahl, Größe und Preis." },
  { section: "outdoor-sauna", intro: "Gartensaunen und Fässer. Fundament und Stromleitung kommen hier dazu." },
  { section: "vergleiche", intro: "Nach Budget, Gruppengröße, Saunaart, Anschluss und Marke." },
];

export default function ComparisonsHubPage() {
  const plugCount = products.filter((product) => product.power.voltage === 230).length;
  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title, description, path })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Vergleiche", path }])} />
      <SiteHeader />
      <section className="page-hero page-shell">
        <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Vergleiche" }]} />
        <p className="eyebrow">Vergleiche</p>
        <h1>Saunen vergleichen{" "}<span>nach dem, was bei dir passt.</span></h1>
        <p>Jede Liste hat einen anderen Schwerpunkt. Wenn du noch nicht weißt, wie viel Platz du brauchst oder was das Ganze kostet, fang mit den Ratgebern an.</p>
        <div className="guide-path-links">
          <Link className="text-link" href="/de/planung/platzbedarf/">Wie viel Platz braucht eine Sauna? ↗</Link>
          <Link className="text-link" href="/de/planung/sauna-kosten/">Was kostet eine Heimsauna? ↗</Link>
          <Link className="text-link" href="/de/produkte/">Alle Saunen ↗</Link>
        </div>
      </section>
      <section className="collection-index page-shell" aria-label="Vergleiche nach Bereich">
        <nav className="planning-phase-nav" aria-label="Vergleiche nach Bereich">
          {sections.map((group) => <a href={`#${group.section}`} key={group.section}>{collectionSectionLabels[group.section]}</a>)}
        </nav>
        {sections.map((group) => (
          <section className="comparison-group" id={group.section} key={group.section} aria-labelledby={`${group.section}-title`}>
            <div className="comparison-group-head"><h2 id={`${group.section}-title`}>{collectionSectionLabels[group.section]}</h2><p>{group.intro}</p></div>
            <div className="collection-index-grid">
              {group.section === "vergleiche" ? <Link href="/de/vergleiche/230-v-sauna/"><small>Anschluss</small><strong>Saunen für 230 Volt</strong><span>{plugCount} Modelle ↗</span></Link> : null}
              {indexableCollections.filter((collection) => collection.section === group.section).map((collection) => (
                <Link href={getCollectionPath(collection)} key={collection.id}>
                  <small>{collectionSectionLabels[collection.section]}</small>
                  <strong>{collection.title}</strong>
                  <span>{getCollectionProducts(collection).length} Modelle ↗</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
