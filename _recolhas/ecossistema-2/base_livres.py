#!/usr/bin/env python3
"""Recolha de cursos livres / não conferentes de grau / pós-graduações (Degrau).

Saídas (nesta pasta): nau.json, universidades.json, seniores.json, relatorio.md
Estado e cache: _estado/ (páginas descarregadas ficam em cache; voltar a correr
salta o que já está feito).

Uso:
  python recolha_livres.py                 # tudo (NAU, universidades, seniores)
  python recolha_livres.py nau uc up       # só estas partes
  python recolha_livres.py --refazer uc    # ignora o estado "feito" de uc (a cache de páginas mantém-se)
  python recolha_livres.py --sem-cache uc  # volta a descarregar as páginas
  python recolha_livres.py --max 3 uc      # teste: só 3 páginas de detalhe por instituição

Regras: máx. 1 pedido / 3 s por site; respeita robots.txt; nunca inventa dados
(campo vazio quando não existe na fonte).
"""
import datetime
import hashlib
import html as htmlmod
import json
import os
import re
import sys
import time
import traceback
import urllib.robotparser
from urllib.parse import urljoin, urlparse

import requests

UA = "Mozilla/5.0 (compatible; DegrauBot/1.0; +https://degrau.eu)"
INTERVALO = 3.0
AQUI = os.path.dirname(os.path.abspath(__file__))
EST = os.path.join(AQUI, "_estado")
CACHE = os.path.join(EST, "cache")
os.makedirs(CACHE, exist_ok=True)
HOJE = datetime.date.today().isoformat()

ARGS = sys.argv[1:]
REFAZER = "--refazer" in ARGS
SEM_CACHE = "--sem-cache" in ARGS
MAX = None
if "--max" in ARGS:
    MAX = int(ARGS[ARGS.index("--max") + 1])
    ARGS.remove(str(MAX))
SO = [a for a in ARGS if not a.startswith("--")]

CAMPOS = ["titulo", "entidade", "tipo", "area", "modo", "local", "duracao", "horas", "ects",
          "preco", "gratuito", "certificado", "inicio", "inscricoes_ate", "url", "fonte", "recolhido_em"]


def log(*a):
    msg = " ".join(str(x) for x in a)
    print(msg, flush=True)
    with open(os.path.join(EST, "log.txt"), "a", encoding="utf-8") as f:
        f.write(datetime.datetime.now().strftime("%H:%M:%S ") + msg + "\n")


# ---------------------------------------------------------------- rede
class Rede:
    def __init__(self):
        self.s = requests.Session()
        self.s.headers.update({"User-Agent": UA, "Accept-Language": "pt-PT,pt;q=0.9"})
        self.ultimo = {}
        self.robots = {}
        self.pedidos = 0
        self.erros = []

    def _espera(self, host):
        dt = time.time() - self.ultimo.get(host, 0)
        if dt < INTERVALO:
            time.sleep(INTERVALO - dt)
        self.ultimo[host] = time.time()

    def pode(self, url):
        p = urlparse(url)
        base = f"{p.scheme}://{p.netloc}"
        if base not in self.robots:
            rp = urllib.robotparser.RobotFileParser()
            try:
                self._espera(p.netloc)
                r = self.s.get(base + "/robots.txt", timeout=30)
                if r.status_code in (401, 403):
                    rp.disallow_all = True
                elif r.status_code >= 400:
                    rp.allow_all = True
                else:
                    rp.parse(r.text.splitlines())
            except Exception:
                rp.allow_all = True
            self.robots[base] = rp
        rp = self.robots[base]
        try:
            return rp.can_fetch("DegrauBot", url)
        except Exception:
            return True

    def get(self, url, cache=True, json_=False):
        chave = hashlib.sha1(url.encode("utf-8")).hexdigest()
        fich = os.path.join(CACHE, chave + (".json" if json_ else ".html"))
        if cache and not SEM_CACHE and os.path.exists(fich):
            with open(fich, encoding="utf-8") as f:
                t = f.read()
            return json.loads(t) if json_ else t
        if not self.pode(url):
            self.erros.append((url, "robots.txt proíbe"))
            log("  robots proíbe:", url)
            return None
        host = urlparse(url).netloc
        for tent in range(3):
            self._espera(host)
            self.pedidos += 1
            try:
                r = self.s.get(url, timeout=40)
            except Exception as e:
                err = str(e)[:120]
                if tent == 2:
                    self.erros.append((url, err))
                    log("  erro:", url, err)
                    return None
                time.sleep(5)
                continue
            if r.status_code == 200:
                if not r.encoding or r.encoding.lower() == "iso-8859-1":
                    r.encoding = r.apparent_encoding if "charset" not in r.headers.get("content-type", "") else r.encoding
                t = r.text
                with open(fich, "w", encoding="utf-8") as f:
                    f.write(t)
                return json.loads(t) if json_ else t
            if r.status_code in (429, 500, 502, 503, 504) and tent < 2:
                time.sleep(15)
                continue
            self.erros.append((url, f"HTTP {r.status_code}"))
            log("  HTTP", r.status_code, url)
            return None


NET = Rede()


# ---------------------------------------------------------------- texto
def limpa(s):
    s = htmlmod.unescape(re.sub(r"<[^>]+>", " ", s or ""))
    return re.sub(r"\s+", " ", s.replace("\xa0", " ").replace("\u200b", "")).strip()


