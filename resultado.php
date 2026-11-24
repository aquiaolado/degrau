<?php
// Página de um resultado partilhado (24 Nov 2026). GET t=título, s=subtítulo, k=tipo, u=página do Degrau para fazer o teu.
// Mostra o cartão (partilha.php) e convida a fazer o mesmo. Não guarda nada.
declare(strict_types=1);
function corta(string $v, int $n): string { $v = trim(preg_replace('/\s+/u', ' ', strip_tags($v)) ?? ''); return mb_strlen($v) > $n ? rtrim(mb_substr($v, 0, $n - 1)) . '…' : $v; }
$t = corta((string)($_GET['t'] ?? ''), 110);
$s = corta((string)($_GET['s'] ?? ''), 120);
$k = corta((string)($_GET['k'] ?? ''), 32);
$u = (string)($_GET['u'] ?? '/');
if (!preg_match('~^/[a-z0-9/\-]*(#[A-Za-z0-9=%._\-]*)?$~', $u) || str_starts_with($u, '//')) $u = '/';
if ($t === '') { header('Location: /', true, 302); exit; }
$cta = ['Simulador' => 'Simular a minha candidatura', 'Interesses' => 'Ver este resultado e descobrir os meus interesses', 'Caderneta' => 'Fazer a minha caderneta'][$k] ?? 'Experimentar no Degrau';
$h = fn(string $x): string => htmlspecialchars($x, ENT_QUOTES, 'UTF-8');
$img = 'https://degrau.eu/partilha.php?t=' . rawurlencode($t) . '&s=' . rawurlencode($s) . '&k=' . rawurlencode($k);
$css = @filemtime(__DIR__ . '/estilo.css') ?: 1;
header('Content-Type: text/html; charset=utf-8'); header('X-Robots-Tag: noindex');
?><!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $h($t) ?> | Degrau</title><meta name="robots" content="noindex">
<meta name="description" content="<?= $h($s) ?>">
<meta property="og:title" content="<?= $h($t) ?>"><meta property="og:description" content="<?= $h($s) ?>">
<meta property="og:image" content="<?= $h($img) ?>"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_PT"><meta property="og:site_name" content="Degrau">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo.svg" type="image/svg+xml"><link rel="stylesheet" href="/estilo.css?v=<?= $css ?>">
<script data-goatcounter="https://degrau.goatcounter.com/count" data-goatcounter-settings='{"path":"/resultado/<?= $h(strtolower($k)) ?>"}' async src="//gc.zgo.at/count.js"></script>
</head><body>
<header><div class="wrap"><a class="brand" href="/"><img src="/marca-branco.svg" alt="Degrau" width="149" height="46"><small>Um passo para o futuro</small></a></div></header>
<main><div class="wrap"><div class="hero"><h1><?= $h($t) ?></h1><p class="lead"><?= $h($s) ?></p>
<p><a class="btn" href="<?= $h($u) ?>"><?= $h($cta) ?></a></p></div>
<p><img src="<?= $h(substr($img, strlen('https://degrau.eu'))) ?>" alt="" width="1200" height="630" style="max-width:100%;height:auto;border-radius:14px"></p>
<p class="hint">Alguém partilhou contigo este resultado do Degrau. O Degrau junta, num só sítio e com dados oficiais, os cursos e a formação em Portugal. <a href="/">Conhecer o Degrau</a></p>
</div></main></body></html>
