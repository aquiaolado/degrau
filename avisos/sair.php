<?php
// Apaga a inscrição. Aceita GET (ligação no email) e POST (botão de cancelar dos programas de email).
require __DIR__ . '/comum.php';
$t = preg_replace('/[^a-f0-9]/', '', (string)($_GET['t'] ?? $_POST['t'] ?? ''));
$ok = $t !== '' && av_mexer('subscritores', function ($s) use ($t) {
    foreach ($s as $k => $r) if (($r['sair'] ?? '') === $t) { unset($s[$k]); return [$s, true]; }
    return [$s, false];
});
if ($_SERVER['REQUEST_METHOD'] === 'POST') { http_response_code($ok ? 200 : 404); exit; }
av_pagina($ok ? 'Já não recebes avisos' : 'Já não estavas inscrito',
    '<p class="lead">' . ($ok ? 'Apagámos o teu email e as tuas escolhas. Não te vamos enviar mais nada.' : 'Não encontrámos esta inscrição. Provavelmente já tinhas saído.') . '</p>');
