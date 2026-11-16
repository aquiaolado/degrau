# -*- coding: utf-8 -*-
"""Recolha dos cursos de ensino superior registados na DGES (SIMGES, público).

Fases:
  python recolha_simges.py listagem            -> cursos-listagem.json/.csv, instituicoes.json
  python recolha_simges.py detalhes --horas 6  -> completa cursos com a página de cada curso
                                                  (retoma onde parou; guarda em detalhes.jsonl)
  python recolha_simges.py juntar              -> cursos.json / cursos.csv (listagem + detalhes)

Respeita o robots.txt da DGES (Crawl-delay: 10): >= 10 s entre pedidos, um de cada vez.
Pára com 403/429 ou erros repetidos. Sem login, só páginas públicas.
"""
import csv, json, os, re, sys, time, argparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import limite_dges
import requests
from bs4 import BeautifulSoup

BASE = "https://www.dges.gov.pt/simges/public/www/"
SEARCH = BASE + "cursos_instituicoes"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0 Safari/537.36")
DELAY = 60  # 1 pedido por minuto: a DGES respondia 429 mesmo a 20 s
HERE = os.path.dirname(os.path.abspath(__file__))

TIPOS = {"1": "Licenciatura - 1.º ciclo", "3": "Mestrado - 2.º ciclo", "2": "Mestrado Integrado",
         "4": "Doutoramento - 3.º ciclo", "5": "Curso técnico superior profissional"}
ESTADOS = {"1": "Ativo", "2": "A cessar"}

S = requests.Session()
S.headers.update({"User-Agent": UA, "Accept-Language": "pt-PT,pt;q=0.9"})
_last = [0.0]
_err = [0]


class Stop(Exception):
    pass


def get(url, params=None):
    for attempt in range(3):
        limite_dges.esperar()  # 1 pedido/min no total, partilhado com os outros scripts da DGES
        _last[0] = time.time()
        try:
            r = S.get(url, params=params, timeout=120)
        except requests.RequestException as e:
            _err[0] += 1
            print("  erro de rede:", e, file=sys.stderr)
            if _err[0] >= 6:
                raise Stop("demasiados erros de rede")
            time.sleep(30)
            continue
        if r.status_code in (403, 429):
            limite_dges.pausar(7200)
            raise Stop(f"HTTP {r.status_code} em {r.url} (Retry-After: {r.headers.get('Retry-After', '-')})")
        if r.status_code >= 500:
            _err[0] += 1
            if _err[0] >= 6:
                raise Stop("demasiados erros 5xx")
            time.sleep(30)
            continue
        r.raise_for_status()
        if "landing.dges.gov.pt" in r.url:
            raise Stop("redirecionado para landing.dges.gov.pt: " + url)
        return r.content
    raise Stop("falhou 3 vezes: " + url)


def clean(s):
    return re.sub(r"\s+", " ", s or "").strip()


def soup(b):
    return BeautifulSoup(b, "html.parser")


# ---------------------------------------------------------------- listagem
def pesquisa_cursos(extra):
    p = [("plid", "372"), ("filter_0", "true"), ("filter_1", "")] + extra
    s = soup(get(SEARCH, p))
    out = []
    for tr in s.select("table tbody tr"):
        a = tr.find("a", href=re.compile(r"/cursos/\d+"))
        if not a:
            continue
        td = [clean(x.get_text()) for x in tr.find_all("td")]
        out.append({"id": re.search(r"/cursos/(\d+)", a["href"]).group(1),
                    "registo": td[0], "nome": td[1], "ects": td[2], "estado": td[3],
                    "instituicao_texto": td[4]})
    tot = s.select_one("#valor-total")
    return out, clean(tot.get_text()) if tot else ""


def options(s, sel_id):
    el = s.find("select", id=sel_id)
    return [(o.get("value"), clean(o.get_text())) for o in el.find_all("option")]


