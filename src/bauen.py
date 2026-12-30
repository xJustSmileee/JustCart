"""Baut die Oberfläche, legt sie in das Android-Projekt und unterschreibt die Update-Datei."""
import base64, json, os, re, shutil, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

S = Path(__file__).resolve().parent
R = S.parent
A = R / 'projekt/app/src/main/assets'
lies = lambda n: (S / n).read_text('utf-8')
def schreib(p, t): p.parent.mkdir(parents=True, exist_ok=True); p.write_text(t, 'utf-8', newline='\n')

js = '"use strict";\n' + '\n'.join(lies(n) for n in ('quellen.js', 'waren.js', 'rechnen.js', 'bon.js', 'app.js'))
assert '</script>\n' not in js
js = js.replace('</script', '<\\/script')
h = lies('index.html').replace('/*CSS*/', lies('style.css')).replace('/*JS*/', js)
version = re.search('app-version" content="([^"]+)', h)[1]
schreib(A / 'index.html', h)

# Texterkennung (Tesseract) und Barcode-Leser (ZXing) liegen fest in der APK
kern = lies('ocr/tesseract-core-simd-lstm.wasm.js') + '\n;self.TesseractCore=self.TesseractCore||TesseractCore;\n' + lies('ocr/worker.min.js')
schreib(A / 'ocr/leser.js', lies('ocr/tesseract.min.js'))
schreib(A / 'ocr/kern.js', 'window.OCR_KERN=' + json.dumps(kern) + ';')
schreib(A / 'ocr/deutsch.js', 'window.OCR_DEUTSCH="' + base64.b64encode((S / 'ocr/deu.traineddata.gz').read_bytes()).decode() + '";')
schreib(A / 'ocr/LIZENZEN.txt', lies('ocr/LIZENZEN.txt'))
(A / 'zxing').mkdir(exist_ok=True)
for n in ('zxing.js', 'LIZENZ.txt'): shutil.copyfile(S / 'zxing' / n, A / 'zxing' / n)

# Unterschrift mit demselben Schlüssel wie die APK
k = Path('C:/AndroidTools/JustCart-Schluessel')
if (k / 'keystore.properties').exists():
    e = dict(z.split('=', 1) for z in (k / 'keystore.properties').read_text().split() if '=' in z)
    roh = h.encode('utf-8')
    pem = subprocess.run(['openssl', 'pkcs12', '-in', str(k / e['storeFile']), '-nocerts', '-nodes', '-passin', 'env:JCP'], env={**os.environ, 'JCP': e['storePassword']}, capture_output=True, check=True).stdout
    with TemporaryDirectory() as t:
        (Path(t) / 'k').write_bytes(pem)
        sig = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', str(Path(t) / 'k')], input=roh, capture_output=True, check=True).stdout
    (R / 'justcart.update').write_bytes(base64.b64encode(sig) + b'\n' + roh)
    print('Update unterschrieben')
print('Version', version, '-', len(h) // 1024, 'KB')
