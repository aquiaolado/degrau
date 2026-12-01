"""Açores — portal CERTIFICAR (DRQPE): entidades formadoras, oferta formativa a iniciar/a decorrer,
e oferta de nível IV 2026/2027 das escolas profissionais.

O portal está atrás de um desafio Cloudflare: pedidos automáticos (urllib/curl) recebem 403.
Por isso as páginas foram abertas no navegador da app Claude (uma de cada vez, sem contornar nada) e o texto
de cada página foi gravado em cache/navegador/*.json. Este script só lê essas capturas; para atualizar, é preciso
voltar a abrir as páginas num navegador e gravar o texto (ver relatorio.md).

Saídas: saida/certificar-entidades.json, saida/certificar-oferta.json, cache/acores_ep_oferta.json (usado por acores_escolas.py)
"""
import json, os, re, sys
from datetime import date
sys.path.insert(0, os.path.dirname(__file__))
from capturas import blocos
from comum import gravar, limpa, CACHE

B = 'https://certificar.azores.gov.pt'
ILHAS = ['Corvo', 'Faial', 'Flores', 'Graciosa', 'Pico', 'Santa Maria', 'São Jorge', 'São Miguel', 'Terceira']


def horas(det):
    tot = 0; ok = False
    for h, m in re.findall(r'\t(\d{1,3}):(\d{2})\s*$', det, re.M):
        tot += int(h) * 60 + int(m); ok = True
    if not ok: return None
    return round(tot / 60, 2)


def main():
    b = blocos()
    # --- entidades
    ents = {}
    for l in b.get(B + '/entidades-certificadas', '').split('\n'):
        i, _, n = l.partition('\t')
        if n.strip() and n.strip() != 'Cursos': ents.setdefault(i, n.strip())
    # --- oferta (listas: a decorrer = period=1, a iniciar = period=0)
    oferta = {}
    for url, corpo in b.items():
        if '/oferta-formativa/?' not in url: continue
        estado = 'a decorrer' if 'period=1' in url else 'a iniciar'
        for l in corpo.split('\n'):
            p = l.split('\t')
            if len(p) != 6: continue
            oid, tit, tipo, ent, datas, ilha = [x.strip() for x in p]
            m = re.match(r'(\d\d-\d\d-\d{4})\s*-\s*(\d\d-\d\d-\d{4})', datas)
            oferta[oid] = {'id': oid, 'titulo': tit, 'entidade': ent, 'tipo': tipo, 'estado': estado,
                           'inicio': m.group(1) if m else None, 'fim': m.group(2) if m else None,
                           'ilha': ilha if ilha in ILHAS else None, 'distrito_ou_ilha_fonte': ilha,
                           'concelho': None, 'freguesia': None, 'local': None, 'horas': None, 'gratuito': None,
                           'url': f'{B}/oferta-formativa/{oid}', 'detalhe_lido': False}
    for oid, o in oferta.items():
        det = b.get(o['url'])
        if not det: continue
        o['detalhe_lido'] = True
        m = re.search(r'Localização:\s*(.+)', det)
        if m:
            o['local'] = limpa(m.group(1))
            partes = [x.strip() for x in m.group(1).split(' - ')]
            if len(partes) >= 2: o['concelho'] = partes[1]
            if len(partes) >= 3: o['freguesia'] = partes[2]
        o['horas'] = horas(det)
        if re.search(r'(?i)gratuit', det): o['gratuito'] = True
    lista = sorted(oferta.values(), key=lambda o: (o['estado'], o['inicio'] or '', o['titulo']))
    # entidades com contagem de oferta
    por_ent = {}
    for o in lista: por_ent.setdefault(o['entidade'], []).append(o)
    out_e = []
    for i, n in ents.items():
        os_ = por_ent.get(n, [])
        out_e.append({'id_portal': i, 'nome': n, 'nif': None, 'morada': None, 'codigo_postal': None, 'concelho': None,
                      'ilha': None, 'ilhas_com_oferta': sorted(set(o['ilha'] for o in os_ if o['ilha'])) or None,
                      'telefone': None, 'email': None, 'site': None, 'areas': None,
                      'n_ofertas_publicadas': len(os_), 'url': f'{B}/entidade-certificada/{i}',
                      'fonte_url': B + '/entidades-certificadas'})
    sem_ent = sorted(set(por_ent) - set(ents.values()))
    hoje = str(date.today())
    gravar('certificar-entidades.json', {
        'fonte': B + '/entidades-certificadas', 'data_recolha': hoje, 'total': len(out_e),
        'nota': 'A página pública só mostra o nome de cada entidade (e a página de cada uma só o estatuto e a oferta). '
                'NIF, morada, contactos e áreas não são publicados no portal, por isso ficam null.',
        'entidades_com_oferta_mas_fora_da_lista': sem_ent, 'entidades': out_e})
    gravar('certificar-oferta.json', {
        'fontes': [B + '/oferta-formativa/?period=0 (a iniciar)', B + '/oferta-formativa/?period=1 (a decorrer)'],
        'data_recolha': hoje, 'total': len(lista),
        'nota': 'Concelho/freguesia/horas vêm da página de cada ação; só foram abertas as páginas das ações que não são cursos '
                'profissionais (os cursos profissionais têm o concelho da escola em escolas-profissionais-acores.json).',
        'cursos': lista})
    # --- oferta de nível IV 2026/2027 das escolas profissionais
    cp = b.get(B + '/cursos-profissionais', '')
    ini = cp.find('Velas\n') if 'Velas\n' in cp else 0
    fim = cp.find('Oferta formativa de anos anteriores')
    corpo = cp[ini:fim]
    escolas = []; cur = None; conc = None
    for l in corpo.split('\n'):
        if not l.strip() or l.strip() == 'CNQ': continue
        if l[:2].replace('\xa0', ' ') == '  ' and l.strip().isupper():
            cur = {'promotor': l.strip(), 'polos': []}; escolas.append(cur); conc = None; continue
        if cur is None: continue
        if '\t' in l:
            conc, _, curso = l.partition('\t')
            cur['polos'].append({'concelho': conc.strip(), 'cursos': []})
            l = curso
        if cur['polos']:
            m = re.match(r'\s*([0-9A-Z]{5,9})\s*-\s*(.+)', l)
            cur['polos'][-1]['cursos'].append({'codigo': m.group(1) if m else None, 'curso': limpa(m.group(2) if m else l)})
    json.dump({'fonte': B + '/cursos-profissionais', 'titulo_fonte': 'Escolas Profissionais — Oferta Formativa de Nível IV - 2026/2027',
               'data_recolha': hoje, 'escolas': escolas}, open(os.path.join(CACHE, 'acores_ep_oferta.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    print('entidades', len(out_e), 'oferta', len(lista), 'detalhes', sum(o['detalhe_lido'] for o in lista),
          'promotores EP', len(escolas), 'cursos EP', sum(len(p['cursos']) for e in escolas for p in e['polos']))


if __name__ == '__main__':
    main()
