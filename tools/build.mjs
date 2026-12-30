// Builds dist/ for the hosted site (Cloudflare). GitHub Pages keeps serving the repository as it is.
//   node tools/build.mjs            ready to publish; stops if the legal pages aren't finished
//   node tools/build.mjs --draft    for local work and CI
// Pages can hold parts that only exist on the hosted site: <!--hosted ... --> and, in sw.js, /*hosted ... */.
// <!--static-->...<!--/static--> is the opposite: it's left out here.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url)), out = `${root}dist/`;
const draft = process.argv.includes("--draft");
const SITE = (process.env.SITE_URL || "https://wortbahn.app").replace(/\/$/, "") + "/", OLD = "https://timonim.github.io/German-Class/";
const pages = ["index.html", "welcome.html", "welcome-next.html", "design.html", "impressum.html", "privacy.html"];
const problems = [];

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
// Only what the site needs. The repository also holds tools, notes and reference material.
cpSync(`${root}assets`, `${out}assets`, { recursive: true });
cpSync(`${root}server/public`, out, { recursive: true });
cpSync(`${root}manifest.webmanifest`, `${out}manifest.webmanifest`);

for (const page of pages) {
  if (!existsSync(root + page)) { problems.push(`${page} is missing`); continue; }
  const html = readFileSync(root + page, "utf8")
    .replace(/<!--static-->[\s\S]*?<!--\/static-->/g, "")
    .replace(/<!--hosted\s+([\s\S]*?)\s*-->/g, "$1")
    .replaceAll(OLD, SITE);
  if (html.includes('class="todo"')) problems.push(`${page} still has unfinished details, marked in yellow`);
  writeFileSync(out + page, html);
}
writeFileSync(`${out}sw.js`, readFileSync(`${root}sw.js`, "utf8").replace(/\/\*hosted\s+([\s\S]*?)\*\//g, "$1"));
writeFileSync(`${out}robots.txt`, `User-agent: *\nDisallow: /api/\nSitemap: ${SITE}sitemap.xml\n`);
writeFileSync(`${out}sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "welcome.html"].map(p => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}\n</urlset>\n`);

for (const problem of problems) console.log(`${draft ? "Note" : "STOP"}: ${problem}`);
if (problems.length && !draft) { rmSync(out, { recursive: true }); process.exit(1); }
console.log(`Built dist/ for ${SITE}${draft ? " (draft)" : ""}`);