def texto(h):
    h = re.sub(r"(?is)<(script|style|noscript|svg|nav|footer|header)\b.*?</\1>", " ", h)
    h = re.sub(r"(?i)<br\s*/?>|</(p|div|li|tr|h\d|dt|dd|td|th|section|article|table|ul|ol|span class=\"field-content\")>", "\n", h)
    h = re.sub(r"(?i)<(p|div|li|tr|h\d|dt|dd|td|th)\b", "\n<\\1", h)
    t = htmlmod.unescape(re.sub(r"<[^>]+>", " ", h)).replace("\xa0", " ").replace("\u200b", "")
    linhas = [re.sub(r"[ \t\r\f\v]+", " ", l).strip() for l in t.split("\n")]
    return "\n".join(l for l in linhas if l)


def corpo(h):
    """Parte principal da página: a partir do último <h1> 'útil' (evita menus)."""
    m = re.search(r"(?is)<main\b.*", h)
    return m.group(0) if m else h


def titulo_pag(h):
    for m in re.finditer(r"(?is)<h1\b[^>]*>(.*?)</h1>", h):
        t = limpa(m.group(1))
        if t and t.lower() not in ("cursos", "pesquisa", "curso", "oferta formativa", "menu"):
            return t
    m = re.search(r"(?is)<meta property=\"og:title\" content=\"([^\"]+)\"", h)
    if m:
        return limpa(m.group(1)).split(" | ")[0].strip()
    m = re.search(r"(?is)<title>(.*?)</title>", h)
    return limpa(m.group(1)).split(" | ")[0].split(" - ")[0].strip() if m else ""


ROTULOS = {
    "ects": r"(?:cr[ée]ditos(?: ects)?|ects|n\.?º (?:de )?(?:cr[ée]ditos|ects)|cr[ée]ditos ects)",
    "horas": r"(?:horas(?: de contacto| totais)?|carga hor[áa]ria(?: total)?|n\.?º (?:total )?de horas|total de horas|horas de formação)",
    "duracao": r"(?:dura[çc][ãa]o(?: do curso| total| da formação)?)",
    "preco": r"(?:propinas?(?: total| anual)?|pre[çc]o|custos?(?: do curso)?|valor(?: da propina| do curso| de inscri[çc][ãa]o| da formação)?|taxa de (?:inscri[çc][ãa]o|frequ[êe]ncia)|investimento|mensalidade)",
    "modo": r"(?:regime(?: de funcionamento| de estudo| de ensino| de frequ[êe]ncia)?|modalidade(?: de ensino| de formação)?|modo de funcionamento|formato)",
    "local": r"(?:local(?: de funcionamento| de realiza[çc][ãa]o| das aulas)?|campus|localiza[çc][ãa]o)",
    "inicio": r"(?:in[íi]cio(?: do curso| das aulas| previsto| da formação)?|data(?:s)? de in[íi]cio|data de arranque|arranque)",
    "inscricoes_ate": r"(?:candidaturas|inscri[çc][õo]es|prazo(?:s)? de (?:candidatura|inscri[çc][ãa]o)s?|per[íi]odo de (?:candidaturas|inscri[çc][õo]es)|candidaturas at[ée])",
    "certificado": r"(?:qualifica[çc][ãa]o atribu[íi]da|certifica[çc][ãa]o|certificado|tipo de certificado)",
    "area": r"(?:[áa]reas? cient[íi]ficas?(?: predominantes)?|[áa]rea(?: de forma[çc][ãa]o| tem[áa]tica| de conhecimento)?)",
}


def rotulo(txt, chave, max_len=200):
    pat = re.compile(r"(?im)^\s*" + ROTULOS[chave] + r"\s*(?:\([^)]{0,30}\))?\s*[:：\-–]?\s*(.*)$")
    linhas = txt.split("\n")
    for i, l in enumerate(linhas):
        m = pat.match(l)
        if not m:
            continue
        v = m.group(1).strip(" :–-|")
        if not v and i + 1 < len(linhas):
            nx = linhas[i + 1].strip()
            if len(nx) < 160 and not nx.endswith(":"):
                v = nx
        if v:
            return v[:max_len]
    return ""


def num(s):
    m = re.search(r"\d+(?:[.,]\d+)?", s or "")
    if not m:
        return ""
    x = m.group(0).replace(",", ".")
    return x[:-2] if x.endswith(".0") else x


def campos(h, so_corpo=True):
    """Extrai os campos comuns de uma página de curso (só o que a página diz)."""
    txt = texto(corpo(h) if so_corpo else h)
    d = {k: "" for k in CAMPOS}
    for k in ("duracao", "preco", "modo", "local", "inicio", "certificado", "area"):
        d[k] = rotulo(txt, k)
    v = rotulo(txt, "ects")
    d["ects"] = num(v) if re.search(r"\d", v) else ""
    if not d["ects"]:
        m = re.search(r"(?i)(\d+(?:[.,]\d+)?)\s*(?:cr[ée]ditos\s*)?ects\b", txt)
        if m:
            d["ects"] = num(m.group(1))
    v = rotulo(txt, "horas")
    m = re.search(r"(?i)(\d+(?:[.,]\d+)?)\s*(?:horas|h)\b", v)
    d["horas"] = num(m.group(1)) if m else (num(v) if re.fullmatch(r"\s*\d+(?:[.,]\d+)?\s*", v) else "")
    if re.match(r"(?i)^(s\s+)?cnaef\s*:?$", d["area"]):
        m = re.search(r"(?i)cnaef\s*:?\s*\n([^\n]{2,120})", txt)
        d["area"] = m.group(1).strip() if m else ""
    if not d["horas"]:
        m = re.search(r"(?i)(\d{1,4}(?:[.,]\d+)?)\s*(?:horas|h)\b(?![\d:])", d["duracao"])
        if m:
            d["horas"] = num(m.group(1))
    v = rotulo(txt, "inscricoes_ate")
    d["inscricoes_ate"] = v if re.search(r"\d", v) else ""
    if d["inicio"] and not re.search(r"\d|janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|semestre", d["inicio"], re.I):
        d["inicio"] = ""
    if d["preco"] and not re.search(r"\d|gratuit|isent", d["preco"], re.I):
        d["preco"] = ""
    d["gratuito"] = gratuito(d["preco"], txt)
    return d


