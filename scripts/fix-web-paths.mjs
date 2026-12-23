// `expo export -p web`-ийн дараа ажиллуулна: dist-ийг дурын дэд хавтаснаас (static host) нээгдэхээр болгоно.
// - index.html: /_expo, /favicon.ico → харьцангуй зам
// - JS bundle: "/assets/..." зургуудыг хуудасны хавтаснаас ачаална
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const BASE_SCRIPT =
  '<script>window.__ZAMDAA_BASE__=location.pathname.replace(/[^/]*$/,"");</script>';

const indexPath = join(dist, 'index.html');
let html = readFileSync(indexPath, 'utf8');
html = html
  .replaceAll('src="/_expo/', 'src="./_expo/')
  .replaceAll('href="/_expo/', 'href="./_expo/')
  .replaceAll('href="/favicon.ico"', 'href="./favicon.ico"')
  .replace('<head>', `<head>\n    ${BASE_SCRIPT}`);
writeFileSync(indexPath, html);

const jsDir = join(dist, '_expo/static/js/web');
let patched = 0;
for (const file of readdirSync(jsDir).filter((f) => f.endsWith('.js'))) {
  const p = join(jsDir, file);
  const src = readFileSync(p, 'utf8');
  const out = src.replaceAll('uri:"/assets/', 'uri:(window.__ZAMDAA_BASE__||"/")+"assets/');
  if (out !== src) {
    writeFileSync(p, out);
    patched++;
  }
  if (out.includes('"/_expo/static/js/web/')) {
    throw new Error(
      `${file}: асинхрон chunk-ийн абсолют зам үлдсэн (asyncRoutes унтраасан эсэхийг шалга)`,
    );
  }
}
console.log(`index.html засав, ${patched} JS файлд зургийн зам засав`);
