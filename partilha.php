<?php
// Imagem de partilha própria de cada página (24 Nov 2026). GET t=título, s=subtítulo, k=tipo.
// Gera um PNG 1200×630 com GD e guarda-o em cache fora da pasta pública. Sem GD, devolve a imagem geral.
declare(strict_types=1);
function corta(string $v, int $n): string { $v = trim(preg_replace('/\s+/u', ' ', strip_tags($v)) ?? ''); return mb_strlen($v) > $n ? rtrim(mb_substr($v, 0, $n - 1)) . '…' : $v; }
$t = corta((string)($_GET['t'] ?? ''), 110);
$s = corta((string)($_GET['s'] ?? ''), 120);
$k = corta((string)($_GET['k'] ?? ''), 32);
$geral = __DIR__ . '/partilha.png';
if ($t === '' || !function_exists('imagettftext')) { header('Content-Type: image/png'); header('Cache-Control: public, max-age=86400'); readfile($geral); exit; }
$dir = null;
foreach ([dirname(__DIR__) . '/degrau-partilha', dirname(__DIR__, 2) . '/degrau-partilha'] as $c) { if ((is_dir($c) || @mkdir($c, 0700, true)) && is_writable($c)) { $dir = $c; break; } }
$cache = $dir ? "$dir/" . md5("v1|$t|$s|$k") . '.png' : null;
header('Content-Type: image/png'); header('Cache-Control: public, max-age=604800'); header('X-Robots-Tag: noindex');
if ($cache && is_file($cache)) { readfile($cache); exit; }
$W = 1200; $H = 630; $im = imagecreatetruecolor($W, $H);
$navy = imagecolorallocate($im, 0x18, 0x26, 0x3b); $amarelo = imagecolorallocate($im, 0xf2, 0xb7, 0x05);
$branco = imagecolorallocate($im, 255, 255, 255); $suave = imagecolorallocate($im, 0xc9, 0xd3, 0xe3);
imagefilledrectangle($im, 0, 0, $W, $H, $navy);
imagefilledrectangle($im, 0, $H - 14, $W, $H, $amarelo);
// degraus a subir no canto (marca)
for ($i = 0; $i < 4; $i++) { $x = 900 + $i * 75; $y = 560 - ($i + 1) * 55; imagefilledrectangle($im, $x, $y, $x + 75, $H - 14, imagecolorallocatealpha($im, 0xf2, 0xb7, 0x05, 100 - $i * 12)); }
$bold = __DIR__ . '/crescer/outfit-bold.ttf'; $med = __DIR__ . '/crescer/inter-medium.ttf';
$logo = @imagecreatefrompng(__DIR__ . '/crescer/logo-partilha.png');
if ($logo) { imagecopy($im, $logo, 80, 60, 0, 0, imagesx($logo), imagesy($logo)); }
function linhas(string $txt, string $f, float $sz, int $max): array {
    $out = []; $l = '';
    foreach (explode(' ', $txt) as $p) { $tst = $l === '' ? $p : "$l $p"; $b = imagettfbbox($sz, 0, $f, $tst); if ($b[2] - $b[0] > $max && $l !== '') { $out[] = $l; $l = $p; } else { $l = $tst; } }
    if ($l !== '') $out[] = $l; return $out;
}
$y = 190;
if ($k !== '') { imagettftext($im, 26, 0, 80, $y, $amarelo, $med, mb_strtoupper($k)); $y += 30; }
$sz = 58; $ls = linhas($t, $bold, $sz, 1000);
if (count($ls) > 3) { $sz = 46; $ls = linhas($t, $bold, $sz, 1020); }
$ls = array_slice($ls, 0, 4);
foreach ($ls as $l) { $y += (int)($sz * 1.3); imagettftext($im, $sz, 0, 80, $y, $branco, $bold, $l); }
if ($s !== '') { $y += 30; foreach (array_slice(linhas($s, $med, 26, 820), 0, 2) as $l) { $y += 40; if ($y > 545) break; imagettftext($im, 26, 0, 80, $y, $suave, $med, $l); } }
imagettftext($im, 24, 0, 80, 585, $suave, $med, 'degrau.eu · Um passo para o futuro');
ob_start(); imagepng($im, null, 8); $png = ob_get_clean();
if ($cache) @file_put_contents($cache, $png);
echo $png;