def gratuito(preco, txt=""):
    if re.search(r"(?i)gratuit|isento de propina|sem custos", preco or ""):
        return "sim"
    if re.search(r"\d", preco or "") and re.search(r"€|eur", preco or "", re.I):
        return "nao"
    if re.search(r"(?i)\b(curso|forma[çc][ãa]o|frequ[êe]ncia|inscri[çc][ãa]o|participa[çc][ãa]o) (é |totalmente )?gratuit", txt or ""):
        return "sim"
    return ""


def rec(base=None, **kw):
    d = {k: "" for k in CAMPOS}
    if base:
        d.update({k: v for k, v in base.items() if v})
    d.update({k: v for k, v in kw.items() if v not in (None, "")})
    d["recolhido_em"] = HOJE
    for k, v in list(d.items()):
        d[k] = v if isinstance(v, str) else str(v)
    return d


def links(h, base, padrao):
    out = {}
    for m in re.finditer(r"(?is)<a\b[^>]*href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", h):
        u = urljoin(base, htmlmod.unescape(m.group(1).strip()))
        if re.search(padrao, u):
            t = limpa(m.group(2))
            if u not in out or (t and not out[u]):
                out[u] = t
    return out


def limita(lst):
    return lst[:MAX] if MAX else lst


# ---------------------------------------------------------------- NAU
def nau():
    url = "https://lms.nau.edu.pt/api/courses/v1/courses/?page_size=100"
    out = []
    pag = 1
    while url:
        d = NET.get(url, json_=True, cache=False)
        if not d:
            raise RuntimeError(f"API falhou na página {pag}")
        for c in d.get("results", []):
            ef = c.get("effort") or ""
            horas = ""
            m = re.fullmatch(r"(\d+):(\d\d)(?::\d\d)?", ef.strip())
            if m:
                horas = num(str(int(m.group(1)) + int(m.group(2)) / 60.0)) if m.group(2) != "00" else str(int(m.group(1)))
            elif re.search(r"\d", ef):
                horas = num(ef)
            out.append(rec(
                titulo=limpa(c.get("name")), entidade=limpa(c.get("org")),
                tipo="Curso online (NAU)", modo="online",
                horas=horas, inicio=(c.get("start") or "")[:10],
                inscricoes_ate=(c.get("enrollment_end") or "")[:10],
                url=f"https://lms.nau.edu.pt/courses/{c.get('id')}/about",
                fonte="NAU (lms.nau.edu.pt API)",
                id=c.get("id") or "", fim=(c.get("end") or "")[:10],
                ritmo=c.get("pacing") or "", esforco=ef,
                descricao=limpa(c.get("short_description"))[:400],
                oculto="sim" if c.get("hidden") else "", so_convite="sim" if c.get("invitation_only") else "",
            ))
        url = (d.get("pagination") or {}).get("next")
        pag += 1
        if MAX and pag > 2:
            break
    return out


# ---------------------------------------------------------------- universidades
def detalhes(lista, entidade, fonte, extra=None):
    """lista: [(url, titulo_lista, dict_extra)] -> registos com campos da página."""
    out = []
    for i, (u, tl, ex) in enumerate(limita(lista)):
        h = NET.get(u)
        if h is None:
            out.append(rec(titulo=tl, entidade=entidade, url=u, fonte=fonte, **(ex or {})))
            continue
        d = campos(h)
        t = titulo_pag(corpo(h)) or titulo_pag(h) or tl
        if tl and (not t or len(t) < 4):
            t = tl
        r = rec(d, titulo=t, entidade=entidade, url=u, fonte=fonte)
        for k, v in (ex or {}).items():
            if v:
                r[k] = v
        if extra:
            extra(r, h)
        out.append(r)
        if (i + 1) % 25 == 0:
            log(f"   {entidade}: {i+1}/{len(lista)}")
    return out


def uc():
    base = "https://apps.uc.pt/courses/pt/index?designacao=&uno_sigla=&cic_tipo=NAO_CONFERENTE_GRAU&submitform=Pesquisar"
    h = NET.get(base)
    if not h:
        raise RuntimeError("lista não carregou")
    lista = []
    for m in re.finditer(r'(?is)<a href="(https://apps.uc.pt/courses/PT/course/\d+)">(.*?)</a>', h):
        blk = m.group(2)
        ou = limpa((re.search(r'(?is)course-ou-badge[^>]*>(.*?)<', blk) or [None, ""])[1])
        t = limpa((re.search(r'(?is)course-designacao[^>]*>(.*?)</h3>', blk) or [None, ""])[1])
        lista.append((m.group(1), t, {"tipo": "Curso Não Conferente de Grau"}))

    def extra(r, h):
        txt = texto(corpo(h))
        m = re.search(r"(?i)Ano lectivo\s*\n?\s*(\d{4}-\d{4})", txt)
        r["ano_letivo"] = m.group(1) if m else ""
        m = re.search(r"(?im)^Regime de Estudo\s*\n(.+)$", txt)
        if m:
            r["modo"] = m.group(1).strip()
        m = re.search(r"(?is)<h1>.*?</h1>\s*(?:<[^>]+>\s*)*([^<]{3,150})<", h)
        uo = re.search(r"(?is)site-title-trailbar.*?</span>(.*?)</div>", h)
        if uo:
            r["entidade"] = "Universidade de Coimbra – " + limpa(uo.group(1))
        m = re.search(r"(?i)Qualifica[çc][ãa]o Atribu[íi]da\s*:?\s*\n?\s*([^\n]+)", txt)
        if m:
            r["certificado"] = m.group(1).strip(" :")
    return detalhes(lista, "Universidade de Coimbra", "apps.uc.pt/courses", extra)


