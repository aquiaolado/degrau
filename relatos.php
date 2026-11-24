<?php
// Relatos reais (24 Nov 2026). Guarda o relato fora da pasta pública e envia-o para qual@degrau.eu.
// Nada é publicado daqui: o Paulo lê, e os aprovados passam para site-src/crescer/relatos.json.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8'); header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit('{"ok":false}'); }
if (($_POST['site'] ?? '') !== '') { exit('{"ok":true}'); }
if (($_POST['ok'] ?? '') !== '1') { http_response_code(400); exit('{"ok":false,"erro":"Falta a autorização para publicar."}'); }
$c = fn($k, $n) => trim(mb_substr(str_replace(["\r", "\0"], '', (string)($_POST[$k] ?? '')), 0, $n));
$o = $c('o', 200); $t = $c('t', 2000); $n = $c('n', 60); $a = preg_replace('/\D/', '', $c('a', 4));
$pag = (string)($_POST['p'] ?? ''); if (!preg_match('#^/[A-Za-z0-9/_.-]{1,200}$#', $pag)) $pag = '';
$email = $c('e', 120); if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $email = '';
if (mb_strlen($t) < 80) { http_response_code(400); exit('{"ok":false,"erro":"Conta um pouco mais (pelo menos 80 caracteres)."}'); }
if ($o === '' || $n === '') { http_response_code(400); exit('{"ok":false,"erro":"Diz o que fizeste e o nome a mostrar."}'); }
$dir = null;
foreach ([dirname(__DIR__) . '/degrau-reportes', dirname(__DIR__, 2) . '/degrau-reportes'] as $d) { if ((is_dir($d) || @mkdir($d, 0700, true)) && is_writable($d)) { $dir = $d; break; } }
if (!$dir) { http_response_code(500); exit('{"ok":false}'); }
$lim = "$dir/limite-relatos-" . date('Y-m-d') . '.txt'; $k = (int)@file_get_contents($lim);
if ($k >= 50) { http_response_code(429); exit('{"ok":false,"erro":"Muitos relatos hoje. Tenta amanhã."}'); }
@file_put_contents($lim, (string)($k + 1));
$reg = ['quando' => date('c'), 'pagina' => $pag, 'o_que' => $o, 'texto' => $t, 'nome' => $n, 'ano' => $a, 'email' => $email, 'autorizou' => true];
@file_put_contents("$dir/relatos.jsonl", json_encode($reg, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
$corpo = "Relato novo para moderar (não está publicado).\n\nO que fez: $o\nPágina: " . ($pag ? "https://degrau.eu$pag" : '-') . "\nNome a mostrar: $n\nAno: $a\n" . ($email ? "Email: $email\n" : "Sem email\n") . "\n$t\n";
$cab = "From: Degrau <qual@degrau.eu>\r\nContent-Type: text/plain; charset=UTF-8\r\n" . ($email ? "Reply-To: $email\r\n" : '');
@mail('qual@degrau.eu', '=?UTF-8?B?' . base64_encode("[Degrau] Relato para moderar: " . mb_substr($o, 0, 60)) . '?=', $corpo, $cab);
echo '{"ok":true}';
