import { writeFile } from 'node:fs/promises';
import { loadEnv } from 'vite';

const env = loadEnv('pages', process.cwd(), '');
const base = env.VITE_BASE_PATH || '/Bodenidpp/';
if (!base.startsWith('/') || !base.endsWith('/')) {
  throw new Error('VITE_BASE_PATH must start and end with /.');
}

// GitHub Pages has no Express history fallback. Return a small redirect page
// for unknown paths; main.jsx restores the original URL before React Router
// starts, so refreshes and shared property/CRM links continue to work.
const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex" />
  <title>BodenDip Properties</title>
  <script>
    (function () {
      var base = ${JSON.stringify(base)};
      var path = window.location.pathname;
      if (path.indexOf(base) === 0 && path.length > base.length) {
        var route = path.slice(base.length) + window.location.search + window.location.hash;
        window.location.replace(base + '?__bodendip_route=' + encodeURIComponent(route));
      } else {
        window.location.replace(base);
      }
    }());
  </script>
</head>
<body>
  <p>جارٍ فتح صفحة BodenDip… <a href="${base}">العودة إلى الموقع</a></p>
  <noscript>يرجى تفعيل JavaScript لعرض المعاينة، أو <a href="${base}">فتح الصفحة الرئيسية</a>.</noscript>
</body>
</html>
`;

await writeFile(new URL('../dist/404.html', import.meta.url), html);
await writeFile(new URL('../dist/.nojekyll', import.meta.url), '');
console.log(`Prepared GitHub Pages SPA fallback for ${base}`);
