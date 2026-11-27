# Escolas privadas da Madeira — 27/11/2026

Ficheiro: `saida/madeira-privadas.json` — **32 escolas privadas** (sem creches/infantários/jardins de infância isolados).
Scripts: `scripts/madeira_dadosescolas.py` (lê o PDF) → `scripts/madeira_privadas.py` (filtra e grava).

## Fonte
"Dados dos estabelecimentos de ensino" da Secretaria Regional de Educação/DRE da Madeira (PDF, dados de setembro de 2024):
https://place.madeira.gov.pt/place21/nStyles/Bootstrap/img/assets/DadosEscolas.pdf
Tem 141 estabelecimentos (64 privados) com natureza, diretor, morada, freguesia, código postal, telefone, email e página web, e um quadro-resumo com o n.º de escolas privadas por concelho e nível.

## Resultado por concelho
Funchal 26, Santa Cruz 2, Calheta 1, Câmara de Lobos 1 (Escola Profissional Dr. Sérgio Teixeira), Machico 1, Porto Santo 1.
Fora de Funchal, os números coincidem com o quadro-resumo oficial.

## Níveis
O PDF não diz os níveis de cada escola. Só os preenchi quando havia fonte:
- InfoEscolas/DGEEC (`entrada/escolas-atuais.json`): 7 escolas. Atenção: o InfoEscolas só indica os ciclos com dados de exames, por isso pode faltar algum ciclo.
- O nome oficial diz "Profissional": 5 escolas.
- **20 escolas ficam com `niveis: null`.**

## Exclusões (32)
- 30 cujo nome indica só creche ou infância (Infantário, Creche, Jardim de Infância, Jardim Escola…), sem outra fonte com níveis acima.
- 2 de concelhos onde o quadro-resumo dá 0 escolas privadas do 1.º ao 3.º ciclo (Centro Social Paroquial de Santa Cecília, em Câmara de Lobos, e Centro Social e Paroquial do Bom Jesus, em Ponta Delgada/São Vicente).
A lista está em `excluidas_so_infancia`.

## Dúvidas
- Funchal: o quadro-resumo dá 15 privadas com 1.º ciclo, 5 com 2.º, 5 com 3.º e 7 com secundário/profissional, mas ficaram 26 no Funchal. Algumas das que estão sem níveis (ex.: Auxílio Maternal, Centro Infantil Maria Eugénia de Canavial, Centro Social e Paroquial da Graça, Semi-Internato Santa Clara) podem ser só pré-escolar. Para confirmar, é preciso o site de cada escola ou a DRE.
- A Escola de Hotelaria e Turismo da Madeira aparece no PDF como "Privado". O nome não diz o nível, por isso fica `null`.
- O PDF é de 2024. Não encontrei no JORAM uma lista mais recente com nomes (só legislação e estatísticas por concelho).
- Escola Digital (escoladigital.madeira.gov.pt): só aloja sites de algumas escolas e não tem uma lista completa, por isso não serviu como fonte.
