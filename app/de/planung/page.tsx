import Link from "next/link";
import { Breadcrumbs, InlineLinks } from "@/app/_components/Blocks";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { createPageMetadata } from "@/lib/metadata";
import { getPlanningGuide, planningGroups } from "@/lib/planning-guides";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";

const title = "Sauna planen: Ratgeber";
const description = "Ratgeber für die Sauna zu Hause: Platz, Strom, Lüftung, Fundament und Kosten. Kurz erklärt, mit Quellen und passenden Modellen.";
const path = "/de/planung/";

export const metadata = createPageMetadata({ title, description, path });

export default function PlanningHubPage() {
  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title, description, path })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Ratgeber", path }])} />
      <SiteHeader />
      <section className="page-hero page-shell">
        <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Ratgeber" }]} />
        <p className="eyebrow">Ratgeber</p>
        <h1>Sauna planen{" "}<span>bevor du bestellst.</span></h1>
        <p>Vor allem Platz und Strom solltest du klären, bevor du bestellst. Hier steht, was du messen und fragen musst.</p>
        <nav className="planning-phase-nav" aria-label="Themen">
          {planningGroups.map((group, index) => <Link href={`#${group.id}`} key={group.id}>0{index + 1} {group.title}</Link>)}
        </nav>
      </section>
      <section className="planning-hub page-shell" aria-label="Ratgeber nach Thema">
        {planningGroups.map((group, index) => (
          <section className="planning-phase" id={group.id} key={group.id} aria-labelledby={`${group.id}-title`}>
            <div className="planning-phase-head">
              <span>0{index + 1}</span>
              <div><h3 id={`${group.id}-title`}>{group.title}</h3></div>
            </div>
            <div className="planning-hub-grid">
              {group.guide_slugs.flatMap((slug, guideIndex) => {
                const guide = getPlanningGuide(slug);
                return guide ? [<Link href={`/de/planung/${slug}/`} key={slug}><small>0{index + 1}.{guideIndex + 1}</small><strong>{guide.title}</strong><span>{guide.description} ↗</span></Link>] : [];
              })}
            </div>
            <InlineLinks lead="Passende Listen:" links={group.collection_links} />
          </section>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
