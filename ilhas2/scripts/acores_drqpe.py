"""Açores — DRQPE (emprego.azores.gov.pt), CERTIFICAR e Portal da Educação:
- rede-valorizar.json (Núcleo de Qualificação e Certificação de Competências / Rede Valorizar)
- programas-acores.json (modalidades e medidas regionais de qualificação, com descrição oficial)
- acrescenta moradas/contactos da 'Lista de Entidades Formadoras Certificadas' da DRQPE a certificar-entidades.json

Sites atrás de desafio Cloudflare: lê as capturas do navegador em cache/navegador/ (ver acores_certificar.py).
Correr depois de acores_certificar.py.
"""
import json, os, re, sys, unicodedata
from datetime import date
sys.path.insert(0, os.path.dirname(__file__))
from capturas import blocos
from comum import gravar, limpa, SAIDA

LISTA_ENT = 'https://emprego.azores.gov.pt/lista-entidades-formadoras/?nr-items=-1'
VALORIZAR = 'https://emprego.azores.gov.pt/qualificacao/rede-valorizar/'
IDE_WFS = 'https://wssig4.azores.gov.pt/geoserver/agencias_qualificacaoprofissionalemprego/wfs (camada localizacao_servicos)'
PREV_SERV = os.path.join(os.path.dirname(os.path.dirname(SAIDA)), 'degrau-recolhas-2026-11-25', 'saida', 'servicos-emprego.json')
VAZIAS = {'de', 'da', 'do', 'dos', 'das', 'e', 'a', 'o', 'para', 'lda', 'crl', 'ciprl', 'sa', 's', 'unipessoal', 'sociedade', 'acores'}


def toks(s):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    return set(re.findall(r'[a-z0-9]+', s)) - VAZIAS


def sim(a, b):
    A, B = toks(a), toks(b)
    return len(A & B) / max(1, len(A | B))


def lista_entidades(b):
    t = b.get(LISTA_ENT, '')
    i = t.find('Limpar\nFiltrar')
    t = t[i:] if i >= 0 else t
    out = []
    for bloco in t.split('\nEntidade\n')[1:]:
        L = [l.strip() for l in bloco.split('\n')]
        r = {'nome': L[0]}
        for k, chave in [('Ilha', 'ilha'), ('Concelho', 'concelho'), ('Morada', 'morada'), ('Telefone', 'telefone'), ('E-mail', 'email')]:
            r[chave] = L[L.index(k) + 1] if k in L and L.index(k) + 1 < len(L) and L[L.index(k) + 1] not in ('Ilha', 'Concelho', 'Morada', 'Telefone', 'E-mail', 'Entidade') else None
        if r['ilha']: r['ilha'] = re.sub(r'^Ilha (de |do |da |das )?', '', r['ilha'])
        if r['concelho']: r['concelho'] = re.sub(r'\s*\((São Miguel|São Jorge)\)', '', r['concelho'])
        out.append(r)
    return out


def enriquecer_entidades(lista):
    f = os.path.join(SAIDA, 'certificar-entidades.json')
    d = json.load(open(f, encoding='utf-8'))
    usadas = set()
    for e in d['entidades']:
        cand = sorted(((sim(e['nome'], x['nome']), i) for i, x in enumerate(lista)), reverse=True)
        if cand and cand[0][0] >= 0.6:
            x = lista[cand[0][1]]; usadas.add(cand[0][1])
            # há entidades com mais de uma morada (vários blocos com o mesmo nome)
            iguais = [y for y in lista if y['nome'] == x['nome']]
            e.update({'morada': x['morada'], 'concelho': x['concelho'], 'ilha': x['ilha'], 'telefone': x['telefone'], 'email': x['email'],
                      'nome_na_lista_drqpe': x['nome'], 'outras_moradas_drqpe': [{k: y[k] for k in ('morada', 'concelho', 'ilha', 'telefone', 'email')} for y in iguais[1:]] or None,
                      'fonte_contactos': LISTA_ENT})
    so_drqpe = [dict(x, fonte_url=LISTA_ENT) for i, x in enumerate(lista) if i not in usadas]
    d['fontes_contactos'] = LISTA_ENT
    d['nota'] = ('Nome e oferta: portal CERTIFICAR. Morada, concelho, ilha, telefone e email: Lista de Entidades Formadoras Certificadas '
                 'do Portal do Emprego (DRQPE), ligada por semelhança de nome. NIF e áreas de formação não são publicados em nenhuma das duas páginas (null).')
    d['entidades_so_na_lista_drqpe'] = so_drqpe
    d['total_com_contactos'] = sum(1 for e in d['entidades'] if e.get('fonte_contactos'))
    gravar('certificar-entidades.json', d)
    return d['total_com_contactos'], len(so_drqpe)


