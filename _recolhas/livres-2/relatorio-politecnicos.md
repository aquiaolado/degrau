# Recolha de cursos livres — politécnicos (2026-11-24)

Gerado por `recolha_politecnicos.py` (usa as funções de `recolha_livres.py`). Regras: 1 pedido / 3 s por site, robots.txt respeitado, campos vazios quando a fonte não tem o dado; sem licenciaturas, mestrados nem CTeSP; edições com ano anterior a 2025 retiradas.

- **politecnicos.json**: 594 cursos

| Instituição | Estado | Cursos | Observações |
|---|---|---:|---|
| P.Porto | feito | 78 | 8 páginas falharam (ver _estado/log.txt). |
| IPLisboa | feito | 12 |  |
| IPLeiria | feito | 20 | 1 edições antigas retiradas. |
| IPCoimbra | feito | 258 |  |
| IPBragança | falta | 0 | ipb.pt é uma aplicação só em JavaScript (a página devolve 1,6 KB sem conteúdo); portal3.ipb.pt não responde |
| IPViseu | feito | 11 |  |
| IPViana do Castelo | feito | 121 | 1 edições antigas retiradas. |
| IPCA | falta | 0 | ipca.pt fecha a ligação sem resposta (servidor recusa o pedido automático) |
| IPCastelo Branco | feito | 8 |  |
| IPGuarda | feito | 34 |  |
| IPPortalegre | feito | 14 | 1 edições antigas retiradas. |
| IPSantarém | falta | 0 | página inicial sem ligações para pós-graduações/formação contínua; páginas /formacao e /pt não têm listagem em HTML |
| IPBeja | feito | 10 |  |
| IPTomar | falta | 0 | página inicial sem ligações para pós-graduações/formação contínua; /pt/cursos devolve 404 |
| IPSetúbal | feito | 8 |  |
| ESHTE | falta | 0 | nenhum curso encontrado na página de listagem |
| ENIDH | feito | 13 |  |
| ESEnfL | feito | 7 |  |
| ESEnfP | falta | 0 | esenf.pt não responde (tempo esgotado na ligação) |
| ESEnfC | falta | 0 | página inicial sem ligações para pós-graduações/formação; /pt/cursos devolve 404 |

## Notas

- Certificados SSL: vários sites (.pt) usam cadeias que o Python não valida por omissão; usa-se o arquivo de certificados do Windows (pacote `truststore`).
- P.Porto mudou de domínio para utporto.pt.
- IPLeiria: listagem do site é feita em JavaScript; usou-se a API pública do WordPress (`/wp-json/wp/v2/course`).
- IPViana do Castelo: a Academia Sénior só publica PDFs por atividade (não recolhida).
- IPLisboa: os 'cursos online' do IPL são cursos NAU (já em nau.json).

## Voltar a correr

`python recolha_politecnicos.py` (salta o que já está feito); `--refazer ipc` para refazer uma.
