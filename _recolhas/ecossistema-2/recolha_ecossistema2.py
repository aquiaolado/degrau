#!/usr/bin/env python3
"""Recolha ecossistema-2 (Degrau): CENFIC + cursos livres/pós-graduações de 7 politécnicos.

Saídas (nesta pasta): cenfic.json, politecnicos-2.json, relatorio.md. Estado/cache em _estado/.
Base: base_livres.py (cópia de livres-2/recolha_livres.py: 1 pedido / 3 s por site, robots.txt, campos()).
Páginas só em JavaScript (unipb.pt) são abertas com Playwright, com a mesma pausa e verificação de robots.

Uso: python recolha_ecossistema2.py [chaves...] [--refazer] [--max N]
  chaves: cenfic ipb ipca ipsantarem ipt eshte esenfp esenfc
"""
import json
import os
import re
import time
from urllib.parse import urljoin, urlparse

import truststore
truststore.inject_into_ssl()

import base_livres as R
from base_livres import NET, rec, campos, links, corre_inst, log, limpa, texto, corpo, HOJE

EXCLUI_T = r"(?i)\b(licenciatura|mestrado|doutoramento|ctesp|tesp|t[ée]cnico superior profissional)\b"


def detalhes(lista, entidade, fonte, extra=None):
    log(f"  {entidade}: {len(lista)} cursos na listagem")
    return R.detalhes(lista, entidade, fonte, extra)


def arruma(r):
    """Limpezas finais: texto mal descodificado (UTF-8 lido como cp1250/latin-1) e rótulos mal apanhados."""
    for k, v in list(r.items()):
        if isinstance(v, str) and re.search("[ĂÃ]", v):
            for cod in ("cp1250", "latin-1"):
                try:
                    r[k] = v.encode(cod).decode("utf-8")
                    break
                except (UnicodeEncodeError, UnicodeDecodeError):
                    pass
    if re.match(r"(?i)^de influ[êe]ncia", r.get("area", "")):
        r["area"] = ""
    if re.match(r"(?i)^geral de preven", r.get("modo", "")):
        r["modo"] = ""
    return r


def antigo(r):
    """True se a edição é claramente anterior a 2025 (só quando a fonte indica o ano)."""
    s = " ".join(r.get(k, "") for k in ("titulo", "inicio", "inscricoes_ate", "ano_letivo"))
    anos = [int(b) for a, b in re.findall(r"(20\d\d)\s*[/\-]\s*(20\d\d)", s)]
    anos += [int(a) for a in re.findall(r"\b(20\d\d)\b", " ".join(r.get(k, "") for k in ("inicio", "inscricoes_ate", "fim")))]
    return bool(anos) and max(anos) < 2025


# ---------------------------------------------------------------- Playwright (só onde é preciso)
class Navegador:
    def __init__(self):
        self.pw = self.b = self.pg = None
        self.ultimo = {}

    def abre(self, url, espera=2.5, texto_esperado=None):
        if not NET.pode(url):
            log("  robots proíbe:", url)
            return None
        if not self.pg:
            from playwright.sync_api import sync_playwright
            self.pw = sync_playwright().start()
            self.b = self.pw.chromium.launch()
            self.pg = self.b.new_page(user_agent=R.UA)
        host = urlparse(url).netloc
        dt = time.time() - self.ultimo.get(host, 0)
        if dt < R.INTERVALO:
            time.sleep(R.INTERVALO - dt)
        self.ultimo[host] = time.time()
        try:
            self.pg.goto(url, wait_until="networkidle", timeout=60000)
            if texto_esperado:
                try:
                    self.pg.wait_for_function("t => document.body.innerText.includes(t)", arg=texto_esperado, timeout=25000)
                except Exception:
                    log("  aviso: texto esperado não apareceu:", url)
            time.sleep(espera)
            return self.pg.content()
        except Exception as e:
            NET.erros.append((url, str(e)[:120]))
            log("  erro (navegador):", url, str(e)[:120])
            return None

    def fecha(self):
        if self.b:
            self.b.close()
            self.pw.stop()


NAV = Navegador()


# ---------------------------------------------------------------- CENFIC
CENFIC_BASE = "https://www.cenfic.pt/academialx/"
CENFIC_TIPOS = {"EFA": "Educação e Formação de Adultos (EFA)", "CET": "Curso de Especialização Tecnológica (CET)",
                "APR": "Aprendizagem", "FM": "Formação Modular"}


