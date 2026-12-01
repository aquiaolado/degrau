# Recolhe o que se procura no Google em Portugal (sugestões + Google Trends). Só biblioteca padrão.
# Uso: python pesquisas_google.py   -> grava sugestoes.csv, trends_relacionadas.csv, trends_comparacao.csv
import json, time, csv, urllib.parse, urllib.request, http.cookiejar, os, sys, random
AQUI = os.path.dirname(os.path.abspath(__file__))
SEMENTES = """teste vocacional|orientação vocacional|teste de orientação vocacional|teste de interesses|que curso devo escolher|não sei que curso escolher|não sei o que quero fazer|que curso tirar|cursos com saída profissional|profissões do futuro|profissões mais bem pagas|profissões mais bem pagas em portugal|quanto ganha um|quanto ganha uma|salário de|salário médio|médias de entrada|nota do último colocado|notas de entrada|médias de acesso|exames nacionais|que exames preciso|exames nacionais 2027|calcular média secundário|média do secundário|simulador candidatura ensino superior|candidaturas ensino superior|concurso nacional de acesso|vagas ensino superior|bolsa de estudo|bolsa dges|simulador bolsa|ctesp|curso técnico superior profissional|licenciatura em|mestrado em|maiores de 23|cursos profissionais|escola profissional|escolas profissionais|cursos profissionais depois do 9 ano|depois do 9 ano|o que fazer depois do 12 ano|depois do 12 ano|curso científico humanístico|cursos de aprendizagem|cursos cef|cursos efa|rvcc|centro qualifica|12 ano para adultos|completar o 12 ano|voltar a estudar|voltar a estudar aos 40|equivalência 9 ano|cursos iefp|cursos iefp gratuitos|cursos gratuitos|cursos online gratuitos|formação profissional|formação gratuita|cursos de formação|ufcd|cursos com bolsa|estágios profissionais|mudar de carreira|mudar de curso|reingresso|universidade sénior|cursos para desempregados|curso de|escolas em|ranking escolas|ranking de escolas|matrículas|calendário escolar|ação social escolar|alojamento estudantes|estudar no estrangeiro|erasmus|propinas""".split("|")
LETRAS = [""] + list("abcdefghijlmnopqrstuvz")
PREFIXOS = ["como ", "qual ", "quanto ", "onde ", "o que ", "quando ", "porque "]
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36"}
cj = http.cookiejar.CookieJar(); op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
def get(url, tent=4):
    for i in range(tent):
        try:
            r = op.open(urllib.request.Request(url, headers=UA), timeout=20); return r.read().decode("utf-8", "replace")
        except Exception as e:
            if i == tent-1: print("falhou", url[:90], e); return None
            time.sleep(10*(i+1)+random.random()*5)
def sug(q):
    t = get("https://suggestqueries.google.com/complete/search?client=firefox&hl=pt-PT&gl=pt&q="+urllib.parse.quote(q))
    try: return json.loads(t)[1]
    except Exception: return []
def sugestoes():
    out = os.path.join(AQUI, "sugestoes.csv"); feitos = set()
    if os.path.exists(out):
        for r in csv.reader(open(out, encoding="utf-8")): feitos.add(r[1])
    w = csv.writer(open(out, "a", newline="", encoding="utf-8"))
    pedidos = [(s, s+" "+l if l else s) for s in SEMENTES for l in LETRAS] + [(p.strip(), p+s) for s in SEMENTES[:30] for p in PREFIXOS]
    for n, (s, q) in enumerate(pedidos):
        if q in feitos: continue
        for x in sug(q): w.writerow([s, q, x])
        if n % 50 == 0: print("sugestões", n, "/", len(pedidos)); sys.stdout.flush()
        time.sleep(0.4+random.random()*0.4)
TRENDS = ["teste vocacional","orientação vocacional","que curso escolher","profissões mais bem pagas","profissões do futuro","médias de entrada","exames nacionais","média secundário","candidaturas ensino superior","bolsa de estudo","ctesp","cursos profissionais","maiores de 23","rvcc","centro qualifica","cursos iefp","cursos gratuitos","ufcd","formação profissional","salário","ranking escolas","calendário escolar","erasmus","estágios profissionais","voltar a estudar"]
def trends_req(path, req, token=None):
    u = "https://trends.google.com/trends/api/"+path+"?hl=pt-PT&tz=0&req="+urllib.parse.quote(json.dumps(req, separators=(",", ":")))
    if token: u += "&token="+token
    t = get(u, 3)
    if not t: return None
    return json.loads(t[t.find("{"):])
def explore(kws):
    return trends_req("explore", {"comparisonItem":[{"keyword":k,"geo":"PT","time":"today 5-y"} for k in kws],"category":0,"property":""})
def trends():
    get("https://trends.google.com/trends/?geo=PT")
    ref = TRENDS[0]; comp = csv.writer(open(os.path.join(AQUI,"trends_comparacao.csv"),"w",newline="",encoding="utf-8"))
    comp.writerow(["grupo","termo","media_5anos_rel_ao_grupo","mes","valor"])
    rel = csv.writer(open(os.path.join(AQUI,"trends_relacionadas.csv"),"w",newline="",encoding="utf-8"))
    rel.writerow(["termo","tipo","pesquisa","valor"])
    resto = TRENDS[1:]
    for g in range(0, len(resto), 4):
        kws = [ref]+resto[g:g+4]; e = explore(kws)
        if not e: print("trends bloqueado no grupo", g); continue
        for wd in e["widgets"]:
            if wd["id"] == "TIMESERIES":
                d = trends_req("widgetdata/multiline", wd["request"], wd["token"])
                if d:
                    pts = d["default"]["timelineData"]
                    for i,k in enumerate(kws):
                        vals=[p["value"][i] for p in pts]; med=sum(vals)/max(len(vals),1)
                        for p in pts: comp.writerow([g,k,round(med,1),p["formattedTime"],p["value"][i]])
            if wd["id"].startswith("RELATED_QUERIES"):
                d = trends_req("widgetdata/relatedsearches", wd["request"], wd["token"])
                k = wd["request"]["restriction"]["complexKeywordsRestriction"]["keyword"][0]["value"]
                if d:
                    for tipo, lst in zip(["top","subida"], d["default"]["rankedList"]):
                        for it in lst["rankedKeyword"]: rel.writerow([k,tipo,it["query"],it.get("formattedValue",it.get("value"))])
                time.sleep(3)
        print("trends grupo", g, "feito"); sys.stdout.flush(); time.sleep(15+random.random()*10)
if __name__ == "__main__":
    if "trends" not in sys.argv[1:]: sugestoes()
    if "sugestoes" not in sys.argv[1:]: trends()
    print("FIM")
