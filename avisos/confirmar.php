<?php
require __DIR__ . '/comum.php';
$t = preg_replace('/[^a-f0-9]/', '', (string)($_GET['t'] ?? ''));
$T = av_turmas();
$r = $t === '' ? null : av_mexer('subscritores', function ($s) use ($t, $T) {
    foreach ($s as $k => $r) if (($r['tconf'] ?? '') === $t) {
        if (isset($r['pendente'])) $r['prazos'] = $r['pendente'];
        if (isset($r['pend_t'])) {   // 24/11: avisos de turmas (junta aos que já tinha)
            $f = $r['turmas'] ?? [];
            foreach ($r['pend_t']['f'] as $x) if (!in_array($x, $f, true)) $f[] = $x;
            $r['turmas'] = array_slice($f, -20);
            $r['seg'] = array_slice(array_values(array_unique(array_merge($r['seg'] ?? [], $r['pend_t']['s']))), -60);
            $r['tvistos'] = av_t_ids($r, $T);   // só avisa do que aparecer daqui para a frente
            $r['novo_t'] = true;
        }
        $r['prazos'] = $r['prazos'] ?? [];
        $r['confirmado'] = true; $r['confirmado_em'] = date('Y-m-d');
        unset($r['pendente'], $r['pend_t'], $r['tconf']); $s[$k] = $r; return [$s, $r];
    }
    return [$s, null];
});
if (!$r) { http_response_code(404); av_pagina('Ligação já usada ou inválida', '<p class="notice">Esta ligação já foi usada ou não existe. Se quiseres, pede os avisos outra vez no <a href="/prazos/quadro/">quadro de prazos</a> ou na <a href="/formacao/">formação por concelho</a>.</p>'); exit; }
$html = '';
if ($r['prazos']) {
    $P = av_prazos();
    $li = implode('', array_map(fn($i) => '<li>' . htmlspecialchars($P[$i]['titulo'] ?? $i) . '</li>', $r['prazos']));
    $html .= '<p class="lead">Prazos: vais receber um email no início de cada mês em que algum destes prazos abre, está aberto ou é altura de preparar, e outro a meio do mês quando um prazo está a fechar:</p><ul class="pzq-notas">' . $li . '</ul>';
}
if (!empty($r['turmas']) || !empty($r['seg'])) {
    $li = implode('', array_map(fn($x) => '<li>' . htmlspecialchars(av_t_filtro($x, $T)) . '</li>', $r['turmas'] ?? []));
    if (!empty($r['seg'])) $li .= '<li>' . count($r['seg']) . ' páginas que segues</li>';
    $n = count($r['tvistos'] ?? []);
    $html .= '<p class="lead">Turmas: vais receber no máximo um email por semana, só quando aparecerem turmas novas do IEFP em:</p><ul class="pzq-notas">' . $li . '</ul>'
           . ($n ? "<p>Neste momento já há $n " . ($n === 1 ? 'turma' : 'turmas') . ' assim. Vê-as na <a href="/formacao/">formação por concelho</a>.</p>' : '');
}
av_pagina('Pronto, avisos ligados', $html . '<p>Cada email tem uma ligação para deixares de receber, quando quiseres.</p>');