def listagem():
    t0 = time.time()
    form = soup(get(SEARCH, [("plid", "372")]))
    areas = options(form, "filter_3")
    distritos = options(form, "filter_4")
    subs = options(form, "filter_12")
    ensino = options(form, "filter_13")
    cursos = {}
    contagens = {}
    # 1) por tipo e estado
    for est, en in ESTADOS.items():
        for tp, tn in TIPOS.items():
            rows, tot = pesquisa_cursos([("filter_2[]", tp), ("filter_5[]", est)])
            contagens[f"{tn} | {en}"] = len(rows)
            print(f"  {tn} / {en}: {len(rows)} ({tot})")
            for r in rows:
                c = cursos.setdefault(r["id"], r)
                c["tipo"] = tn
    todos_tipos = [("filter_2[]", t) for t in TIPOS]
    todos_estados = [("filter_5[]", e) for e in ESTADOS]
    # 2) atributos por filtros (uma pesquisa por valor, todos os tipos e estados)
    # (os filtros de subsistema/tipo de ensino não se aplicam à pesquisa de cursos;
    #  esses dados vêm das instituições, em ligar())
    for campo, sel, opts in (("distrito", "filter_4[]", distritos),
                             ("area_estudo", "filter_3[]", areas)):
        n = 0
        for v, nome in opts:
            rows, tot = pesquisa_cursos(todos_tipos + todos_estados + [(sel, v)])
            for r in rows:
                if r["id"] in cursos:
                    c = cursos[r["id"]]
                    if campo == "area_estudo":
                        c.setdefault(campo, [])
                        if nome not in c[campo]:
                            c[campo].append(nome)
                    else:
                        c[campo] = nome if not c.get(campo) else c[campo] + " | " + nome
                    n += 1
            print(f"  {campo}={nome}: {len(rows)}")
        print(f"  {campo}: {n} marcações")
    lst = sorted(cursos.values(), key=lambda c: int(c["id"]))
    for c in lst:
        c["url"] = BASE + "cursos/" + c["id"]
        if isinstance(c.get("area_estudo"), list):
            c["area_estudo"] = " | ".join(c["area_estudo"])
    with open(os.path.join(HERE, "cursos-listagem.json"), "w", encoding="utf-8") as f:
        json.dump(lst, f, ensure_ascii=False, indent=1)
    escreve_csv("cursos-listagem.csv", lst)
    # 3) instituições
    inst = instituicoes(subs, ensino, form)
    with open(os.path.join(HERE, "instituicoes.json"), "w", encoding="utf-8") as f:
        json.dump(inst, f, ensure_ascii=False, indent=1)
    with open(os.path.join(HERE, "contagens.json"), "w", encoding="utf-8") as f:
        json.dump(contagens, f, ensure_ascii=False, indent=1)
    print(f"Cursos: {len(lst)} | instituições/UO: {len(inst)} | tempo {time.time()-t0:.0f}s")
    ligar()


def _norm(x):
    import unicodedata
    x = unicodedata.normalize("NFKD", (x or "").lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in x if not unicodedata.combining(c))).strip()


def ligar():
    """Liga cada curso à sua instituição (IES) pelo nome e copia subsistema/tipo de ensino."""
    lst = json.load(open(os.path.join(HERE, "cursos-listagem.json"), encoding="utf-8"))
    inst = json.load(open(os.path.join(HERE, "instituicoes.json"), encoding="utf-8"))
    ies = sorted([i for i in inst if i["nivel"] == "ies"], key=lambda i: -len(i["nome"]))
    uos = [i for i in inst if i["nivel"] == "uo"]
    sem = 0
    for c in lst:
        t = _norm(c["instituicao_texto"])
        alvo = next((i for i in ies if t == _norm(i["nome"]) or t.startswith(_norm(i["nome"]) + " ")), None)
        if alvo is None:  # tenta pela UO ("UO - IES" ou "IES - UO")
            for u in uos:
                if _norm(u["nome"]) == t or set(_norm(u["nome"]).split()) == set(t.split()):
                    alvo = next((i for i in ies if i["id"] == u.get("ies_id")), None)
                    break
        for k in ("subsistema", "tipo_ensino"):
            c.pop(k, None)
        if alvo:
            c["ies_id"], c["ies_nome"] = alvo["id"], alvo["nome"]
            c["subsistema"] = alvo.get("subsistema", "")
            c["tipo_ensino"] = alvo.get("tipo_ensino", "")
        else:
            sem += 1
    with open(os.path.join(HERE, "cursos-listagem.json"), "w", encoding="utf-8") as f:
        json.dump(lst, f, ensure_ascii=False, indent=1)
    escreve_csv("cursos-listagem.csv", lst)
    print(f"Ligação a instituições: {len(lst)-sem} ligados, {sem} sem instituição")