UP_FACS = ["faup", "fbaup", "fcup", "fcnaup", "fadeup", "fdup", "fep", "feup", "ffup",
           "flup", "fmup", "fmdup", "fpceup", "icbas"]
UP_TIPOS = {"UFC": "Unidade de Formação Contínua", "EG": "Curso não conferente de grau (Estudos Graduados)",
            "FL": "Formação ao Longo da Vida", "EA": "Estudos Avançados", "E": "Especialização",
            "CE": "Curso de Especialização", "PG": "Pós-Graduação"}


def up():
    lista, vistos = [], set()
    for fac in UP_FACS:
        u = f"https://sigarra.up.pt/{fac}/pt/cur_geral.cur_inicio"
        h = NET.get(u)
        if not h:
            continue
        for m in re.finditer(r'(?is)<a[^>]+href="(cur_geral\.cur_view\?[^"]*pv_tipo_cur_sigla=(\w+)[^"]*)"[^>]*>(.*?)</a>', h):
            sig = m.group(2)
            if sig in ("L", "M", "D", "MI"):
                continue
            href = htmlmod.unescape(m.group(1))
            cid = re.search(r"pv_curso_id=(\d+)", href)
            if not cid or cid.group(1) in vistos:
                continue
            vistos.add(cid.group(1))
            lista.append((f"https://sigarra.up.pt/{fac}/pt/{href}", limpa(m.group(3)),
                          {"tipo": UP_TIPOS.get(sig, sig), "_fac": fac.upper()}))
    log(f"  UP: {len(lista)} cursos não conferentes de grau nas listas")

    def extra(r, h):
        txt = texto(h[h.find("<h1"):] if "<h1" in h else h)
        fac = r.pop("_fac", "")
        r["entidade"] = "Universidade do Porto" + (f" – {fac}" if fac and fac != "UP" else "")
        m = re.search(r"(?i)Tipo de curso/ciclo de estudos:\s*\n?\s*([^\n]+)", txt)
        if m:
            r["tipo"] = m.group(1).strip()
        m = re.search(r"(?i)\nIn[íi]cio:\s*\n?\s*([^\n]+)", txt)
        if m:
            r["inicio"] = m.group(1).strip()
        m = re.search(r"(?i)Áreas Científicas Predominantes\s*\n([^\n]+)", txt)
        if m:
            r["area"] = m.group(1).strip()
        m = re.search(r"(?i)\nDura[çc][ãa]o:\s*\n?\s*([^\n]+)", txt)
        if m:
            if not r["duracao"]:
                r["duracao"] = m.group(1).strip()
            mh = re.search(r"(?i)(\d+)\s*Horas", m.group(1))
            if mh:
                r["horas"] = mh.group(1)
        if r["area"] == "Todas as classificações":
            r["area"] = ""
        m = re.search(r"(?i)\((\d+(?:[.,]\d+)?) Cr[ée]ditos ECTS\)", txt)
        if m and not r["ects"]:
            r["ects"] = num(m.group(1))
    out = detalhes(lista, "Universidade do Porto", "sigarra.up.pt (cur_geral.cur_inicio por faculdade)", extra)
    for r in out:
        r.pop("_fac", None)
    return out


def fcsh():
    u = "https://www.fcsh.unl.pt/cursos/"
    h = NET.get(u)
    if not h:
        raise RuntimeError("página /cursos/ não carregou")
    secs = [(m.start(), m.group(1)) for m in re.finditer(r'id="(licenciaturas|posgraduacoes|mestrados|mestradosemensino|doutoramentos|cursos-PRR|outroscursos)"', h)]
    lista, vistos = [], set()
    for i, (s, nome) in enumerate(secs):
        if nome not in ("posgraduacoes", "cursos-PRR", "outroscursos"):
            continue
        fim = secs[i + 1][0] if i + 1 < len(secs) else len(h)
        for lu, t in links(h[s:fim], u, r"fcsh\.unl\.pt/cursos/[^/]+/?$").items():
            if lu in vistos or lu.rstrip("/") == u.rstrip("/"):
                continue
            vistos.add(lu)
            tipo = {"posgraduacoes": "Pós-Graduação", "cursos-PRR": "Curso PRR / microcredencial", "outroscursos": "Outro curso não conferente de grau"}[nome]
            lista.append((lu, t, {"tipo": tipo}))
    # cursos livres e escola de verão do Centro Luís Krus
    for cu in ["https://www.fcsh.unl.pt/faculdade/centro-luis-krus-formacao-ao-longo-da-vida/"]:
        hh = NET.get(cu)
        if hh:
            for lu, t in links(corpo(hh), cu, r"centro-luis-krus-formacao-ao-longo-da-vida/(?:cursos-livres|escola-de-verao)[^/]*/[^/]+/?$").items():
                if lu not in vistos:
                    vistos.add(lu)
                    lista.append((lu, t, {"tipo": "Curso livre / Escola de Verão"}))
    return detalhes(lista, "Universidade NOVA de Lisboa – NOVA FCSH", "fcsh.unl.pt/cursos")


