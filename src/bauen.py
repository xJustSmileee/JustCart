"""Baut die Oberfläche, legt sie in das Android-Projekt und unterschreibt die Update-Datei."""
import base64, json, os, re, shutil, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

S = Path(__file__).resolve().parent
R = S.parent
A = R / 'projekt/app/src/main/assets'
lies = lambda n: (S / n).read_text('utf-8')
def schreib(p, t): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(t, 'utf-8', newline='\n')

js = '"use strict";\n' + '\n'.join(lies(n) for n in ('quellen.js', 'waren.js', 'rechnen.js', 'bon.js', 'kuerzel.js', 'app.js'))
assert '</script>\n' not in js
js = js.replace('</script', '<\\/script')
h = lies('index.html').replace('/*CSS*/', lies('style.css')).replace('/*JS*/', js)
version = re.search('app-version" content="([^"]+)', h)[1]
# Prospektpreise reisen in der App mit dem Update; die Webapp lädt sie mit preise.json
p = R / 'daten/prospekte.json'
a = h.replace('null/*PROSPEKT*/', json.dumps({'l': json.loads(p.read_text('utf-8'))['l']}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') if p.exists() else 'null')
p = R / 'daten/bons.json'
a = a.replace('null/*BONS*/', json.dumps({'l': json.loads(p.read_text('utf-8'))['l']}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') if p.exists() else 'null')
p = R / 'daten/rewe.json'
a = a.replace('null/*REWE*/', p.read_text('utf-8').replace('\n', '').replace('</', '<\\/') if p.exists() else 'null')
p = R / 'daten/online.json'
a = a.replace('null/*ONLINE*/', p.read_text('utf-8').replace('\n', '').replace('</', '<\\/') if p.exists() else 'null')
schreib(A / 'index.html', a)

# Texterkennung (Tesseract) und Barcode-Leser (ZXing) liegen fest in der APK
kern = lies('ocr/tesseract-core-simd-lstm.wasm.js') + '\n;self.TesseractCore=self.TesseractCore||TesseractCore;\n' + lies('ocr/worker.min.js')
schreib(A / 'ocr/leser.js', lies('ocr/tesseract.min.js'))
schreib(A / 'ocr/kern.js', 'window.OCR_KERN=' + json.dumps(kern) + ';')
schreib(A / 'ocr/deutsch.js', 'window.OCR_DEUTSCH="' + base64.b64encode((S / 'ocr/deu.traineddata.gz').read_bytes()).decode() + '";')
schreib(A / 'ocr/LIZENZEN.txt', lies('ocr/LIZENZEN.txt'))
(A / 'zxing').mkdir(exist_ok=True)
for n in ('zxing.js', 'LIZENZ.txt'): shutil.copyfile(S / 'zxing' / n, A / 'zxing' / n)

# Webapp: dieselbe Seite, dazu Symbole und Offline-Speicher. Die Preise kommen aus src/preise.mjs
W = R / 'web'
kopf = '<meta name="app-web" content="1"><meta name="robots" content="noindex"><meta name="theme-color" content="#10162A"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">\n'
w = h.replace("blob: data:\">", "blob: data:; connect-src 'self' https://world.openfoodfacts.org https://qfthudqxzqwcbtqjuawr.supabase.co\">", 1).replace('<title>', kopf + '<title>', 1)
assert 'connect-src' in w and 'app-web"' in w
schreib(W / 'index.html', w)
for o in ('ocr', 'zxing'): shutil.copytree(A / o, W / o, dirs_exist_ok=True)
for f in (S / 'web').iterdir(): shutil.copyfile(f, W / f.name)

# Unterschrift mit demselben Schlüssel wie die APK
k = Path('C:/AndroidTools/JustCart-Schluessel')
if (k / 'keystore.properties').exists():
    e = dict(z.split('=', 1) for z in (k / 'keystore.properties').read_text().split() if '=' in z)
    roh = a.encode('utf-8')
    pem = subprocess.run(['openssl', 'pkcs12', '-in', str(k / e['storeFile']), '-nocerts', '-nodes', '-passin', 'env:JCP'], env={**os.environ, 'JCP': e['storePassword']}, capture_output=True, check=True).stdout
    with TemporaryDirectory() as t:
        (Path(t) / 'k').write_bytes(pem)
        sig = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', str(Path(t) / 'k')], input=roh, capture_output=True, check=True).stdout
    (R / 'justcart.update').write_bytes(base64.b64encode(sig) + b'\n' + roh)
    print('Update unterschrieben')
print('Version', version, '-', len(a.encode()) // 1024, 'KB')
