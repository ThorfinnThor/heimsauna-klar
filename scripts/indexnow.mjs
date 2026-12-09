// Tells Bing and the other IndexNow engines about pages that changed in the last
// deployment. Runs from .github/workflows/indexnow.yml after a push to main.
//
// The key is not a secret: IndexNow fetches /<key>.txt from the site to confirm that the
// request comes from the operator of the domain.
//
// Usage:
//   node scripts/indexnow.mjs --before before-sitemap.xml   wait for the new sitemap, report changed URLs
//   node scripts/indexnow.mjs --all                         report every sitemap URL once
import { readFile } from "node:fs/promises";

export const INDEXNOW_KEY = "1ca41ace43103e9b26b86b0d245ddea5";
const SITE = process.env.SITE_URL ?? "https://selectyoursauna.com";

export function parseSitemap(xml) {
  const entries = new Map();
  for (const match of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = match[1].match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim();
    if (!loc) continue;
    entries.set(loc, match[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim() ?? "");
  }
  return entries;
}

// New URLs and URLs whose lastmod moved. Removed URLs are left alone.
export function changedUrls(before, after) {
  return [...after].filter(([loc, lastmod]) => before.get(loc) !== lastmod).map(([loc]) => loc);
}

async function text(path) {
  const response = await fetch(new URL(path, SITE), { headers: { "cache-control": "no-cache" } });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.text();
}

async function assertKeyLive() {
  if ((await text(`/${INDEXNOW_KEY}.txt`)).trim() !== INDEXNOW_KEY) throw new Error("The key file does not match");
}

async function submit(urls) {
  const host = new URL(SITE).host;
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `https://${host}/${INDEXNOW_KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: HTTP ${response.status} for ${urls.length} URLs`);
  for (const url of urls) console.log(`  ${url}`);
  if (response.status >= 400) process.exitCode = 1;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--all")) {
    await assertKeyLive();
    await submit([...parseSitemap(await text("/sitemap.xml")).keys()]);
    return;
  }
  const before = parseSitemap(await readFile(args[args.indexOf("--before") + 1], "utf8"));
  // Cloudflare builds main on its own. Wait until the new sitemap is live; a push that
  // changes no page leaves it unchanged, and then there is nothing to report.
  for (let attempt = 0; attempt < 48; attempt += 1) {
    const urls = changedUrls(before, parseSitemap(await text(`/sitemap.xml?indexnow=${Date.now()}`)));
    if (urls.length > 0) {
      // Checked only now: the key file arrives with the same deployment as the new sitemap.
      await assertKeyLive();
      await submit(urls);
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 15_000));
  }
  console.log("The sitemap did not change within 12 minutes; nothing reported.");
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