def uminho():
    paginas = {
        "Formação especializada": "https://www.uminho.pt/PT/ensino/oferta-educativa/Cursos-nao-conferentes-a-grau/Paginas/Formacao-Especializada.aspx",
        "Estudos avançados": "https://www.uminho.pt/PT/ensino/oferta-educativa/Cursos-nao-conferentes-a-grau/Paginas/Forma%C3%A7%C3%A3o-Avancada.aspx",
        "Ensino a distância": "https://www.uminho.pt/PT/ensino/oferta-educativa/Cursos-nao-conferentes-a-grau/Paginas/Ensino-a-Distancia.aspx",
        "Outros cursos": "https://www.uminho.pt/PT/ensino/oferta-educativa/Cursos-nao-conferentes-a-grau/Paginas/Outros-cursos.aspx",
    }
    out, vistos = [], set()
    for tipo, u in paginas.items():
        h = NET.get(u)
        if not h:
            continue
        for row in re.findall(r"(?is)<tr\b[^>]*>(.*?)</tr>", h):
            if "lbConsultaCurso" not in row:
                continue
            cels = [limpa(c) for c in re.findall(r"(?is)<td\b[^>]*>(.*?)</td>", row)]
            t = limpa((re.search(r"(?is)lbConsultaCurso[^>]*>(.*?)</a>", row) or [None, ""])[1]).replace(" Ver detalhe", "").strip()
            if not t or (t, tipo) in vistos:
                continue
            vistos.add((t, tipo))
            resto = [c for c in cels if c and c != t]
            r = rec(titulo=t, entidade="Universidade do Minho", tipo=tipo, url=u, fonte="uminho.pt (oferta não conferente de grau)")
            if tipo == "Ensino a distância":
                r["modo"] = "a distância"
            if resto:
                r["detalhe_lista"] = " | ".join(resto)[:200]
            out.append(r)
    return out


def uab():
    out = []
    api = "https://formacao.uab.pt/wp-json/wp/v2"
    cats = {x["id"]: limpa(x["name"]) for x in (NET.get(api + "/cd_categoria?per_page=100", json_=True) or [])}
    areas = {x["id"]: limpa(x["name"]) for x in (NET.get(api + "/cd_areastematicas?per_page=100", json_=True) or [])}
    estados = {x["id"]: limpa(x["name"]) for x in (NET.get(api + "/enrolment-state?per_page=100", json_=True) or [])}
    pag = 1
    while True:
        d = NET.get(f"{api}/course?per_page=100&page={pag}", json_=True, cache=False)
        if not d:
            break
        for c in d:
            m = c.get("meta") or {}
            if str(m.get("custompostfields_publico", "1")) == "0":
                continue
            g = lambda k: limpa(str(m.get("custompostfields_" + k) or ""))
            preco = g("custo")
            apres = g("apresentacao")
            ins = ""
            mm = re.search(r"(?i)CANDIDATURAS?\s*[-:–]\s*([^.]{4,80}?\d{4}|[^.]{4,60}?(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))", apres)
            if mm:
                ins = mm.group(1).strip()
            out.append(rec(
                titulo=limpa((c.get("title") or {}).get("rendered")), entidade="Universidade Aberta",
                tipo="; ".join(cats.get(i, "") for i in c.get("cd_categoria", []) if cats.get(i)),
                area="; ".join(areas.get(i, "") for i in c.get("cd_areastematicas", []) if areas.get(i)),
                modo="a distância (e-learning)", duracao=g("duracao"), preco=preco,
                gratuito=gratuito(preco, apres), inicio=g("iniciocurso") or g("inicio"),
                inscricoes_ate=ins, url=c.get("link") or "", fonte="formacao.uab.pt (API WordPress)",
                estado_candidaturas="; ".join(estados.get(i, "") for i in c.get("enrolment-state", []) if estados.get(i)),
            ))
        if len(d) < 100 or (MAX and pag >= 1):
            break
        pag += 1
    return out


def iscte():
    u = "https://www.iscte-iul.pt/cursos/posgraduacoes"
    h = NET.get(u)
    if not h:
        raise RuntimeError("lista não carregou")
    lista = []
    for lu, t in links(h, u, r"/cursos/curso/").items():
        tipo = ""
        mm = re.search(r"(Pós-Graduação|Executive Master|Executive MBA|MBA|Curso de Especialização)", t)
        if mm:
            tipo = mm.group(1)
        lista.append((lu.split("?")[0], "", {"tipo": tipo}))
    return detalhes(lista, "Iscte – Instituto Universitário de Lisboa", "iscte-iul.pt/cursos/posgraduacoes")


def evora():
    fontes = {
        "Pós-Graduação": "https://www.uevora.pt/estudar/cursos/pos-graduacoes",
        "Curso de formação": "https://www.uevora.pt/estudar/cursos/cursos-formacao/oferta-atual-cursos-formacao",
        "Curso PRR / microcredencial": "https://www.uevora.pt/estudar/cursos/cursos-prr",
    }
    lista, vistos = [], set()
    for tipo, u in fontes.items():
        h = NET.get(u)
        if not h:
            continue
        pat = re.escape(urlparse(u).path) + r"\?curso=\d+$" if tipo != "Curso PRR / microcredencial" else r"/estudar/cursos/(?:cursos-formacao/oferta-atual-cursos-formacao|pos-graduacoes)\?curso=\d+$"
        for lu, t in links(h, u, pat).items():
            cid = re.search(r"curso=(\d+)", lu).group(1)
            if cid in vistos:
                continue
            vistos.add(cid)
            lista.append((lu, t, {"tipo": tipo if "pos-graduacoes" not in lu or tipo == "Pós-Graduação" else "Pós-Graduação"}))
    def extra(r, h):
        r["titulo"] = re.split(r"\s+(?:Pós-Graduação|Curso de Formação|Curso)\s+Ano Letivo", r["titulo"])[0].strip()
    return detalhes(lista, "Universidade de Évora", "uevora.pt/estudar/cursos", extra)


