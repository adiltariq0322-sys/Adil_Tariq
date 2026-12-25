// Content registry generator (Phase 1, 2026-12-25).
// src/data/services.json is the ONE source for service/industry/country
// pages. This derives the lightweight registry (slug/label/group/date)
// that App routes, the footer and sitemap lastmod read — so a new page
// is one services.json entry, not 6 hand-edited slug lists. The full
// services.json stays out of the homepage bundle; this file is ~2KB.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const services = JSON.parse(readFileSync(join(root, "src/data/services.json"), "utf8"));

const registry = services.map((p) => {
  for (const field of ["slug", "label", "group", "updatedAt"]) {
    if (!p[field]) throw new Error(`generate-registry: ${p.slug ?? "?"} missing "${field}" in services.json`);
  }
  return { slug: p.slug, label: p.label, group: p.group, updatedAt: p.updatedAt };
});

writeFileSync(
  join(root, "src/data/service-registry.json"),
  JSON.stringify(registry, null, 2) + "\n"
);
console.log(`generate-registry: ${registry.length} pages -> src/data/service-registry.json`);