def cenfic_lista():
    """{id: {tipo, local, inicio, ref, nivel, vagas, titulo}} a partir das listagens filtradas por modalidade."""
    acoes = {}
    for tp in list(CENFIC_TIPOS) + [""]:
        for pg in range(1, 60):
            u = CENFIC_BASE + "plano.php?" + (f"type={tp}&" if tp else "") + f"ipp=10&pg={pg}"
            h = NET.get(u)
            if not h:
                break
            novos = 0
            for m in re.finditer(r'(?s)<div class="course-card">(.*?)detalhe\.php\?id=(\d+)', h):
                blk, i = m.group(1), m.group(2)
                if i in acoes:
                    if tp and not acoes[i].get("tipo"):
                        acoes[i]["tipo"] = CENFIC_TIPOS[tp]
                    continue
                novos += 1
                g = lambda pat: limpa((re.search(pat, blk, re.S) or [None, ""])[1])
                metas = [limpa(x) for x in re.findall(r'(?s)<div class="course-meta-item">.*?<span>(.*?)</span>', blk)]
                local = next((x for x in metas if not x.lower().startswith("início")), "")
                ini = next((x for x in metas if x.lower().startswith("início")), "")
                acoes[i] = {"tipo": CENFIC_TIPOS.get(tp, ""), "titulo": g(r'course-card-title">(.*?)</h3>'),
                            "local_lista": local, "inicio": re.sub(r"(?i)^in[íi]cio previsto:\s*", "", ini),
                            "referencia": g(r'course-ref[^>]*>(.*?)</span>'), "nivel": g(r'course-level-badge[^>]*>(.*?)</span>'),
                            "vagas": g(r'course-status-inline.*?<span[^>]*>(.*?)</span>')}
            if not novos:
                break
            if R.MAX and len(acoes) >= R.MAX:
                break
    return acoes


def cenfic_ficha(h, k):
    """Valor de <strong>k:</strong> na lista 'Detalhes da Ação'."""
    m = re.search(r"(?is)<strong>\s*" + k + r"\s*:?\s*</strong>(.*?)</div>", h)
    return limpa(m.group(1)) if m else ""


def cenfic():
    acoes = cenfic_lista()
    log(f"  CENFIC: {len(acoes)} ações na listagem")
    out = []
    for n, (i, a) in enumerate(R.limita(list(acoes.items()))):
        u = CENFIC_BASE + f"detalhe.php?id={i}"
        h = NET.get(u)
        r = rec(titulo=re.sub(r"\s*\|\s*", " | ", a["titulo"]), entidade="CENFIC (CICCOPN – Academia Lisboa)",
                tipo=a["tipo"], url=u, fonte="cenfic.pt/academialx/plano.php")
        r.update({"modalidade": a["tipo"], "polo": "", "horario": "", "fim": "", "referencia": "" if "TBD" in a["referencia"] else a["referencia"],
                  "nivel": "" if a["nivel"] in ("S/N", "-") else a["nivel"], "vagas": a["vagas"], "destinatarios": ""})
        loc = a["local_lista"].split("|")
        r["local"] = loc[0].strip()
        r["polo"] = loc[1].strip() if len(loc) > 1 else ""
        r["inicio"] = a["inicio"]
        if h:
            t = re.search(r'(?is)<h1 class="title">(.*?)</h1>', h)
            if t:
                r["titulo"] = re.sub(r"\s*\|\s*", " | ", limpa(t.group(1)))
            ar = re.search(r'(?is)<h3 class="area">(.*?)</h3>', h)
            r["area"] = limpa(ar.group(1)) if ar else ""
            r["local"] = cenfic_ficha(h, "Local") or r["local"]
            dp = cenfic_ficha(h, "Data Prevista")
            m = re.search(r"De:\s*(\d{2}-\d{2}-\d{4})\s*a\s*(\d{2}-\d{2}-\d{4})", dp)
            if m:
                r["inicio"], r["fim"] = m.group(1), m.group(2)
            elif dp:
                r["inicio"] = dp
            hor = cenfic_ficha(h, "Horário")
            r["horario"] = hor
            if hor:
                partes = [p.strip() for p in hor.split("|")]
                r["modo"] = partes[0]
                r["horario"] = " | ".join(partes[1:]) if len(partes) > 1 else hor
            ch = cenfic_ficha(h, "Carga horária")
            r["horas"] = R.num(ch) if re.search(r"\d", ch) else ""
            r["duracao"] = ch
            txt = texto(corpo(h))
            m = re.search(r"(?s)\nDestinat[áa]rios\n(.*?)\n(?:Conte[úu]do Program[áa]tico|Objectivos|Objetivos|Detalhes da A)", txt)
            if m:
                r["destinatarios"] = m.group(1).strip()[:500]
            pre = cenfic_ficha(h, "Pre[çc]o") or cenfic_ficha(h, "Custo") or cenfic_ficha(h, "Valor")
            r["preco"] = pre
            r["gratuito"] = R.gratuito(pre, txt.split("Inscrever-me")[0])
            if not r["gratuito"] and re.search(r"(?i)forma[çc][ãa]o gratuita|\bgratuit[oa]\b", txt.split("Inscrever-me")[0]):
                r["gratuito"] = "sim"
            if "lista de espera" in txt and "indisponibilidade de vagas" in txt and not r["vagas"]:
                r["vagas"] = "Sem vagas (lista de espera)"
        out.append(r)
        if (n + 1) % 25 == 0:
            log(f"   CENFIC: {n+1}/{len(acoes)}")
    return out


