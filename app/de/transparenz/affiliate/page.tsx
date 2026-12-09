import { Breadcrumbs } from "@/app/_components/Blocks";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import affiliate from "@/content/de/affiliate.json";
import { affiliatePrograms, getAffiliateStats, getMerchantOfferCounts } from "@/lib/affiliate";
import { createPageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/structured-data";

const path = "/de/transparenz/affiliate/";
const description = "Welche Shops uns eine Provision zahlen, woran du Affiliate-Links erkennst und warum sie die Reihenfolge der Saunen nicht ändern.";

export const metadata = createPageMetadata({ title: affiliate.title, description, path });

export default function AffiliateTransparencyPage() {
  const stats = getAffiliateStats();
  const merchants = getMerchantOfferCounts().filter(({ count }) => count > 0).toSorted((a, b) => b.count - a.count);
  const approved = affiliatePrograms.filter((program) => program.status === "approved");
  return (
    <main>
      <StructuredData data={collectionPageJsonLd({ title: affiliate.title, description, path })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Affiliate-Links", path }])} />
      <SiteHeader />
      <article>
        <section className="page-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Rechtliches", href: "/de/rechtliches/" }, { label: "Affiliate-Links" }]} />
          <p className="eyebrow">Affiliate-Links</p>
          <h1>{affiliate.title}</h1>
          <p>{affiliate.description} Zurzeit sind {stats.affiliateOfferCount} von {stats.offerCount} Angeboten Affiliate-Links. Sie laufen über das Netzwerk Awin.</p>
        </section>
        <section className="planning-hub page-shell" aria-labelledby="affiliate-principles-title">
          <div className="collection-index-head"><div><p className="eyebrow">Unsere Regeln</p><h2 id="affiliate-principles-title">Was für jeden Link gilt</h2></div></div>
          <div className="planning-hub-grid">
            {affiliate.principles.map((principle, index) => <article className="affiliate-principle" key={principle.title}><small>0{index + 1}</small><h3>{principle.title}</h3><span>{principle.copy}</span></article>)}
          </div>
        </section>
        <section className="collection-method page-shell" aria-labelledby="merchant-register-title">
          <div><p className="eyebrow">Shops</p><h2 id="merchant-register-title">Diese Shops verlinken wir</h2></div>
          <div>
            <ul>{merchants.map(({ merchant, count }) => <li key={merchant.id}><strong>{merchant.name}</strong>: {count} Angebote, {merchant.affiliate.status === "active" ? "mit Provision" : "ohne Provision"}</li>)}</ul>
            <p>Partnerprogramme, in denen wir angemeldet sind: {approved.map((program) => program.name).join(", ")}.</p>
          </div>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
