# Escolas básicas e secundárias — recolha InfoEscolas

- Data da recolha: 2026-11-24 18:39 (duração 0:01:05)
- Script: `recolha_infoescolas.py`

## Fontes

1. **InfoEscolas** (DGEEC/MECI), ficheiros oficiais de download, edição 2025 (dados do ano letivo mais recente de cada folha): https://infoescolas.medu.pt/bds.asp — só Portugal continental.
2. **Portal da Oferta Formativa** (ANQEP/SIGO), API pública https://www.ofertaformativa.gov.pt/api/ — morada, código postal, coordenadas, site, telefone, natureza, agrupamento e níveis (só continente).
3. **Bases de dados dos exames nacionais** ENES/ENEB (publicadas no InfoEscolas): tabela de escolas com natureza, distrito e concelho — é a fonte das escolas dos Açores e da Madeira.

## Totais

- Escolas: **5000** (InfoEscolas 4929, Oferta Formativa 3718, exames 1274)
- Com indicadores InfoEscolas: 4929; sem indicadores: 71
- Sem coordenadas: 3880

### Por natureza

| Natureza | Escolas |
|---|---:|
| pública | 4279 |
| privada | 721 |

### Por distrito / região autónoma

| Distrito | Escolas |
|---|---:|
| Aveiro | 359 |
| Beja | 116 |
| Braga | 432 |
| Bragança | 58 |
| Castelo Branco | 124 |
| Coimbra | 251 |
| Faro | 222 |
| Guarda | 89 |
| Leiria | 285 |
| Lisboa | 928 |
| Portalegre | 71 |
| Porto | 845 |
| R. A. Açores | 34 |
| R. A. Madeira | 30 |
| Santarém | 245 |
| Setúbal | 373 |
| Viana do Castelo | 121 |
| Vila Real | 90 |
| Viseu | 223 |
| Évora | 104 |

### Por nível

| Nível | Escolas |
|---|---:|
| 1.º ciclo | 3752 |
| 3.º ciclo | 1343 |
| 2.º ciclo | 1110 |
| cursos profissionais | 719 |
| secundário | 653 |

### Escolas sem indicadores (por motivo provável)

- Açores/Madeira (fora do InfoEscolas): 64
- Continente: 7 (sem alunos em 2023/24 nos níveis do InfoEscolas, ex.: escolas só de ensino artístico, recorrente ou abertas depois)

## Limitações

- O InfoEscolas e a Oferta Formativa só cobrem o continente. Nas ilhas só entram as escolas que tiveram provas finais do 3.º ciclo ou exames nacionais do secundário (bases JNE); escolas das ilhas só com 1.º/2.º ciclo não constam.
- Médias de exames por escola não existem nos ficheiros do InfoEscolas (só os microdados ENES/ENEB, que exigiriam cálculo); por isso não foram incluídas. Incluem-se as classificações internas observadas/esperadas (CI_Curso) e os percursos diretos de sucesso.
- Coordenadas: a Oferta Formativa só as tem para parte das escolas (sobretudo sedes e escolas com oferta própria); as restantes ficam sem latitude/longitude (não se geocodificou nada).
- Natureza: 435 escolas têm `natureza_inferida: true` — não estão na Oferta Formativa nem nas bases de exames, mas também não são unidade orgânica própria nos ficheiros DadosPorUO (onde cada escola privada aparece como UO 'Privada'), logo pertencem a um agrupamento público.
- Agrupamento: vem da Oferta Formativa; escolas que lá não constam ficam com `agrupamento: null`.
- As ligações InfoEscolas usam o formato oficial `https://infoescolas.medu.pt/?code=CÓDIGO&nivel=N` (o mesmo usado pela Oferta Formativa).

## Erros

- Oferta Formativa falhou: learningopportunity?modalidade=EBG&offset=2600&limit=100
- Oferta Formativa falhou: learningopportunity?modalidade=EBG&offset=2680&limit=10
- Oferta Formativa falhou: learningopportunity?modalidade=EBG&offset=2683&limit=1
- Oferta Formativa falhou: learningopportunity?modalidade=EBG&offset=2684&limit=1