def cenfic_polos(cursos):
    """Polos/locais: os que aparecem nas ações + morada publicada em contactos.php."""
    h = NET.get(CENFIC_BASE + "contactos.php") or ""
    txt = texto(corpo(h))
    m = re.search(r"(?s)Morada:\n(.*?)\nTelefone:\n(.*?)\nEmail:\n(.*?)\nHor[áa]rio:\n(.*?)\n(.*?)\n", txt)
    contacto = {"nome": "CICCOPN – Academia Lisboa (ex-CENFIC)", "morada": "", "telefone": "", "email": "", "horario": "",
                "url": CENFIC_BASE + "contactos.php", "fonte": "cenfic.pt/academialx/contactos.php", "recolhido_em": HOJE}
    if m:
        contacto.update(morada=m.group(1).replace("\n", ", ").strip(), telefone=m.group(2).strip(), email=m.group(3).strip(),
                        horario=(m.group(4) + " " + m.group(5)).strip())
    locais = {}
    for c in cursos:
        k = c.get("local") or ""
        if k:
            locais.setdefault(k, {"local": k, "polo": c.get("polo", ""), "n_acoes": 0})
            locais[k]["n_acoes"] += 1
    return {"sede": contacto, "locais_das_acoes": sorted(locais.values(), key=lambda x: -x["n_acoes"]),
            "nota": "O site cenfic.pt passou a ser o da 'CICCOPN – Academia Lisboa'. Publica uma só morada (contactos.php) e não tem "
                    "lista de polos; os locais das ações vêm do campo 'Local' de cada ação."}