def pesquisa_inst(extra):
    p = [("plid", "372"), ("filter_10", "true"), ("filter_11", "")] + extra
    s = soup(get(SEARCH, p))
    out = []
    for a in s.find_all("a", href=re.compile(r"/detalhes_(ies|uo)/\d+")):
        m = re.search(r"/detalhes_(ies|uo)/(\d+)", a["href"])
        td = a.find_parent("td")
        tipo = ""
        if td is not None:
            sib = td.find_next_sibling("td")
            tipo = clean(sib.get_text()) if sib else ""
        out.append({"nivel": m.group(1), "id": m.group(2), "nome": clean(a.get_text()),
                    "tipo_ensino": tipo, "url": a["href"]})
    return out


def instituicoes(subs, ensino, form):
    base = pesquisa_inst([])
    # liga cada UO à IES em que aparece (ordem do HTML: IES seguida das suas UO)
    items, cur = {}, None
    for it in base:
        key = it["nivel"] + it["id"]
        if it["nivel"] == "ies":
            cur = it
        elif cur is not None:
            it["ies_id"], it["ies_nome"] = cur["id"], cur["nome"]
        items.setdefault(key, it)
    distr_inst = options(form, "filter_14")
    for campo, sel, opts in (("subsistema", "filter_12[]", subs),
                             ("distrito", "filter_14[]", distr_inst)):
        for v, nome in opts:
            rows = pesquisa_inst([(sel, v)])
            for r in rows:
                k = r["nivel"] + r["id"]
                if k in items:
                    c = items[k]
                    c[campo] = nome if not c.get(campo) else c[campo] + " | " + nome
            print(f"  inst {campo}={nome}: {len(rows)}")
    return list(items.values())


# ---------------------------------------------------------------- detalhes
def parse_curso(cid, b):
    s = soup(b)
    # a página tem um bloco por registo (sufixo _0, _1, ...); o último é o atual
    panes = {}
    for lab in s.find_all("label"):
        fid = lab.get("for") or ""
        m = re.search(r"_(\d+)$", fid)
        if not m:
            continue
        n = int(m.group(1))
        d = panes.setdefault(n, {})
        k = clean(lab.get_text()).replace("*", "").strip()
        el = s.find(id=fid)
        if el is None:
            if "ECTS" in k:  # o ECTS vem dentro da própria label
                d["ECTS"] = clean(k.replace("ECTS", ""))
            continue
        if el.name == "input":
            v = el.get("value", "")
        else:
            v = el.get_text(" ", strip=True)
            a = el.find("a", href=re.compile(r"detalhes_uo/(\d+)"))
            if a:
                d["uo_id"] = re.search(r"detalhes_uo/(\d+)", a["href"]).group(1)
        if "ECTS" in k and not v:
            v = k.replace("ECTS", "")
            k = "ECTS"
        d[k] = clean(v)
    rec = {"id": cid}
    if panes:
        rec.update(panes[max(panes)])
    regs = []
    for x in re.findall(r"R/(?:A-)?[A-Za-z]+ \d+/\d{4}(?:/AL\d+)?", s.get_text(" ")):
        if x not in regs:
            regs.append(x)
    rec["registos"] = " | ".join(regs)
    rec["registo_atual"] = regs[-1] if regs else ""
    rec["historico"] = [{"registo": regs[i] if i < len(regs) else "",
                         "data": panes[i].get("Data de registo", ""),
                         "estado_registo": panes[i].get("Estado do registo", "")}
                        for i in sorted(panes)]
    # percursos e acreditação (tabelas)
    tabs = []
    for t in s.find_all("table"):
        ths = [clean(x.get_text()) for x in t.find_all("th")]
        rows = [[clean(x.get_text()) for x in tr.find_all("td")] for tr in t.find_all("tr")]
        rows = [r for r in rows if any(r)]
        if rows:
            tabs.append({"cab": ths, "linhas": rows})
    rec["tabelas"] = tabs
    acr = [t for t in tabs if any("acredita" in c.lower() for c in t["cab"])]
    if acr and acr[0]["linhas"]:
        l = acr[0]["linhas"][0]
        rec["acreditacao"] = " | ".join(l)
    txt = s.get_text(" ")
    m = re.search(r"Percurso\(s\)(.{0,600}?)(A estrutura curricular|Limite fixado|Entidade)", txt, re.S)
    if m:
        rec["percursos"] = clean(m.group(1))
    return rec


