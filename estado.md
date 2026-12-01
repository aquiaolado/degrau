# Estado do Degrau.eu (atualizado 1 Dez 2026, fim do dia)

Ler só este ficheiro ao começar. Detalhes em `docs/` e na memória do projeto. Português de Portugal, tratamento por «tu». Sem serviços pagos.

## Princípio
O Degrau quer ser **a** referência em Portugal para definir o percurso escolar até ao superior: fiável (nunca dados errados) e universal (está lá tudo; lacunas resolvem-se com outra fonte oficial). Instituições pequenas/locais contam tanto como as grandes.

## Feito (publicado)
- Catálogo CNQ/UFCD, IEFP, ensino superior completo (5 973 fichas DGES), cursos livres/NAU/seniores.
- **Escolas: 5 340** em /escolas/ (PR 88 e 89, 27 Nov), com Oferta Formativa em 1 309 e filtros CEF/Artístico. Ilhas completas. Já feito, não refazer.
- 301 páginas de profissões (ESCO), famílias CPP, orientação pelo objetivo (/profissoes/futuro/), ferramentas de interesses.
- Site arrumado por ciclo: /ciclos/ (antes/durante/depois, seletor aluno/pais/orienta, ?sou=), «Estás aqui» em todas as páginas, /para-pais/.
- Composição em cartões em todo o site; ligação em todos os cartões; prazos por ciclo; simulador de candidatura; «Durante» do superior (/ja-estou-no-superior/).
- Dados europeus: Cedefop até 2035; PR 106 (Eurostudent, OVATE, Eurograduate, PIAAC) em curso.
- Facebook/Instagram: publicação automática diária às 18h desde 25 Nov.
- **Orientação à cabeça (1 Dez, plano «Crescer pelo Google», etapa 1):** «Começa aqui» no início (3 perguntas → o teu caminho, PR 115); /interesses/ = «Teste vocacional gratuito» com «O que fazer a seguir» nas 12 ferramentas (PR 116); salário (QP 2024, média do grupo CPP 2 dígitos, com aviso) em 262 das 301 profissões, título «quanto ganha em Portugal» (PR 117). 39 sem número: sem ISCO ou ISCO duvidoso (Editor, Engenheiro do ambiente). Script `build/scripts/orientar.py` (idempotente, antes de ligacoes.py). Resumo das pesquisas: /mnt/project-files/degrau/visitas/pesquisas-google-2026-12-01.md.
- **Resultados de /interesses/ (1 Dez, PR desta thread):** painel com código de 3 letras, frase sobre o que se repete (tipos firmes / variam / ficam de fora) e confiança; profissões ordenadas pelo perfil junto com «porque aparece»; «E agora?» logo a seguir ao resumo, feito à medida (painel e cada ferramenta); «Como chegámos a este resultado» em cada ferramenta e no painel. Afinidade nova (igual em ferramentas.js, eu.js e objetivo.js): metade forma (correlação), metade gosto pelos 3 tipos principais da profissão. Teste, teste completo e teste que se adapta preferem frases ainda não vistas (localStorage degrau-vistas). Teste e «Isto ou aquilo» passam a carregar metodos.js (interesses_metodos.py).
- **Açores e Madeira, redes de formação (1 Dez):** /ilhas/escolas-profissionais/ (16 escolas dos Açores com 54 cursos 2026/27; 11 da Madeira com 49 cursos 2025/26, a lista 2026/27 ainda não saiu), /ilhas/programas/ (PROFIJ, Reativar, QUALIFICA.IN, FORM.AÇORES, B1–B3, RVCC, Rede Valorizar, Centros Qualifica e IEM da Madeira); «Cursos a começar» de /ilhas/ renovado (14 Açores + 20 IQ). Script `build/scripts/ilhas_redes.py` (idempotente, depois do build), dados em `build/ilhas2/`. Os sites azores.gov.pt têm Cloudflare: para atualizar, abrir as páginas no navegador do portátil (scripts em recolhas-pc/ilhas2/). Por fazer: juntar as 15 entidades que só a DRQPE lista à lista geral; confirmar 3 ligações promotor→escola (A Ponte Norte→EP Ribeira Grande, ADLIP→EP Pico, ADISJ→EP São Jorge).
- **Forma 1, prontidão para decidir (1 Dez):** /comeca/como-te-sentes/ «Como te sentes com esta decisão?»: 20 frases próprias nas 10 dificuldades do modelo de Gati (CDDQ) + 1 de bem-estar (se alta, SNS 24 opção 4) + 12 opcionais nas 4 dimensões da CAAS. Resultado em 3 níveis (sozinho / pedras no caminho / fala com uma pessoa), as 3 dificuldades maiores com o que ajuda, quem ajuda conforme a fase (lê degrau-comeca), exercício para o recurso mais fraco. Só no aparelho (localStorage degrau-prontidao, botão Apagar). Ligações: «Começa aqui» (linha no topo e no resultado quando «não sei»), /duvidas/, sitemap-5. Script `build/scripts/prontidao.py` (depois de orientar.py), JS em site-src/comeca/prontidao.js.
- **Forma 2, valores (1 Dez):** /comeca/o-que-valorizas/ «O que é mais importante para ti?»: 18 cartões próprios (segurança, ganhar bem, ajudar, bons colegas, fazer o que acho certo, liberdade, ideias próprias, ver resultados, aprender, reconhecimento, responsabilidade, chefes que apoiam, tempo para a vida, calma, sem riscos, profissão com futuro, dias diferentes, ficar perto de casa) em 3 níveis + escolher as 3 primeiras. Resultado: as 3 com texto que acolhe, pergunta a fazer e ligação; avisos de valores que puxam em sentidos opostos; retrato por 7 famílias; 12 profissões com % de encaixe e «porque aparece» (valores O*NET por ISCO, salário QP 2024, procura Cedefop PT 2035; junta metade dos interesses se já os fez); «E agora?». Só no aparelho (localStorage degrau-valores). Ligações: «Começa aqui» (linha no topo e no resultado), /profissoes/, /interesses/, /duvidas/, resultado de /comeca/como-te-sentes/, sitemap-5. Script `build/scripts/valores.py` (depois de prontidao.py), JS em site-src/comeca/valores.js.
- **Forma 3, experimentar (1 Dez):** /comeca/experimenta/ «Experimenta antes de decidir»: escolher a fase e até 3 profissões (sugestões pelo perfil de interesses); 12 missões em 4 grupos (explorar, falar com quem faz, experimentar, pensar), filtradas pela fase, com «feito»; 6 perguntas para levar à conversa (copiar/imprimir); «Perto de ti» por concelho (escolas, superior do distrito, Centros Qualifica, IEFP, de orienta.json); 9 programas (Ciência Viva no Laboratório, Universidade Júnior, Futurália, IPDJ, Corpo Europeu de Solidariedade, trabalho de verão/ACT, estágios, cursos curtos, Erasmus+); diário de experiências com resumo; caixa «Com cuidado» (menores via escola/família, o Degrau não põe pessoas em contacto). Só no aparelho (localStorage degrau-experimenta). Ligações: «Começa aqui», /interesses/, /duvidas/, /estagios-e-emprego/, resultados de prontidão e valores, sitemap-5. Script `build/scripts/experimenta.py` (depois de valores.py), JS em site-src/comeca/experimenta.js. Ligações externas não abertas da nuvem (sites bloqueados): confirmar um dia no portátil. Mais tarde: datas reais de dias abertos e escolas de verão por instituição; retomar aqui o Portas Abertas.
- Sitemap dividido (índice + 5 ficheiros), Google leu com sucesso; CDN Hostinger desligada.

