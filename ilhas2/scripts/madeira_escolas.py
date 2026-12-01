"""Madeira — escolas profissionais (rede oficial da DRE) com contactos (PDF 'Dados dos estabelecimentos', SRE/DRE)
e cursos profissionais autorizados (PDF da DRE do último ano letivo publicado).
Saída: saida/escolas-profissionais-madeira.json
"""
import io, re, sys, os, unicodedata
from datetime import date
sys.path.insert(0, os.path.dirname(__file__))
from comum import obter, texto, gravar, limpa, FALHAS
import pdfplumber

REDE = 'https://www.madeira.gov.pt/dre/Estrutura/DRE/Areas/Educa%C3%A7%C3%A3o-e-Ensino/Ensino-Secund%C3%A1rio/ctl/Read/mid/6293/InformacaoId/44793/UnidadeOrganicaId/32/CatalogoId/0'
DADOS = 'https://place.madeira.gov.pt/place21/nStyles/Bootstrap/img/assets/DadosEscolas.pdf'
# Lista de cursos profissionais autorizados. Tenta primeiro 2026/27 (se a DRE já a tiver publicado), depois 2025/26.
DOCS = 'https://www.madeira.gov.pt//Portals/15/documentos/2_EducacaoEnsino/Ensino_EB_ES/Documentos/'
CURSOS_CAND = [('2026/2027', DOCS + '2026-2027/CP26-27-b.pdf'), ('2026/2027', DOCS + '2026-2027/CP26-27.pdf'),
               ('2025/2026', DOCS + '2025-2026/CP25-26-b.pdf')]
PROF = re.compile(r'(?i)profissional|APEL|Hotelaria|Conservat|Transportes')
ILHA = lambda c: 'Porto Santo' if c and 'porto santo' in c.lower() else ('Madeira' if c else None)


def norm(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r'\b(ip-ram|eng\.?º?|dr\.?|instituto para a qualificacao|escola profissional|escola|das|da|de|do|e|-)\b', ' ', s)
    return re.sub(r'[^a-z0-9]+', ' ', s).split()


def parecido(a, b):
    A, B = set(norm(a)), set(norm(b))
    return len(A & B) / max(1, min(len(A), len(B)))


def rede():
    h = obter(REDE)
    t = texto(h)
    ini = t.find('por concelho:'); fim = t.find('Descritores', ini)
    linhas = t[ini:fim].split('\n')[1:]
    conc, out = None, []
    for l in linhas:
        l = l.strip()
        if not l or l.startswith('Autor') or l.startswith('['): continue
        if not re.search(r'(?i)escola|instituto|conservat', l):
            conc = l; continue
        out.append({'nome': l, 'concelho': conc})
    return out


def dados_escolas():
    """Parser do PDF oficial (reaproveitado da recolha de 25/11)."""
    b = obter(DADOS, binario=True)
    if not b: return []
    COLS = ['Natureza', 'Dirigente', 'Morada', 'Freguesia', 'Cod.Postal', 'Telefone', 'Email', 'Página Web']
    out = []; bounds = None; ultimo_conc = None
    with pdfplumber.open(io.BytesIO(b)) as pdf:
        for pn, page in enumerate(pdf.pages[1:], start=2):
            W = page.extract_words(x_tolerance=1.5)
            heads = [w for w in W if w['text'] == 'Natureza']
            if heads:
                h0 = heads[0]['top']; hdr = [w for w in W if abs(w['top'] - h0) < 3]
                xs = {}
                for w in hdr:
                    for c in COLS:
                        if w['text'] == c.split()[0] and c not in xs: xs[c] = (w['x0'] + w['x1']) / 2
                if 'Página Web' not in xs:
                    pw = [w for w in hdr if w['text'] == 'Web']
                    if pw: xs['Página Web'] = pw[0]['x0'] - 10
                order = sorted(xs.items(), key=lambda kv: kv[1])
                cent = [('Nome', min(w['x0'] for w in hdr) + 40)] + order
                bounds = [('Nome', 0)] + [(cent[i][0], (cent[i - 1][1] + cent[i][1]) / 2) for i in range(1, len(cent))]
                xs = {k: v for k, v in bounds}
            if not bounds: continue
            def col(x):
                c = 'Nome'
                for n, x0 in bounds:
                    if x >= x0: c = n
                return c
            concelhos = []
            for t in sorted(h['top'] for h in heads):
                nm = ' '.join(w['text'] for w in sorted([w for w in W if abs(w['top'] - t) < 3 and w['x1'] < xs['Natureza'] - 2], key=lambda w: w['x0']))
                concelhos.append((t, nm))
            nat = sorted([w for w in W if w['text'] in ('Público', 'Privado') and col((w['x0'] + w['x1']) / 2) == 'Natureza'], key=lambda w: w['top'])
            tops = [w['top'] for w in nat]
            for i, w in enumerate(nat):
                y0 = w['top'] - 4; y1 = (tops[i + 1] - 4) if i + 1 < len(tops) else 1e9
                for t, _ in concelhos:
                    if y0 < t < y1: y1 = min(y1, t - 2)
                rec = {c: [] for c in ['Nome'] + COLS}
                for x in W:
                    if y0 <= x['top'] < y1 and not any(abs(x['top'] - t) < 3 for t, _ in concelhos):
                        rec[col((x['x0'] + x['x1']) / 2)].append(x)
                r = {}
                for c, ws in rec.items():
                    ws.sort(key=lambda a: (round(a['top']), a['x0']))
                    s = ('' if c in ('Email', 'Página Web') else ' ').join(a['text'] for a in ws)
                    r[c] = re.sub(r'\s+', ' ', s).strip() or None
                r['Natureza'] = w['text']
                conc = [nm for t, nm in concelhos if t < w['top']]
                r['Concelho'] = conc[-1] if conc else ultimo_conc
                out.append(r)
            if concelhos: ultimo_conc = concelhos[-1][1]
    return out


