"""Completa esco_hierarquia_pt.json com os nomes da lista OVATE que não estão na árvore (transversais, competências soltas),
procurando-os na pesquisa da API ESCO (correspondência exata do nome inglês, sem maiúsculas).
Uso: python esco_completar_pesquisa.py hierarquia.json ovate_skill_l3_en.txt"""
import json, sys, time, urllib.request, urllib.parse
API = "https://ec.europa.eu/esco/api"
H = {"User-Agent": "Mozilla/5.0", "Accept": "application/json"}
def get(path, **q):
    u = API + path + "?" + urllib.parse.urlencode(q)
    for t in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=60) as r: return json.load(r)
        except Exception as ex: print("erro", ex); time.sleep(3 + 3 * t)
    return None
arq, lista = sys.argv[1], sys.argv[2]
d = json.load(open(arq, encoding="utf-8"))
en = {(v["en"] or "").lower() for v in d.values()}
falta = [l.strip() for l in open(lista, encoding="utf-8") if l.strip() and l.strip().lower() not in en]
def procura(nome, ver):
    q = {"selectedVersion": ver} if ver else {}
    r = get("/search", text=nome, language="en", limit=20, full="false", **q) or {}
    res = (r.get("_embedded") or {}).get("results") or []
    hit = next((x for x in res if (x.get("title") or "").lower() == nome.lower()), None)
    if not hit:
        # nomes antigos/alternativos: aceitar se aparecer nas etiquetas alternativas
        for x in res[:5]:
            c = get("/resource/concept", uri=x["uri"], language="en", **q) or {}
            alts = [a.lower() for a in (c.get("alternativeLabel") or {}).get("en", [])]
            if nome.lower() in alts: hit = x; break
    if not hit: return False
    c = get("/resource/concept", uri=hit["uri"], language="pt", **q) or {}
    pl = c.get("preferredLabel") or {}
    d[hit["uri"]] = {"nivel": None, "pt": pl.get("pt"), "en": pl.get("en") or hit.get("title"), "code": c.get("code"),
                     "origem": "pesquisa", "nome_ovate": nome, "tipo": hit.get("className"), "versao": ver or "atual"}
    return True
nao = []
for nome in falta:
    if not any(procura(nome, v) for v in (None, "v1.1.0", "v1.1.2")): nao.append(nome)
json.dump(d, open(arq, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("procurados", len(falta), "encontrados", len(falta) - len(nao)); print("sem correspondência:", nao)
