<?php
// Degrau: notícias de educação das fontes oficiais, universidades e politécnicos.
// Recolha: corre uma vez por dia, chamada no fim do cron diário dos avisos (avisos/enviar.php), no próprio servidor.
// Guarda só título, data, fonte e ligação, fora da pasta pública (../../degrau-noticias/noticias.json).
// Uma fonte que falhe não para as outras e não apaga o que já havia dela.
// Pedido por endereço (/novidades/noticias.php) devolve o JSON guardado, para a página /novidades/.

const DN_FONTES = [ // [nome, página, tipo] tipo o = oficial, s = ensino superior
    ['Governo · Educação', 'https://www.portugal.gov.pt/pt/gc25/area-de-governo/educacao-ciencia-e-inovacao/noticias', 'o'],
    ['DGES', 'https://www.dges.gov.pt/pt/noticias', 'o'],
    ['DGE', 'https://www.dge.mec.pt/', 'o'],
    ['DGEEC', 'https://www.dgeec.medu.pt/', 'o'],
    ['ANQEP', 'https://www.anqep.gov.pt/', 'o'],
    ['Qualifica', 'https://www.qualifica.gov.pt/', 'o'],
    ['IEFP', 'https://www.iefp.pt/noticias', 'o'],
    ['IAVE', 'https://iave.pt/', 'o'],
    ['A3ES', 'https://www.a3es.pt/', 'o'],
    ['Erasmus+', 'https://www.erasmusmais.pt/', 'o'],
    ['Universidade de Lisboa', 'https://www.ulisboa.pt/', 's'],
    ['Universidade do Porto', 'https://www.up.pt/', 's'],
    ['Universidade de Coimbra', 'https://www.uc.pt/', 's'],
    ['Universidade do Minho', 'https://www.uminho.pt/', 's'],
    ['Universidade de Aveiro', 'https://www.ua.pt/', 's'],
    ['Universidade NOVA de Lisboa', 'https://www.unl.pt/', 's'],
    ['Iscte', 'https://www.iscte-iul.pt/', 's'],
    ['UTAD', 'https://www.utad.pt/', 's'],
    ['Universidade da Beira Interior', 'https://www.ubi.pt/', 's'],
    ['Universidade de Évora', 'https://www.uevora.pt/', 's'],
    ['Universidade do Algarve', 'https://www.ualg.pt/', 's'],
    ['Universidade da Madeira', 'https://www.uma.pt/', 's'],
    ['Universidade dos Açores', 'https://www.uac.pt/', 's'],
    ['Politécnico do Porto', 'https://www.ipp.pt/', 's'],
    ['Politécnico de Lisboa', 'https://www.ipl.pt/', 's'],
    ['Politécnico de Coimbra', 'https://www.ipc.pt/', 's'],
    ['Politécnico de Leiria', 'https://www.ipleiria.pt/', 's'],
    ['Politécnico de Bragança', 'https://www.ipb.pt/', 's'],
    ['Politécnico de Viseu', 'https://www.ipv.pt/', 's'],
    ['Politécnico do Cávado e do Ave', 'https://ipca.pt/', 's'],
    ['Politécnico de Viana do Castelo', 'https://www.ipvc.pt/', 's'],
    ['Politécnico de Castelo Branco', 'https://www.ipcb.pt/', 's'],
    ['Politécnico da Guarda', 'https://www.ipg.pt/', 's'],
    ['Politécnico de Portalegre', 'https://www.ipportalegre.pt/', 's'],
    ['Politécnico de Santarém', 'https://www.ipsantarem.pt/', 's'],
    ['Politécnico de Tomar', 'https://www.ipt.pt/', 's'],
    ['Politécnico de Beja', 'https://www.ipbeja.pt/', 's'],
    ['Politécnico de Setúbal', 'https://www.ips.pt/', 's'],
];
const DN_POR_FONTE = 5;   // no máximo, por recolha
const DN_DIAS = 60;       // notícias mais antigas saem
const DN_MAX = 200;
const DN_PALAVRAS = '~(noticia|news|destaque|atualidade|actualidade|comunicado|agenda/[^/]+/.)~i';
const DN_MESES = ['janeiro'=>1,'fevereiro'=>2,'março'=>3,'marco'=>3,'abril'=>4,'maio'=>5,'junho'=>6,'julho'=>7,'agosto'=>8,'setembro'=>9,'outubro'=>10,'novembro'=>11,'dezembro'=>12,
    'jan'=>1,'fev'=>2,'mar'=>3,'abr'=>4,'mai'=>5,'jun'=>6,'jul'=>7,'ago'=>8,'set'=>9,'out'=>10,'nov'=>11,'dez'=>12];

