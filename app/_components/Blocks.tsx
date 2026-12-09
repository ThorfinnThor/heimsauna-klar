import Link from "next/link";
import type { ChecklistBlock, ContentLink, TextBlock } from "@/lib/content-blocks";

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="Brotkrümelnavigation">
      {items.map((item, index) => (
        <span key={item.label} style={{ display: "contents" }}>
          {index > 0 ? <span>/</span> : null}
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function InlineLinks({ lead, links }: { lead?: string; links?: ContentLink[] }) {
  if (!links || links.length === 0) return null;
  return (
    <p>
      {lead ? `${lead} ` : ""}
      {links.map((link, index) => (
        <span key={link.href}>{index > 0 ? ", " : ""}<Link className="text-link" href={link.href}>{link.label}</Link></span>
      ))}
    </p>
  );
}

export function LinkCards({ links, label = "Vergleich", action = "Modelle ansehen ↗" }: { links: ContentLink[]; label?: string; action?: string }) {
  return (
    <div className="collection-related-grid">
      {links.map((link) => <Link href={link.href} key={link.href}><small>{label}</small><strong>{link.label}</strong><span>{action}</span></Link>)}
    </div>
  );
}

// A text block of the page body: heading on the left, reading on the right.
export function TextSection({ block, fill = (text) => text }: { block: TextBlock; fill?: (text: string) => string }) {
  return (
    <section className="collection-insight text-section page-shell" data-page-module="text">
      <div><h2>{block.heading}</h2></div>
      <div className="collection-insight-reading">
        {block.paragraphs.map((paragraph) => <p data-editorial-copy="true" key={paragraph}>{fill(paragraph)}</p>)}
        {block.points ? <ul>{block.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
        <InlineLinks lead={block.links_lead} links={block.links} />
      </div>
    </section>
  );
}

export function Checklist({ block }: { block: ChecklistBlock }) {
  return (
    <section className="guide-checks page-shell" data-page-module="checklist">
      <div><p className="eyebrow">Zum Abhaken</p><h2>{block.heading}</h2></div>
      <ol>{block.items.map((item, index) => <li key={item}><span>0{index + 1}</span><div><p>{item}</p></div></li>)}</ol>
    </section>
  );
}
