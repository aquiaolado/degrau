# -*- coding: utf-8 -*-
"""Recolha das escolas básicas e secundárias de Portugal + indicadores InfoEscolas (Degrau, ponto 16).

Fontes (todas oficiais e gratuitas):
  1. InfoEscolas (DGEEC/MECI) - ficheiros oficiais "Bases de dados" (https://infoescolas.medu.pt/bds.asp):
     InfoEscolasAAAA_<nível>_DadosPorEscola.xlsx e _DadosPorUO.xlsx (só Portugal continental).
     -> lista de escolas com alunos em cada nível e indicadores do último ano.
  2. Portal da Oferta Formativa (ANQEP/SIGO, MECI) - API pública https://www.ofertaformativa.gov.pt/api/
     -> morada, código postal, coordenadas, site, telefone, natureza, agrupamento, níveis/modalidades.
     (só continente)
  3. Bases de dados dos exames nacionais ENES/ENEB (JNE/DGEEC, publicadas no InfoEscolas, ficheiros .mdb)
     -> tabela tblEscolas: código, nome, distrito, concelho, natureza; inclui Açores e Madeira
        (só escolas com provas/exames: 3.º ciclo e secundário).

Uso:  python recolha_infoescolas.py [--pausa 1.0] [--sem-oferta]
Retomável: todas as respostas ficam em _estado/ e não voltam a ser pedidas.
Requer: requests, openpyxl, pyodbc (+ "Microsoft Access Driver", já existe no Windows com Office).
"""
import argparse, glob, html, json, os, re, sys, time, zipfile
from collections import Counter, defaultdict
from datetime import datetime

import requests
import openpyxl

AQUI = os.path.dirname(os.path.abspath(__file__))
EST = os.path.join(AQUI, "_estado")
IE = "https://infoescolas.medu.pt/"
OF = "https://www.ofertaformativa.gov.pt/api/"
UA = "DegrauBot/1.0 (+https://degrau.eu)"
S = requests.Session()
S.headers.update({"User-Agent": UA})
PAUSA = [1.0]
_ult = [0.0]
ERROS = []

NIVEIS = {  # nome no ficheiro -> (chave, rótulo, nivel InfoEscolas)
    "1Ciclo": ("1c", "1.º ciclo", 1),
    "2Ciclo": ("2c", "2.º ciclo", 2),
    "3Ciclo": ("3c", "3.º ciclo", 3),
    "Secundario_CH": ("sec", "Secundário (científico-humanísticos)", 4),
    "Secundario_Profissional": ("cp", "Secundário (cursos profissionais)", 4),
}
FOLHAS_IND = ["Populacao", "Retencao", "ConclusaoTempoEsperado", "ConclusaoTempoEsperado_Global",
              "PercursosDiretosSucesso", "CTE_Curso", "CI_Curso", "Cursos"]
MODS_OF = ["EBG"]  # a API ignora o filtro e devolve todas as ofertas: basta uma passagem
TIPOS_ESCOLA = {"T1", "T3", "T4", "T7", "T8", "T16", "T17", "T18", "T19", "T20", "T21", "T25"}


def log(*a):
    msg = datetime.now().strftime("%H:%M:%S") + " " + " ".join(str(x) for x in a)
    print(msg, flush=True)
    with open(os.path.join(AQUI, "recolha.log"), "a", encoding="utf-8") as f:
        f.write(msg + "\n")


def espera():
    d = PAUSA[0] - (time.time() - _ult[0])
    if d > 0:
        time.sleep(d)
    _ult[0] = time.time()


def baixar(url, destino):
    if os.path.exists(destino) and os.path.getsize(destino) > 0:
        return destino
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    for t in range(4):
        espera()
        try:
            r = S.get(url, timeout=120)
            if r.status_code == 200:
                with open(destino + ".tmp", "wb") as f:
                    f.write(r.content)
                os.replace(destino + ".tmp", destino)
                return destino
            log("HTTP", r.status_code, url)
        except Exception as e:
            log("erro", url, e)
        time.sleep(5 * (t + 1))
    ERROS.append(f"Falhou o download: {url}")
    return None


