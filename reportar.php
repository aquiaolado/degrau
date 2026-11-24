<?php
// «Isto está errado?» e «Falta aqui alguma coisa?» (24 Nov 2026).
// Guarda o aviso fora da pasta pública e envia-o para qual@degrau.eu. Email de quem escreve é opcional e só serve para responder.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8'); header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('{"ok":false}'); }
if (($_POST['site'] ?? '') !== '') { exit('{"ok":true}'); } // campo-armadilha para robôs
$tipo = in_array($_POST['tipo'] ?? '', ['erro', 'falta', 'ideia'], true) ? $_POST['tipo'] : 'erro';
$pag = (string)($_POST['p'] ?? ''); if (!preg_match('#^/[A-Za-z0-9/_.%-]{0,200}$#', $pag)) $pag = '/';
$msg = trim(mb_substr((string)($_POST['m'] ?? ''), 0, 1500));
$email = trim((string)($_POST['e'] ?? '')); if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';
if (mb_strlen($msg) < 3) { http_response_code(400); exit('{"ok":false,"erro":"Escreve o que encontraste."}'); }
$dir = null;
foreach ([dirname(__DIR__) . '/degrau-reportes', dirname(__DIR__, 2) . '/degrau-reportes'] as $c) { if ((is_dir($c) || @mkdir($c, 0700, true)) && is_writable($c)) { $dir = $c; break; } }
if (!$dir) { http_response_code(500); exit('{"ok":false}'); }
$hoje = date('Y-m-d'); $lim = "$dir/limite-$hoje.txt"; $n = (int)@file_get_contents($lim);
if ($n >= 200) { http_response_code(429); exit('{"ok":false,"erro":"Muitos avisos hoje. Tenta amanhã ou escreve para qual@degrau.eu."}'); }
@file_put_contents($lim, (string)($n + 1));
$reg = ['quando' => date('c'), 'tipo' => $tipo, 'pagina' => $pag, 'mensagem' => $msg, 'email' => $email];
@file_put_contents("$dir/reportes.jsonl", json_encode($reg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
$nomes = ['erro' => 'Erro', 'falta' => 'Falta', 'ideia' => 'Ideia'];
$corpo = "Página: https://degrau.eu$pag\nTipo: {$nomes[$tipo]}\n" . ($email ? "Responder a: $email\n" : "Sem email\n") . "\n$msg\n";
$cab = "From: Degrau <qual@degrau.eu>\r\nContent-Type: text/plain; charset=UTF-8\r\n" . ($email ? "Reply-To: $email\r\n" : '');
@mail('qual@degrau.eu', '=?UTF-8?B?' . base64_encode("[Degrau] {$nomes[$tipo]}: $pag") . '?=', $corpo, $cab);
echo '{"ok":true}';
