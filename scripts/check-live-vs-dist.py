"""Сверка живого calk.kg со сборкой dist/: страница новая, старая, обрезанная или с ошибкой (403 и т.п.).

Запросы с паузой 2 с — хостинг банит IP за всплеск. Код выхода 1, если есть обрезанные или ошибки.
Запуск после выкладки: python3 scripts/check-live-vs-dist.py
"""
import hashlib
import os
import time
import urllib.request

DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
pages = []
for root, _dirs, files in os.walk(DIST):
    if "index.html" in files and "/assets" not in root:
        rel = os.path.relpath(root, DIST)
        pages.append("/" if rel == "." else f"/{rel}/")
pages.sort()
new = old = bad = err = 0
lines = []
for p in pages:
    local = open(os.path.join(DIST, p.strip("/"), "index.html"), "rb").read()
    try:
        req = urllib.request.Request(f"https://calk.kg{p}?cb={int(time.time())}", headers={"User-Agent": UA, "Accept-Encoding": "identity"})
        live = urllib.request.urlopen(req, timeout=30).read()
    except Exception as e:  # noqa: BLE001
        err += 1
        lines.append(f"ERR {p} {e}")
        time.sleep(2)
        continue
    if hashlib.md5(live).digest() == hashlib.md5(local).digest():
        new += 1
    elif not live.rstrip().endswith(b"</html>"):
        bad += 1
        lines.append(f"TRUNCATED {p} {len(live)}/{len(local)}")
    else:
        old += 1
        lines.append(f"OLD {p}")
    time.sleep(2)
print(f"pages {len(pages)}: new {new}, old {old}, truncated {bad}, errors {err}")
print("\n".join(lines))

import sys  # noqa: E402
sys.exit(1 if (bad or err) else 0)
