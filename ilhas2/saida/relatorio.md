# Recolha das redes de formação dos Açores e da Madeira (01/12/2026)

Pasta: `ilhas2\`. Scripts em `scripts\`, saídas em `saida\` (JSON UTF-8). Só fontes oficiais regionais. Quando a fonte não dá um dado, o campo fica `null`. Não preenchi nada à mão.

## Totais

| Ficheiro | Total | Notas |
|---|---|---|
| `escolas-profissionais-acores.json` | 16 escolas, 54 cursos 2026/27 | 15 com cursos. 1 com coordenadas. Natureza `null` (a fonte não a indica) |
| `rede-valorizar.json` | 3 polos | Horta sem morada nem contactos |
| `programas-acores.json` | 13 modalidades/medidas | |
| `certificar-entidades.json` | 57 entidades (31 com morada/contactos) | +15 entidades que só estão na lista da DRQPE. NIF e áreas `null` |
| `certificar-oferta.json` | 173 ações (146 cursos profissionais a decorrer, 27 outras) | 27 com concelho, freguesia e horas |
| `escolas-profissionais-madeira.json` | 11 escolas, 49 cursos | Cursos de 2025/26 (não há lista 2026/27 publicada) |
| `iq-entidades.json` | 62 entidades certificadas | Lista R11/2026 de 26/11/2026 |
| `iq-oferta.json` | 20 cursos/ações do IQ | |
| `centros-qualifica-madeira.json` | 2 centros | **Incompleto** (ver falhas) |
| `servicos-madeira.json` | 5 locais do IEM | |

## Fontes (URL exato de cada lista)

### Açores
Os sites `*.azores.gov.pt` (CERTIFICAR, Portal da Educação, Portal do Emprego) mostram um desafio Cloudflare. Pedidos automáticos (Python, curl) recebem 403. Não tentei contornar o bloqueio. Abri as páginas no navegador da app Claude, uma de cada vez, e gravei o texto em `cache\navegador\*.json`. Os scripts dos Açores leem essas capturas. Para atualizar, é preciso voltar a abrir as páginas num navegador.

- Escolas profissionais (lista, moradas, contactos): https://edu.azores.gov.pt/escolas/categorias_escolas/escolas-profissionais/ (+ `/page/2/`) e a página de cada escola.
- Cursos 2026/27 das escolas profissionais: https://certificar.azores.gov.pt/cursos-profissionais ("Escolas Profissionais — Oferta Formativa de Nível IV - 2026/2027"). Ligação ao promotor pelo nome. Em 3 casos o promotor tem outro nome: A Ponte Norte → EP da Ribeira Grande, ADLIP → EP do Pico, ADISJ → EP de São Jorge. Fica registado em `promotor_no_certificar`.
- Rede Valorizar: https://emprego.azores.gov.pt/qualificacao/rede-valorizar/ (polos e tipos de RVCC). Morada de Ponta Delgada: Lista de Entidades Formadoras da DRQPE. Morada de Angra: camada oficial da IDE Açores (WFS da DRQPE, recolha de 25/11).
- Programas: https://edu.azores.gov.pt/seccoes/cursos-de-formacao-profissional-do-profij/, https://certificar.azores.gov.pt/p/reativar, `/p/qualifica-in`, `/p/formacores`, `/p/fpif`, e as páginas de medidas em https://emprego.azores.gov.pt/qualificacao/medidas-de-qualificacao/ (Cursos ABC B1, B2/B3, RVCC ×4, Formação Modular, QUALIFICA.Superior).
- Entidades: https://certificar.azores.gov.pt/entidades-certificadas (nomes) + https://emprego.azores.gov.pt/lista-entidades-formadoras/?nr-items=-1 (ilha, concelho, morada, telefone, email), ligadas por semelhança de nome.
- Oferta: https://certificar.azores.gov.pt/oferta-formativa/?period=0 (a iniciar, 14) e `?period=1` (a decorrer, 159, 6 páginas). Página de detalhe aberta para as 27 ações que não são cursos profissionais.

### Madeira
Estes sites respondem a pedidos automáticos. Os scripts correm sozinhos, com pausa, 3 tentativas e cache em `cache\`.
- Escolas profissionais: rede oficial da DRE: https://www.madeira.gov.pt/dre/Estrutura/DRE/Areas/Educa%C3%A7%C3%A3o-e-Ensino/Ensino-Secund%C3%A1rio/ctl/Read/mid/6293/InformacaoId/44793/UnidadeOrganicaId/32/CatalogoId/0. Contactos: https://place.madeira.gov.pt/place21/nStyles/Bootstrap/img/assets/DadosEscolas.pdf (SRE/DRE, set. 2024). Cursos: https://www.madeira.gov.pt//Portals/15/documentos/2_EducacaoEnsino/Ensino_EB_ES/Documentos/2025-2026/CP25-26-b.pdf. O script tenta primeiro o ficheiro de 2026/27, que ainda não existe.
- IQ entidades: https://www.madeira.gov.pt//Portals/17/Documentos/Listagem_entidades_formadoras_certificadas_R11_2026.pdf (o link é lido da página da listagem, por isso o script apanha as revisões novas).
- IQ oferta: https://www.madeira.gov.pt/iq/Estrutura/IQ/OfertaFormativa e a página de cada curso.
- IEM: https://www.iem.madeira.gov.pt/atendimento
- Centros Qualifica: https://www.madeira.gov.pt/iq/Estrutura/IQ/Contactos e a lista de centros de https://www.qualifica.gov.pt/#/pesquisaCentros

## Falhas e dúvidas
1. **Centros Qualifica da Madeira: lista incompleta.** A pesquisa por região do portal Qualifica usa uma API com autenticação. O pedido direto foi recusado pelo sistema de permissões e não insisti. No navegador da app, o filtro "Região Autónoma da Madeira" não ficou aplicado com a janela escondida. Ficaram 2 centros: IQ e EHTM (este aparece na lista nacional com o nome da escola, sem contactos). A EP Cristóvão Colombo também tem Centro Qualifica, mas a lista não diz a região, por isso não a incluí. Para completar, basta abrir o portal Qualifica, escolher NUTS I = Madeira e copiar a lista.
2. **Açores sem script repetível**: ver acima (Cloudflare). Os scripts reprocessam as capturas, mas não vão buscar dados novos sozinhos.
3. **CERTIFICAR**: o indicador da página inicial diz 78 entidades, mas a lista pública mostra 57. O portal não publica NIF, morada nem áreas. 26 entidades ficaram com contactos `null` por não terem correspondência segura na lista da DRQPE. 3 entidades com oferta não estão na lista de 57 (`entidades_com_oferta_mas_fora_da_lista`). `gratuito` fica `null` porque o portal não o indica.
4. **Cursos profissionais (Açores) na oferta**: ficam com a ilha da lista e sem concelho próprio. Não abri as 146 páginas de detalhe para poupar recursos. O concelho de cada curso 2026/27 está em `escolas-profissionais-acores.json`.
5. **Escolas dos Açores**: as coordenadas do mapa repetem-se em quase todas as páginas, o que indica um valor por omissão. Só guardei as da EP do Pico, que são únicas. A INETESE tem dois polos sem bloco de morada. ADFMA (Horta) e o Centro de Qualificação dos Açores têm oferta 2026/27 mas não estão na lista de escolas profissionais do Portal da Educação (`oferta_2026_27_de_promotores_fora_da_lista`). A APRODAZ está na lista mas não tem oferta 2026/27.
6. **Madeira, escolas**: a página da rede é de 2018 e os contactos são de 2024. Não há lista de cursos 2026/27 publicada, por isso usei 2025/26 (campo `cursos_ano_letivo`). O Centro de Formação Profissional do IQ não tem cursos profissionais na lista da DRE: os seus cursos de aprendizagem estão em `iq-oferta.json`. 10 escolas básicas e secundárias públicas com cursos profissionais estão em `outras_escolas_com_cursos_profissionais`. Coordenadas `null` (a fonte não as dá).
7. **IQ oferta**: só a oferta do próprio IQ. O IQ não publica a oferta das outras entidades que certifica. Horas só quando o texto as indica.
8. **Programas dos Açores**: "Aprendizagem" e "Programa Qualificar" não aparecem nas fontes regionais consultadas. Destinatários e nível só quando a página os diz.
9. **IEM**: o email e o telefone dos núcleos não são publicados na página de atendimento.

## Como voltar a correr
```
cd ilhas2
python scripts\madeira_iq.py
python scripts\madeira_escolas.py
python scripts\madeira_servicos.py
python scripts\acores_certificar.py
python scripts\acores_escolas.py
python scripts\acores_drqpe.py
```
Nota: `acores_drqpe.py` lê a morada de Angra da recolha de 25/11 (`degrau-recolhas-2026-11-25/saida/servicos-emprego.json`). Sem esse ficheiro, essa morada fica `null`. As capturas do navegador estão em `ilhas2/cache/navegador/`.
avegador`.

Para recolher de novo na Madeira, apagar `cache\u_*`. Nos Açores, é preciso refazer as capturas em `cache\navegador\`.
