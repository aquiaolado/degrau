<?php
require __DIR__ . '/comum.php';
$t = preg_replace('/[^a-f0-9]/', '', (string)($_GET['t'] ?? ''));
$r = $t === '' ? null : av_mexer('subscritores', function ($s) use ($t) {
    foreach ($s as $k => $r) if (($r['tconf'] ?? '') === $t) {
        $r['prazos'] = $r['pendente']; $r['confirmado'] = true; $r['confirmado_em'] = date('Y-m-d');
        unset($r['pendente'], $r['tconf']); $s[$k] = $r; return [$s, $r];
    }
    return [$s, null];
});
if (!$r) { http_response_code(404); av_pagina('Ligação já usada ou inválida', '<p class="notice">Esta ligação já foi usada ou não existe. Se quiseres, pede os avisos outra vez no <a href="/prazos/quadro/">quadro de prazos</a>.</p>'); exit; }
$P = av_prazos();
$li = implode('', array_map(fn($i) => '<li>' . htmlspecialchars($P[$i]['titulo']) . '</li>', $r['prazos']));
av_pagina('Pronto, avisos ligados', '<p class="lead">Vais receber um email no início de cada mês em que algum destes prazos abre, está aberto ou é altura de preparar, e outro a meio do mês quando um prazo está a fechar:</p><ul class="pzq-notas">' . $li
    . '</ul><p>Cada email tem uma ligação para deixares de receber, quando quiseres. Para mudar os prazos, faz de novo o quadro e pede os avisos com o mesmo email.</p>');
