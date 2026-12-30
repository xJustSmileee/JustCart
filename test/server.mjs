// Nur zum Testen am PC: zeigt die Oberfläche und holt die Preisseiten stellvertretend für die App
import http from 'http'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const A = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../projekt/app/src/main/assets'), OK = /^https:\/\/(www\.penny\.de|www\.aldi-nord\.de|api\.aldi-sued\.de|filiale\.kaufland\.de|www\.lidl\.de|www\.edeka\.de|prices\.openfoodfacts\.org|world\.openfoodfacts\.org)\//;
http.createServer(async (q, a) => {
  const u = new URL(q.url, 'http://x');
  if (u.pathname === '/holen') { const z = u.searchParams.get('u'); if (!OK.test(z)) { a.writeHead(403); return a.end(); } try { const r = await fetch(z, {headers: {'User-Agent': 'JustCart/1.0 (Android)'}}); a.writeHead(r.status, {'Content-Type': 'text/plain; charset=utf-8'}); a.end(await r.text()); } catch (e) { a.writeHead(502); a.end(); } return; }
  const f = path.join(A, u.pathname === '/' ? 'index.html' : u.pathname); if (!f.startsWith(A) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); }
  a.writeHead(200, {'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}); fs.createReadStream(f).pipe(a);
}).listen(8137, '127.0.0.1');
