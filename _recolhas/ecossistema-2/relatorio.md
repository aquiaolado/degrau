# Recolha ecossistema-2 — CENFIC e 7 politécnicos (2026-11-24)

Gerado por `recolha_ecossistema2.py` (funções de `base_livres.py`, cópia de `recolha_livres.py`). Regras: 1 pedido / 3 s por site, robots.txt respeitado, campos vazios quando a fonte não tem o dado; sem licenciaturas, mestrados nem CTeSP; edições com ano anterior a 2025 retiradas.

- **cenfic.json**: 124 ações + polos
- **politecnicos-2.json**: 362 cursos

| Site | Estado | Registos | Observações |
|---|---|---:|---|
| CENFIC | feito | 124 |  |
| IPBragança | feito | 126 |  |
| IPCA | falta | 0 | ipca.pt corta a ligação a qualquer pedido que se identifique como robô (DegrauBot), incluindo robots.txt; só responde a navegadores. Não se contornou o bloqueio (seria disfarçar o robô de navegador). |
| IPSantarém | feito | 15 |  |
| IPTomar | feito | 160 | 2 edições antigas retiradas. |
| ESHTE | feito | 33 |  |
| ESEnfP | falta | 0 | esenf.pt (193.137.77.240) não aceita ligações deste PC: tempo esgotado em HTTPS e HTTP, também com navegador. |
| ESEnfC | feito | 28 |  |

## Notas

- **CENFIC**: o domínio cenfic.pt mostra agora a *CICCOPN – Academia Lisboa* (o CENFIC foi integrado no CICCOPN). Recolhido o Plano de Atividades (EFA, CET, Aprendizagem, Formação Modular). Campos extra: modalidade, polo, horario, fim, referencia, nivel, vagas, destinatarios. O site não publica preços; `gratuito` só fica "sim" quando a página o diz.
- **Polos CENFIC**: só uma morada publicada (Av. Severiano Falcão, 2689-516 Lisboa, Portugal); os outros locais aparecem só como nome nas ações: Prior Velho (124).
- **IPB**: ipb.pt redireciona para unipb.pt (Universidade Politécnica de Bragança), página só em JavaScript — aberta com Playwright. Microcredenciais tiradas da tabela da página (código + unidade curricular + projeto de financiamento); a ligação é a ficha PDF do guia ECTS.
- **IPSantarém**: secção 'Formação Não Conferente de Grau' de ipsantarem.pt/cursos; fichas no portal académico (sysnovare).
- **IPTomar**: listagens por escola e por local em portal2.ipt.pt/pt/Cursos (pós-graduações, microcredenciações, formações breves, cursos de curta duração).
- **ESHTE**: Pós-Graduações (formacao-avancada), Formação para Executivos, Cursos PRR e Microcredenciais. 'Formações realizadas' (passadas) não recolhidas.
- **ESEnfC**: passou a ESEUC, dentro do site da Universidade de Coimbra (uc.pt/eseuc). Os cursos não conferentes de grau da ESEUC no apps.uc.pt podem repetir registos de universidades.json (recolha anterior da UC).

## Voltar a correr

`python recolha_ecossistema2.py` (salta o que já está feito); `--refazer eshte` para refazer um site.
