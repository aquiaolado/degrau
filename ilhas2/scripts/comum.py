"""Funções comuns: pedidos com pausa, 3 tentativas e cache (para retomar)."""
import hashlib, html, json, os, re, time
import urllib.request, urllib.error

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(BASE, 'cache')
SAIDA = os.path.join(BASE, 'saida')
os.makedirs(CACHE, exist_ok=True); os.makedirs(SAIDA, exist_ok=True)
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
FALHAS = []


def obter(url, binario=False, pausa=0.7, data=None, headers=None):
    """Devolve o conteúdo (str ou bytes). Usa cache em disco; 3 tentativas."""
    chave = hashlib.md5((url + (data.decode() if isinstance(data, bytes) else (data or ''))).encode()).hexdigest()
    ext = '.bin' if binario else '.html'
    f = os.path.join(CACHE, 'u_' + chave + ext)
    if os.path.exists(f) and os.path.getsize(f) > 0:
        b = open(f, 'rb').read()
        return b if binario else b.decode('utf-8', 'replace')
    ultimo = None
    for i in range(3):
        try:
            h = {'User-Agent': UA, 'Accept-Language': 'pt-PT,pt;q=0.9'}
            if headers: h.update(headers)
            if isinstance(data, str): data = data.encode()
            req = urllib.request.Request(url, data=data, headers=h)
            with urllib.request.urlopen(req, timeout=60) as r:
                b = r.read()
            open(f, 'wb').write(b)
            time.sleep(pausa)
            return b if binario else b.decode('utf-8', 'replace')
        except Exception as e:
            ultimo = e
            time.sleep(2 * (i + 1))
    FALHAS.append({'url': url, 'erro': str(ultimo)})
    return None


def texto(h):
    """HTML -> texto com quebras de linha."""
    h = re.sub(r'(?is)<(script|style|noscript).*?</\1>', '', h)
    h = re.sub(r'(?i)<(br|/p|/li|/tr|/h\d|/div|/td|/th)[^>]*>', '\n', h)
    t = html.unescape(re.sub(r'<[^>]+>', ' ', h))
    linhas = [re.sub(r'[ \t\xa0​]+', ' ', l).strip() for l in t.split('\n')]
    return '\n'.join(l for l in linhas if l)


def gravar(nome, dados):
    with open(os.path.join(SAIDA, nome), 'w', encoding='utf-8') as fh:
        json.dump(dados, fh, ensure_ascii=False, indent=1)


def limpa(s):
    if s is None: return None
    s = re.sub(r'\s+', ' ', str(s)).strip(' -;,')
    return s or None
