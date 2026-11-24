# -*- coding: utf-8 -*-
"""Recolha das escolas e cursos profissionais por concelho (Degrau).

Fonte oficial: Portal da Oferta Formativa (ANQEP / SIGO, Ministério da Educação)
  https://www.ofertaformativa.gov.pt  ->  API pública https://www.ofertaformativa.gov.pt/api/
  - /metadata/learningopportunity      (tabelas: concelhos, áreas, qualificações, tipologias)
  - /learningopportunity?modalidade=CP  (lista paginada, máx. 100 por página)
  - /providers/{id}                     (escola: morada, concelho, agrupamento, código DGEEC)
Distritos: distritos.json (CAOP/DGT via geoapi.pt).

Uso:  python recolha_escolas_prof.py [--modalidades CP,CEHT] [--pausa 3]
Retomável: cada resposta fica em _estado/ e não volta a ser pedida.
"""
import argparse, json, os, re, sys, time, unicodedata, urllib.robotparser
from datetime import datetime, timezone
import requests

AQUI = os.path.dirname(os.path.abspath(__file__))
EST = os.path.join(AQUI, "_estado")
SITE = "https://www.ofertaformativa.gov.pt"
API = SITE + "/api/"
UA = "DegrauBot/1.0 (+https://degrau.eu)"
FONTE = "Portal da Oferta Formativa (ANQEP/SIGO) - ofertaformativa.gov.pt"

S = requests.Session()
S.headers.update({"User-Agent": UA, "Accept": "application/json"})
_ultimo = [0.0]
PAUSA = 3.0
FALHAS = []


def log(*a):
    print(datetime.now().strftime("%H:%M:%S"), *a, flush=True)


def robots_ok():
    rp = urllib.robotparser.RobotFileParser()
    try:
        r = S.get(SITE + "/robots.txt", timeout=30)
        if r.status_code >= 400:
            return True  # sem robots.txt -> permitido
        rp.parse(r.text.splitlines())
        return rp.can_fetch(UA, API + "learningopportunity")
    except Exception:
        return True


def obter(caminho, params=None, cache=None):
    """GET com cache em disco e máx. 1 pedido a cada PAUSA segundos."""
    if cache and os.path.exists(cache):
        with open(cache, encoding="utf-8") as f:
            return json.load(f)
    for tent in range(4):
        espera = PAUSA - (time.time() - _ultimo[0])
        if espera > 0:
            time.sleep(espera)
        _ultimo[0] = time.time()
        try:
            r = S.get(API + caminho, params=params, timeout=60)
            if r.status_code == 200:
                d = r.json()
                if cache:
                    tmp = cache + ".tmp"
                    with open(tmp, "w", encoding="utf-8") as f:
                        json.dump(d, f, ensure_ascii=False)
                    os.replace(tmp, cache)
                return d
            if r.status_code == 404:
                return None
            log("HTTP", r.status_code, caminho, "tentativa", tent + 1)
        except Exception as e:
            log("erro", caminho, e)
        time.sleep(10 * (tent + 1))
    FALHAS.append(caminho)
    return None


def pt(v):
    """Extrai o texto em português de [{'language':..,'value':..}]."""
    if v is None:
        return ""
    if isinstance(v, str):
        return v
    if isinstance(v, dict):
        return pt(v.get("text", v.get("value", "")))
    if isinstance(v, list):
        for x in v:
            if isinstance(x, dict) and x.get("language") == "pt":
                return x.get("value", "") or ""
        for x in v:
            if isinstance(x, dict) and "value" in x:
                return x.get("value", "") or ""
    return ""


def limpa_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", s).strip()


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def ano_letivo(data):
    m = re.match(r"(\d{4})-(\d{2})", data or "")
    if not m:
        return ""
    a, mes = int(m.group(1)), int(m.group(2))
    a0 = a if mes >= 8 else a - 1
    return f"{a0}/{a0 + 1}"


