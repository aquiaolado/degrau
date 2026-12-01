"""Açores — escolas profissionais: lista oficial do Portal da Educação (edu.azores.gov.pt, categoria 'Escolas Profissionais')
com morada/contactos da página de cada escola, e cursos da oferta de nível IV 2026/2027 publicada no CERTIFICAR.

edu.azores.gov.pt e certificar.azores.gov.pt estão atrás de um desafio Cloudflare (403 a pedidos automáticos);
as páginas foram abertas no navegador da app e o texto gravado em cache/navegador/edu_ep*.json.
Corre depois de acores_certificar.py (que gera cache/acores_ep_oferta.json).
Saída: saida/escolas-profissionais-acores.json
"""
import collections, json, os, re, sys, unicodedata
from datetime import date
sys.path.insert(0, os.path.dirname(__file__))
from capturas import blocos
from comum import gravar, limpa, CACHE

LISTA = ['https://edu.azores.gov.pt/escolas/categorias_escolas/escolas-profissionais/',
         'https://edu.azores.gov.pt/escolas/categorias_escolas/escolas-profissionais/page/2/']
ILHA_DE = {'Ponta Delgada': 'São Miguel', 'Ribeira Grande': 'São Miguel', 'Lagoa': 'São Miguel', 'Vila Franca do Campo': 'São Miguel',
           'Povoação': 'São Miguel', 'Nordeste': 'São Miguel', 'Angra do Heroísmo': 'Terceira', 'Praia da Vitória': 'Terceira',
           'Horta': 'Faial', 'Madalena': 'Pico', 'São Roque do Pico': 'Pico', 'Lajes do Pico': 'Pico', 'Velas': 'São Jorge',
           'Calheta': 'São Jorge', 'Santa Cruz da Graciosa': 'Graciosa', 'Vila do Porto': 'Santa Maria',
           'Santa Cruz das Flores': 'Flores', 'Lajes das Flores': 'Flores', 'Corvo': 'Corvo'}
VAZIAS = {'ep', 'escola', 'profissional', 'da', 'de', 'do', 'dos', 'das', 'e', 'a', 'o', 'acores', 'raa', 'associacao', 'para'}