def obter_json(caminho, cache, tentativas=4):
    if os.path.exists(cache):
        try:
            return json.load(open(cache, encoding="utf-8"))
        except Exception:
            pass
    os.makedirs(os.path.dirname(cache), exist_ok=True)
    for t in range(tentativas):
        espera()
        try:
            r = S.get(OF + caminho, timeout=60, headers={"Accept": "application/json"})
            if r.status_code == 200:
                d = r.json()
                json.dump(d, open(cache, "w", encoding="utf-8"), ensure_ascii=False)
                return d
            if r.status_code == 404:
                return None
            log("HTTP", r.status_code, caminho)
        except Exception as e:
            log("erro", caminho, e)
        if t + 1 < tentativas:
            time.sleep(5 * (t + 1))
    ERROS.append(f"Oferta Formativa falhou: {caminho}")
    return None


def sem_acentos(s):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def pt(v):
    """Texto em português de campos multilíngues da Oferta Formativa."""
    if isinstance(v, list):
        for x in v:
            if x.get("language") == "pt":
                return x.get("value")
        return v[0].get("value") if v else None
    return v


def limpa(v):
    if isinstance(v, float):
        return round(v, 6)
    if isinstance(v, str):
        v = v.strip()
        return v if v not in ("", "-") else None
    return v


def cod(v):
    """Código DGEEC normalizado (texto sem zeros à esquerda)."""
    if v is None:
        return None
    s = str(v).strip()
    if s.endswith(".0"):
        s = s[:-2]
    s = s.lstrip("0") if s.isdigit() else ""
    return s if len(s) >= 5 else None  # evita linhas de legenda (ex.: categorias 0/1/2)


# ---------------------------------------------------------------- InfoEscolas
def ficheiros_infoescolas():
    pag = os.path.join(EST, "bds.html")
    if os.path.exists(pag):
        os.remove(pag)  # página pequena: pedir sempre para ver a última edição
    baixar(IE + "bds.asp", pag)
    h = open(pag, encoding="latin-1").read()
    links = re.findall(r"href='(docs/(\d{4})/InfoEscolas\d{4}_([A-Za-z0-9_]+)_DadosPor(Escola|UO)\.xlsx)'", h)
    ano = max(int(a) for _, a, _, _ in links)
    fich = {}
    for href, a, niv, tipo in links:
        if int(a) == ano and niv in NIVEIS:
            fich[(niv, tipo)] = baixar(IE + href, os.path.join(EST, "xlsx", os.path.basename(href)))
    exames = []
    for pref in ("enes", "eneb"):
        zs = re.findall(r"href='(docs/(\d{4})/%s\d{4}_[^']+\.zip)'" % pref, h)
        if zs:
            href = max(zs, key=lambda z: z[1])[0]
            exames.append(baixar(IE + href, os.path.join(EST, "exames", os.path.basename(href))))
    return ano, fich, exames


def ler_folha(ws):
    """Devolve (colunas, linhas) com rótulos achatados; colunas = lista de (idx, [níveis de cabeçalho])."""
    rows = list(ws.iter_rows(values_only=True))
    hi = next((i for i, r in enumerate(rows) if r and isinstance(r[0], str) and r[0].strip().startswith("Código")), None)
    if hi is None:
        return None, None, None
    di = next(i for i in range(hi + 1, len(rows)) if rows[i] and rows[i][0] not in (None, ""))
    ncol = max(len(r) for r in rows[hi:di + 1])
    cab = []
    ini = hi - 1 if hi > 0 and any(c not in (None, "") for c in (rows[hi - 1] or ())[3:]) else hi
    for i in range(ini, di):
        r = list(rows[i]) + [None] * (ncol - len(rows[i]))
        fill, out = None, []
        for j, c in enumerate(r):
            if c not in (None, ""):
                fill = str(c).replace("\n", " ").strip()
            elif j < 3:
                fill = None
            out.append(fill if j >= 3 else (str(c).strip() if c else None))
        cab.append(out)
    colunas = []
    for j in range(ncol):
        partes = []
        for k, linha in enumerate(cab):
            p = linha[j]
            if p and (not partes or partes[-1] != p):
                partes.append(re.sub(r"\s+", " ", p))
        colunas.append(partes)
    dados = [r for r in rows[di:] if r and (r[0] not in (None, "") or (len(r) > 1 and r[1] not in (None, "")))]
    return colunas, dados, hi