def main():
    global PAUSA
    ap = argparse.ArgumentParser()
    ap.add_argument("--modalidades", default="CP")
    ap.add_argument("--pausa", type=float, default=3.0)
    a = ap.parse_args()
    PAUSA = max(3.0, a.pausa)
    os.makedirs(os.path.join(EST, "prov"), exist_ok=True)
    os.makedirs(os.path.join(EST, "lista"), exist_ok=True)
    agora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    if not robots_ok():
        log("robots.txt não permite a recolha. A parar.")
        sys.exit(1)

    meta = obter("metadata/learningopportunity", cache=os.path.join(EST, "metadata.json"))
    concelhos = {c["value"]: pt(c["text"]) for c in meta["Concelhos"]}
    tipologias = {t["value"]: pt(t["text"]) for t in meta["Tipologias"]}
    quals = {}
    for q in meta["Qualificacoes"]:
        quals.setdefault((norm(pt(q["text"])), q.get("NiveisQNQ", "")), q["value"])
    with open(os.path.join(AQUI, "distritos.json"), encoding="utf-8") as f:
        dist = {norm(k): v["distrito"] for k, v in json.load(f)["municipios"].items()}

    def distrito_de(conc):
        if "(Algarve)" in conc:  # Lagoa (Algarve) vs Lagoa (Açores)
            return "Faro"
        d = dist.get(norm(conc), "")
        if d.startswith("Ilha"):
            ra = "Região Autónoma da Madeira" if ("Madeira" in d or "Porto Santo" in d) else "Região Autónoma dos Açores"
            return f"{ra} ({d})"
        return d

    # 1) listas paginadas
    ofertas = []
    contagem_api = {}
    for mod in [m.strip() for m in a.modalidades.split(",") if m.strip()]:
        off, total = 0, None
        while total is None or off < total:
            d = obter("learningopportunity",
                      params={"modalidade": mod, "languageCode": "PT", "offset": off, "limit": 100},
                      cache=os.path.join(EST, "lista", f"{mod}_{off:06d}.json"))
            if d is None:
                log("falhou página", mod, off)
                off += 100
                if total is None:
                    break
                continue
            total = d.get("Count", 0)
            contagem_api[mod] = total
            L = d.get("LearningOpportunity", [])
            ofertas += [(mod, x) for x in L]
            if off % 1000 == 0:
                log(mod, "página", off, "de", total)
            if not L:
                break
            off += 100
    log("ofertas na lista:", len(ofertas))

    # 2) escolas (providers)
    ids = sorted({str(((x.get("Extra") or {}).get("Entidade") or {}).get("Id", "")) for _, x in ofertas} - {""})
    log("escolas distintas:", len(ids))
    prov = {}
    for i, pid in enumerate(ids, 1):
        prov[pid] = obter(f"providers/{pid}", cache=os.path.join(EST, "prov", f"{pid}.json")) or {}
        if i % 100 == 0:
            log("escolas", i, "/", len(ids))

    # 3) registos
    regs, vistos = [], set()
    for mod, x in ofertas:
        lid = str(x.get("LearningOpportunityId", ""))
        if lid in vistos:
            continue
        vistos.add(lid)
        ex = x.get("Extra") or {}
        of = ex.get("Oferta") or {}
        ent = ex.get("Entidade") or {}
        p = prov.get(str(ent.get("Id", "")), {})
        titulo = pt(x.get("Title"))
        curso = re.sub(r"^(Cursos?\s+Profissiona(l|is)\s+de\s+)", "", titulo, flags=re.I).strip()
        nivel = (x.get("NqfLevel") or {}).get("value", "")
        areas = [pt(t) for ta in (x.get("ThematicAreas") or []) for t in (ta.get("ThematicAreas1997") or [])]
        conc = concelhos.get(p.get("Concelho", ""), "")
        tip = tipologias.get(p.get("TipologiaEntidade", ""), "")
        subtip = tipologias.get(p.get("SubTipologiaEntidade", ""), "")
        natureza = pt(p.get("ProviderType")) or pt(x.get("ProviderType"))
        if p.get("TipologiaEntidade") == "T3":
            tipo = "escola profissional" + (" pública" if natureza == "Público" else " privada" if natureza == "Privado" else "")
        elif natureza == "Público":
            tipo = "pública"
        elif natureza == "Privado":
            tipo = "privada"
        else:
            tipo = ""
        regs.append({
            "escola": pt(p.get("ProviderName")) or pt(x.get("ProviderName")),
            "agrupamento": pt((p.get("Agrupamento") or {}).get("Desig")),
            "tipo": tipo,
            "tipologia_entidade": " / ".join(t for t in (tip, subtip) if t),
            "morada": limpa_html(pt(p.get("Morada"))),
            "concelho": conc,
            "distrito": distrito_de(conc),
            "regiao": p.get("Regiao", "") or pt(((x.get("CourseLocation") or [{}])[0]).get("CourseLocationInfo")),
            "codigo_dges_ou_escola": str(p.get("CodigoDGEEC", "") or ""),
            "codigo_agrupamento": str((p.get("Agrupamento") or {}).get("Codigo", "") or ""),
            "telefone": str(p.get("Telefone", "") or ""),
            "site_escola": pt(p.get("Url")) or pt(x.get("Url")),
            "latitude": p.get("Latitude", ""),
            "longitude": p.get("Longitude", ""),
            "curso": curso,
            "modalidade": pt(of.get("ModalidadeDesig")) or mod,
            "area_cnq": "; ".join(areas),
            "codigo_qualificacao": quals.get((norm(curso), nivel), ""),
            "nivel_qnq": nivel.replace("LEVEL_", ""),
            "ano_letivo": ano_letivo(pt(x.get("StartDate"))),
            "inicio": pt(x.get("StartDate")),
            "fim": pt(of.get("DataFim")),
            "estado_oferta": pt(of.get("Estado")),
            "numero_turmas": of.get("NumTurmas", ""),
            "codigo_oferta": str(of.get("Codigo", "") or ""),
            "url": f"{SITE}/#/pesquisa-cursos/{lid}",
            "fonte": FONTE,
            "recolhido_em": agora,
        })

    regs.sort(key=lambda r: (r["distrito"], r["concelho"], r["escola"], r["curso"]))
    with open(os.path.join(AQUI, "oferta-todas.json"), "w", encoding="utf-8") as f:
        json.dump({"fonte": FONTE, "api": API, "recolhido_em": agora,
                   "modalidades": a.modalidades, "total": len(regs), "cursos": regs},
                  f, ensure_ascii=False, indent=1)

    # 4) relatório
    from collections import Counter
    esc = {(r["escola"], r["concelho"]) for r in regs}
    por_dist = Counter(r["distrito"] or "(sem distrito)" for r in regs)
    por_tipo = Counter(r["tipo"] or "(sem tipo)" for r in regs)
    por_ano = Counter(r["ano_letivo"] or "(sem ano)" for r in regs)
    sem = {k: sum(1 for r in regs if not r[k]) for k in
           ("morada", "concelho", "distrito", "codigo_dges_ou_escola", "codigo_qualificacao", "area_cnq")}
    L = [f"# Recolha de escolas e cursos profissionais", "",
         f"- Fonte: {FONTE} — API pública {API}",
         f"- Distritos: distritos.json (CAOP/DGT via geoapi.pt)",
         f"- Recolhido em: {agora}",
         f"- Modalidades: {a.modalidades} (contagem anunciada pela API: {contagem_api})",
         f"- Cursos (ofertas) gravados: {len(regs)}",
         f"- Escolas distintas: {len(esc)}  | concelhos com oferta: {len({r['concelho'] for r in regs if r['concelho']})}",
         f"- Pedidos falhados: {len(FALHAS)}" + (" — " + ", ".join(FALHAS[:20]) if FALHAS else ""), "",
         "## Por tipo", *[f"- {k}: {v}" for k, v in por_tipo.most_common()], "",
         "## Por ano letivo de início", *[f"- {k}: {v}" for k, v in sorted(por_ano.items())], "",
         "## Por distrito / região autónoma", *[f"- {k}: {v}" for k, v in sorted(por_dist.items())], "",
         "## Campos vazios", *[f"- {k}: {v}" for k, v in sem.items()], "",
         "## Notas",
         "- Cada registo é uma oferta (curso numa escola, com ano de início). O mesmo curso pode surgir em vários anos letivos.",
         "- codigo_dges_ou_escola = código DGEEC da escola (o usado no InfoEscolas).",
         "- codigo_qualificacao: tabela de qualificações do próprio portal, cruzada pelo nome do curso e nível QNQ; vazio quando não há correspondência exata.",
         "- Nada é inventado: campos vazios = o portal não indica.",
         "- Cobertura: o portal só tem Portugal continental (regiões Norte a Algarve). Açores e Madeira não aparecem; as ofertas regionais estão nas fontes das ilhas (pasta ilhas/).",
         "- O ano letivo vem da data de início do curso: cada ciclo de 3 anos aparece com o ano em que começou (2024/25, 2025/26, 2026/27).", ""]
    with open(os.path.join(AQUI, "relatorio-todas.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))
    log("FEITO:", len(regs), "cursos,", len(esc), "escolas, falhas:", len(FALHAS))


if __name__ == "__main__":
    main()
