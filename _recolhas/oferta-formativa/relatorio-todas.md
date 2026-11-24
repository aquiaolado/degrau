# Recolha de escolas e cursos profissionais

- Fonte: Portal da Oferta Formativa (ANQEP/SIGO) - ofertaformativa.gov.pt — API pública https://www.ofertaformativa.gov.pt/api/
- Distritos: distritos.json (CAOP/DGT via geoapi.pt)
- Recolhido em: 2026-11-24T14:29:58Z
- Modalidades: CET,EBG,EAE,CEF,EFA,PCA,PIEF,CCH,CT,CA,CEHT,REC,FM,FCB,PLA,CTeSP,C1,C2_I,C2,C3 (contagem anunciada pela API: {'CET': 776, 'EBG': 2711, 'EAE': 6203, 'CEF': 282, 'EFA': 2641, 'PCA': 4, 'PIEF': 125, 'CCH': 3931, 'CT': 171, 'CA': 620, 'CEHT': 46, 'REC': 135, 'FM': 3690, 'FCB': 0, 'PLA': 1266, 'CTeSP': 0, 'C1': 0, 'C2_I': 0, 'C2': 0, 'C3': 0})
- Cursos (ofertas) gravados: 22470
- Escolas distintas: 1982  | concelhos com oferta: 278
- Pedidos falhados: 2 — learningopportunity, learningopportunity

## Por tipo
- pública: 14946
- privada: 6803
- escola profissional privada: 677
- escola profissional pública: 44

## Por ano letivo de início
- 2019/2020: 46
- 2020/2021: 1
- 2023/2024: 152
- 2024/2025: 3926
- 2025/2026: 6991
- 2026/2027: 11329
- 2027/2028: 25

## Por distrito / região autónoma
- (sem distrito): 5
- Aveiro: 1692
- Beja: 387
- Braga: 2002
- Bragança: 311
- Castelo Branco: 419
- Coimbra: 1225
- Faro: 971
- Guarda: 374
- Leiria: 1105
- Lisboa: 4577
- Portalegre: 273
- Porto: 4457
- Região Autónoma da Madeira (Ilha da Madeira): 17
- Santarém: 937
- Setúbal: 1431
- Viana do Castelo: 688
- Vila Real: 451
- Viseu: 766
- Évora: 382

## Campos vazios
- morada: 0
- concelho: 0
- distrito: 5
- codigo_dges_ou_escola: 6749
- codigo_qualificacao: 22299
- area_cnq: 0

## Notas
- Cada registo é uma oferta (curso numa escola, com ano de início). O mesmo curso pode surgir em vários anos letivos.
- codigo_dges_ou_escola = código DGEEC da escola (o usado no InfoEscolas).
- codigo_qualificacao: tabela de qualificações do próprio portal, cruzada pelo nome do curso e nível QNQ; vazio quando não há correspondência exata.
- Nada é inventado: campos vazios = o portal não indica.
- Cobertura: o portal só tem Portugal continental (regiões Norte a Algarve). Açores e Madeira não aparecem; as ofertas regionais estão nas fontes das ilhas (pasta ilhas/).
- O ano letivo vem da data de início do curso: cada ciclo de 3 anos aparece com o ano em que começou (2024/25, 2025/26, 2026/27).