def manter_acordado(on):
    """Impede o Windows de suspender só enquanto o script corre (não muda as definições)."""
    try:
        import ctypes
        ES_CONTINUOUS, ES_SYSTEM_REQUIRED = 0x80000000, 0x00000001
        ctypes.windll.kernel32.SetThreadExecutionState(
            ES_CONTINUOUS | ES_SYSTEM_REQUIRED if on else ES_CONTINUOUS)
    except Exception:
        pass


def detalhes(horas, incluir_cessar=False):
    manter_acordado(True)
    try:
        _detalhes(horas, incluir_cessar)
    finally:
        manter_acordado(False)


def _detalhes(horas, incluir_cessar):
    lst = json.load(open(os.path.join(HERE, "cursos-listagem.json"), encoding="utf-8"))
    path = os.path.join(HERE, "detalhes.jsonl")
    feitos = set()
    if os.path.exists(path):
        for line in open(path, encoding="utf-8"):
            try:
                feitos.add(json.loads(line)["id"])
            except Exception:
                pass
    falta = [c for c in lst if c["id"] not in feitos
             and (incluir_cessar or c.get("estado") == "Ativo")]
    # ativos primeiro; dentro deles, licenciaturas e mestrados integrados primeiro
    def prio(c):
        t = (c.get("tipo") or "").lower()
        if t.startswith("licenciatura") or "integrado" in t:
            return 0
        if t.startswith("curso t"):
            return 1
        if t.startswith("mestrado"):
            return 2
        return 3
    falta.sort(key=lambda c: (c.get("estado") != "Ativo", prio(c), int(c["id"])))
    print(f"Feitos {len(feitos)}, faltam {len(falta)} (~{len(falta)*DELAY/3600:.1f} h)")
    t0 = time.time()
    n = 0
    with open(path, "a", encoding="utf-8") as f:
        try:
            for c in falta:
                if time.time() - t0 > horas * 3600:
                    print("Limite de horas atingido.")
                    break
                rec = parse_curso(c["id"], get(BASE + "cursos/" + c["id"]))
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
                f.flush()
                n += 1
                if n % 50 == 0:
                    print(f"  {n} detalhes ({time.time()-t0:.0f}s)")
        except Stop as e:
            print("PARAGEM:", e, file=sys.stderr)
    print(f"Detalhes nesta corrida: {n}")


def juntar():
    lst = json.load(open(os.path.join(HERE, "cursos-listagem.json"), encoding="utf-8"))
    det = {}
    p = os.path.join(HERE, "detalhes.jsonl")
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            r = json.loads(line)
            det[r["id"]] = r
    for c in lst:
        if c["id"] in det:
            d = dict(det[c["id"]])
            d.pop("id", None)
            c["detalhe"] = d
    with open(os.path.join(HERE, "cursos.json"), "w", encoding="utf-8") as f:
        json.dump(lst, f, ensure_ascii=False, indent=1)
    flat = []
    for c in lst:
        row = {k: v for k, v in c.items() if k != "detalhe"}
        for k, v in (c.get("detalhe") or {}).items():
            if k != "tabelas":
                row["d_" + k] = v
        flat.append(row)
    escreve_csv("cursos.csv", flat)
    print(f"cursos.json: {len(lst)} cursos, {len(det)} com detalhe")


def escreve_csv(nome, rows):
    cols = []
    for r in rows:
        for k in r:
            if k not in cols:
                cols.append(k)
    with open(os.path.join(HERE, nome), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, cols, delimiter=";", extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow({k: (json.dumps(v, ensure_ascii=False) if isinstance(v, (list, dict)) else v)
                        for k, v in r.items()})


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("fase", choices=["listagem", "ligar", "detalhes", "juntar"])
    ap.add_argument("--horas", type=float, default=6)
    ap.add_argument("--incluir-cessar", action="store_true", help="também cursos a cessar")
    a = ap.parse_args()
    try:
        {"listagem": listagem, "ligar": ligar, "detalhes": lambda: detalhes(a.horas, a.incluir_cessar), "juntar": juntar}[a.fase]()
    except Stop as e:
        print("PARAGEM:", e, file=sys.stderr)
        sys.exit(2)
