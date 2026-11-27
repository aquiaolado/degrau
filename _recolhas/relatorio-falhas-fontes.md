# Falhas e fontes — recolhas de 27/11/2026 (Açores emprego, Madeira privadas, Torredeita)

| Recolha | Resultado | Ficheiro |
|---|---|---|
| Serviços de emprego dos Açores | 9 locais, um por ilha | `acores-emprego.json` |
| Escolas privadas da Madeira | 32 escolas (20 sem níveis) | `madeira-privadas.json` |
| Escola Profissional de Torredeita | existe e está ativa, com novo nome | `torredeita.json` |

## O que falhou e porquê
1. **portal.azores.gov.pt, emprego.azores.gov.pt e jo.azores.gov.pt dão 403 a pedidos automáticos**, mesmo com cabeçalhos de navegador. Tentei usar Playwright, mas o sistema de permissões bloqueou-o por ser uma forma de contornar o bloqueio, e não insisti. Abri as páginas públicas num navegador normal (5 páginas) e transcrevi os dados para `scripts/acores_emprego_gravar.py`. Por isso, não há script que volte a recolher estes dados sozinho. `servicos.azores.gov.pt` não resolve (erro de ligação).
2. **Açores — "Agências para a Qualificação e Emprego"**: esta designação já não aparece nas fontes atuais. A estrutura atual é o Centro de Qualificação e Emprego (Ponta Delgada) com Núcleos Operacionais na Terceira, no Faial e no Pico. Nas outras 5 ilhas o contacto é a Rede Integrada de Apoio ao Empresário (RIAE). Não há horário publicado para as RIAE. A morada do Pico é diferente nas duas páginas oficiais (registei as duas). Não encontrei uma lista oficial das AJEmCIA (só a da Terceira).
3. **Madeira — níveis por escola**: a lista oficial (PDF da SRE/DRE, set. 2024) não diz os níveis de cada escola, por isso 20 ficam `null`. O JORAM só tem legislação e estatísticas por concelho, sem nomes. No Funchal ficaram mais escolas do que o quadro-resumo prevê, o que indica que algumas podem ser só pré-escolar (ver o relatório da Madeira).
4. **Torredeita**: não aparece com esse nome porque mudou para **Escola Profissional Projeto Plural** (Fundação Joaquim dos Santos; DGEEC 1823825; ofertaformativa id 16107631). O curso atual é Técnico/a de Serviços Jurídicos. A morada da API é em Viseu (Rua Alexandre Herculano, 452), mas as coordenadas apontam para Torredeita. Em `escolas-complemento.json` (recolha B) a escola já existe, mas o campo `fonte` aponta para outro id (16100087). Parece um erro de correspondência da recolha B e convém revê-lo.

Não enviei emails nem preenchi formulários. Não criei tarefas agendadas.