ANO_RE = re.compile(r"(20\d\d)\s*/\s*(\d{2,4})")


def ano_col(partes):
    for p in partes:
        m = ANO_RE.search(p)
        if m:
            return int(m.group(1))
    return None


def processa_infoescolas(fich, ano_ref):
    escolas = {}   # cod -> dict(nome, municipio, niveis set)
    ind = defaultdict(dict)  # cod -> nivel -> folha -> {...}
    anos = {}
    for (niv, tipo), caminho in sorted(fich.items()):
        if tipo != "Escola" or not caminho:
            continue
        chave, rot, _ = NIVEIS[niv]
        wb = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
        for ws in wb.worksheets:
            nome_f = sem_acentos(ws.title).replace(" ", "")
            if nome_f not in FOLHAS_IND:
                continue
            try:
                colunas, dados, _ = ler_folha(ws)
            except Exception as e:
                ERROS.append(f"{os.path.basename(caminho)}/{ws.title}: {e}")
                continue
            if not colunas:
                continue
            ys = [ano_col(c) for c in colunas[3:]]
            ult = max([y for y in ys if y] or [0]) or None
            titulo = None
            longo = nome_f == "Cursos" and any("Código Curso" in " ".join(c) for c in colunas)
            for r in dados:
                c = cod(r[0])
                if not c:
                    continue  # TOTALPT e notas
                e = escolas.setdefault(c, {"nome": limpa(r[1]), "municipio": limpa(r[2]), "niveis": set()})
                e["niveis"].add(chave)
                reg = {}
                obs = []
                for j in range(3, min(len(r), len(colunas))):
                    partes = colunas[j]
                    if not partes:
                        continue
                    rot_c = " | ".join(partes)
                    if rot_c.lower().startswith("observa"):
                        if limpa(r[j]):
                            obs.append(limpa(r[j]))
                        continue
                    y = ano_col(partes)
                    if ult and y and y != ult:
                        continue
                    if ult and y:
                        rot_c = " | ".join(p for p in partes if not ANO_RE.search(p) or ANO_RE.sub("", p).strip(" |"))
                        rot_c = ANO_RE.sub("", rot_c).replace("Alunos em", "Alunos").strip(" |") or "valor"
                    rot_c = re.sub(r"\s+", " ", rot_c).replace(" | ", " — ")
                    if rot_c == "valor":
                        rot_c = "Alunos matriculados"
                    v = limpa(r[j])
                    if v is not None:
                        reg[rot_c] = v
                if obs:
                    reg["Observações"] = " ".join(str(o) for o in obs)
                if not reg:
                    continue
                destino = ind[c].setdefault(chave, {"nivel": rot})
                y0 = ult or ano_ref
                ano_txt = f"{y0}/{str(y0 + 1)[2:]}" if y0 else None
                if longo:
                    destino.setdefault("Cursos", {"ano_letivo": ano_txt, "lista": []})["lista"].append(reg)
                else:
                    destino[nome_f] = ({"ano_letivo": ano_txt} if ano_txt else {}) | reg
                if ult:
                    anos[chave] = max(anos.get(chave, 0), ult)
    return escolas, ind


