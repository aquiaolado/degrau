"""Recolha única de dados europeus para o Degrau (30/11/2026).
Uso (no portátil):  python recolher_europa.py <pasta_destino>
Descarrega: Eurostudent 8 (ficheiros Excel por tema), Eurograduate 2022 (relatório PT),
PIAAC 2023 (nota de Portugal), páginas do Cedefop Skills-OVATE (para achar os painéis Tableau).
"""
import os, sys, urllib.request, time
DEST = sys.argv[1] if len(sys.argv) > 1 else "europa-dados"
os.makedirs(DEST, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"}
B = "https://database.eurostudent.eu/datafiles/E8_topic_"
TEMAS = ["A__Students_characteristics", "C__Transition_and_access", "E__Housing_situation", "F__Students_expenses",
         "G__Students_resources", "H__Employment", "I__Time_budget", "J__International_student_mobility",
         "K__Assessment_of_studies_and_performance", "M__Health__wellbeing"]
URLS = {f"E8_{t}.xlsx": B + t + ".xlsx" for t in TEMAS}
URLS.update({
    "eurostudent8_synopsis.pdf": "https://eurostudent.eu/storage/336/EUROSTUDENT_8_Synopsis_of_Indicators.pdf",
    "eurograduate_pt.pdf": "https://www.up.pt/portal/documents/908/Relat%C3%B3rio_Eurograduates.pdf",
    "eurograduate_eu.html": "https://op.europa.eu/en/publication-detail/-/publication/3ed5b0fa-936f-11f0-97c8-01aa75ed71a1/language-en",
    "piaac_pt_en.pdf": "https://www.oecd.org/content/dam/oecd/en/publications/reports/2024/12/survey-of-adults-skills-2023-country-notes_df7b4a60/portugal_bf79257b/dc35a4c5-en.pdf",
    "ovate_focus.html": "https://www.cedefop.europa.eu/en/tools/skills-online-vacancies/occupations/focus",
    "ovate_intro.html": "https://www.cedefop.europa.eu/en/tools/skills-online-vacancies",
    "ovate_anual.html": "https://www.cedefop.europa.eu/en/tools/skills-intelligence/skills-online-job-advertisements",
})
for nome, url in URLS.items():
    alvo = os.path.join(DEST, nome)
    if os.path.exists(alvo) and os.path.getsize(alvo) > 1000: print("já existe", nome); continue
    for tent in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r, open(alvo, "wb") as f:
                f.write(r.read())
            print("ok", nome, os.path.getsize(alvo)); break
        except Exception as ex:
            print("falhou", nome, ex); time.sleep(3)
