# -*- coding: utf-8 -*-
"""Lista mestra de entidades de formação vs oferta recolhida -> lacunas (Degrau).

Lista mestra: DGERT (páginas entidade/ do site, JSON-LD), SIGO (providers de todas as modalidades),
Centros Qualifica, IES da DGES.
Oferta: SIGO (CP + todas as modalidades), IEFP online, DGES, cursos livres (universidades, politécnicos, NAU, APD).
Saídas (nesta pasta): protocolares.json, lacunas.json, relatorio-lacunas.md
Sem rede: só lê ficheiros locais.
"""
import ast, glob, json, os, re, unicodedata
from collections import Counter, defaultdict

AQUI = os.path.dirname(os.path.abspath(__file__))
DESK = os.path.abspath(os.path.join(AQUI, "..", ".."))
CAT = os.path.join(DESK, "degrau-catalogo")
REPO = os.path.join(DESK, "degrau-recolhas-wt")
LIVRES2 = os.path.join(AQUI, "..", "livres-2")

STOP = r"\b(lda|limitada|unipessoal|s\.?a|sa|crl|ipss|associacao|de|da|do|das|dos|e|em|para|a|o|the|centro|formacao|profissional|escola|instituto|politecnico|superior)\b"


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def chave(s):
    return re.sub(r"\s+", " ", re.sub(STOP, " ", norm(s))).strip()


def sigla(s):
    m = re.match(r"^\s*([A-ZÇ][A-Z0-9Ç.\-]{2,12})\s*[-–—(:]", s or "")
    return norm(m.group(1)).replace(" ", "") if m else ""


def pt(v):
    if isinstance(v, str) and v.startswith("[{"):
        try:
            v = ast.literal_eval(v)
        except Exception:
            return v
    if isinstance(v, list):
        for x in v:
            if isinstance(x, dict) and x.get("language") == "pt":
                return x.get("value", "")
        return (v[0] or {}).get("value", "") if v and isinstance(v[0], dict) else ""
    return v or ""


def carrega(p):
    if not os.path.exists(p):
        print("falta ficheiro:", p)
        return None
    with open(p, encoding="utf-8") as f:
        return json.load(f)


# ------------------------------------------------------------ lista mestra
mestra = {}  # chave -> registo


def junta(nome, fonte, **kw):
    k = chave(nome)
    if not k:
        return
    r = mestra.setdefault(k, {"nome": nome, "fontes_registo": [], "sigla": sigla(nome)})
    if fonte not in r["fontes_registo"]:
        r["fontes_registo"].append(fonte)
    for a, b in kw.items():
        if b and not r.get(a):
            r[a] = b


# DGERT (páginas entidade/ do site)
n_dgert = 0
for f in glob.glob(os.path.join(REPO, "entidade", "*", "index.html")):
    h = open(f, encoding="utf-8").read()
    m = re.search(r'\{"@context":"https://schema.org","@type":"EducationalOrganization".*?\}(?=\s*</script>)', h, re.S)
    if not m:
        continue
    try:
        d = json.loads(m.group(0))
    except Exception:
        continue
    ad = d.get("address") or {}
    junta(d.get("name", ""), "DGERT", nif=d.get("taxID", ""), localidade=ad.get("addressLocality", ""),
          regiao=ad.get("addressRegion", ""), site=d.get("url", ""))
    n_dgert += 1

# SIGO providers
meta = carrega(os.path.join(AQUI, "_estado", "metadata.json")) or {}
conc = {c["value"]: pt(c["text"]) for c in meta.get("Concelhos", [])}
tipol = {t["value"]: pt(t["text"]) for t in meta.get("Tipologias", [])}
prov = []
for f in glob.glob(os.path.join(AQUI, "_estado", "prov", "*.json")):
    d = carrega(f) or {}
    if not d.get("ProviderName"):
        continue
    nome = pt(d["ProviderName"])
    p = {"id": d.get("ProviderId", ""), "nome": nome, "tipologia": tipol.get(d.get("TipologiaEntidade", ""), d.get("TipologiaEntidade", "")),
         "cod_tipologia": d.get("TipologiaEntidade", ""), "concelho": conc.get(d.get("Concelho", ""), ""), "regiao": d.get("Regiao", ""),
         "morada": re.sub(r"<[^>]+>", " ", pt(d.get("Morada"))).strip(), "telefone": d.get("Telefone", ""), "site": pt(d.get("Url")),
         "delegacao_iefp": d.get("DSRDesig", ""), "tutela": (d.get("TutelaDesig") or "").strip()}
    prov.append(p)
    fonte = {"T5": "IEFP gestão direta", "T6": "IEFP gestão participada"}.get(p["cod_tipologia"], "SIGO")
    junta(nome, fonte, concelho=p["concelho"], tipologia=p["tipologia"], site=p["site"])

prot = sorted([p for p in prov if p["cod_tipologia"] in ("T5", "T6")], key=lambda p: (p["cod_tipologia"], p["nome"]))
for p in prot:
    p["gestao"] = "participada (protocolar)" if p["cod_tipologia"] == "T6" else "direta"
with open(os.path.join(AQUI, "protocolares.json"), "w", encoding="utf-8") as f:
    json.dump({"fonte": "Portal da Oferta Formativa (SIGO) - providers, tipologias T5/T6", "nota":
               "Cada registo é um polo/centro com oferta no SIGO. Centros sem oferta registada no SIGO não aparecem aqui.",
               "total": len(prot), "centros": prot}, f, ensure_ascii=False, indent=1)