# ---------------------------------------------------------------- IP Bragança (unipb.pt, JavaScript)
def ipb():
    xml = NET.get("https://guiaects.unipb.pt/xml/cursosActivos?locale=1") or ""
    pgs = {m.group(1): limpa(m.group(2)) for m in re.finditer(r'<curso cod_curso="(\d+)" cod_escola="\d+" nome="([^"]+)" tipo="PG"', xml)}
    h = NAV.abre("https://unipb.pt/pt/estudar/cursos/pos-graduacao", espera=4, texto_esperado="Pós-Graduação em Gestão")
    if h and len(re.findall(r"/pos-graduacao/[\w-]+-\d+-\d+", h)) < len(pgs):
        h = NAV.abre("https://unipb.pt/pt/estudar/cursos/pos-graduacao", espera=8, texto_esperado="Pós-Graduação em Gestão")
    if not h:
        raise RuntimeError("listagem de pós-graduações não abriu")
    lista = []
    for u, t in links(h, "https://unipb.pt/", r"/pt/estudar/cursos/pos-graduacao/[\w-]+-\d+-\d+$").items():
        lista.append((u, t))
    log(f"  IPB: {len(lista)} pós-graduações na listagem ({len(pgs)} no guia ECTS)")
    out = []
    for u, t in R.limita(lista):
        hd = NAV.abre(u, texto_esperado="Requisitos de Acesso")
        r = rec(titulo=t, entidade="Universidade Politécnica de Bragança (IPB)", tipo="Pós-Graduação", url=u,
                fonte="unipb.pt/pt/estudar/cursos/pos-graduacao (página em JavaScript)")
        if hd:
            txt = texto(hd)
            def depois(rot):
                m = re.search(r"(?m)^" + rot + r"\n(.+)$", txt)
                return m.group(1).strip() if m else ""
            r["certificado"] = depois("Diploma Conferido")
            r["modo"] = depois("Regime de estudos")
            m = re.search(r"(?m)^(\d+(?:[.,]\d+)?)\s*ECTS\s*,\s*(.+)$", txt)
            if m:
                r["ects"], r["duracao"] = R.num(m.group(1)), m.group(2).strip()
            m = re.search(r"(?m)^Diretor\(a\) de Curso (.+)$", txt)
            r["coordenacao"] = re.sub(r"\s*\[.*", "", m.group(1)).strip() if m else ""
        out.append(r)
    # microcredenciais: tabela na página
    hm = NAV.abre("https://unipb.pt/pt/estudar/cursos/microcredenciais", espera=4, texto_esperado="Lista de microcredenciais")
    if hm:
        n0 = len(out)
        for tr in re.findall(r"(?is)<tr\b.*?</tr>", hm):
            tds = re.findall(r"(?is)<td\b[^>]*>(.*?)</td>", tr)
            if len(tds) < 3:
                continue
            cod = limpa(tds[-2])
            uc = tds[-1]
            tit = limpa(uc)
            if not re.match(r"\d{4}-\d{3,4}", cod) or not tit:
                continue
            lk = re.search(r'href="([^"]+)"', uc)
            proj = limpa(" ".join(tds[:-2]))
            proj = re.sub(r"^PRR\s*\d+\s*", "", proj).strip()
            r = rec(titulo=tit, entidade="Universidade Politécnica de Bragança (IPB)", tipo="Microcredencial",
                    url=R.htmlmod.unescape(lk.group(1)) if lk else "https://unipb.pt/pt/estudar/cursos/microcredenciais",
                    fonte="unipb.pt/pt/estudar/cursos/microcredenciais (tabela)")
            r["codigo"] = cod
            r["financiamento"] = proj
            if re.search(r"(?i)com financiamento", proj):
                r["gratuito"] = ""  # a página diz 'com financiamento', não diz explicitamente gratuito
            out.append(r)
        log(f"  IPB: {len(out) - n0} microcredenciais")
    return out


# ---------------------------------------------------------------- IP Santarém
def ipsantarem():
    u0 = "https://www.ipsantarem.pt/cursos/"
    h = NET.get(u0)
    if not h:
        raise RuntimeError("página /cursos/ não carregou")
    i = h.find("Formação Não Conferente de Grau")
    if i < 0:
        raise RuntimeError("secção 'Formação Não Conferente de Grau' não encontrada")
    parte = h[i:]
    j = parte.find("SERVIÇOS C")
    parte = parte[:j] if j > 0 else parte
    lista, vistos = [], set()
    pos_micro = parte.find("Microcredenciais")
    for m in re.finditer(r"(?is)<a\b[^>]*href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", parte):
        u = urljoin(u0, R.htmlmod.unescape(m.group(1)))
        t = limpa(m.group(2))
        if "P_CUR_SIGLA" not in u or u in vistos or re.search(EXCLUI_T, t):
            continue
        vistos.add(u)
        tp = "Microcredencial" if pos_micro > 0 and m.start() > pos_micro else "Pós-Graduação"
        lista.append((u, re.sub(r"\s*-\s*NOVO\s*$", "", t), {"tipo": tp}))
    # páginas de informação ligadas na secção (microcredenciais, pós-graduações)
    for m in re.finditer(r"(?is)<a\b[^>]*href=[\"']([^\"'#]+)[\"'][^>]*>(.*?)</a>", parte):
        u, t = urljoin(u0, R.htmlmod.unescape(m.group(1))), limpa(m.group(2))
        if "P_CUR_SIGLA" in u or "ipsantarem.pt" not in u or not re.search(r"(?i)microcred|informa", t):
            continue
        hp = NET.get(u)
        if not hp:
            continue
        for lu, lt in links(hp, u, r"P_CUR_SIGLA=").items():
            if lu not in vistos and not re.search(EXCLUI_T, lt):
                vistos.add(lu)
                lista.append((lu, lt, {"tipo": "Microcredencial" if "microcred" in t.lower() else "Pós-Graduação"}))

    def extra(r, hd):
        if len(r["titulo"]) < 4 or re.match(r"(?i)^(cursos?|ficha)", r["titulo"]):
            r["titulo"] = r["titulo"]
    return detalhes(lista, "Universidade Politécnica de Santarém (IPSantarém)", "ipsantarem.pt/cursos → academicos.ipsantarem.pt", extra)