def toks(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    return set(re.findall(r'[a-z0-9]+', s)) - VAZIAS


def sim(a, b):
    A, B = toks(a), toks(b)
    return len(A & B) / max(1, min(len(A), len(B)))


def main():
    b = blocos('edu_ep*.json')
    escolas = []
    for url, t in b.items():
        L = [l.strip() for l in t.split('\n')]
        nome = L[0].split('»')[-1].strip() if L else None
        tel = re.findall(r'(?<!\d)(\d{3} ?\d{3} ?\d{3})(?!\d)', t.split('OUTROS DETALHES')[0] if 'OUTROS DETALHES' in t else t)
        emails = re.findall(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+', t)
        site = re.search(r'https?://(?!edu\.azores)[^\s]+', t)
        morada = cp = freg = conc = None
        if 'Morada' in t:
            bloco = [l for l in t.split('Morada', 1)[1].split('\n') if l.strip()]
            if bloco: morada = limpa(bloco[0])
            for l in bloco[1:4]:
                m = re.match(r'(\d{4}(?:-\d{3})?),\s*(.+?)\s+-\s+(.+)$', l.strip())
                if m: cp, freg, conc = m.group(1), m.group(2).strip(), m.group(3).strip(); break
        g = re.search(r'@@GEO (-?\d+\.\d+),(-?\d+\.\d+)', t)
        escolas.append({'nome': nome, 'url': url, 'morada': morada, 'codigo_postal': cp if cp and '-' in cp else None,
                        'codigo_postal_fonte': cp, 'freguesia': freg, 'concelho': conc, 'ilha': ILHA_DE.get(conc),
                        'telefone': ' / '.join(dict.fromkeys(x.replace(' ', '') for x in tel)) or None,
                        'email': emails[0] if emails else None, 'site': site.group(0).rstrip('/') if site else None,
                        '_geo': (g.group(1), g.group(2)) if g else None, '_texto': t})
    # coordenadas: a página tem um mapa; quando o mesmo ponto aparece em várias escolas é um valor por omissão, não a escola
    cont = collections.Counter(e['_geo'] for e in escolas if e['_geo'])
    for e in escolas:
        ok = e['_geo'] and cont[e['_geo']] == 1
        e['latitude'] = float(e['_geo'][0]) if ok else None
        e['longitude'] = float(e['_geo'][1]) if ok else None
    # INETESE: a página tem dois polos (telefones por polo) e não tem bloco de morada normal
    for e in escolas:
        if 'inetese' in e['url'] and not e['concelho']:
            e['polos_fonte'] = re.findall(r'Polo de ([^-\n]+?) - (\d{3} ?\d{3} ?\d{3})', e['_texto'])
    # cursos 2026/2027 (CERTIFICAR)
    of = json.load(open(os.path.join(CACHE, 'acores_ep_oferta.json'), encoding='utf-8'))
    usados = set()
    for e in escolas: e['cursos'] = []; e['promotor_certificar'] = None; e['correspondencia'] = None
    # 1) por nome
    for p in of['escolas']:
        best = max(escolas, key=lambda e: sim(e['nome'], p['promotor']))
        GENER = {'desenvolvimento', 'formacao', 'ensino', 'instituto', 'educacao', 'cooperativa', 'fundacao', 'tecnica', 'tecnologias', 'local', 'promocao'}
        raro = [t for t in toks(p['promotor']) if len(t) >= 5 and t not in GENER and sum(t in toks(e['nome']) for e in escolas) == 1]
        if sim(best['nome'], p['promotor']) < 0.6 and raro:
            best = next(e for e in escolas if raro[0] in toks(e['nome']))
        if (sim(best['nome'], p['promotor']) >= 0.6 or (raro and raro[0] in toks(best['nome']))) and not best['promotor_certificar']:
            best['promotor_certificar'] = p['promotor']; best['correspondencia'] = 'nome'; usados.add(p['promotor'])
            for pol in p['polos']:
                for c in pol['cursos']: best['cursos'].append(dict(c, concelho=pol['concelho']))
    # 2) por concelho, só quando há uma única escola profissional da lista nesse concelho e ela ainda não tem promotor
    for p in of['escolas']:
        if p['promotor'] in usados: continue
        concs = {pol['concelho'] for pol in p['polos']}
        cand = [e for e in escolas if e['concelho'] in concs]
        if len(concs) == 1 and len(cand) == 1 and not cand[0]['promotor_certificar']:
            e = cand[0]; e['promotor_certificar'] = p['promotor']; e['correspondencia'] = 'concelho (única escola profissional do concelho)'
            usados.add(p['promotor'])
            for pol in p['polos']:
                for c in pol['cursos']: e['cursos'].append(dict(c, concelho=pol['concelho']))
    out = []
    for e in escolas:
        out.append({'nome': e['nome'], 'natureza': None, 'morada': e['morada'], 'codigo_postal': e['codigo_postal'],
                    'freguesia': e['freguesia'], 'concelho': e['concelho'], 'ilha': e['ilha'], 'telefone': e['telefone'],
                    'email': e['email'], 'site': e['site'], 'latitude': e['latitude'], 'longitude': e['longitude'],
                    'polos_fonte': e.get('polos_fonte'), 'fonte_url': e['url'], 'fonte_lista': LISTA[0],
                    'cursos_ano_letivo': '2026/2027' if e['cursos'] else None,
                    'cursos': [{'curso': c['curso'], 'codigo': c['codigo'], 'nivel': 4, 'saida_profissional': c['curso'], 'concelho': c['concelho']} for c in e['cursos']] or None,
                    'fonte_cursos': of['fonte'] if e['cursos'] else None,
                    'promotor_no_certificar': e['promotor_certificar'], 'correspondencia_certificar': e['correspondencia']})
    sem = [{'promotor': p['promotor'], 'polos': p['polos']} for p in of['escolas'] if p['promotor'] not in usados]
    gravar('escolas-profissionais-acores.json', {
        'fontes': {'lista_e_contactos': LISTA, 'cursos': of['fonte'], 'cursos_titulo': of['titulo_fonte']},
        'data_recolha': str(date.today()), 'total': len(out), 'escolas': out,
        'oferta_2026_27_de_promotores_fora_da_lista': sem,
        'nota': 'natureza (pública/privada) não é indicada no Portal da Educação: fica null. Coordenadas só quando o ponto do mapa é exclusivo da escola.'})
    print('escolas', len(out), 'com cursos', sum(1 for e in out if e['cursos']), 'promotores fora', len(sem), [p['promotor'][:40] for p in sem])
    for e in out: print(' ', e['nome'][:45], '|', e['concelho'], '|', e['telefone'], '|', e['email'], '|', len(e['cursos'] or []), '|', e['correspondencia_certificar'])


if __name__ == '__main__':
    main()
