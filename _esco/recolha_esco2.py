"""Recolhe da ESCO (API oficial da Comissão Europeia, em português) as profissões candidatas
para cada nome em profissoes.json. Segunda volta: pesquisa os termos de termos.json. Saída: esco-pt-2.json. Uso: python recolha_esco2.py"""
import json, time, urllib.request, urllib.parse, os
API = "https://ec.europa.eu/esco/api"
def get(path, **q):
    u = f"{API}/{path}?" + urllib.parse.urlencode(q)
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"Accept": "application/json"}), timeout=60) as r:
                return json.load(r)
        except Exception as ex:
            print("  erro", ex); time.sleep(5 * (t + 1))
    return None
profs = [{"nome": t} for t in json.load(open("termos.json", encoding="utf-8"))]
ja = json.load(open("esco-pt.json", encoding="utf-8"))["ocupacoes"]
out = json.load(open("esco-pt-2.json", encoding="utf-8")) if os.path.exists("esco-pt-2.json") else {"pesquisas": {}, "ocupacoes": {}}
for i, p in enumerate(profs):
    n = p["nome"]
    if n in out["pesquisas"]: continue
    d = get("search", text=n, type="occupation", language="pt", limit=6) or {}
    res = [{"uri": r["uri"], "titulo": r.get("title")} for r in d.get("_embedded", {}).get("results", [])]
    out["pesquisas"][n] = res
    for r in res[:5]:
        if r["uri"] in out["ocupacoes"] or r["uri"] in ja: continue
        o = get("resource/occupation", uri=r["uri"], language="pt")
        if not o: continue
        L = o.get("_links", {})
        tit = lambda k: [x.get("title") for x in L.get(k, [])]
        out["ocupacoes"][r["uri"]] = {
            "titulo": o.get("title"), "codigo": o.get("code"),
            "descricao": (o.get("description") or {}).get("pt", {}).get("literal"),
            "descricao_en": (o.get("description") or {}).get("en", {}).get("literal"),
            "rotulos": (o.get("alternativeLabel") or {}).get("pt", []),
            "essenciais": tit("hasEssentialSkill"), "opcionais": tit("hasOptionalSkill"),
            "isco": [x.get("title") for x in L.get("broaderIscoGroup", [])],
        }
    print(i + 1, "/", len(profs), n, "->", res[0]["titulo"] if res else "-")
    if i % 10 == 0: json.dump(out, open("esco-pt-2.json", "w", encoding="utf-8"), ensure_ascii=False)
json.dump(out, open("esco-pt-2.json", "w", encoding="utf-8"), ensure_ascii=False)
print("feito:", len(out["pesquisas"]), "pesquisas,", len(out["ocupacoes"]), "ocupações")
