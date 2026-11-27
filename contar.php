<?php
// Contagem anónima dos cartões «Ou parte da tua situação» do início (23 Nov 2026).
// Guarda só quantas vezes cada cartão foi aberto: sem IP, sem cookies, sem nada que identifique quem visita.
// GET devolve as contagens; POST s=/guia/<nome>/ soma 1. Dados fora da pasta pública (../../degrau-contagem/).
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');
function ct_dir(): string {
    foreach ([dirname(__DIR__) . '/degrau-contagem', dirname(__DIR__, 2) . '/degrau-contagem', __DIR__ . '/avisos/dados'] as $c) {
        if ((is_dir($c) || @mkdir($c, 0700, true)) && is_writable($c)) {
            if (!file_exists("$c/.htaccess")) @file_put_contents("$c/.htaccess", "Require all denied\n");
            return $c;
        }
    }
    http_response_code(500); exit('{}');
}
$f = ct_dir() . '/situacoes.json';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $s = (string)($_POST['s'] ?? '');
    if (!preg_match('#^/guia/[a-z0-9-]{1,40}/$#', $s)) { http_response_code(400); exit('{}'); }
    $fp = fopen($f, 'c+'); flock($fp, LOCK_EX);
    $d = json_decode((string)stream_get_contents($fp), true) ?: [];
    if (isset($d[$s]) || count($d) < 40) $d[$s] = ($d[$s] ?? 0) + 1;
    ftruncate($fp, 0); rewind($fp); fwrite($fp, json_encode($d, JSON_UNESCAPED_SLASHES));
    fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    http_response_code(204); exit;
}
header('Cache-Control: public, max-age=600');
echo file_exists($f) ? (string)file_get_contents($f) : '{}';