def processa_uo(fich):
    """Unidades orgânicas (agrupamentos/escolas não agrupadas): código, natureza, tipo, nome, distrito."""
    uo = {}
    for (niv, tipo), caminho in fich.items():
        if tipo != "UO" or not caminho:
            continue
        wb = openpyxl.load_workbook(caminho, read_only=True, data_only=True)
        ws = wb["Populacao"] if "Populacao" in wb.sheetnames else wb.worksheets[1]
        colunas, dados, _ = ler_folha(ws)
        for r in dados or []:
            ca, ce = cod(r[0]), cod(r[1])
            if not ca and not ce:
                continue
            uo[ca or ce] = {"codigo_agrupamento": ca, "codigo_escola": ce, "natureza": limpa(r[2]),
                            "tipo": limpa(r[3]), "nome": limpa(r[4]), "distrito": limpa(r[5])}
    return uo


# ---------------------------------------------------------------- Exames (mdb)
def processa_exames(zips):
    cache = os.path.join(EST, "exames", "escolas_exames.json")
    chave = sorted(os.path.basename(z) for z in zips if z)
    if os.path.exists(cache):
        d = json.load(open(cache, encoding="utf-8"))
        if d.get("zips") == chave and d.get("escolas"):
            for e in d["escolas"].values():
                e["exames"] = set(e["exames"])
            return d["escolas"], {tuple(k.split("|")): v for k, v in d["conc"].items()}, d["dist"]
    escolas, conc, dist = _le_exames(zips)
    if escolas and not any(x.startswith("Leitura de") for x in ERROS):
        json.dump({"zips": chave, "escolas": {k: v | {"exames": sorted(v["exames"])} for k, v in escolas.items()},
                   "conc": {"|".join(k): v for k, v in conc.items()}, "dist": dist},
                  open(cache, "w", encoding="utf-8"), ensure_ascii=False)
    return escolas, conc, dist


def _le_exames(zips):
    escolas, conc, dist = {}, {}, {}
    try:
        import pyodbc
    except ImportError:
        ERROS.append("pyodbc não instalado: escolas das ilhas (bases de exames) não lidas.")
        return escolas, conc, dist
    for z in zips:
        if not z:
            continue
        pasta = os.path.join(EST, "exames", os.path.splitext(os.path.basename(z))[0])
        if not glob.glob(os.path.join(pasta, "*.mdb")):
            zipfile.ZipFile(z).extractall(pasta)
        for mdb in glob.glob(os.path.join(pasta, "*.mdb")):
          for tent in range(3):
            try:
                cn = pyodbc.connect(r"DRIVER={Microsoft Access Driver (*.mdb, *.accdb)};DBQ=" + os.path.abspath(mdb))
                for tipo_sql in (pyodbc.SQL_WVARCHAR, pyodbc.SQL_WCHAR, pyodbc.SQL_WLONGVARCHAR):
                    cn.add_output_converter(tipo_sql, lambda b: None if b is None else b.decode("utf-16-le", "replace").rstrip(chr(0)))
                cu = cn.cursor()
                for d, n in cu.execute("select Distrito, Descr from tblCodsDistrito"):
                    dist[d] = n
                for d, c, n in cu.execute("select Distrito, Concelho, Descr from tblCodsConcelho"):
                    conc[(d, c)] = n
                extra = ["CodPos", "CodPosLocal"]
                try:  # nem todas as bases têm código postal (evita cu.columns(), que falha com este controlador)
                    linhas = cu.execute("select Descr, Distrito, Concelho, PubPriv, CodDGEEC, CodPos, CodPosLocal from tblEscolas").fetchall()
                except Exception:  # a mensagem de erro do controlador pode vir mal codificada
                    extra = []
                    linhas = cu.execute("select Descr, Distrito, Concelho, PubPriv, CodDGEEC from tblEscolas").fetchall()
                for row in linhas:
                    c = cod(row.CodDGEEC)
                    if not c or row.Distrito == "99":
                        continue
                    e = escolas.setdefault(c, {"nome": row.Descr, "distrito_cod": row.Distrito, "concelho_cod": row.Concelho,
                                               "pubpriv": row.PubPriv, "exames": set()})
                    e["exames"].add("secundário" if "enes" in os.path.basename(mdb).lower() else "3.º ciclo")
                    if "CodPos" in extra and row.CodPos:
                        e["cp4"], e["localidade"] = str(row.CodPos).strip(), (row.CodPosLocal or "").strip().title() or None
                cn.close()
                break
            except Exception as e:
                if tent == 2:
                    ERROS.append(f"Leitura de {os.path.basename(mdb)}: {e}")
    return escolas, conc, dist


