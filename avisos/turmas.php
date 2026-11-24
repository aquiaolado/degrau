<?php
// 24/11 (lote 4): pedido de avisos de turmas novas (concelho + área, e páginas seguidas). Dupla confirmação, como os prazos.
require __DIR__ . '/comum.php';
header('Content-Type: application/json; charset=utf-8');
function fim(int $c, string $m) { http_response_code($c); echo json_encode(['ok' => $c === 200, 'msg' => $m], JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fim(405, 'Pedido inválido.');
if (!empty($_POST['site'])) fim(200, 'Enviámos um email para confirmares.');            // armadilha para robôs
$email = strtolower(trim((string)($_POST['email'] ?? '')));
if (strlen($email) > 200 || !filter_var($email, FILTER_VALIDATE_EMAIL)) fim(400, 'Esse endereço de email não parece certo.');
if (($_POST['aceito'] ?? '') !== '1') fim(400, 'Para receber avisos tens de aceitar.');
$T = av_turmas();
$c = (string)($_POST['c'] ?? ''); $a = (string)($_POST['a'] ?? '');
if (!isset($T['conc'][$c])) $c = '';
if ($c === '' || !isset($T['areas'][$a])) $a = '';
$seg = array_values(array_unique(array_filter(explode(',', (string)($_POST['seg'] ?? '')),
    fn($u) => (bool)preg_match('#^/(qualificacao|ufcd|uc|area|formacao)/[A-Za-z0-9_-]+/([a-z0-9-]+/)?$#', $u))));
$seg = array_slice($seg, 0, 30);
if ($c === '' && !$seg) fim(400, 'Escolhe um concelho ou segue alguma página primeiro.');
$ip = substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . AV_CHAVE), 0, 16);
$ok = av_mexer('limites', function ($l) use ($ip) {
    $agora = time(); $l = array_filter($l, fn($t) => $agora - $t[0] < 3600);
    $l[$ip] = isset($l[$ip]) ? [$l[$ip][0], $l[$ip][1] + 1] : [$agora, 1];
    return [$l, $l[$ip][1] <= 6];
});
if (!$ok) fim(429, 'Muitos pedidos seguidos. Tenta outra vez daqui a uma hora.');
$res = av_mexer('subscritores', function ($s) use ($email, $c, $a, $seg) {
    $k = hash('sha256', $email); $hoje = date('Y-m-d');
    $r = $s[$k] ?? ['email' => $email, 'prazos' => [], 'confirmado' => false, 'criado' => $hoje, 'sair' => av_token()];
    if (($r['conf_dia'] ?? '') === $hoje && ($r['conf_n'] ?? 0) >= 3) return [$s, null];
    $r['pend_t'] = ['f' => $c !== '' ? [[$c, $a]] : [], 's' => $seg];
    $r['tconf'] = $r['tconf'] ?? av_token();   // se já há um pedido de prazos por confirmar, a mesma ligação confirma os dois
    $r['conf_n'] = (($r['conf_dia'] ?? '') === $hoje ? ($r['conf_n'] ?? 0) : 0) + 1; $r['conf_dia'] = $hoje;
    $s[$k] = $r; return [$s, $r];
});
if (!$res) fim(429, 'Já te enviámos o email de confirmação hoje. Vê na caixa de entrada e no spam.');
$lista = [];
foreach ($res['pend_t']['f'] as $x) $lista[] = '  - Turmas novas: ' . av_t_filtro($x, $T);
if ($seg) $lista[] = '  - Turmas novas ligadas a ' . count($seg) . (count($seg) === 1 ? ' página que segues' : ' páginas que segues');
$link = AV_SITE . '/avisos/confirmar.php?t=' . $res['tconf'];
$enviado = av_email($email, 'Confirma os teus avisos de turmas do Degrau',
    "Olá!\n\nPediste para receber avisos por email de:\n\n" . implode("\n", $lista) . "\n\nPara confirmar, abre esta ligação:\n$link\n\n"
    . "Vais receber no máximo um email por semana, e só quando o IEFP publicar turmas novas que correspondam ao que escolheste.\n\n"
    . "Se não foste tu, ignora este email. Sem confirmação, não te enviamos mais nada e apagamos o pedido.", AV_SITE . '/avisos/sair.php?t=' . $res['sair']);
if (!$enviado) fim(500, 'Não conseguimos enviar o email agora. Tenta mais tarde.');
fim(200, 'Enviámos um email para ' . $email . '. Abre a ligação que lá está para confirmar. Se não o vires, procura no spam.');
