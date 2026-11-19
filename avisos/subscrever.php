<?php
// Recebe o pedido do quadro de prazos e envia o email de confirmação (dupla confirmação).
require __DIR__ . '/comum.php';
header('Content-Type: application/json; charset=utf-8');
function fim(int $c, string $m) { http_response_code($c); echo json_encode(['ok' => $c === 200, 'msg' => $m], JSON_UNESCAPED_UNICODE); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fim(405, 'Pedido inválido.');
if (!empty($_POST['site'])) fim(200, 'Enviámos um email para confirmares.');            // armadilha para robôs
$email = strtolower(trim((string)($_POST['email'] ?? '')));
if (strlen($email) > 200 || !filter_var($email, FILTER_VALIDATE_EMAIL)) fim(400, 'Esse endereço de email não parece certo.');
if (($_POST['aceito'] ?? '') !== '1') fim(400, 'Para receber avisos tens de aceitar.');
$P = av_prazos();
$ids = array_values(array_unique(array_filter(explode(',', (string)($_POST['prazos'] ?? '')), fn($i) => isset($P[$i]) && empty($P[$i]['sempre']))));
if (!$ids) fim(400, 'Marca no quadro pelo menos um prazo com datas.');
// limite: 6 pedidos por hora por ligação (guarda-se só um resumo do IP, apagado ao fim de uma hora)
$ip = substr(hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . AV_CHAVE), 0, 16);
$ok = av_mexer('limites', function ($l) use ($ip) {
    $agora = time(); $l = array_filter($l, fn($t) => $agora - $t[0] < 3600);
    $l[$ip] = isset($l[$ip]) ? [$l[$ip][0], $l[$ip][1] + 1] : [$agora, 1];
    return [$l, $l[$ip][1] <= 6];
});
if (!$ok) fim(429, 'Muitos pedidos seguidos. Tenta outra vez daqui a uma hora.');
$res = av_mexer('subscritores', function ($s) use ($email, $ids) {
    $k = hash('sha256', $email); $hoje = date('Y-m-d');
    $r = $s[$k] ?? ['email' => $email, 'prazos' => [], 'confirmado' => false, 'criado' => $hoje, 'sair' => av_token()];
    if (($r['conf_dia'] ?? '') === $hoje && ($r['conf_n'] ?? 0) >= 3) return [$s, null];   // no máximo 3 emails de confirmação por dia
    $r['pendente'] = $ids; $r['tconf'] = av_token();
    $r['conf_n'] = (($r['conf_dia'] ?? '') === $hoje ? ($r['conf_n'] ?? 0) : 0) + 1; $r['conf_dia'] = $hoje;
    $s[$k] = $r; return [$s, $r];
});
if (!$res) fim(429, 'Já te enviámos o email de confirmação hoje. Vê na caixa de entrada e no spam.');
$lista = implode("\n", array_map(fn($i) => '  - ' . $P[$i]['titulo'], $ids));
$link = AV_SITE . '/avisos/confirmar.php?t=' . $res['tconf'];
$enviado = av_email($email, 'Confirma os teus avisos de prazos do Degrau',
    "Olá!\n\nPediste para receber avisos por email destes prazos:\n\n$lista\n\nPara confirmar, abre esta ligação:\n$link\n\n"
    . "Vais receber um email no início de cada mês em que algum destes prazos abre, está aberto ou é altura de preparar, e outro a meio do mês quando um prazo está a fechar.\n\n"
    . "Se não foste tu, ignora este email. Sem confirmação, não te enviamos mais nada e apagamos o pedido.", AV_SITE . '/avisos/sair.php?t=' . $res['sair']);
if (!$enviado) fim(500, 'Não conseguimos enviar o email agora. Tenta mais tarde.');
fim(200, 'Enviámos um email para ' . $email . '. Abre a ligação que lá está para confirmar. Se não o vires, procura no spam.');
