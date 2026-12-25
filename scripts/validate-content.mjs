// Content validation safety net (Phase 1, 2026-12-25). Runs before every
// build: an orphan page, broken related link or a page missing from
// llms.txt / chatbot KB fails the build instead of going live silently.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const errors = [];
const warnings = [];

const services = JSON.parse(read("src/data/services.json"));
const registry = JSON.parse(read("src/data/service-registry.json"));
const llms = read("public/llms.txt");
const chatbot = read("supabase/functions/chat/index.ts");
const blogTs = read("src/data/blog.ts");
const blogSlugs = [...blogTs.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);

const slugs = services.map((p) => p.slug);
if (new Set(slugs).size !== slugs.length) errors.push("duplicate slug in services.json");
if (JSON.stringify(registry.map((r) => r.slug)) !== JSON.stringify(slugs))
  errors.push("service-registry.json out of sync — run: node scripts/generate-registry.mjs");

for (const p of services) {
  for (const f of ["label", "group", "updatedAt", "title", "description", "h1", "pricing"])
    if (!p[f]) errors.push(`${p.slug}: missing "${f}"`);
  for (const f of ["intro", "painPoints", "included", "steps", "faqs", "related", "blogLinks"])
    if (!Array.isArray(p[f]) || p[f].length === 0) errors.push(`${p.slug}: "${f}" empty`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.updatedAt ?? "")) errors.push(`${p.slug}: updatedAt not YYYY-MM-DD`);
  for (const r of p.related ?? []) if (!slugs.includes(r)) errors.push(`${p.slug}: related "${r}" does not exist`);
  for (const b of p.blogLinks ?? []) if (!blogSlugs.includes(b.slug)) errors.push(`${p.slug}: blogLink "${b.slug}" not in blog.ts`);
  if (!llms.includes(`/${p.slug}`)) errors.push(`${p.slug}: missing from public/llms.txt`);
  if (!chatbot.includes(`/${p.slug}`)) errors.push(`${p.slug}: missing from chatbot KB (supabase/functions/chat/index.ts)`);
}

for (const slug of blogSlugs) {
  if (!existsSync(join(root, "src/content/blog", `${slug}.md`)))
    errors.push(`blog "${slug}": src/content/blog/${slug}.md missing`);
}

// Duplicate pricing paragraphs across pages: warn (SEO thin-content risk),
// do not fail — some shared pricing text is intentional.
const pricingSeen = new Map();
for (const p of services) {
  if (pricingSeen.has(p.pricing)) warnings.push(`identical pricing paragraph: ${pricingSeen.get(p.pricing)} + ${p.slug}`);
  else pricingSeen.set(p.pricing, p.slug);
}

warnings.forEach((w) => console.warn(`validate-content WARN: ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`validate-content ERROR: ${e}`));
  process.exit(1);
}
console.log(`validate-content: OK (${services.length} service pages, ${blogSlugs.length} blog posts, ${warnings.length} warnings)`);
