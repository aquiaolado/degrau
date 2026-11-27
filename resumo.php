<?php
// Pedidos de resumo mensal para entidades (24 Nov 2026). Guarda fora da pasta pública e avisa qual@degrau.eu.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8'); header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('{"ok":false}'); }
if (($_POST['site'] ?? '') !== '') { exit('{"ok":true}'); }
if (($_POST['ok'] ?? '') !== '1') { http_response_code(400); exit('{"ok":false,"erro":"Falta aceitar receber o resumo."}'); }
$c = fn($k, $n) => trim(mb_substr(str_replace(["\r", "\n", "\0"], '', (string)($_POST[$k] ?? '')), 0, $n));
$n = $c('n', 160); $u = $c('u', 300); $email = $c('e', 120);
if ($n === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('#^https://degrau\.eu/[A-Za-z0-9/_.%-]*$#', $u)) {
  http_response_code(400); exit('{"ok":false,"erro":"Confirma o nome, o email e o endereço da página no Degrau (começa por https://degrau.eu/)."}'); }
$dir = null;
foreach ([dirname(__DIR__) . '/degrau-reportes', dirname(__DIR__, 2) . '/degrau-reportes'] as $d) { if ((is_dir($d) || @mkdir($d, 0700, true)) && is_writable($d)) { $dir = $d; break; } }
if (!$dir) { http_response_code(500); exit('{"ok":false}'); }
$lim = "$dir/limite-resumo-" . date('Y-m-d') . '.txt'; $k = (int)@file_get_contents($lim);
if ($k >= 50) { http_response_code(429); exit('{"ok":false,"erro":"Muitos pedidos hoje. Tenta amanhã."}'); }
@file_put_contents($lim, (string)($k + 1));
$reg = ['quando' => date('c'), 'entidade' => $n, 'pagina' => $u, 'email' => $email];
@file_put_contents("$dir/resumo-entidades.jsonl", json_encode($reg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
@mail('qual@degrau.eu', '=?UTF-8?B?' . base64_encode("[Degrau] Pedido de resumo mensal: " . mb_substr($n, 0, 60)) . '?=',
  "Entidade: $n\nPágina: $u\nEmail: $email\n", "From: Degrau <qual@degrau.eu>\r\nContent-Type: text/plain; charset=UTF-8\r\nReply-To: $email\r\n");
echo '{"ok":true}';
