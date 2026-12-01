"""Lê as capturas feitas no navegador da app (saídas do javascript_tool gravadas em cache/navegador/*.json)
e devolve os blocos de texto '@@PAGE <url>\n...' já descodificados."""
import glob, json, os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def blocos(padrao='*.json'):
    out = {}
    for f in sorted(glob.glob(os.path.join(BASE, 'cache', 'navegador', padrao))):
        d = json.load(open(f, encoding='utf-8'))
        txt = '\n'.join(x.get('text', '') for x in d if isinstance(x, dict))
        for m in re.finditer(r'"@@PAGE (?:[^"\\]|\\.)*"', txt):
            s = json.loads(m.group(0)).rstrip()
            url, _, corpo = s[len('@@PAGE '):].partition('\n')
            out[url.strip()] = corpo
    return out
