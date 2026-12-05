<?php
// 1.º email aos Centros Qualifica (5 Dez 2026, Paulo: «faz isso sozinho»). Chamado pelo enviar.php (cron diário do Hostinger).
// Só em dias úteis, a partir de 7 Dez 2026, no máximo 100 por dia (Paulo, 5 Dez). Nunca manda duas vezes ao mesmo endereço (cq-enviados.json
// fora da raiz pública). Quem responder «não» ou «sair» vai à mão para cq-nao.json. No fim de cada dia manda um resumo a qual@degrau.eu.
if (!function_exists('av_email')) require __DIR__ . '/comum.php';
date_default_timezone_set('Europe/Lisbon');
function cq_correr(): array {
    if (date('Y-m-d') < '2026-12-07' || (int)date('N') > 5) return ['cq' => 'hoje não'];
    $lista = require __DIR__ . '/cq-lista.php';
    $nao = av_ler('cq-nao');
    $feitos = av_ler('cq-enviados');
    $hoje = date('Y-m-d');
    $jaHoje = count(array_filter($feitos, fn($d) => $d === $hoje));
    $assunto = 'O vosso Centro Qualifica já está no Degrau (guia gratuito de formação)';
    $env = []; $falhas = [];
    foreach ($lista as [$email, $centro, $pag]) {
        if ($jaHoje + count($env) >= 100) break;
        $k = strtolower(trim($email));
        if (isset($feitos[$k]) || isset($nao[$k]) || isset($env[$k])) continue;
        $texto = "Bom dia,\n\nSou o Paulo Martins, do Degrau (degrau.eu), um guia gratuito, sem publicidade e sem registo, que ajuda as pessoas a escolher o próximo passo na escola e na formação em Portugal, em todos os momentos da vida: do 9.º ano ao superior, cursos do IEFP, RVCC e Centros Qualifica.\n\n"
               . "O vosso centro já tem uma página própria, com mapa e contactos, para que as pessoas vos encontrem mais facilmente:\n$pag\n\n"
               . "Pedimos-vos duas coisas, se fizer sentido:\n1. Confirmem se os dados estão certos. Se houver algum erro, basta responder a este email.\n"
               . "2. Se acharem útil, indiquem o Degrau aos adultos que vos procuram. As ferramentas de descoberta vocacional (https://degrau.eu/comeca/) e a página «Voltar a estudar» (https://degrau.eu/duvidas/voltar-a-estudar-adulto/) ajudam quem ainda não sabe por onde começar.\n\n"
               . "Obrigado pelo vosso trabalho.\nPaulo Martins, pelo Degrau\n\n(É um email único. Se não quiserem receber mais nada do Degrau, respondam «não».)";
        if (av_email($email, $assunto, $texto)) $env[$k] = $centro; else $falhas[] = $email;
        sleep(1);
    }
    if ($env) av_mexer('cq-enviados', function ($d) use ($env, $hoje) { foreach ($env as $k => $_) $d[$k] = $hoje; return [$d, null]; });
    $total = count($feitos) + count($env);
    if ($env || $falhas) av_email(AV_DE, "Degrau: emails aos Centros Qualifica, $hoje (" . count($env) . " enviados)",
        "Enviados hoje (" . count($env) . "):\n- " . implode("\n- ", array_values($env)) . ($falhas ? "\n\nFalharam: " . implode(', ', $falhas) : '')
        . "\n\nTotal até hoje: $total de " . count($lista) . ".\nAs respostas chegam a esta caixa. Se alguém disser que há um erro nos dados, cola a resposta na conversa com o Claude.");
    return ['cq' => count($env), 'cq_falhas' => count($falhas), 'cq_total' => $total];
}
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { if (PHP_SAPI !== 'cli') { http_response_code(403); exit; } echo json_encode(cq_correr()); }
