<?php
// Avisos por email do Degrau. Dados guardados fora da pasta pública (../../degrau-avisos/), num JSON com bloqueio.
// Configuração opcional nesse mesmo sítio, num config.php: define('AV_DE', 'endereco@degrau.eu'); e, para enviar pela Brevo,
// define('AV_BREVO_CHAVE', '...'); Sem config.php, envia pelo email do alojamento a partir de qual@degrau.eu.
declare(strict_types=1);
const AV_SITE = 'https://degrau.eu';
const AV_CHAVE = 'dg-avisos-7f3a91c2e8';   // só serve para o envio diário; enviar duas vezes não repete emails
const AV_MAX_POR_DIA = 250;               // limite de envios por dia (o alojamento também tem limite)

function av_dir(): string {
    static $d = null;
    if ($d !== null) return $d;
    foreach ([dirname(__DIR__, 2) . '/degrau-avisos', __DIR__ . '/dados'] as $c) {
        if (is_dir($c) || @mkdir($c, 0700, true)) {
            if (is_writable($c)) { if (!file_exists("$c/.htaccess")) @file_put_contents("$c/.htaccess", "Require all denied\n"); return $d = $c; }
        }
    }
    http_response_code(500); exit('Sem sítio para guardar os dados.');
}
if (file_exists(av_dir() . '/config.php')) require av_dir() . '/config.php';
if (!defined('AV_DE')) define('AV_DE', 'qual@degrau.eu');

/** Abre o ficheiro com bloqueio exclusivo, passa os dados à função e grava o que ela devolver. */
function av_mexer(string $nome, callable $f) {
    $fp = fopen(av_dir() . "/$nome.json", 'c+');
    flock($fp, LOCK_EX);
    $txt = stream_get_contents($fp);
    $dados = $txt ? (json_decode($txt, true) ?: []) : [];
    [$dados, $res] = $f($dados);
    ftruncate($fp, 0); rewind($fp);
    fwrite($fp, json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    return $res;
}
function av_ler(string $nome): array {
    $f = av_dir() . "/$nome.json";
    return file_exists($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
}
function av_prazos(): array {
    static $p = null;
    if ($p === null) { $p = []; foreach (json_decode((string)file_get_contents(__DIR__ . '/prazos.json'), true)['prazos'] as $x) $p[$x['id']] = $x; }
    return $p;
}
function av_token(): string { return bin2hex(random_bytes(16)); }
const AV_MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

function av_email(string $para, string $assunto, string $texto, string $sair = ''): bool {
    if (preg_match('/[\r\n]/', $para) || !filter_var($para, FILTER_VALIDATE_EMAIL)) return false;
    $h = ['From: Degrau <' . AV_DE . '>', 'Reply-To: ' . AV_DE, 'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit', 'X-Auto-Response-Suppress: All'];
    if ($sair) { $h[] = "List-Unsubscribe: <$sair>, <mailto:" . AV_DE . "?subject=sair>"; $h[] = 'List-Unsubscribe-Post: List-Unsubscribe=One-Click'; }
    $texto .= "\n\n-- \nDegrau · Um passo para o futuro\n" . AV_SITE . "/\n" . ($sair ? "Deixar de receber estes avisos: $sair\n" : '');
    if (defined('AV_BREVO_CHAVE') && function_exists('curl_init')) {   // opcional: enviar pela Brevo em vez do email do alojamento
        $c = curl_init('https://api.brevo.com/v3/smtp/email');
        $corpo = ['sender' => ['name' => 'Degrau', 'email' => AV_DE], 'to' => [['email' => $para]], 'subject' => $assunto, 'textContent' => $texto];
        if ($sair) $corpo['headers'] = ['List-Unsubscribe' => "<$sair>", 'List-Unsubscribe-Post' => 'List-Unsubscribe=One-Click'];
        curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
            CURLOPT_HTTPHEADER => ['api-key: ' . AV_BREVO_CHAVE, 'Content-Type: application/json', 'Accept: application/json'],
            CURLOPT_POSTFIELDS => json_encode($corpo, JSON_UNESCAPED_UNICODE)]);
        curl_exec($c); $cod = (int)curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
        return $cod >= 200 && $cod < 300;
    }
    return @mail($para, mb_encode_mimeheader($assunto, 'UTF-8', 'Q'), $texto, implode("\r\n", $h), '-f' . AV_DE);
}

function av_pagina(string $titulo, string $html): void {
    header('Content-Type: text/html; charset=utf-8');
    $t = htmlspecialchars($titulo);
    echo "<!doctype html><html lang=\"pt-PT\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\">"
       . "<title>$t | Degrau</title><link rel=\"icon\" href=\"/logo.svg\" type=\"image/svg+xml\"><link rel=\"stylesheet\" href=\"/estilo.css\"></head><body>"
       . "<header><div class=\"wrap\"><a class=\"brand\" href=\"/\"><img src=\"/marca-branco.svg\" alt=\"Degrau\" width=\"149\" height=\"46\"><small>Um passo para o futuro</small></a></div></header>"
       . "<main><div class=\"wrap\"><div class=\"hero\"><h1>$t</h1></div>$html<p class=\"hint\"><a href=\"/prazos/quadro/\">O teu quadro de prazos</a> · <a href=\"/privacidade/\">Privacidade</a></p></div></main></body></html>";
}

// 24/11 (lote 4): avisos de turmas novas. Dados públicos em /formacao/turmas.json (feitos por crescer4.py).
function av_turmas(): array {
    static $t = null;
    if ($t === null) { $f = dirname(__DIR__) . '/formacao/turmas.json'; $t = file_exists($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : []; $t += ['t' => [], 'conc' => [], 'areas' => []]; }
    return $t;
}
/** Turmas que interessam a esta pessoa: filtros [concelho, área] e páginas seguidas. */
function av_t_ids(array $r, array $T): array {
    $f = $r['turmas'] ?? []; $s = array_flip($r['seg'] ?? []); $ids = [];
    foreach ($T['t'] as $id => $t) {
        $ok = false;
        foreach ($f as [$c, $a]) if ($c === $t[1] && ($a === '' || $a === $t[2])) { $ok = true; break; }
        if (!$ok && $s) foreach ($t[8] as $l) if (isset($s[$l])) { $ok = true; break; }
        if ($ok) $ids[] = (string)$id;
    }
    return $ids;
}
function av_t_filtro(array $x, array $T): string {
    [$c, $a] = $x; $n = $T['conc'][$c][0] ?? $c;
    return $a !== '' ? ($T['areas'][$a][0] ?? $a) . " em $n" : "tudo em $n";
}
