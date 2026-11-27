# Serviços de emprego dos Açores (DRQPE) — 27/11/2026

Ficheiro: `saida/acores-emprego.json` (9 locais, um por ilha). Script de gravação: `scripts/acores_emprego_gravar.py`.

## Fontes oficiais
- https://emprego.azores.gov.pt/contactos/ — contacto da DRQPE em cada uma das 9 ilhas (morada, código postal, telefone, email).
- https://portal.azores.gov.pt/web/drqpe/horário-atendimento — horários e moradas dos Núcleos Operacionais.
- https://portal.azores.gov.pt/web/drqpe/informação-sobre-a-d.s.e. — orgânica: o Centro de Qualificação e Emprego (CQE) dirige os serviços de emprego; Núcleos Operacionais da Terceira (Terceira, São Jorge, Graciosa), do Pico (Pico) e do Faial (Faial, Flores, Corvo).

## Como foi lido
Os dois sites dão 403 a pedidos automáticos (requests, mesmo com cabeçalhos de navegador). Não forcei o bloqueio: abri as páginas num navegador normal (uma página de cada vez) e transcrevi os valores para o script. Não há recolha automática repetível destes sites.

## Resultado
- Sede/CQE: Ponta Delgada. Núcleos Operacionais: Angra do Heroísmo, Horta, São Roque do Pico.
- Ilhas sem Núcleo (Santa Maria, São Jorge, Graciosa, Flores, Corvo): o contacto oficial é a Rede Integrada de Apoio ao Empresário (RIAE) da ilha.
- Telefone e email são os gerais (296 308 000, emprego@azores.gov.pt) em todas as ilhas — é o que a fonte publica.
- A designação "Agências para a Qualificação e Emprego" já não aparece nas páginas atuais; a estrutura atual é CQE + Núcleos Operacionais.

## Falhas / dúvidas
- Horário: só publicado para a sede e os 3 Núcleos; nas 5 RIAE fica `null`.
- Pico: morada diferente nas duas fontes (Rua do Cais, n.º 5 - Fração AB vs. Rua José Cristiano de Sousa, n.º 5 - AD). Guardei a de emprego.azores.gov.pt e a outra em `observacoes`.
- Concelhos: só os concelhos-sede. A fonte define a área servida por ilha (`ilhas_servidas`), não por concelho.
- A recolha anterior (camada WFS da IDE Açores, em `servicos-emprego.json`) tem telefones/emails próprios por agência (ex.: 295401370, aqetah@azores.gov.pt) que as páginas atuais não mostram; podem estar desatualizados.