# ---------------------------------------------------------------- Oferta Formativa
def processa_oferta():
    meta = obter_json("metadata/learningopportunity", os.path.join(EST, "of", "metadata.json")) or {}
    conc_of = {c["value"]: pt(c["text"]) for c in meta.get("Concelhos", [])}
    ids = set()
    for mod in MODS_OF:
        off, total = 0, None
        while total is None or off < total:
            d = obter_json(f"learningopportunity?modalidade={mod}&offset={off}&limit=100",
                           os.path.join(EST, "of", "lo", f"{mod}_{off}.json"), tentativas=2)
            paginas = [d] if d else []
            if not d:  # registo defeituoso no servidor: partir a página em blocos de 10 (e depois 1)
                for o2 in range(off, off + 100, 10):
                    d2 = obter_json(f"learningopportunity?modalidade={mod}&offset={o2}&limit=10",
                                    os.path.join(EST, "of", "lo", f"{mod}_{o2}_10.json"), tentativas=1)
                    if d2:
                        paginas.append(d2)
                        continue
                    for o3 in range(o2, o2 + 10):
                        d3 = obter_json(f"learningopportunity?modalidade={mod}&offset={o3}&limit=1",
                                        os.path.join(EST, "of", "lo", f"{mod}_{o3}_1.json"), tentativas=1)
                        if d3:
                            paginas.append(d3)
                if paginas:
                    ERROS.pop() if ERROS and ERROS[-1].startswith("Oferta Formativa falhou: learningopportunity") else None
            for d in paginas:
                total = d.get("Total", 0) if total is None else total
                for lo in d.get("LearningOpportunity", []):
                    pid = ((lo.get("Extra") or {}).get("Entidade") or {}).get("Id")
                    if pid:
                        ids.add(pid)
            if total is None:
                break
            off += 100
        log(f"Oferta Formativa {mod}: {total} ofertas; entidades acumuladas {len(ids)}")
    prov = {}
    for k, pid in enumerate(sorted(ids)):
        p = obter_json(f"providers/{pid}", os.path.join(EST, "of", "prov", f"{pid}.json"))
        if p:
            prov[pid] = p
        if k % 200 == 0:
            log(f"entidades {k}/{len(ids)}")
    membros = {m.get("Id") for p in list(prov.values()) for m in (p.get("EscolasAgrupamento") or [])} - set(prov)
    log(f"escolas de agrupamentos sem oferta própria: {len(membros)}")
    for k, pid in enumerate(sorted(x for x in membros if x)):
        p = obter_json(f"providers/{pid}", os.path.join(EST, "of", "prov", f"{pid}.json"))
        if p:
            prov[pid] = p
        if k % 200 == 0:
            log(f"membros {k}/{len(membros)}")
    return prov, conc_of


def ciclos_of(p):
    out = set()
    for m in p.get("Modalidades") or []:
        cm = m.get("Cod")
        anos = {str(a.get("Cod")) for a in m.get("Anos") or []}
        if m.get("AnoSelecionado"):
            anos.add(str(m["AnoSelecionado"]))
        if cm in ("EBG", "EAE", "CEF", "PCA", "PIEF"):
            for a in anos:
                if a.isdigit():
                    a = int(a)
                    out.add("1c" if a <= 4 else "2c" if a <= 6 else "3c" if a <= 9 else "sec")
            if cm == "EAE":
                out.add("artistico")
        elif cm in ("CCH", "CT"):
            out.add("sec")
        elif cm == "CP":
            out.add("cp")
    return out