def rede_valorizar(b, lista):
    t = b.get(VALORIZAR, '')
    m = re.search(r'descentralizado em (?:três|3) polos: ([^.]+)\.', t)
    polos = [p.strip() for p in re.split(r',| e ', m.group(1))] if m else []
    tipos = re.findall(r'^(RVCC [^\n]+)$', t, re.M)
    ide = []
    try:
        d = json.load(open(PREV_SERV, encoding='utf-8')); L = d if isinstance(d, list) else d.get('servicos', [])
        ide = [x for x in L if 'VALORIZAR' in (x.get('tipo') or '')]
    except Exception:
        pass
    drqpe = [x for x in lista if 'VALORIZAR' in x['nome'].upper()]
    out = []
    ilha = {'Ponta Delgada': 'São Miguel', 'Angra do Heroísmo': 'Terceira', 'Horta': 'Faial'}
    for p in polos:
        i = next((x for x in ide if p.split()[0] in x['nome']), None)
        dq = next((x for x in drqpe if x['concelho'] == p), None)
        out.append({'nome': f'Rede Valorizar — polo de {p}', 'entidade_promotora': 'Direção Regional de Qualificação Profissional e Emprego (Núcleo de Qualificação e Certificação de Competências)',
                    'morada': (dq or {}).get('morada') or (i or {}).get('morada'), 'codigo_postal': (i or {}).get('codigo_postal') if not dq else None,
                    'morada_ide_acores': (i or {}).get('morada') if dq and i else None,
                    'concelho': p, 'ilha': ilha.get(p), 'telefone': (dq or {}).get('telefone') or (i or {}).get('telefone'),
                    'email': (dq or {}).get('email'), 'latitude': (i or {}).get('latitude') if not dq else None, 'longitude': (i or {}).get('longitude') if not dq else None,
                    'coordenadas_morada_ide_acores': [i.get('latitude'), i.get('longitude')] if dq and i else None,
                    'tipos_rvcc': tipos or None,
                    'fonte_url': VALORIZAR,
                    'fonte_morada': LISTA_ENT if dq else (('IDE Açores — ' + IDE_WFS + ' (recolha de 25/11/2026)') if i else None)})
    gravar('rede-valorizar.json', {'fonte': VALORIZAR, 'data_recolha': str(date.today()), 'total': len(out), 'polos': out,
                                   'nota': 'A página oficial só diz que o serviço está em três polos (Ponta Delgada, Angra do Heroísmo e Horta), sem moradas. '
                                           'As moradas vêm da camada oficial da IDE Açores (DRQPE) e da Lista de Entidades Formadoras da DRQPE; o que nenhuma fonte dá fica null.'})
    return len(out)


def para(t, n=700):
    L = [l.strip() for l in t.split('\n') if l.strip() and l.strip() not in ('Menu',)]
    corpo = [l for l in L[1:] if not re.match(r'^\d{1,2} \w+, \d{4}$', l) and len(l) > 60]
    s = ' '.join(corpo)
    return (s[:n].rsplit(' ', 1)[0] + '…') if len(s) > n else (s or None)


