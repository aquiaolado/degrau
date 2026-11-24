# Lacunas: lista mestra de entidades vs oferta recolhida

- Entidades na lista mestra (nomes distintos): **5874** (DGERT 3557 páginas, SIGO 2688 polos, Qualifica 303, IES da DGES)
- Com oferta recolhida: **2350** · sem oferta: **3524**
- Centros IEFP (gestão direta + participada) com oferta no SIGO: 98 polos → protocolares.json

## Por fonte de registo

| Fonte | Entidades | Sem oferta | % com oferta |
|---|---:|---:|---:|
| DGERT | 3537 | 3335 | 6% |
| SIGO | 1998 | 0 | 100% |
| Centro Qualifica | 300 | 180 | 40% |
| DGES | 191 | 20 | 90% |
| IEFP gestão participada | 66 | 0 | 100% |
| IEFP gestão direta | 32 | 0 | 100% |

## Verificação de centros pedidos

| Nome | Registos | Cursos |
|---|---:|---:|
| CENFIC | 0 | 0 |
| CITEFORMA | 2 | 31 |
| CENJOR | 1 | 1 |
| CINEL | 1 | 61 |
| Sector Alimentar | 3 | 23 |
| CENFIM | 18 | 246 |
| CEPRA | 1 | 10 |
| MODATEX | 10 | 73 |
| CICCOPN | 3 | 243 |

## Notas

- Cruzamento por nome normalizado (sem acentos, sem 'Lda', 'Centro', 'Formação', etc.); pode falhar quando a mesma entidade tem nomes muito diferentes nas fontes.
- A DGERT certifica entidades que muitas vezes não publicam oferta em portais públicos (formação à medida para empresas): é a maior fonte de 'sem oferta'.
- Os centros Qualifica fazem RVCC (não cursos); entram como sem oferta quando a escola/entidade não tem cursos noutras fontes.
- Lista completa em lacunas.json (campo entidades_sem_oferta).