# ---------------------------------------------------------------- IP Tomar
def ipt():
    b = "https://portal2.ipt.pt/pt/Cursos/"
    pags = [b + x + "/" for x in ("ESTT", "ESGT", "ESTA", "tmr", "abt", "tn", "ent", "lx", "lrs", "mco", "mfr", "snt")]
    lista, vistos = [], set()
    for p in pags:
        h = NET.get(p)
        if not h:
            continue
        for u, t in links(h, p, r"(?i)ipt\.pt/pt/Cursos/[\w]+/[\w\-.]+/?$").items():
            cod = u.rstrip("/").split("/")[-1].lower()
            if cod in vistos or not t or re.search(EXCLUI_T, t):
                continue
            vistos.add(cod)
            s = t.lower()
            tp = ("Pós-Graduação" if "pós-gradua" in s else "Microcredencial" if "microcred" in s else
                  "Curso de curta duração" if "curta dura" in s else "Formação breve" if "breve" in s else
                  "Curso de especialização" if "especializa" in s else "Formação")
            lista.append((u, t, {"tipo": tp}))
    tls = {u: t for u, t, _ in lista}

    def extra(r, h):
        r["titulo"] = tls.get(r["url"], r["titulo"])
        if re.search("[ĂÃ]", r["titulo"]):  # listagem mal descodificada: usa o <title> da ficha
            m = re.search(r"(?is)<title>(.*?)</title>", h)
            if m and not re.search("[ĂÃ]", m.group(1)):
                r["titulo"] = limpa(m.group(1)).split(" - ")[0].strip()
        i = h.find("table.formas_acesso tr:hover")
        d = campos(h[i:] if i > 0 else h, so_corpo=False)
        for k in ("area", "modo", "local", "duracao", "horas", "ects", "preco", "gratuito", "certificado", "inicio", "inscricoes_ate"):
            r[k] = d.get(k, "")
        r["local"] = r["local"].strip(" .")
        if re.fullmatch(r"(?i)ects|escola|[A-Z]{2,10}", r["area"].strip()):
            r["area"] = ""
        r["modo"] = re.sub(r"(?i)^(de ensino|pedag[óo]gico)\s*:\s*", "", r["modo"]).strip()
    return detalhes(lista, "Universidade Politécnica de Tomar (IPT)", "portal2.ipt.pt/pt/Cursos", extra)


# ---------------------------------------------------------------- ESHTE
def eshte():
    secs = [("formacao-avancada", "Pós-Graduação"), ("formacao-para-executivos", "Formação para executivos"),
            ("cursos-e-formacoes", "Curso / formação (PRR)"), ("microcredenciais", "Microcredencial")]
    lista, vistos = [], set()
    for s, tp in secs:
        u = f"https://www.eshte.pt/pt/artigos/{s}"
        h = NET.get(u)
        if not h:
            continue
        for lu, t in links(h, u, r"eshte\.pt/pt/artigos/" + s + r"/[\w-]+$").items():
            lu = lu.replace("http://", "https://")
            if lu in vistos or re.search(EXCLUI_T, t):
                continue
            vistos.add(lu)
            lista.append((lu, t, {"tipo": tp}))

    def extra(r, h):
        if not re.search(r"€|eur|gratuit|isent", r["preco"], re.I):
            r["preco"] = ""
        if len(r["certificado"]) < 25 and r["certificado"].lower().startswith("de "):
            r["certificado"] = ""
        r["modo"] = "" if len(r["modo"]) < 12 and r["modo"].endswith(".") else r["modo"]
        if re.search(r"(?i)\(online\)|online", r["titulo"]) and not r["modo"]:
            r["modo"] = "Online" if "presencial" not in r["titulo"].lower() else "Online e presencial"
    return detalhes(lista, "Escola Superior de Hotelaria e Turismo do Estoril (ESHTE)", "eshte.pt/pt/artigos", extra)


