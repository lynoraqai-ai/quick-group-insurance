import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const root = process.cwd();
const dist = path.join(root, "dist");
const baseHtml = await readFile(path.join(dist, "index.html"), "utf8");
const vite = await createServer({
  root,
  configFile: path.join(root, "vite.config.ts"),
  logLevel: "error",
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const [{ App }, seo] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx"),
    vite.ssrLoadModule("/src/seo.ts"),
  ]);

  for (const page of Object.keys(seo.routePaths).filter((key) => key !== "quote")) {
    const metadata = seo.pageSeo[page];
    const canonical = `${seo.siteUrl}${seo.routePaths[page]}`;
    const html = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(metadata.title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, meta("name", "description", metadata.description))
      .replace(/<meta name="robots" content="[^"]*"\s*\/>/, meta("name", "robots", "index,follow,max-image-preview:large"))
      .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
      .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, meta("property", "og:title", metadata.title))
      .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, meta("property", "og:description", metadata.description))
      .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, meta("property", "og:url", canonical))
      .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, meta("name", "twitter:title", metadata.title))
      .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, meta("name", "twitter:description", metadata.description))
      .replace(/<script id="structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/, `<script id="structured-data" type="application/ld+json">${JSON.stringify(seo.structuredDataFor(page))}</script>`)
      .replace('<div id="root"></div>', `<div id="root">${renderToString(React.createElement(App, { initialPage: page }))}</div>`);

    const relativeDir = seo.routePaths[page].replace(/^\/+|\/+$/g, "");
    const outputDir = relativeDir ? path.join(dist, relativeDir) : dist;
    await mkdir(outputDir, { recursive: true });
    await writeFile(path.join(outputDir, "index.html"), html, "utf8");
  }

  const locations = Object.keys(seo.routePaths)
    .filter((page) => page !== "quote")
    .map((page) => `  <url><loc>${seo.siteUrl}${seo.routePaths[page]}</loc></url>`)
    .join("\n");
  await writeFile(path.join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations}\n</urlset>\n`, "utf8");
  await writeFile(path.join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${seo.siteUrl}/sitemap.xml\n`, "utf8");
} finally {
  await vite.close();
}

function meta(attribute, name, content) {
  return `<meta ${attribute}="${escapeHtml(name)}" content="${escapeHtml(content)}" />`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
