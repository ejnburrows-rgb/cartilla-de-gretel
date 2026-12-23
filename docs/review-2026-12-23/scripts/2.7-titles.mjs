// 4.3 — every place that names Lessons 17 and 18.
import fs from "node:fs"; import { launch, newPage, BASE } from "./lib.mjs";
const [out, label] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await launch(); const found = {};
const grab = async (page) => page.evaluate(() => [...new Set([...document.querySelectorAll("*")].flatMap((e) => [e.getAttribute?.("aria-label"), e.childElementCount === 0 ? e.textContent : null, e.tagName === "OPTION" ? e.textContent : null]).filter((t) => t && t.length < 90 && /(consonante|Lecci[oó]n (17|18)|letra|\bRR?rr?\b|^rr$|^RR$|^R$)/i.test(t) && /(\bRr\b|rr\b|RR|\bR\b|17|18)/.test(t)).map((t) => t.trim().replace(/\s+/g, " ")))]);
for (const size of [390, 1366]) for (const [name, url, sel] of [["list", "/cartilla/lecciones", ".lc-lesson-grid"], ["lesson17", "/cartilla/leccion/17", ".native-lesson-viewer"], ["lesson18", "/cartilla/leccion/18", ".native-lesson-viewer"], ["review18", "/cartilla/leccion/18?modo=review", "text=Repaso final"], ["flipchart18", "/cartilla/presentar/18", "body"], ["practice", "/cartilla/practica", "body"]]) {
  const page = await newPage(b, size); await page.goto(BASE + url, { waitUntil: "domcontentloaded" }); await page.locator(sel).first().waitFor({ timeout: 30000 }); await page.waitForTimeout(2500);
  if (name === "list") { const t = page.locator(".lc-lesson-grid > *").nth(16); await t.scrollIntoViewIfNeeded(); await page.evaluate(() => { const g = document.querySelector(".lc-lesson-grid").children[16]; window.scrollTo(0, g.getBoundingClientRect().top + scrollY - 140); }); await page.waitForTimeout(500); }
  await page.screenshot({ path: `${out}/${label}-${name}-${size}.png` }); (found[name] ??= {})[size] = await grab(page); await page.context().close();
}
await b.close(); fs.writeFileSync(`${out}/${label}.json`, JSON.stringify(found, null, 1)); for (const [k, v] of Object.entries(found)) console.log(k, JSON.stringify(v[1366]));