# ---------------------------------------------------------------- ESEnf Coimbra (agora ESEUC, apps.uc.pt)
def esenfc():
    u0 = "https://www.uc.pt/eseuc/oferta-formativa/"
    h = NET.get(u0)
    if not h:
        raise RuntimeError("oferta formativa não carregou")
    lista, vistos = [], set()
    for u, t in links(h, u0, r"apps\.uc\.pt/courses/").items():
        u = u.replace("http://", "https://")
        if u not in vistos and not re.search(EXCLUI_T, t):
            vistos.add(u)
            lista.append((u, re.sub(r"\s*\[NOVO CURSO\]\s*", "", t), {"tipo": "Pós-Graduação"}))
    b = "https://apps.uc.pt/courses/pt/index?designacao=&uno_sigla=ESEUC&cic_tipo=NAO_CONFERENTE_GRAU&submitform=Pesquisar"
    hb = NET.get(b) or ""
    for m in re.finditer(r'(?is)<a href="(https://apps.uc.pt/courses/PT/course/\d+)">(.*?)</a>', hb):
        if m.group(1) in vistos:
            continue
        t = limpa((re.search(r'(?is)course-designacao[^>]*>(.*?)</h3>', m.group(2)) or [None, ""])[1])
        vistos.add(m.group(1))
        if not re.search(EXCLUI_T, t):
            lista.append((m.group(1), t, {"tipo": "Curso não conferente de grau"}))

    def extra(r, hd):
        txt = texto(corpo(hd))
        m = re.search(r"(?i)Ano lectivo\s*\n?\s*(\d{4}-\d{4})", txt)
        r["ano_letivo"] = m.group(1) if m else ""
        m = re.search(r"(?im)^Regime de Estudo\s*\n(.+)$", txt)
        if m:
            r["modo"] = m.group(1).strip()
        m = re.search(r"(?i)Qualifica[çc][ãa]o Atribu[íi]da\s*:?\s*\n?\s*([^\n]+)", txt)
        if m:
            r["certificado"] = m.group(1).strip(" :")
    out = detalhes(lista, "Escola Superior de Enfermagem da Universidade de Coimbra (ex-ESEnfC)", "uc.pt/eseuc/oferta-formativa + apps.uc.pt/courses", extra)
    # o mesmo curso pode vir da página da escola e da pesquisa do apps.uc.pt: fica a edição mais recente
    norm = lambda t: re.sub(r"[^a-z0-9]", "", R.htmlmod.unescape(t).lower().replace("pós - gradua", "pós-gradua"))
    melhor = {}
    for r in out:
        k = norm(r["titulo"])
        if k not in melhor or r.get("ano_letivo", "") > melhor[k].get("ano_letivo", ""):
            if k in melhor and melhor[k]["tipo"] == "Pós-Graduação":
                r["tipo"] = "Pós-Graduação"
            melhor[k] = r
    return list(melhor.values())


INSTITUICOES = [
    ("ipb", "IPBragança", ipb, ""),
    ("ipca", "IPCA", None, "ipca.pt corta a ligação a qualquer pedido que se identifique como robô (DegrauBot), incluindo robots.txt; "
                           "só responde a navegadores. Não se contornou o bloqueio (seria disfarçar o robô de navegador)."),
    ("ipsantarem", "IPSantarém", ipsantarem, ""),
    ("ipt", "IPTomar", ipt, ""),
    ("eshte", "ESHTE", eshte, ""),
    ("esenfp", "ESEnfP", None, "esenf.pt (193.137.77.240) não aceita ligações deste PC: tempo esgotado em HTTPS e HTTP, também com navegador."),
    ("esenfc", "ESEnfC", esenfc, ""),
]