def secao(t, nome, n=500):
    m = re.search(r'(?im)^' + nome + r'\s*\n(.+?)(?:\n[A-ZÁÉÍÓÚ][^\n]{0,40}\n|\Z)', t, re.S)
    if not m: return None
    s = ' '.join(l.strip() for l in m.group(1).split('\n') if l.strip())
    return (s[:n].rsplit(' ', 1)[0] + '…') if len(s) > n else s


def programas(b):
    out = []
    def add(nome, url, t, desc=None, extra=None):
        if t is None and desc is None: return
        nv = sorted(set(re.findall(r'n[íi]vel (I{1,3}|IV|V|[1-8])\b', (desc or '') + ' ' + (t or ''))))
        out.append(dict({'nome': nome, 'descricao': desc or (para(t) if t else None), 'destinatarios': secao(t, 'Destinatários') if t else None,
                         'niveis_referidos': nv or None, 'url': url}, **(extra or {})))
    E = 'https://edu.azores.gov.pt/seccoes/'
    add('PROFIJ — Programa Formativo de Inserção de Jovens (cursos de formação profissional)', E + 'cursos-de-formacao-profissional-do-profij/', b.get(E + 'cursos-de-formacao-profissional-do-profij/'))
    C = 'https://certificar.azores.gov.pt/p/'
    add('Programa REATIVAR (educação e formação de adultos, cursos EFA regionais)', C + 'reativar', b.get(C + 'reativar'))
    add('QUALIFICA.IN', C + 'qualifica-in', b.get(C + 'qualifica-in'))
    add('FORM.AÇORES', C + 'formacores', b.get(C + 'formacores'))
    add('Formação Pedagógica Inicial de Formadores (FPIF)', C + 'fpif', b.get(C + 'fpif'))
    add('Cursos profissionais das escolas profissionais (nível IV)', 'https://certificar.azores.gov.pt/cursos-profissionais', None,
        desc='Oferta formativa de nível IV das escolas profissionais da Região, publicada anualmente pela DRQPE no portal CERTIFICAR (lista em escolas-profissionais-acores.json).')
    # medidas de qualificação da DRQPE (descrição curta oficial de cada medida)
    for url, t in blocos('medidas_1.json').items():
        for l in t.split('@@LINKS')[-1].split('\n'):
            if '/medidas-qualificacao/' not in l or 'categoria' in l: continue
            nome_desc, _, u = l.rpartition(' | ')
            cat = re.sub(r'-\d+$', '', url.rstrip('/').split('/')[-1])
            # descrição completa no corpo da página da categoria
            corpo = t.split('@@LINKS')[0]
            nome = None
            for cand in re.findall(r'^([^\n]{2,60})\n\n([^\n]{30,})', corpo, re.M):
                if nome_desc.startswith(cand[0]): nome, desc = cand; break
            if not nome: continue
            add(nome, u.strip(), None, desc=limpa(desc), extra={'medida_drqpe': cat})
    vistos, final = set(), []
    for p in out:
        k = p['nome'].upper()
        if p['url'] in vistos or k in vistos: continue
        vistos.add(p['url']); vistos.add(k); final.append(p)
    gravar('programas-acores.json', {'data_recolha': str(date.today()), 'total': len(final), 'programas': final,
                                     'fontes': [E + 'cursos-de-formacao-profissional-do-profij/', C + 'reativar', C + 'qualifica-in', C + 'formacores', C + 'fpif',
                                                'https://emprego.azores.gov.pt/qualificacao/medidas-de-qualificacao/'],
                                     'nota': 'Só modalidades com página oficial encontrada. "Aprendizagem" e "Programa Qualificar" não aparecem nas fontes regionais consultadas.'})
    return len(final)


if __name__ == '__main__':
    b = blocos()
    lista = lista_entidades(b)
    print('lista DRQPE', len(lista))
    print('entidades com contactos / só na lista DRQPE', enriquecer_entidades(lista))
    print('polos Valorizar', rede_valorizar(b, lista))
    print('programas', programas(b))
