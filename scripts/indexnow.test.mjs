import assert from "node:assert/strict";
import test from "node:test";
import { changedUrls, parseSitemap } from "./indexnow.mjs";

const sitemap = (rows) => `<urlset>${rows.map(([loc, lastmod]) => `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`).join("")}</urlset>`;

test("reports new pages and pages with a new lastmod, nothing else", () => {
  const before = parseSitemap(sitemap([["https://a/x/", "2026-11-01"], ["https://a/y/", "2026-11-01"], ["https://a/gone/", "2026-10-01"]]));
  const after = parseSitemap(sitemap([["https://a/x/", "2026-11-01"], ["https://a/y/", "2026-12-09"], ["https://a/new/", "2026-12-09"]]));
  assert.deepEqual(changedUrls(before, after), ["https://a/y/", "https://a/new/"]);
});

