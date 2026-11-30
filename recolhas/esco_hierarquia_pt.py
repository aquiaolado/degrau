"""Nomes em português (e inglês) da hierarquia de competências ESCO (pilares, grupos e subgrupos, até nível 3,
incluindo os domínios de conhecimento ISCED-F). Uso: python esco_hierarquia_pt.py saida.json
Usa a API pública ESCO (https://ec.europa.eu/esco/api). Se os nomes dos campos não forem estes, adaptar."""
import json, sys, time, urllib.request, urllib.parse
API = "https://ec.europa.eu/esco/api"
UA = {"User-Agent": "Mozilla/5.0", "Accept": "application/json"}
def get(path, **q):
    u = API + path + "?" + urllib.parse.urlencode(q)
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r: return json.load(r)
        except Exception as ex:
            print("erro", u, ex); time.sleep(2 + 3 * t)
    return None
def filhos(d):
    out = []
    for k, v in (d.get("_links") or {}).items():
        if "narrower" in k.lower() or "topconcept" in k.lower():
            for x in (v if isinstance(v, list) else [v]):
                if isinstance(x, dict) and x.get("uri"): out.append(x["uri"])
    return out
def recurso(uri):
    for tipo in ("concept", "skill"):
        d = get(f"/resource/{tipo}", uri=uri, language="pt")
        if d: return d
    return None
saida, vistos = {}, set()
raiz = get("/resource/taxonomy", uri="http://data.europa.eu/esco/concept-scheme/skills-hierarchy", language="pt") \
    or get("/resource/conceptscheme", uri="http://data.europa.eu/esco/concept-scheme/skills-hierarchy", language="pt")
fila = [(u, 0) for u in filhos(raiz or {})]
print("topo:", len(fila))
while fila:
    uri, nivel = fila.pop(0)
    if uri in vistos or nivel > 3: continue
    vistos.add(uri)
    d = recurso(uri)
    if not d: continue
    pl = d.get("preferredLabel") or {}
    saida[uri] = {"nivel": nivel, "pt": pl.get("pt") or d.get("title"), "en": pl.get("en") or pl.get("en-us"), "code": d.get("code") or d.get("notation")}
    if not saida[uri]["en"]:
        e = get("/resource/concept", uri=uri, language="en") or {}
        saida[uri]["en"] = e.get("title")
    fila += [(u, nivel + 1) for u in filhos(d)]
    if len(saida) % 50 == 0: print(len(saida))
json.dump(saida, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("feito", len(saida))