def ualg():
    # o robots.txt da UAlg proíbe as listas filtradas (?f[0]=grau...), por isso percorre-se a lista
    # completa (?page=N) e guarda-se só o que a própria lista classifica como Pós-Graduação / Formação Livre
    lista, vistos = [], set()
    pg = 0
    while pg < 60:
        u = "https://www.ualg.pt/oferta-formativa" + (f"?page={pg}" if pg else "")
        h = NET.get(u)
        if not h:
            if pg == 0 and not NET.pode(u):
                raise RuntimeError("robots.txt da UAlg (User-agent: *) não permite /oferta-formativa")
            break
        novos = 0
        for row in re.findall(r'(?is)<div class="views-row">(.*?)</div>\s*</div>\s*(?=<div class="views-row">|</div>)', h):
            m = re.search(r'(?is)href="(/curso/\d+)"[^>]*>(.*?)</a>', row)
            g = re.search(r'(?is)views-field-field-grau.*?field-content">(.*?)</span>', row)
            if not m:
                continue
            lu = urljoin(u, m.group(1))
            if lu in vistos:
                continue
            vistos.add(lu)
            novos += 1
            grau = limpa(g.group(1)) if g else ""
            if re.search(r"(?i)p[óo]s-gradua|forma[çc][ãa]o livre", grau):
                lista.append((lu, limpa(m.group(2)), {"tipo": grau}))
        if not novos or f"page={pg+1}" not in h.replace("&amp;", "&"):
            break
        pg += 1
    log(f"  UAlg: {len(vistos)} cursos na lista, {len(lista)} pós-graduações/formação livre")
    return detalhes(lista, "Universidade do Algarve", "ualg.pt/oferta-formativa")


def ubi():
    u = "https://www.ubi.pt/Cursos/NaoConferentes"
    h = NET.get(u)
    if not h:
        raise RuntimeError("lista não carregou")
    lista = [(lu, t, {}) for lu, t in links(h, u, r"ubi\.pt/Curso/\d+$").items()]

    def extra(r, hh):
        if not r["tipo"]:
            t = r["titulo"]
            mm = re.match(r"(Pós-Graduação|Curso de Especialização|Curso Breve|Curso Livre|Formação)", t, re.I)
            r["tipo"] = mm.group(1) if mm else "Pós-graduação / não conferente de grau"
    return detalhes(lista, "Universidade da Beira Interior", "ubi.pt/Cursos/NaoConferentes", extra)


def uma():
    u = "https://www.uma.pt/ensino/pos-graduacoes/"
    h = NET.get(u)
    if not h:
        raise RuntimeError("lista não carregou")
    lista = [(lu, t, {"tipo": "Pós-Graduação"}) for lu, t in links(h, u, r"uma\.pt/ensino/pos-graduacoes/[a-z0-9-]+/?$").items()]
    return detalhes(lista, "Universidade da Madeira", "uma.pt/ensino/pos-graduacoes")


def uac():
    u = "https://uac.pt/cursos-breves"
    h = NET.get(u)
    if not h:
        raise RuntimeError("página não carregou")
    txt = texto(corpo(h))
    tits = list(dict.fromkeys(l for l in txt.split("\n") if re.match(r"(?i)curso (breve )?de ", l) and len(l) < 120))
    return [rec(titulo=t, entidade="Universidade dos Açores", tipo="Curso breve", url=u, fonte="uac.pt/cursos-breves")
            for t in tits]


INSTITUICOES = [
    # chave, nome, função ou None, motivo se None
    ("uc", "Universidade de Coimbra", uc, ""),
    ("up", "Universidade do Porto", up, ""),
    ("ulisboa", "Universidade de Lisboa", None, "sem catálogo central em HTML: www.ulisboa.pt/cursos é carregado por JavaScript e a oferta não conferente de grau está dispersa pelos sites das 18 escolas"),
    ("nova", "Universidade NOVA de Lisboa (FCSH)", fcsh, ""),
    ("nova_geral", "Universidade NOVA de Lisboa (restantes escolas)", None, "www.unl.pt falha na ligação TLS (erro SSL) para clientes automáticos; só a NOVA FCSH foi recolhida"),
    ("uminho", "Universidade do Minho", uminho, ""),
    ("ua", "Universidade de Aveiro", None, "www.ua.pt é uma aplicação só-JavaScript (React); sem HTML com a oferta"),
    ("uab", "Universidade Aberta", uab, ""),
    ("iscte", "Iscte", iscte, ""),
    ("ucp", "Universidade Católica Portuguesa", None, "página 'Pós-Graduações e Formação Executiva' carrega a lista por JavaScript; oferta dispersa pelos sites das faculdades"),
    ("uevora", "Universidade de Évora", evora, ""),
    ("ualg", "Universidade do Algarve", ualg, ""),
    ("utad", "UTAD", None, "o motor de cursos (/estudar/inicio/cursos/?grauid=) só expõe licenciaturas (grauid=L1); não há ligação pública para a oferta não conferente de grau"),
    ("ubi", "Universidade da Beira Interior", ubi, ""),
    ("uac", "Universidade dos Açores", uac, ""),
    ("uma", "Universidade da Madeira", uma, ""),
    ("politecnicos", "Politécnicos", None, "não tentado (fora do tempo previsto)"),
]