function dn_dir(): string {
    foreach ([dirname(__DIR__, 2) . '/degrau-noticias', __DIR__ . '/dados'] as $c) {
        if (is_dir($c) || @mkdir($c, 0700, true)) return $c;
    }
    return sys_get_temp_dir();
}

function dn_buscar(string $url): string {
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4,
            CURLOPT_CONNECTTIMEOUT => 6, CURLOPT_TIMEOUT => 15, CURLOPT_ENCODING => '',
            CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; DegrauNoticias/1.0; +https://degrau.eu/)',
            CURLOPT_HTTPHEADER => ['Accept-Language: pt-PT,pt;q=0.9']]);
        $r = curl_exec($c);
        $st = curl_getinfo($c, CURLINFO_HTTP_CODE);
        curl_close($c);
        if ($r === false || $st >= 400) throw new Exception("HTTP $st");
        return (string)$r;
    }
    $r = @file_get_contents($url, false, stream_context_create(['http' => ['timeout' => 15, 'header' => "User-Agent: Mozilla/5.0 (compatible; DegrauNoticias/1.0)\r\n"]]));
    if ($r === false) throw new Exception('sem resposta');
    return $r;
}

function dn_data(string $t): string {
    $t = mb_strtolower($t, 'UTF-8');
    if (preg_match('~\b(20\d\d)-(\d\d)-(\d\d)~', $t, $m)) return "$m[1]-$m[2]-$m[3]";
    if (preg_match('~\b(\d{1,2})[./-](\d{1,2})[./-](20\d\d)\b~', $t, $m) && $m[2] >= 1 && $m[2] <= 12 && $m[1] >= 1 && $m[1] <= 31)
        return sprintf('%04d-%02d-%02d', $m[3], $m[2], $m[1]);
    if (preg_match('~\b(\d{1,2})\s+(?:de\s+)?([a-zç]{3,9})\.?\s+(?:de\s+)?(20\d\d)\b~u', $t, $m) && isset(DN_MESES[$m[2]]))
        return sprintf('%04d-%02d-%02d', $m[3], DN_MESES[$m[2]], $m[1]);
    return '';
}

function dn_abs(string $href, string $base): string {
    if (preg_match('~^https?://~i', $href)) return $href;
    $p = parse_url($base);
    $raiz = $p['scheme'] . '://' . $p['host'] . (isset($p['port']) ? ':' . $p['port'] : '');
    if (str_starts_with($href, '//')) return $p['scheme'] . ':' . $href;
    if (str_starts_with($href, '/')) return $raiz . $href;
    $dir = preg_replace('~/[^/]*$~', '/', $p['path'] ?? '/');
    return $raiz . $dir . $href;
}

function dn_dominio(string $u): string { // ulisboa.pt para www.ulisboa.pt, letras.ulisboa.pt…
    $h = strtolower(parse_url($u, PHP_URL_HOST) ?? '');
    $p = explode('.', $h);
    $n = (count($p) >= 3 && in_array($p[count($p) - 2], ['gov', 'com', 'org', 'edu'], true)) ? 3 : 2;
    return implode('.', array_slice($p, -$n));
}

function dn_feed(string $xml, string $nome, string $tipo): array {
    $x = @simplexml_load_string($xml);
    if (!$x) return [];
    $its = [];
    foreach (array_merge($x->xpath('//item') ?: [], $x->xpath('//*[local-name()="entry"]') ?: []) as $it) {
        $t = trim((string)$it->title);
        $u = trim((string)$it->link) ?: (string)($it->link['href'] ?? '');
        $d = (string)($it->pubDate ?: ($it->published ?: $it->updated));
        $d = $d ? (strtotime($d) ? date('Y-m-d', strtotime($d)) : dn_data($d)) : '';
        if ($t && $u) $its[] = ['titulo' => html_entity_decode($t, ENT_QUOTES, 'UTF-8'), 'url' => $u, 'data' => $d, 'fonte' => $nome, 'tipo' => $tipo];
        if (count($its) >= DN_POR_FONTE) break;
    }
    return $its;
}

