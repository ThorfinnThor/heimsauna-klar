import Link from "next/link";
import { Breadcrumbs } from "@/app/_components/Blocks";
import { SiteFooter, SiteHeader } from "@/app/_components/SiteChrome";
import { StructuredData } from "@/app/_components/StructuredData";
import { createPageMetadata } from "@/lib/metadata";
import { products } from "@/lib/products";
import { aboutPageJsonLd, breadcrumbJsonLd } from "@/lib/structured-data";

const path = "/de/ueber-uns/";
const title = "Über Select Your Sauna";
const description = "Wer hinter Select Your Sauna steht, woher die Angaben zu den Saunen kommen und womit die Seite Geld verdient.";

export const metadata = createPageMetadata({ title, description, path });

export default function AboutPage() {
  return (
    <main>
      <StructuredData data={aboutPageJsonLd({ title, description, path })} />
      <StructuredData data={breadcrumbJsonLd([{ name: "Start", path: "/de/" }, { name: "Über uns", path }])} />
      <SiteHeader />
      <article className="about-page">
        <header className="about-hero page-shell">
          <Breadcrumbs items={[{ label: "Start", href: "/de/" }, { label: "Über uns" }]} />
          <p className="eyebrow">Über uns</p>
          <h1>Saunen vergleichen, ohne durch zehn Shops zu klicken.</h1>
          <div className="about-hero-copy">
            <p>Wer eine Sauna für zu Hause sucht, findet in jedem Shop andere Angaben. Hier stehen {products.length} Modelle nebeneinander, mit Maßen, Anschluss und Preis.</p>
            <p>Betrieben wird die Seite vom Einzelunternehmen SeitenHafen361 von Schayan Yousefian. Wir verkaufen selbst keine Saunen.</p>
          </div>
        </header>
        <section className="about-method" aria-labelledby="about-method-title">
          <div className="page-shell about-method-grid">
            <div><p className="eyebrow eyebrow-light">Arbeitsweise</p><h2 id="about-method-title">Woher die Angaben kommen</h2></div>
            <ol>
              <li><span>01</span><div><h3>Vom Hersteller</h3><p>Wir lesen Produktseiten, Datenblätter und Montageanleitungen der Hersteller und die Angebote der Shops. Jede Produktseite verlinkt diese Quellen.</p></div></li>
              <li><span>02</span><div><h3>Lieber leer als geraten</h3><p>Steht eine Angabe nirgends, bleibt sie leer. Wir übernehmen sie nicht von einem ähnlichen Modell.</p></div></li>
              <li><span>03</span><div><h3>Nicht selbst getestet</h3><p>Aufgebaut oder getestet haben wir die Saunen nicht. Deshalb gibt es keine Noten und keinen Testsieger. Die Listen sind nach Größe oder Preis sortiert.</p></div></li>
              <li><span>04</span><div><h3>Affiliate-Links</h3><p>Kaufst du über einen gekennzeichneten Link, bekommen wir vom Shop eine Provision. Dein Preis bleibt gleich, und die Reihenfolge hängt nicht davon ab.</p></div></li>
            </ol>
          </div>
        </section>
        <section className="about-contact page-shell" id="redaktion" aria-labelledby="about-contact-title">
          <p className="eyebrow">Kontakt</p>
          <div>
            <h2 id="about-contact-title">Wer dahintersteht</h2>
            <p id="schayan-yousefian">Redaktionell verantwortlich ist Schayan Yousefian, Inhaber des Einzelunternehmens SeitenHafen361, Freienwalder Str. 34, 13359 Berlin.</p>
            <p>Ist dir ein Fehler aufgefallen oder ein Preis veraltet? Schreib an <a className="text-link" href="mailto:info@selectyoursauna.com">info@selectyoursauna.com</a>. Für Elektrik, Statik und Baurecht sind wir die Falschen, da helfen Fachbetriebe und das Bauamt.</p>
            <Link className="text-link" href="/de/transparenz/affiliate/">Mehr zu Affiliate-Links →</Link>{" "}
            <Link className="text-link" href="/de/rechtliches/">Impressum und Datenschutz →</Link>
          </div>
        </section>
      </article>
      <SiteFooter />
    </main>
  );
}
