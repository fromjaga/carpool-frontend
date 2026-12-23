// `expo export -p web`-ийн дараа ажиллуулна. dist-ийг дурын static host-ын дэд хавтаснаас,
// мөн sandbox iframe (жишээ нь claude.ai artifact) дотроос ажиллахаар болгоно:
// - _expo/ → expo/ ("_"-ээр эхэлсэн хавтас зарим host-д хориотой)
// - index.html дахь script, favicon-ийг харьцангуй зам болгоно
// - JS доторх "/assets/..." зургийг хуудасны хавтаснаас ачаална
// - history.pushState/replaceState sandbox-д алдаа шидвэл URL-гүйгээр үргэлжлүүлнэ
import {
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'dist';

if (existsSync(join(dist, '_expo'))) renameSync(join(dist, '_expo'), join(dist, 'expo'));

const HEAD_SCRIPT = `<script>
(function () {
  window.__ZAMDAA_BASE__ = location.pathname.replace(/[^/]*$/, '');
  ['pushState', 'replaceState'].forEach(function (k) {
    var orig = history[k];
    history[k] = function (state, title, url) {
      try { return orig.call(history, state, title, url); }
      catch (e) { try { return orig.call(history, state, title); } catch (e2) {} }
    };
  });
})();
</script>`;

const indexPath = join(dist, 'index.html');
let html = readFileSync(indexPath, 'utf8');
html = html
  .replaceAll('src="/_expo/', 'src="./expo/')
  .replaceAll('href="/_expo/', 'href="./expo/')
  .replaceAll('href="/favicon.ico"', 'href="./favicon.ico"')
  .replace('<html lang="en">', '<html lang="mn">')
  .replace('<head>', `<head>\n${HEAD_SCRIPT}`);
writeFileSync(indexPath, html);

const jsDir = join(dist, 'expo/static/js/web');
let patched = 0;
for (const file of readdirSync(jsDir).filter((f) => f.endsWith('.js'))) {
  const p = join(jsDir, file);
  const src = readFileSync(p, 'utf8');
  const out = src.replaceAll('uri:"/assets/', 'uri:(window.__ZAMDAA_BASE__||"/")+"assets/');
  if (out !== src) {
    writeFileSync(p, out);
    patched++;
  }
  if (out.includes('/_expo/static/')) throw new Error(`${file}: /_expo/static зам үлдсэн`);
}

// "_"-ээр эхэлсэн файл, хавтас үлдсэн эсэхийг шалгана.
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? [p, ...walk(p)] : [p];
  });
const bad = walk(dist).filter((p) =>
  relative(dist, p)
    .split('/')
    .some((part) => part.startsWith('_')),
);
if (bad.length) throw new Error(`"_"-ээр эхэлсэн зам: ${bad.slice(0, 5).join(', ')}`);

console.log(`OK: expo/ хавтас, index.html засав, ${patched} JS файлд зургийн зам засав`);