# ---------------------------------------------------------------- seniores
DISTRITOS = ["aveiro", "beja", "braga", "braganca", "castelo-branco", "coimbra", "evora", "faro", "guarda",
             "leiria", "lisboa", "portalegre", "porto", "santarem", "setubal", "viana-do-castelo", "vila-real",
             "viseu", "madeira", "acores"]
NOME_DIST = {"braganca": "Bragança", "castelo-branco": "Castelo Branco", "evora": "Évora", "santarem": "Santarém",
             "setubal": "Setúbal", "viana-do-castelo": "Viana do Castelo", "vila-real": "Vila Real",
             "acores": "Açores", "madeira": "Madeira"}


def seniores():
    lista, vistos = [], set()
    for d in DISTRITOS:
        u = f"https://rutis.pt/universidades-por-distrito-{d}/"
        h = NET.get(u)
        if not h:
            continue
        for lu, t in links(h, u, r"rutis\.pt/universidade/[^/]+/?$").items():
            if lu in vistos:
                continue
            vistos.add(lu)
            lista.append((lu, t, NOME_DIST.get(d, d.capitalize())))
    log(f"  RUTIS: {len(lista)} universidades seniores nas listas por distrito")
    out = []
    for i, (lu, t, dist) in enumerate(limita(lista)):
        r = {"nome": t, "morada": "", "codigo_postal": "", "localidade": "", "concelho": "", "distrito": dist,
             "telefone": "", "email": "", "site": "", "mensalidade": "", "n_membro_rutis": "",
             "url": lu, "fonte": "rutis.pt (universidades por distrito)", "recolhido_em": HOJE}
        h = NET.get(lu)
        if h:
            m = re.search(r"(?is)et-main-area(.*?)(?:<h1>A RUTIS|Horários e disciplinas)", h)
            b = m.group(1) if m else h
            txt = re.sub(r"\s+", " ", limpa(b.replace("<br", " <br")))

            def entre(a, z):
                mm = re.search(a + r"\s*:?\s*(.*?)\s*(?:" + z + r")", txt)
                return mm.group(1).strip(" ,;") if mm else ""
            nxt = r"N[ºo] de membro|Morada:|Contacto\(s\):|S[íi]tio de internet:|N[ºo] de disciplinas|N[ºo] de alunos|Ano de funda|Valor de Mensalidade|Companhia de Seguros|Sobre a Universidade|$"
            r["n_membro_rutis"] = entre(r"N[ºo] de membro:", nxt)
            r["morada"] = entre(r"Morada:", nxt)
            cont = entre(r"Contacto\(s\):", nxt)
            r["site"] = entre(r"S[íi]tio de internet:", nxt)
            r["mensalidade"] = entre(r"Valor de Mensalidade:", nxt)
            emails = re.findall(r"[\w.+-]+@[\w-]+\.[\w.-]+", cont + " " + b)
            r["email"] = "; ".join(dict.fromkeys(e.strip(".") for e in emails if "rutis" not in e.lower()))[:200]
            tels = re.findall(r"(?<!\d)(?:\+351\s?)?[29]\d{2}\s?\d{3}\s?\d{3}(?!\d)", cont)
            r["telefone"] = "; ".join(dict.fromkeys(re.sub(r"\s", "", x) for x in tels))
            mm = re.search(r"(\d{4}-\d{3})\s+([A-ZÀ-Úa-zà-ú][^,;0-9]{1,40})", r["morada"])
            if mm:
                r["codigo_postal"], r["localidade"] = mm.group(1), mm.group(2).strip()
            if r["site"] and not re.search(r"\.", r["site"]):
                r["site"] = ""
        out.append(r)
        if (i + 1) % 25 == 0:
            log(f"   RUTIS: {i+1}/{len(lista)}")
    return out


