"""Madeira — IQ, IP-RAM: entidades formadoras certificadas (PDF oficial) e oferta formativa do IQ.
Saídas: saida/iq-entidades.json, saida/iq-oferta.json, saida/log-iq.json
"""
import io, json, re, sys
from datetime import date
sys.path.insert(0, __import__('os').path.dirname(__file__))
from comum import obter, texto, gravar, limpa, FALHAS
import pdfplumber

PAG_LISTA = 'https://www.madeira.gov.pt/iq/Estrutura/IQ/Certificacao/ctl/Read/mid/14793/InformacaoId/12124/UnidadeOrganicaId/16/CatalogoId/0'
PAG_OFERTA = 'https://www.madeira.gov.pt/iq/Estrutura/IQ/OfertaFormativa'
CONC_MADEIRA = {'funchal', 'câmara de lobos', 'camara de lobos', 'ribeira brava', 'ponta do sol', 'calheta', 'porto moniz',
                'são vicente', 'sao vicente', 'santana', 'machico', 'santa cruz'}


def ilha(conc):
    if not conc: return None
    c = conc.lower().strip()
    if c == 'porto santo': return 'Porto Santo'
    if c in CONC_MADEIRA: return 'Madeira'
    return None


def entidades():
    h = obter(PAG_LISTA, pausa=0.5)
    m = re.search(r'href="([^"]*Listagem_entidades_formadoras_certificadas[^"]*\.pdf)"', h or '', re.I)
    if not m:
        FALHAS.append({'url': PAG_LISTA, 'erro': 'ligação para o PDF não encontrada'}); return [], None
    pdf_url = m.group(1).replace('//Portals', '/Portals')
    b = obter(pdf_url, binario=True)
    out = []
    cab = None
    with pdfplumber.open(io.BytesIO(b)) as pdf:
        for pg in pdf.pages:
            for tb in pg.extract_tables():
                for row in tb:
                    cel = [limpa(c) for c in row]
                    if cel and cel[0] and cel[0].upper().startswith('N.º'):
                        cab = cel; continue
                    if not cel or not cel[0] or not re.fullmatch(r'\d+', cel[0] or ''): continue
                    if len(cel) < 15:
                        FALHAS.append({'url': pdf_url, 'erro': f'linha com {len(cel)} colunas: {cel[:3]}'}); continue
                    (proc, nif, social, comercial, datac, areas, externa, setorial, valid, morada, cp, conc, tel, site, email) = cel[:15]
                    out.append({
                        'n_processo': proc, 'nome': social, 'nome_comercial': comercial, 'nif': nif,
                        'morada': morada, 'codigo_postal': cp, 'concelho': conc, 'ilha': ilha(conc),
                        'telefone': tel, 'email': email, 'site': site,
                        'areas': re.findall(r'\d{3}', areas or '') or None,
                        'oferta_externa': externa,
                        'datas_certificacao': [x.strip() for x in re.split(r'\n|(?<=\))\s+(?=\d{4}-)', (datac or '')) if x.strip()] or None,
                        'certificacao_setorial': setorial, 'certificacao_setorial_datas': valid,
                        'fonte_url': pdf_url,
                    })
    return out, pdf_url


def campo(t, nome):
    m = re.search(r'(?im)^\s*' + nome + r'\s*:\s*(.+)$', t)
    return limpa(m.group(1)) if m else None


def oferta():
    h = obter(PAG_OFERTA)
    if not h: return []
    import html as _h
    secmap = {}
    for m in re.finditer(r"dnn\$ctr(\d+)\$dnnVISIBLE", h):
        txt = [_h.unescape(x).strip() for x in re.findall(r'>([^<>]+)<', h[max(0, m.start() - 3000):m.start()]) if x.strip()]
        secmap[m.group(1)] = txt[-1] if txt else None
    itens, vistos = [], {}
    for m in re.finditer(r'title="([^"]*)"\s+href="(https://www\.madeira\.gov\.pt/iq/Estrutura/IQ/OfertaFormativa/ctl/Read/mid/(\d+)/InformacaoId/(\d+)[^"]*)"', h):
        tit, url, mid, iid = _h.unescape(m.group(1)), m.group(2), m.group(3), m.group(4)
        sec = secmap.get(mid)
        if iid in vistos:
            if sec and sec not in vistos[iid]['seccoes']: vistos[iid]['seccoes'].append(sec)
            continue
        d = {'id': iid, 'url': url, 'titulo': limpa(tit), 'seccoes': [sec] if sec else []}
        vistos[iid] = d; itens.append(d)
    out = []
    for d in itens:
        hp = obter(d['url'])
        if not hp: continue
        t = texto(hp)
        titulo = d['titulo']
        if titulo and re.search(r'(?i)áreas de educação e formação', titulo): continue
        corpo = t
        low = corpo.lower()
        tipo = None
        for k, v in [('aprendizagem +', 'Aprendizagem + (pós-secundário)'), ('curso de aprendizagem', 'Aprendizagem'),
                     ('curso profissional', 'Curso profissional'), ('efa', 'EFA'), ('formação modular', 'Formação modular'),
                     ('rvcc', 'RVCC'), ('reconhecimento, validação e certificação', 'RVCC'),
                     ('português língua de acolhimento', 'Português Língua de Acolhimento'),
                     ('competências digitais', 'Certificado de Competências Digitais')]:
            if k in low: tipo = v; break
        hm = re.search(r'(\d[\d.]*)\s*(?:a\s*\d+\s*)?horas', corpo)
        nv = re.search(r'(?i)n[íi]vel\s*([1-8])', titulo or '') or re.search(r'(?i)certifica\w+ (?:profissional )?de n[íi]vel\s*([1-8])', corpo)
        local = campo(corpo, 'Local')
        out.append({
            'titulo': titulo, 'entidade': 'Instituto para a Qualificação, IP-RAM', 'tipo': tipo, 'nivel': nv.group(1) if nv else None,
            'seccao_site': d['seccoes'],
            'inicio': campo(corpo, 'Início') or campo(corpo, 'Data de início'), 'fim': campo(corpo, 'Fim') or campo(corpo, 'Data de fim'),
            'duracao': campo(corpo, 'Duração'), 'horas': hm.group(0) if hm else None, 'horario': campo(corpo, 'Horário'),
            'local': local, 'destinatarios': campo(corpo, 'Destinatários'), 'habilitacoes_acesso': campo(corpo, 'Habilitações de acesso'),
            'gratuito': True if re.search(r'(?i)sem custos|gratuit', corpo) else None,
            'ultimas_vagas': True if 'ÚLTIMAS VAGAS' in (titulo or '') else None,
            'url': d['url'], 'fonte_url': PAG_OFERTA,
        })
    return out


if __name__ == '__main__':
    ents, pdf = entidades()
    gravar('iq-entidades.json', {'fonte': pdf, 'pagina': PAG_LISTA, 'data_recolha': str(date.today()), 'total': len(ents), 'entidades': ents})
    of = oferta()
    gravar('iq-oferta.json', {'fonte': PAG_OFERTA, 'data_recolha': str(date.today()), 'total': len(of), 'cursos': of})
    gravar('log-iq.json', {'falhas': FALHAS})
    print('entidades', len(ents), 'oferta', len(of), 'falhas', len(FALHAS))