## Falta
- Site por ciclo (aprovado 1 Dez): lotes 1–4 feitos (PR 109–111; lote 4 no ramo `claude/lote4-guias`: /guia/provas-escola/ e /guia/alojamento-superior/). Rever as datas das provas de 2027 depois de 8 Dez (consulta pública). Páginas editadas à mão no HTML: se os scripts de ciclos voltarem a gerar estas páginas, juntar lá as ligações.
- Dados europeus: concluir os 4 passos em `documentos/dados-europeus-resumo.md` (resumo em /mnt/project-files/degrau/documentos/).
- Emails dos centros IEFP: só por pedido escrito ao IEFP (de qual@degrau.eu); texto por escrever se o Paulo quiser.
- Recolhas pendentes no portátil e pendentes das personas (ver threads bloqueadas de 25–27 Nov).
- Ofertas de formação no site (thread em revisão).

## Plano Google, etapa 2 (feito 1 Dez)
- /calendario-escolar/ (2026/2027, Despacho 8368/2024), /exames-nacionais/ (2027: só a PROPOSTA em consulta pública até 8 Dez; dia por disciplina, pautas e reapreciação ainda não publicados), /duvidas/ + 6 páginas (que curso escolher, o que fazer da vida, voltar a estudar, terminar o 12.º, mudar de profissão, 9.º ano para pais). Ligações a partir das 733 «que exames preciso», início, ciclos, momentos, pais, interesses. Sitemap-5.
- Scripts: `build/scripts/gerar_duvidas.py` e `ligar_duvidas.py` (pasta do projeto, idempotentes).
- **A fazer depois de 8 Dez:** quando sair o despacho final das provas 2027, pôr o dia de cada exame, pautas e reapreciação em /exames-nacionais/ e /guia/provas-escola/. Confirmar se o Despacho 576/2026 mexeu no calendário 2026/27 (não consegui ler).

