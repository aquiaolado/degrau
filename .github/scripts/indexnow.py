"""Envia uma lista de endereços do degrau.eu ao IndexNow (Bing, Yandex, Seznam, Naver).
Uso: python3 indexnow.py urls.txt   (um endereço por linha; até 10 000 por pedido)
Páginas para pessoas primeiro; fichas técnicas (UC/UFCD) por último."""
import json, sys, urllib.request

CHAVE = "91af35692d16962cdec0326c928f03b3"
urls = list(dict.fromkeys(l.strip() for l in open(sys.argv[1]) if l.strip().startswith("https://degrau.eu/")))
urls.sort(key=lambda u: ("/uc/" in u or "/ufcd/" in u, u.count("/")))
for i in range(0, len(urls), 10000):
    corpo = json.dumps({"host": "degrau.eu", "key": CHAVE,
                        "keyLocation": f"https://degrau.eu/{CHAVE}.txt",
                        "urlList": urls[i:i + 10000]}).encode()
    pedido = urllib.request.Request("https://api.indexnow.org/indexnow", data=corpo,
                                    headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(pedido, timeout=60) as r:
            print(f"{len(urls[i:i + 10000])} endereços: HTTP {r.status}")
    except urllib.error.HTTPError as e:
        print(f"Erro HTTP {e.code}: {e.read()[:300]!r}")
        if e.code not in (200, 202): sys.exit(1)