# Centros Qualifica
q = carrega(os.path.join(CAT, "centros-qualifica-para-claude.json")) or {"centros": []}
for c in q["centros"]:
    junta(c.get("nome", ""), "Centro Qualifica", concelho=c.get("concelho", ""))

# DGES
dges = carrega(os.path.join(CAT, "superior", "cursos.json")) or []
for c in dges:
    junta(c.get("ies_nome") or c.get("instituicao_texto", ""), "DGES")

# ------------------------------------------------------------ oferta
oferta = defaultdict(Counter)  # chave -> Counter(fonte)
por_sigla = defaultdict(set)
for k, r in mestra.items():
    if r["sigla"]:
        por_sigla[r["sigla"]].add(k)


def conta(nome, fonte, n=1):
    k = chave(nome)
    if k:
        oferta[k][fonte] += n


for fich, fonte in [(os.path.join(CAT, "escolas-profissionais", "escolas.json"), "SIGO CP"),
                    (os.path.join(AQUI, "oferta-todas.json"), "SIGO outras modalidades")]:
    d = carrega(fich)
    for c in (d or {}).get("cursos", []):
        conta(c.get("escola", ""), fonte)
for c in carrega(os.path.join(CAT, "iefp", "ofertas-2026-11-12.json")) or []:
    conta(c.get("entidade", ""), "IEFP online")
for c in dges:
    if not re.search(r"(?i)cessar|extint|revogad", c.get("estado", "")):
        conta(c.get("ies_nome") or c.get("instituicao_texto", ""), "DGES")
for fich in [os.path.join(CAT, "livres", "universidades.json"), os.path.join(CAT, "livres", "nau.json"),
             os.path.join(LIVRES2, "politecnicos.json"), os.path.join(LIVRES2, "apd.json")]:
    for c in carrega(fich) or []:
        conta(c.get("entidade", ""), "cursos livres")

# ------------------------------------------------------------ cruzamento
ofk = set(oferta)
lac, com = [], 0
for k, r in mestra.items():
    fontes = Counter(oferta.get(k, {}))
    if not fontes:
        # nome curto contido (ex.: "CENFIC" vs "CENFIC - Centro de Formação ...")
        for ok in ofk:
            if len(k) >= 8 and (ok.startswith(k + " ") or k.startswith(ok + " ")) and len(ok) >= 8:
                fontes.update(oferta[ok])
                break
    r["n_cursos"] = sum(fontes.values())
    r["fontes_oferta"] = dict(fontes)
    if r["n_cursos"]:
        com += 1
    else:
        lac.append(r)

lac.sort(key=lambda r: (",".join(r["fontes_registo"]), r["nome"]))
with open(os.path.join(AQUI, "lacunas.json"), "w", encoding="utf-8") as f:
    json.dump({"total_mestra": len(mestra), "com_oferta": com, "sem_oferta": len(lac), "entidades_sem_oferta": lac},
              f, ensure_ascii=False, indent=1)

# relatório
porfonte = Counter()
porfonte_lac = Counter()
for r in mestra.values():
    for f_ in r["fontes_registo"]:
        porfonte[f_] += 1
        if not r["n_cursos"]:
            porfonte_lac[f_] += 1
verif = {}
for nome in ["CENFIC", "CITEFORMA", "CENJOR", "CINEL", "Sector Alimentar", "CENFIM", "CEPRA", "MODATEX", "CICCOPN"]:
    hits = [r for k, r in mestra.items() if norm(nome) in norm(r["nome"])]
    verif[nome] = (len(hits), sum(r["n_cursos"] for r in hits))
L = ["# Lacunas: lista mestra de entidades vs oferta recolhida", "",
     f"- Entidades na lista mestra (nomes distintos): **{len(mestra)}** (DGERT {n_dgert} páginas, SIGO {len(prov)} polos, Qualifica {len(q['centros'])}, IES da DGES)",
     f"- Com oferta recolhida: **{com}** · sem oferta: **{len(lac)}**",
     f"- Centros IEFP (gestão direta + participada) com oferta no SIGO: {len(prot)} polos → protocolares.json", "",
     "## Por fonte de registo", "", "| Fonte | Entidades | Sem oferta | % com oferta |", "|---|---:|---:|---:|"]
for f_, n in porfonte.most_common():
    L.append(f"| {f_} | {n} | {porfonte_lac[f_]} | {round(100 * (n - porfonte_lac[f_]) / n)}% |")
L += ["", "## Verificação de centros pedidos", "", "| Nome | Registos | Cursos |", "|---|---:|---:|"]
L += [f"| {k} | {a} | {b} |" for k, (a, b) in verif.items()]
L += ["", "## Notas", "",
      "- Cruzamento por nome normalizado (sem acentos, sem 'Lda', 'Centro', 'Formação', etc.); pode falhar quando a mesma entidade tem nomes muito diferentes nas fontes.",
      "- A DGERT certifica entidades que muitas vezes não publicam oferta em portais públicos (formação à medida para empresas): é a maior fonte de 'sem oferta'.",
      "- Os centros Qualifica fazem RVCC (não cursos); entram como sem oferta quando a escola/entidade não tem cursos noutras fontes.",
      "- Lista completa em lacunas.json (campo entidades_sem_oferta).", ""]
with open(os.path.join(AQUI, "relatorio-lacunas.md"), "w", encoding="utf-8") as f:
    f.write("\n".join(L))
print(f"mestra {len(mestra)} | com oferta {com} | sem {len(lac)} | protocolares {len(prot)}")
print(dict(porfonte), dict(porfonte_lac))
print(verif)