function dn_da_fonte(string $nome, string $url, string $tipo): array {
    $html = dn_buscar($url);
    if (!preg_match('~charset=["\']?utf-8~i', substr($html, 0, 3000)) && !mb_check_encoding($html, 'UTF-8')) $html = mb_convert_encoding($html, 'UTF-8', 'ISO-8859-1');
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="UTF-8">' . $html);
    libxml_clear_errors();
    $xp = new DOMXPath($doc);
    foreach ($xp->query('//link[@rel="alternate"][contains(@type,"rss+xml") or contains(@type,"atom+xml")]/@href') as $h) {
        try { $its = dn_feed(dn_buscar(dn_abs($h->value, $url)), $nome, $tipo); if ($its) return [$its, 'feed']; } catch (Throwable $e) {}
        break;
    }
    $dom = dn_dominio($url);
    $vistos = []; $its = [];
    foreach ($xp->query('//a[@href]') as $a) {
        $u = strtok(dn_abs(trim($a->getAttribute('href')), $url), '#');
        $t = trim(preg_replace('~\s+~u', ' ', $a->textContent));
        if (dn_dominio($u) !== $dom || rtrim($u, '/') === rtrim($url, '/') || isset($vistos[$u])) continue;
        if (!preg_match(DN_PALAVRAS, parse_url($u, PHP_URL_PATH) . '?' . parse_url($u, PHP_URL_QUERY))) continue;
        if (preg_match('~[?&](page|pagina)=~', $u) || preg_match('~/(noticias|news|destaques|agenda)/?$~i', $u)) continue;
        $len = mb_strlen($t, 'UTF-8');
        if ($len < 30 || $len > 220 || preg_match('~^(ver|ler|saber) mais|todas as not~iu', $t)) continue;
        // a data costuma estar no bloco à volta da ligação
        $d = ''; $n = $a;
        for ($k = 0; $k < 4 && $n && !$d; $k++) {
            foreach ($xp->query('.//time/@datetime', $n) as $tm) { $d = dn_data($tm->value); if ($d) break; }
            if (!$d) { $tx = ''; foreach ($xp->query('.//text()', $n) as $tn) { $tx .= ' ' . $tn->nodeValue; if (strlen($tx) > 800) break; } $d = dn_data($tx); }
            $n = $n->parentNode;
            if ($n instanceof DOMDocument) break;
        }
        $vistos[$u] = 1;
        $its[] = ['titulo' => $t, 'url' => $u, 'data' => $d, 'fonte' => $nome, 'tipo' => $tipo];
        if (count($its) >= DN_POR_FONTE) break;
    }
    return [$its, 'página'];
}

function dn_ler(): array {
    $f = dn_dir() . '/noticias.json';
    return is_file($f) ? (json_decode((string)file_get_contents($f), true) ?: []) : [];
}

function dn_recolher(bool $forcar = false): array {
    date_default_timezone_set('Europe/Lisbon');
    $D = dn_ler();
    if (!$forcar && isset($D['quando']) && strtotime($D['quando']) > time() - 20 * 3600) return ['ok' => true, 'saltado' => 'já recolhido hoje'];
    @set_time_limit(600);
    $hoje = date('Y-m-d');
    $por = [];
    foreach ($D['noticias'] ?? [] as $n) $por[$n['url']] = $n;
    $resumo = [];
    foreach (DN_FONTES as [$nome, $url, $tipo]) {
        try {
            [$its, $como] = dn_da_fonte($nome, $url, $tipo);
            $novas = 0;
            foreach ($its as $n) {
                if ($n['data'] && $n['data'] > $hoje) $n['data'] = '';
                if (isset($por[$n['url']])) { $por[$n['url']]['titulo'] = $n['titulo']; if ($n['data']) $por[$n['url']]['data'] = $n['data']; }
                else { $n['visto'] = $hoje; $por[$n['url']] = $n; $novas++; }
            }
            $resumo[$nome] = count($its) . " ($como), $novas novas";
        } catch (Throwable $e) {
            $resumo[$nome] = 'falhou: ' . $e->getMessage();
        }
    }
    $lim = date('Y-m-d', time() - DN_DIAS * 86400);
    $lista = array_values(array_filter($por, fn($n) => ($n['data'] ?: $n['visto']) >= $lim));
    usort($lista, fn($a, $b) => strcmp(($b['data'] ?: $b['visto']) . $b['visto'], ($a['data'] ?: $a['visto']) . $a['visto']));
    $D = ['quando' => date('c'), 'noticias' => array_slice($lista, 0, DN_MAX), 'fontes' => $resumo];
    $f = dn_dir() . '/noticias.json';
    file_put_contents("$f.tmp", json_encode($D, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    rename("$f.tmp", $f);
    return ['ok' => true, 'noticias' => count($D['noticias']), 'fontes' => $resumo];
}

// Pedido direto: linha de comandos recolhe; pela web devolve o que está guardado.
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === realpath(__FILE__)) {
    if (PHP_SAPI === 'cli') {
        echo json_encode(dn_recolher(in_array('--forcar', $argv ?? [], true)), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), "\n";
    } else {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: public, max-age=3600');
        $D = dn_ler();
        echo json_encode(['quando' => $D['quando'] ?? null, 'noticias' => $D['noticias'] ?? []], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
}