def cursos_cp():
    for ano, url in CURSOS_CAND:
        b = obter(url, binario=True)
        if b and b[:4] == b'%PDF':
            break
    else:
        return None, None, []
    if FALHAS and FALHAS[-1]['url'] != url:  # tentativas de 2026/27 sem ficheiro não são falhas de recolha
        FALHAS[:] = [f for f in FALHAS if 'CP26-27' not in f['url']]
    linhas = []
    escola = None
    with pdfplumber.open(io.BytesIO(b)) as pdf:
        for pg in pdf.pages:
            tbs = pg.find_tables()
            if not tbs: continue
            tb = tbs[0]
            xs = sorted(set(round(c[0]) for c in tb.cells))  # colunas: escola, área, n.º, curso
            x_esc, x_area = xs[0], xs[1]
            fronteiras = sorted(set(round(e['top']) for e in pg.horizontal_edges if e['x0'] <= x_esc + 2 and e['x1'] >= pg.width - 30))
            W = pg.extract_words()
            segs = []
            for a, bb in zip(fronteiras, fronteiras[1:]):
                if bb - a < 4: continue
                nome = ' '.join(w['text'] for w in sorted([w for w in W if x_esc - 1 <= w['x0'] < x_area - 2 and a < w['top'] < bb], key=lambda w: (round(w['top']), w['x0'])))
                segs.append((a, bb, nome.strip()))
            for row in tb.rows:
                y = (row.bbox[1] + row.bbox[3]) / 2
                cel = [pg.crop(c).extract_text() if c else None for c in row.cells]
                if not cel or not cel[-1] or 'CURSO/SA' in (cel[-1] or ''): continue
                seg = next((s for s in segs if s[0] <= y <= s[1]), None)
                if seg and seg[2]: escola = re.sub(r'- (\w)', r'-\1', seg[2]).replace('Pré- ', 'Pré-')
                area = limpa(cel[1]) if len(cel) > 1 else None
                linhas.append({'escola_fonte': escola, 'area': area, 'n_turmas': limpa(cel[2]) if len(cel) > 2 else None, 'curso': limpa(cel[-1])})
    # preencher área em falta (células unidas)
    ult = {}
    for l in linhas:
        if l['area']: ult[l['escola_fonte']] = l['area']
        else: l['area'] = ult.get(l['escola_fonte'])
    return ano, url, linhas


if __name__ == '__main__':
    lista = rede()
    dados = dados_escolas()
    ano, url_cursos, cursos = cursos_cp()
    profs = [e for e in lista if PROF.search(e['nome'])]
    # escolas profissionais que estão no PDF de contactos mas não na página da rede (ex.: STFP)
    extra = [d for d in dados if PROF.search(d['Nome'] or '') and not any(parecido(d['Nome'], e['nome']) >= 0.8 for e in profs)]
    out = []
    for e in profs + [{'nome': d['Nome'], 'concelho': d['Concelho'], '_so_pdf': True} for d in extra]:
        d = max(dados, key=lambda d: parecido(d['Nome'] or '', e['nome']), default=None)
        if d and parecido(d['Nome'] or '', e['nome']) < 0.8: d = None
        cp = (d or {}).get('Cod.Postal') or ''
        m = re.match(r'(\d{4}-\d{3})', cp)
        cs = [c for c in cursos if c['escola_fonte'] and parecido(c['escola_fonte'], e['nome']) >= 0.8]
        out.append({
            'nome': e['nome'], 'nome_no_pdf_contactos': d['Nome'] if d else None,
            'natureza': d['Natureza'] if d else None,
            'morada': d['Morada'] if d else None, 'freguesia': d['Freguesia'] if d else None,
            'codigo_postal': m.group(1) if m else None, 'localidade_postal': limpa(cp[8:]) if m else None,
            'concelho': e['concelho'], 'ilha': ILHA(e['concelho']),
            'telefone': d['Telefone'] if d else None, 'email': d['Email'] if d else None, 'site': d['Página Web'] if d else None,
            'latitude': None, 'longitude': None,
            'fonte_url': REDE if not e.get('_so_pdf') else DADOS, 'fonte_contactos': DADOS if d else None,
            'cursos_ano_letivo': ano if cs else None,
            'cursos': [{'curso': c['curso'], 'nivel': 4, 'area_formacao': c['area'], 'n_turmas': c['n_turmas'], 'saida_profissional': c['curso']} for c in cs] or None,
            'fonte_cursos': url_cursos if cs else None,
            'nota': 'só no PDF de contactos (não aparece na página da rede de escolas secundárias e profissionais)' if e.get('_so_pdf') else None,
        })
    sem_escola = sorted(set(c['escola_fonte'] for c in cursos if c['escola_fonte'] and not any(parecido(c['escola_fonte'], e['nome']) >= 0.8 for e in profs)))
    gravar('escolas-profissionais-madeira.json', {
        'fontes': {'rede': REDE, 'contactos': DADOS, 'cursos': url_cursos, 'cursos_ano_letivo': ano},
        'data_recolha': str(date.today()), 'total': len(out), 'escolas': out,
        'outras_escolas_com_cursos_profissionais': [{'escola': s, 'cursos': [c['curso'] for c in cursos if c['escola_fonte'] == s]} for s in sem_escola],
        'falhas': FALHAS})
    print('escolas', len(out), 'cursos lidos', len(cursos), 'ano', ano, 'outras', len(sem_escola), 'falhas', len(FALHAS))