def relatorio(e_cen, polos, estados):
    L = [f"# Recolha ecossistema-2 — CENFIC e 7 politécnicos ({HOJE})", "",
         "Gerado por `recolha_ecossistema2.py` (funções de `base_livres.py`, cópia de `recolha_livres.py`). Regras: 1 pedido / 3 s por site, "
         "robots.txt respeitado, campos vazios quando a fonte não tem o dado; sem licenciaturas, mestrados nem CTeSP; "
         "edições com ano anterior a 2025 retiradas.", "",
         f"- **cenfic.json**: {e_cen['n']} ações + polos",
         f"- **politecnicos-2.json**: {sum(e['n'] for e in estados)} cursos", "",
         "| Site | Estado | Registos | Observações |", "|---|---|---:|---|"]
    for e in [e_cen] + estados:
        obs = e.get("motivo") or ""
        if e.get("antigos"):
            obs = (obs + f" {e['antigos']} edições antigas retiradas.").strip()
        if e.get("erros_pedidos"):
            obs = (obs + f" {e['erros_pedidos']} páginas falharam (ver _estado/log.txt).").strip()
        if e.get("nota"):
            obs = (obs + " " + e["nota"]).strip()
        L.append(f"| {e['nome']} | {e['estado']} | {e['n']} | {obs} |")
    L += ["", "## Notas", "",
          "- **CENFIC**: o domínio cenfic.pt mostra agora a *CICCOPN – Academia Lisboa* (o CENFIC foi integrado no CICCOPN). "
          "Recolhido o Plano de Atividades (EFA, CET, Aprendizagem, Formação Modular). Campos extra: modalidade, polo, horario, fim, referencia, nivel, vagas, destinatarios. "
          "O site não publica preços; `gratuito` só fica \"sim\" quando a página o diz.",
          f"- **Polos CENFIC**: só uma morada publicada ({polos['sede'].get('morada') or '—'}); os outros locais aparecem só como nome nas ações: "
          + ", ".join(f"{x['local']} ({x['n_acoes']})" for x in polos["locais_das_acoes"]) + ".",
          "- **IPB**: ipb.pt redireciona para unipb.pt (Universidade Politécnica de Bragança), página só em JavaScript — aberta com Playwright. "
          "Microcredenciais tiradas da tabela da página (código + unidade curricular + projeto de financiamento); a ligação é a ficha PDF do guia ECTS.",
          "- **IPSantarém**: secção 'Formação Não Conferente de Grau' de ipsantarem.pt/cursos; fichas no portal académico (sysnovare).",
          "- **IPTomar**: listagens por escola e por local em portal2.ipt.pt/pt/Cursos (pós-graduações, microcredenciações, formações breves, cursos de curta duração).",
          "- **ESHTE**: Pós-Graduações (formacao-avancada), Formação para Executivos, Cursos PRR e Microcredenciais. 'Formações realizadas' (passadas) não recolhidas.",
          "- **ESEnfC**: passou a ESEUC, dentro do site da Universidade de Coimbra (uc.pt/eseuc). Os cursos não conferentes de grau da ESEUC no apps.uc.pt "
          "podem repetir registos de universidades.json (recolha anterior da UC).",
          "", "## Voltar a correr", "", "`python recolha_ecossistema2.py` (salta o que já está feito); `--refazer eshte` para refazer um site.", ""]
    with open(os.path.join(R.AQUI, "relatorio.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(L))


def main():
    so = R.SO
    try:
        e_cen = None
        if not so or "cenfic" in so or os.path.exists(R.estado_fich("cenfic")):
            e_cen = corre_inst("cenfic", "CENFIC", cenfic, "")
            cursos = [c for c in e_cen.get("cursos", []) if not antigo(c)]
            e_cen["antigos"] = len(e_cen.get("cursos", [])) - len(cursos)
            e_cen["n"] = len(cursos)
            polos = cenfic_polos(cursos)
            if not R.MAX:
                R.guarda("cenfic.json", {"acoes": cursos, "polos": polos})
        estados, todos = [], []
        for k, nome, fn, motivo in INSTITUICOES:
            if so and k not in so and not os.path.exists(R.estado_fich(k)):
                continue
            e = corre_inst(k, nome, fn, motivo)
            cursos = [arruma(c) for c in e.get("cursos", []) if not antigo(c)]
            e["antigos"] = len(e.get("cursos", [])) - len(cursos)
            e["n"] = len(cursos)
            if e["estado"] == "feito" and not cursos:
                e["estado"] = "falta"
            for c in cursos:
                c["instituicao"] = nome
            todos += cursos
            estados.append(e)
        if R.MAX:
            R.guarda("_estado/teste.json", {"cenfic": e_cen and e_cen.get("cursos"), "outros": todos})
        if not R.MAX:
            R.guarda("politecnicos-2.json", todos)
            if e_cen:
                relatorio(e_cen, polos, estados)
        log("TOTAIS: " + "; ".join(f"{e['nome']} {e['n']}" for e in ([e_cen] if e_cen else []) + estados))
    finally:
        NAV.fecha()


if __name__ == "__main__":
    main()