def morada_of(p):
    m = pt(p.get("Morada"))
    if not m:
        return None, None, None
    t = html.unescape(re.sub(r"<[^>]+>", "\n", m))
    linhas = [l.strip(" ,") for l in t.split("\n") if l.strip(" ,")]
    cp = loc = None
    for l in linhas:
        mm = re.search(r"(\d{4})\s*-\s*(\d{3})\s*(.*)", l)
        if mm:
            cp, loc = f"{mm.group(1)}-{mm.group(2)}", mm.group(3).strip() or None
    return ", ".join(linhas), cp, loc


# ---------------------------------------------------------------- principal
def regiao_cont(c, ex):
    return not ex or ex.get("distrito_cod") not in ("19", "22")


ROT_CICLO = {"1c": "1.º ciclo", "2c": "2.º ciclo", "3c": "3.º ciclo", "sec": "secundário",
             "cp": "cursos profissionais", "artistico": "ensino artístico especializado"}
ORD = ["1c", "2c", "3c", "sec", "cp", "artistico"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pausa", type=float, default=1.0)
    ap.add_argument("--sem-oferta", action="store_true", help="não consultar a Oferta Formativa")
    a = ap.parse_args()
    PAUSA[0] = a.pausa
    os.makedirs(EST, exist_ok=True)
    inicio = datetime.now()
    log("== início")

    ano, fich, zips = ficheiros_infoescolas()
    log(f"InfoEscolas edição {ano}: {len(fich)} ficheiros; exames: {[os.path.basename(z) for z in zips if z]}")
    ie_esc, ind = processa_infoescolas(fich, ano - 2)  # edição AAAA = ano letivo (AAAA-2)/(AAAA-1)
    uo = processa_uo(fich)
    log(f"InfoEscolas: {len(ie_esc)} escolas com dados; {len(uo)} unidades orgânicas")
    ex_esc, conc_ex, dist_ex = processa_exames(zips)
    log(f"Bases de exames: {len(ex_esc)} escolas")
    prov, conc_of = ({}, {}) if a.sem_oferta else processa_oferta()
    of_esc = {}
    for p in prov.values():
        c = cod(p.get("CodigoDGEEC"))
        tip = p.get("TipologiaEntidade")
        if c and (tip in TIPOS_ESCOLA or c in ie_esc) and (ciclos_of(p) or c in ie_esc):
            of_esc[c] = p
    log(f"Oferta Formativa: {len(prov)} entidades, {len(of_esc)} escolas com código DGEEC")

    # nomes de concelho -> distrito (pelo código DGEEC no continente: DDCC...)
    nome2dc = {sem_acentos(n).lower(): k for k, n in conc_ex.items()}
    codigos = set(ie_esc) | set(of_esc) | set(ex_esc)
    saida = []
    for c in sorted(codigos, key=lambda x: int(x)):
        ie, p, ex = ie_esc.get(c, {}), of_esc.get(c), ex_esc.get(c, {})
        fontes = []
        if ie: fontes.append("InfoEscolas")
        if p: fontes.append("Oferta Formativa")
        if ex: fontes.append("Exames nacionais (JNE)")
        nome = (pt(p["ProviderName"]) if p else None) or ie.get("nome") or ex.get("nome")
        # distrito / concelho
        dcod = ccod = None
        if ex:
            dcod, ccod = ex["distrito_cod"], ex["concelho_cod"]
        else:
            k = c.zfill(7)
            if (k[:2], k[2:4]) in conc_ex and int(k[:2]) <= 18:
                dcod, ccod = k[:2], k[2:4]
        concelho = conc_ex.get((dcod, ccod)) or ie.get("municipio") or (conc_of.get(p.get("Concelho")) if p else None)
        if not dcod and concelho:
            dc = nome2dc.get(sem_acentos(concelho).lower())
            if dc:
                dcod, ccod = dc
        distrito = dist_ex.get(dcod)
        # natureza
        nat = None
        if p:
            t = (pt(p.get("ProviderType")) or "").lower()
            nat = "pública" if t.startswith("públic") or t == "public" else "privada" if t else None
        if not nat and ex:
            nat = "pública" if ex["pubpriv"] == "PUB" else "privada"
        nat_inf = False
        if not nat and c in uo and uo[c].get("natureza"):
            nat = "pública" if uo[c]["natureza"].lower().startswith("públic") else "privada"
        if not nat and ie and regiao_cont(c, ex):
            # cada escola privada é uma unidade orgânica própria nos ficheiros DadosPorUO; uma escola do
            # InfoEscolas que não é UO pertence a um agrupamento (rede pública)
            nat, nat_inf = "pública", True
        # agrupamento
        agr = None
        if p and p.get("Agrupamento"):
            agr = {"codigo": p["Agrupamento"].get("Codigo"), "nome": pt(p["Agrupamento"].get("Desig"))}
        # ciclos
        cic = set(ie.get("niveis", set())) | (ciclos_of(p) if p else set())
        if ex:
            cic |= {"3c"} if "3.º ciclo" in ex["exames"] else set()
            cic |= {"sec"} if "secundário" in ex["exames"] else set()
        morada, cp, loc = morada_of(p) if p else (None, None, None)
        if not cp and ex.get("cp4"):
            cp, loc = ex["cp4"], loc or ex.get("localidade")
        fichas = {}
        for niv, (chave, rot, n) in NIVEIS.items():
            if chave in ie.get("niveis", set()):
                fichas[ROT_CICLO["sec"] if n == 4 else rot] = f"{IE}?code={c}&nivel={n}"
        regiao = "Açores" if dcod == "19" else "Madeira" if dcod == "22" else "Continente" if dcod else None
        saida.append({
            "codigo": c,
            "nome": nome,
            "agrupamento": agr,
            "escola_sede": (p.get("EscolaSede") == "S") if p and p.get("Agrupamento") else None,
            "natureza": nat,
            "natureza_inferida": nat_inf or None,
            "ciclos": [ROT_CICLO[k] for k in ORD if k in cic],
            "morada": morada,
            "codigo_postal": cp,
            "localidade": loc,
            "concelho": concelho,
            "distrito": distrito,
            "regiao": regiao,
            "latitude": p.get("Latitude") if p else None,
            "longitude": p.get("Longitude") if p else None,
            "site": (pt(p.get("Url")) if p else None) or None,
            "telefone": p.get("Telefone") if p else None,
            "infoescolas": fichas or None,
            "tem_indicadores": c in ind,
            "fontes": fontes,
        })

    # indicadores
    ind_out = {}
    for c, niveis in ind.items():
        e = ie_esc.get(c, {})
        ind_out[c] = {"nome": e.get("nome"), "edicao_infoescolas": ano, "niveis": niveis}

    json.dump(saida, open(os.path.join(AQUI, "escolas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"fonte": "InfoEscolas (DGEEC/MECI) - ficheiros oficiais DadosPorEscola, edição %d" % ano,
               "nota": "Valores copiados tal como estão nos ficheiros oficiais (percentagens em fração 0-1; '*' = amostra pequena). Só o último ano letivo de cada folha.",
               "escolas": ind_out},
              open(os.path.join(AQUI, "indicadores.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    # relatório
    por_d = Counter(e["distrito"] or "(sem distrito)" for e in saida)
    por_n = Counter(e["natureza"] or "(desconhecida)" for e in saida)
    por_c = Counter(k for e in saida for k in e["ciclos"])
    sem_ind = [e for e in saida if not e["tem_indicadores"]]
    sem_coord = sum(1 for e in saida if e["latitude"] is None)
    L = [f"# Escolas básicas e secundárias — recolha InfoEscolas", "",
         f"- Data da recolha: {inicio:%Y-%m-%d %H:%M} (duração {str(datetime.now() - inicio).split('.')[0]})",
         f"- Script: `recolha_infoescolas.py`", "",
         "## Fontes", "",
         f"1. **InfoEscolas** (DGEEC/MECI), ficheiros oficiais de download, edição {ano} (dados do ano letivo mais recente de cada folha): https://infoescolas.medu.pt/bds.asp — só Portugal continental.",
         "2. **Portal da Oferta Formativa** (ANQEP/SIGO), API pública https://www.ofertaformativa.gov.pt/api/ — morada, código postal, coordenadas, site, telefone, natureza, agrupamento e níveis (só continente).",
         f"3. **Bases de dados dos exames nacionais** ENES/ENEB (publicadas no InfoEscolas): tabela de escolas com natureza, distrito e concelho — é a fonte das escolas dos Açores e da Madeira.", "",
         "## Totais", "",
         f"- Escolas: **{len(saida)}** (InfoEscolas {len(ie_esc)}, Oferta Formativa {len(of_esc)}, exames {len(ex_esc)})",
         f"- Com indicadores InfoEscolas: {len(ind_out)}; sem indicadores: {len(sem_ind)}",
         f"- Sem coordenadas: {sem_coord}", "",
         "### Por natureza", "", "| Natureza | Escolas |", "|---|---:|"]
    L += [f"| {k} | {v} |" for k, v in por_n.most_common()]
    L += ["", "### Por distrito / região autónoma", "", "| Distrito | Escolas |", "|---|---:|"]
    L += [f"| {k} | {v} |" for k, v in sorted(por_d.items())]
    L += ["", "### Por nível", "", "| Nível | Escolas |", "|---|---:|"]
    L += [f"| {k} | {v} |" for k, v in por_c.most_common()]
    L += ["", "### Escolas sem indicadores (por motivo provável)", "",
          f"- Açores/Madeira (fora do InfoEscolas): {sum(1 for e in sem_ind if e['regiao'] in ('Açores','Madeira'))}",
          f"- Continente: {sum(1 for e in sem_ind if e['regiao'] not in ('Açores','Madeira'))} (sem alunos em 2023/24 nos níveis do InfoEscolas, ex.: escolas só de ensino artístico, recorrente ou abertas depois)", "",
          "## Limitações", "",
          "- O InfoEscolas e a Oferta Formativa só cobrem o continente. Nas ilhas só entram as escolas que tiveram provas finais do 3.º ciclo ou exames nacionais do secundário (bases JNE); escolas das ilhas só com 1.º/2.º ciclo não constam.",
          "- Médias de exames por escola não existem nos ficheiros do InfoEscolas (só os microdados ENES/ENEB, que exigiriam cálculo); por isso não foram incluídas. Incluem-se as classificações internas observadas/esperadas (CI_Curso) e os percursos diretos de sucesso.",
          "- Coordenadas: a Oferta Formativa só as tem para parte das escolas (sobretudo sedes e escolas com oferta própria); as restantes ficam sem latitude/longitude (não se geocodificou nada).",
          f"- Natureza: {sum(1 for e in saida if e.get('natureza_inferida'))} escolas têm `natureza_inferida: true` — não estão na Oferta Formativa nem nas bases de exames, mas também não são unidade orgânica própria nos ficheiros DadosPorUO (onde cada escola privada aparece como UO 'Privada'), logo pertencem a um agrupamento público.",
          "- Agrupamento: vem da Oferta Formativa; escolas que lá não constam ficam com `agrupamento: null`.",
          "- As ligações InfoEscolas usam o formato oficial `https://infoescolas.medu.pt/?code=CÓDIGO&nivel=N` (o mesmo usado pela Oferta Formativa).",
          "", "## Erros", ""]
    L += [f"- {x}" for x in ERROS] or ["- Nenhum."]
    open(os.path.join(AQUI, "relatorio.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
    log(f"== fim: {len(saida)} escolas, {len(ind_out)} com indicadores, {len(ERROS)} erros")


if __name__ == "__main__":
    main()
