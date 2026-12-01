"""Madeira — Instituto de Emprego da Madeira (atendimento) e Centros Qualifica.
Saídas: saida/servicos-madeira.json, saida/centros-qualifica-madeira.json
O parser do IEM é o da recolha de 25/11 (degrau-recolhas-2026-11-25/scripts/recolha_a_emprego.py).
"""
import html, json, os, re, sys
from datetime import date
sys.path.insert(0, os.path.dirname(__file__))
from comum import obter, texto, gravar, limpa, FALHAS, CACHE

IEM = 'https://www.iem.madeira.gov.pt/atendimento'
IQ_CONTACTOS = 'https://www.madeira.gov.pt/iq/Estrutura/IQ/Contactos'
IQ_CQ = 'https://www.madeira.gov.pt/iq/Estrutura/IQ/OfertaFormativa/ctl/Read/mid/14836/InformacaoId/174661/UnidadeOrganicaId/16/CatalogoId/0'
QUALIFICA = 'https://www.qualifica.gov.pt/#/pesquisaCentros'


def txt(s):
    s = re.sub(r"(?is)<br\s*/?>", "\n", s or "")
    s = html.unescape(re.sub(r"(?s)<[^>]+>", " ", s)).replace("\xa0", " ")
    return re.sub(r"[ \t]+", " ", s).strip()


def morada_split(m):
    g = re.search(r'(\d{4}-\d{3})\s*,?\s*([^,()]+)?', m or '')
    if not g: return m, None, None
    return m[:g.start()].strip(' ,'), g.group(1), limpa(g.group(2))


def iem():
    h = obter(IEM)
    if not h: return []
    h = re.sub(r"(?is)<(script|style|header|footer|nav)[^>]*>.*?</\1>", "", h)
    t = re.sub(r"\s*\n\s*", "\n", txt(re.sub(r"(?i)</(p|div|li|h\d)>", "\n", h)))
    out = []
    base = {'entidade': 'Instituto de Emprego da Madeira, IP-RAM', 'email': None, 'latitude': None, 'longitude': None, 'url': IEM}

    def campo(bloco, k):
        m = re.search(k + r":\s*\n?(.*?)(?=\n(?:Morada|Hor[áa]rio|Telefone):|\Z)", bloco, re.S)
        return re.sub(r"\s*\n\s*", " ", m.group(1)).strip() if m else None
    topo = t.split("\nO Instituto de Emprego disponibiliza", 1)[0]
    blocos = re.split(r"\n(?=Morada:)", topo)[1:]
    nomes = ["Instituto de Emprego da Madeira - Serviços Centrais", "Instituto de Emprego da Madeira - Loja do Cidadão"]
    for nome, b in zip(nomes, blocos):
        mor = campo(b, "Morada"); m2, cp, loc = morada_split(mor)
        out.append(dict(base, nome=nome, tipo='Serviços centrais / atendimento (IEM)', morada=m2 if cp else mor, codigo_postal=cp,
                        concelho='Funchal' if (mor and 'Funchal' in mor) else loc, telefone=campo(b, "Telefone"), horario=campo(b, "Hor[áa]rio")))
    for m in re.finditer(r"\n[a-z]\)\s*(.*?)\s*[–-]\s*(.*?)\s*;?\nMorada:\s*(.*?)\nHor[áa]rio:\s*(.*?)(?=\n[a-z]\)|\nEste site|\Z)", t, re.S):
        conc, local, mor, hor = (re.sub(r"\s+", " ", x).strip(" ;") for x in m.groups())
        g = re.search(r"\((\d{4}-\d{3}),\s*([^)]+)\)", mor)
        out.append(dict(base, nome=f"Núcleo de Atendimento do IEM - {conc} ({local})", tipo='Núcleo de atendimento (IEM)',
                        morada=mor[:g.start()].strip() if g else mor, codigo_postal=g.group(1) if g else None,
                        concelho=conc, telefone=None, horario=hor))
    for o in out: o['ilha'] = 'Porto Santo' if o.get('concelho') == 'Porto Santo' else 'Madeira'
    return out


def centros_qualifica():
    out = []
    t = texto(obter(IQ_CONTACTOS) or '')
    hq = re.search(r'Centro Qualifica:\s*\n?\.?\s*([^\n]+)', t)
    tc = texto(obter(IQ_CQ) or '')
    loc = re.search(r'(?im)^\s*Local\s*:\s*(.+)$', tc)
    out.append({'nome': 'Centro Qualifica do Instituto para a Qualificação, IP-RAM', 'entidade_promotora': 'Instituto para a Qualificação, IP-RAM',
                'morada': 'Rua de São Martinho (Escola Profissional Dr. Francisco Fernandes)' if 'Francisco Fernandes' in (loc.group(1) if loc else '') else None,
                'local_fonte': limpa(loc.group(1)) if loc else None, 'codigo_postal': '9000-644' if re.search(r'9000-644', t) and loc and 'Francisco Fernandes' in loc.group(1) else None,
                'concelho': 'Funchal', 'ilha': 'Madeira',
                'telefone': (re.search(r'Escola Profissional Dr\. Francisco Fernandes:.*?Telefone:\s*([^\n]+)', t, re.S) or [None, None])[1],
                'email': (re.search(r'E-mail:\s*([\w.@-]+)', t) or [None, None])[1],
                'horario': limpa(hq.group(1)) if hq else None,
                'fonte_url': IQ_CQ, 'fonte_contactos': IQ_CONTACTOS})
    out.append({'nome': 'Centro Qualifica da Escola de Hotelaria e Turismo da Madeira (EHTM)', 'entidade_promotora': 'Escola de Hotelaria e Turismo da Madeira',
                'morada': None, 'codigo_postal': None, 'concelho': None, 'ilha': 'Madeira', 'telefone': None, 'email': None, 'horario': None,
                'fonte_url': QUALIFICA, 'nota': 'Aparece na lista de centros do portal Qualifica (ANQEP); a ficha do centro não pôde ser lida (ver relatório). Contactos da escola em escolas-profissionais-madeira.json.'})
    return out


if __name__ == '__main__':
    s = iem()
    gravar('servicos-madeira.json', {'fonte': IEM, 'data_recolha': str(date.today()), 'total': len(s), 'servicos': s, 'falhas': FALHAS})
    c = centros_qualifica()
    gravar('centros-qualifica-madeira.json', {'fontes': [QUALIFICA, IQ_CONTACTOS, IQ_CQ], 'data_recolha': str(date.today()), 'total': len(c), 'centros': c,
                                              'nota': 'Lista incompleta: a pesquisa por região do portal Qualifica não pôde ser usada (API com autenticação e página que não responde sem janela visível). '
                                                      'Ficaram os centros que o IQ e a lista de centros do Qualifica identificam pelo nome como sendo da Madeira.'})
    print('IEM', len(s), 'CQ', len(c), 'falhas', len(FALHAS))
    for x in s: print(' ', x['nome'], '|', x['morada'], '|', x['codigo_postal'], '|', x['telefone'])
    for x in c: print(' ', {k: x[k] for k in ('nome', 'morada', 'codigo_postal', 'telefone', 'email', 'horario')})