## Em reflexão / à espera do Paulo
- **Formas de orientação além dos interesses (estudo de 1 Dez):** /mnt/project-files/degrau/documentos/formas-de-orientacao-estudo.md. Paulo aprovou fazer as 7, uma por conversa, por esta ordem: ~~1 prontidão~~, ~~2 valores~~, ~~3 experimentar~~ (feitas), 4 capacidades (+ as tuas notas), 5 barreiras, 6 a minha história, 7 personalidade. **Próxima: 4 capacidades (+ as tuas notas).**
- Estratégia de crescimento (atrair/reter/fazer falar/próximo degrau), prioridades 1–9, de 24 Nov.
- Facebook: Paulo escolher o distrito para partilhas manuais em grupos.
- Newsletter só quando houver inscritos; Search Console quando o site estiver mais desenvolvido.
- O pensamento sobre o site continua: cada conversa nova parte deste ficheiro.

## Decisões do Paulo
- Publicar tudo o que estiver pronto sem pedir ok; PR de ramo `claude/` para main, o GitHub junta sozinho; nunca pedir Merge.
- Frase da marca «Um passo para o futuro»; logo Outfit com D colado a «egrau».
- Matriz de profissões = CPP; páginas compactas, em cartões variados.
- Fotos só com licença livre, testemunhos só reais.
- Poupar tokens: uma thread de cada vez, nova a partir de resumo curto, sem capturas de ecrã, trabalho pesado em scripts no portátil, nada de começar sem o sim do Paulo.
- Caixa comum entre projetos: repo asfeiras, ramo `fonte`, `docs/comum/caixa/`.
- Perguntar antes de criar tarefas agendadas.

## Mudança de pastas no portátil (30 Nov)
Feito a 1 Dez: tarefas «Degrau - redes sociais» e «Degrau - vigia DGES» e os scripts dges_vigia.ps1 e recolha_pc_noturna.cmd já usam `Desktop\Sites\`. Falta só «Lagenda - recolha no PC»: corre com palavra-passe guardada, por isso o Paulo tem de a editar no Agendador de Tarefas (ação: `C:\Users\aquia\Desktop\Sites\scraper de cearte\recolha_pc_noturna.cmd`).

## Regra do portátil (Paulo, 1 Dez)
Os projetos só mexem dentro de `C:\Users\aquia\Desktop\Sites` (lá dentro podem fazer tudo; exceção: «scraper de cearte» enquanto as tarefas a usarem no sítio atual). Antes de mexer, ler a caixa comum; ao mudar algo que outros usem (mover/renomear pastas, caminhos, tarefas), deixar aviso curto em aquiaolado/asfeiras, ramo `fonte`, `docs/comum/caixa/`.