# ---------------------------------------------------------------- principal
def guarda(nome, dados):
    with open(os.path.join(AQUI, nome), "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=1)


def estado_fich(k):
    return os.path.join(EST, f"inst_{k}.json")


def corre_inst(k, nome, fn, motivo):
    f = estado_fich(k)
    if os.path.exists(f) and not REFAZER and not MAX:
        with open(f, encoding="utf-8") as fh:
            e = json.load(fh)
        if e.get("estado") == "feito" or fn is None:
            return e
    if fn is None:
        e = {"chave": k, "nome": nome, "estado": "falta", "n": 0, "motivo": motivo, "cursos": []}
    else:
        log(f"== {nome}")
        t0 = time.time()
        erros0 = len(NET.erros)
        try:
            cursos = fn()
            e = {"chave": k, "nome": nome, "estado": "feito" if cursos else "falta", "n": len(cursos),
                 "motivo": "" if cursos else "nenhum curso encontrado na página de listagem",
                 "erros_pedidos": len(NET.erros) - erros0, "cursos": cursos}
        except Exception as ex:
            log(traceback.format_exc()[-600:])
            e = {"chave": k, "nome": nome, "estado": "falta", "n": 0, "motivo": f"erro: {ex}"[:200], "cursos": []}
        e["minutos"] = round((time.time() - t0) / 60, 1)
        log(f"   -> {e['estado']} {e['n']} cursos ({e['minutos']} min)")
    if not MAX:
        with open(f, "w", encoding="utf-8") as fh:
            json.dump(e, fh, ensure_ascii=False)
    return e


def relatorio(estados, n_nau, n_sen, nota_sen):
    L = [f"# Recolha de cursos livres — relatório ({HOJE})", "",
         "Gerado por `recolha_livres.py`. Regras: 1 pedido / 3 s por site, robots.txt respeitado, campos vazios quando a fonte não tem o dado.", "",
         f"- **nau.json**: {n_nau} cursos (API pública Open edX da NAU)",
         f"- **universidades.json**: {sum(e['n'] for e in estados)} cursos",
         f"- **seniores.json**: {n_sen} universidades seniores {nota_sen}", "",
         "## Universidades", "", "| Instituição | Estado | Cursos | Observações |", "|---|---|---:|---|"]
    for e in estados:
        obs = e.get("motivo") or ""
        if e.get("erros_pedidos"):
            obs = (obs + f" {e['erros_pedidos']} páginas falharam (ver _estado/log.txt).").strip()
        L.append(f"| {e['nome']} | {e['estado']} | {e['n']} | {obs} |")
    L += ["", "## Notas", "",
          "- Universidade do Minho: as listas usam *postbacks* ASP.NET, por isso só há título e tipo; o `url` aponta para a página da lista.",
          "- Universidade de Coimbra: cada curso tem `ano_letivo` (ano da última edição publicada) — muitos são antigos; filtrar antes de publicar.",
          "- Universidade do Porto: inclui unidades de formação contínua (UFC), estudos graduados (EG), formação ao longo da vida (FL) e estudos avançados (EA) das 15 unidades orgânicas no SIGARRA.",
          "- NAU: a 1.ª página da API anuncia count=1459, mas seguindo `next` até ao fim só há 843 cursos visíveis anonimamente (as páginas seguintes anunciam count=843); recolheram-se todos os visíveis.",
          "- NOVA FCSH: a página /cursos/ só liga algumas pós-graduações; o resto da oferta está em páginas de candidaturas/PDF.",
          "- UBI: as fichas /Curso/N têm pouca informação estruturada (preço/início só em poucas); o resto está em separadores não recolhidos.",
          "- Iscte: 2 fichas da lista devolvem 404 (ficam só com url/tipo).",
          "- NAU: inclui cursos CCX/privados (`id` começa por `ccx-v1`, `oculto`/`so_convite`) e edições antigas (ver `fim`).",
          "- Seniores (RUTIS): `concelho` fica vazio (a fonte não o indica); `localidade` vem do código postal da morada. A RUTIS avisa que a sua base de dados é para uso da associação — confirmar antes de publicar contactos.",
          "", "## Voltar a correr", "",
          "`python recolha_livres.py` (salta o que já está feito; páginas em cache em `_estado/cache`).",
          "`python recolha_livres.py --refazer uc` para refazer uma instituição; `--sem-cache` para descarregar de novo.", ""]
    with open(os.path.join(AQUI, "relatorio.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))


def main():
    partes = SO or ["nau", "universidades", "seniores"]
    chaves_inst = [k for k, *_ in INSTITUICOES]
    quer = lambda k: (k in partes) or ("universidades" in partes and k in chaves_inst)

    n_nau = 0
    if "nau" in partes:
        f = estado_fich("nau")
        if os.path.exists(f) and not REFAZER and not MAX:
            with open(f, encoding="utf-8") as fh:
                d = json.load(fh)
        else:
            log("== NAU")
            d = nau()
            if not MAX:
                with open(f, "w", encoding="utf-8") as fh:
                    json.dump(d, fh, ensure_ascii=False)
        guarda("nau.json", d)
        n_nau = len(d)
        log(f"   NAU: {n_nau} cursos")
    elif os.path.exists(os.path.join(AQUI, "nau.json")):
        with open(os.path.join(AQUI, "nau.json"), encoding="utf-8") as fh:
            n_nau = len(json.load(fh))

    estados = []
    for k, nome, fn, motivo in INSTITUICOES:
        if quer(k):
            estados.append(corre_inst(k, nome, fn, motivo))
        elif os.path.exists(estado_fich(k)):
            with open(estado_fich(k), encoding="utf-8") as fh:
                estados.append(json.load(fh))
        else:
            estados.append({"chave": k, "nome": nome, "estado": "falta", "n": 0,
                            "motivo": motivo or "ainda não corrido", "cursos": []})
    todos = [c for e in estados for c in e.get("cursos", [])]
    if MAX:
        for e in estados:
            for c in e.get("cursos", [])[:1]:
                print(json.dumps({k: v for k, v in c.items() if v and k not in ("fonte", "recolhido_em")}, ensure_ascii=False)[:600])
    else:
        guarda("universidades.json", todos)

    n_sen, nota_sen = 0, ""
    fs = estado_fich("seniores")
    if "seniores" in partes:
        if os.path.exists(fs) and not REFAZER and not MAX:
            with open(fs, encoding="utf-8") as fh:
                sen = json.load(fh)
        else:
            log("== Universidades seniores (RUTIS)")
            sen = seniores()
            if MAX:
                for c in sen[:3]:
                    print(json.dumps(c, ensure_ascii=False)[:600])
            elif sen:
                with open(fs, "w", encoding="utf-8") as fh:
                    json.dump(sen, fh, ensure_ascii=False)
        if not MAX:
            guarda("seniores.json", sen)
        n_sen = len(sen)
    elif os.path.exists(os.path.join(AQUI, "seniores.json")):
        with open(os.path.join(AQUI, "seniores.json"), encoding="utf-8") as fh:
            n_sen = len(json.load(fh))
    nota_sen = "(diretório RUTIS por distrito)"
    if not MAX:
        relatorio(estados, n_nau, n_sen, nota_sen)
    log(f"FIM. pedidos={NET.pedidos} erros={len(NET.erros)} NAU={n_nau} universidades={len(todos)} seniores={n_sen}")


if __name__ == "__main__":
    main()
