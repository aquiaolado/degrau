# Recolha das fontes oficiais para "Escolher profissão pelo objetivo" (Degrau, 30 Nov 2026).
# Só biblioteca padrão. Corre no portátil: python recolher_objetivo.py  -> pasta objetivo-dados/
import csv, gzip, io, json, os, re, sys, time, urllib.request, urllib.parse
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "objetivo-dados")
os.makedirs(OUT, exist_ok=True)
LOG = []
UA = {"User-Agent": "Mozilla/5.0 (degrau-recolha)"}
def get(url, timeout=180):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()
def save(name, data):
    p = os.path.join(OUT, name); open(p, "wb").write(data); return p
def tenta(nome, urls, fich):
    for u in urls:
        try:
            d = get(u); save(fich, d); LOG.append(f"OK  {nome}: {u} ({len(d)//1024} KB) -> {fich}"); return True
        except Exception as e:
            LOG.append(f"..  {nome}: {u} falhou ({e})")
    LOG.append(f"ERRO {nome}: nenhum endereço funcionou"); return False

# 1) Eurostat: todos os quadros com "occupation" nos temas SES e LFS
try:
    toc = get("https://ec.europa.eu/eurostat/api/dissemination/catalogue/toc/txt?lang=en").decode("utf-8", "replace")
    save("eurostat_toc.txt", toc.encode())
    alvo = []
    for linha in toc.splitlines()[1:]:
        c = [x.strip().strip('"') for x in linha.split("\t")]
        if len(c) < 3: continue
        titulo, code, tipo = c[0], c[1], c[2]
        if tipo not in ("dataset", "table"): continue
        if not re.match(r"^(earn_ses22|earn_ses18|lfsa_|lfso_|lfst_)", code): continue
        if re.search(r"occupation|ISCO", titulo, re.I):
            alvo.append((code, titulo))
    LOG.append(f"Eurostat: {len(alvo)} quadros por profissão encontrados")
    with open(os.path.join(OUT, "eurostat_lista.tsv"), "w", encoding="utf-8") as f:
        for code, t in alvo: f.write(f"{code}\t{t}\n")
    for code, t in alvo:
        url = f"https://ec.europa.eu/eurostat/api/dissemination/sdmx/2.1/data/{code}?format=SDMX-CSV&compressed=true&startPeriod=2018"
        try:
            d = get(url, 600); save(f"eurostat_{code}.csv.gz", d); LOG.append(f"OK  Eurostat {code} ({len(d)//1024} KB) {t}")
        except Exception as e:
            LOG.append(f"ERRO Eurostat {code}: {e}")
        time.sleep(1)
except Exception as e:
    LOG.append(f"ERRO Eurostat índice: {e}")

# 2) O*NET (valores no trabalho, estilos, contexto, escolaridade, competências)
for v in ["30_2", "30_1", "30_0", "29_3"]:
    if tenta(f"O*NET {v}", [f"https://www.onetcenter.org/dl_files/database/db_{v}_text.zip"], f"onet_db_{v}_text.zip"): break

# 3) Prestígio SIOPS / ISEI por ISCO-08 (Ganzeboom & Treiman, via iscogen de Ben Jann)
tenta("iscogen (GitHub)", ["https://github.com/benjann/iscogen/archive/refs/heads/master.zip",
                           "https://github.com/benjann/iscogen/archive/refs/heads/main.zip"], "iscogen.zip")
tenta("iscogen (SSC)", ["http://fmwww.bc.edu/repec/bocode/i/iscogen.ado"], "iscogen_ssc.ado")
tenta("Ganzeboom ISCO-08 ISEI", ["http://www.harryganzeboom.nl/isco08/isco08_with_isei.pdf"], "ganzeboom_isco08_isei.pdf")

# 4) Fórum Económico Mundial, Future of Jobs 2025
tenta("WEF Future of Jobs 2025", ["https://reports.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf",
                                   "https://www3.weforum.org/docs/WEF_Future_of_Jobs_Report_2025.pdf"], "wef_future_of_jobs_2025.pdf")

# 5) data.europa.eu: procurar conjuntos do Cedefop (previsões por profissão) e ELA (profissões em falta)
for q, fich in [("cedefop skills forecast occupation", "busca_cedefop.json"),
                ("labour shortages surpluses occupations ELA", "busca_ela.json")]:
    tenta(f"data.europa.eu '{q}'", ["https://data.europa.eu/api/hub/search/search?" + urllib.parse.urlencode({"q": q, "filter": "dataset", "limit": 30})], fich)

open(os.path.join(OUT, "LOG.txt"), "w", encoding="utf-8").write("\n".join(LOG))
print("\n".join(LOG)); print("Pasta:", OUT)
