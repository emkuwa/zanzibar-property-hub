import fs from "node:fs";
const pages = JSON.parse(
  fs.readFileSync(
    new URL("./src/content/seo-pages.json", import.meta.url),
    "utf8",
  ),
);
const robots = fs.readFileSync(new URL("./public/robots.txt", import.meta.url), "utf8");
fs.writeFileSync(new URL("./server/seo-robots.ts", import.meta.url), `/** Generated from public/robots.txt. */\nexport const ROBOTS_TXT = ${JSON.stringify(robots)};\n`);
export const paths = [
  "/",
  "/areas",
  "/guides",
  "/blog",
  ...pages.map((p) => p.path),
];
fs.writeFileSync(new URL("./src/content/route-paths.json", import.meta.url), JSON.stringify(paths.filter(p => p !== "/"), null, 2) + "\n");
const lastModified = (route) => {
  const record = pages.find((p) => p.path === route);
  if (record) return record.modified || record.published;
  if (route === "/") return fs.readFileSync(new URL("./src/content/business.ts", import.meta.url), "utf8").match(/REVIEWED = "(\d{4}-\d{2}-\d{2})"/)[1];
  const kind = { "/areas": "area", "/guides": "guide", "/blog": "article" }[route];
  return pages.filter((p) => p.kind === kind).map((p) => p.modified || p.published).sort().at(-1) || "2026-11-07";
};
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((path) => `<url><loc>https://www.zanziinvest.com${path}</loc><lastmod>${lastModified(path)}</lastmod></url>`).join("\n")}\n</urlset>\n`;
fs.writeFileSync(new URL("./public/sitemap.xml", import.meta.url), xml);
fs.writeFileSync(
  new URL("./server/seo-sitemap.ts", import.meta.url),
  `/** Generated from reviewed content by generate-sitemap.js. */\nexport const SITEMAP_XML = ${JSON.stringify(xml)};\n`,
);
const old = [
  ["/invest-in-zanzibar", "/guides"],
  ["/buy-property-in-zanzibar", "/guides"],
  ["/paje-villas-for-sale", "/areas/paje"],
  ["/nungwi-beachfront-property", "/areas/nungwi"],
  ["/jambiani-villas-for-sale", "/areas/jambiani"],
  ["/developers", "/#enquiry"],
  ["/partners", "/#enquiry"],
];
for (const page of pages.filter((p) => p.kind === "area")) {
  const area = page.path.split("/").pop();
  for (const type of [
    "property",
    "villa",
    "hotel",
    "resort",
    "apartment",
    "land",
    "beachfront-villa",
    "boutique-hotel",
    "holiday-rental",
    "tourism-property",
    "investment-property",
    "beachfront-property",
    "tourism-land",
  ])
    old.push([`/buy-${type}-in-${area}-zanzibar`, page.path]);
}
const config = {
  cleanUrls: true,
  trailingSlash: false,
  redirects: old.map(([source, destination]) => ({
    source,
    destination,
    permanent: true,
  })),
  headers: [
    {
      source: "/dashboard",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    },
  ],
  rewrites: [
    { source: "/api/:path*", destination: "/api/:path*" },
    { source: "/sitemap.xml", destination: "/api/sitemap" },
    { source: "/robots.txt", destination: "/api/robots" },
    { source: "/dashboard", destination: "/index.html" },
  ],
};
fs.writeFileSync(
  new URL("./vercel.json", import.meta.url),
  JSON.stringify(config, null, 2) + "\n",
);
console.log(
  `Generated ${paths.length} sitemap URLs and ${old.length} legacy redirects.`,
);
