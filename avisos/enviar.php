<?php
// Corre uma vez por dia (cron do Hostinger: domains/degrau.eu/public_html/avisos/enviar.php). No início do mês envia o resumo do mês; a partir do dia 15 avisa
// dos prazos que fecham nesse mês. Cada pessoa recebe cada um no máximo uma vez por mês, por isso correr de novo não repete.
require __DIR__ . '/comum.php';
header('Content-Type: application/json; charset=utf-8');
// Pode correr pelo cron do Hostinger (linha de comandos, sem chave) ou por endereço com ?k=chave.
if (PHP_SAPI !== 'cli' && !hash_equals(AV_CHAVE, (string)($_GET['k'] ?? ''))) { http_response_code(403); exit('{"ok":false}'); }
date_default_timezone_set('Europe/Lisbon');
$P = av_prazos(); $m = (int)date('n'); $dia = (int)date('j'); $mes = date('Y-m');
$seg = $m % 12 + 1; $ant = ($m + 10) % 12 + 1; $nm = AV_MESES[$m - 1];
$em = fn($p, $x) => in_array($x, $p['meses'] ?? [], true);
function abre_em(array $p, int $m): string { for ($k = 1; $k < 12; $k++) { $x = ($m - 1 + $k) % 12 + 1; if (in_array($x, $p['meses'] ?? [], true)) return AV_MESES[$x - 1]; } return ''; }
function linhas(array $it): string { return implode("\n\n", $it); }
$enviados = 0; $falhas = 0; $limpos = 0;
$s = av_ler('subscritores');
foreach ($s as $k => $r) {
    // pedidos nunca confirmados apagam-se ao fim de 7 dias
    if (!$r['confirmado']) { if (strtotime($r['criado']) < time() - 7 * 86400) $limpos++; continue; }
    if ($enviados >= AV_MAX_POR_DIA) break;
    $sair = AV_SITE . '/avisos/sair.php?t=' . $r['sair'];
    $tipo = null; $it = [];
    if (($r['resumo'] ?? '') !== $mes) {
        $tipo = 'resumo';
        foreach ($r['prazos'] ?? [] as $id) { $p = $P[$id] ?? null; if (!$p) continue;
            $lig = "\n   " . (isset($p['fonte']) ? $p['fonte'][0] : AV_SITE . '/prazos/#' . $id);
            if ($em($p, $m)) $it[] = '• ' . $p['titulo'] . ': ' . (!$em($p, $ant) ? "abre em $nm." : (!$em($p, $seg) ? "último mês, fecha em $nm." : 'está aberto este mês.')) . $lig;
            elseif (in_array($m, $p['preparar'] ?? [], true)) $it[] = '• ' . $p['titulo'] . ': prepara já, abre em ' . abre_em($p, $m) . '.' . $lig;
        }
        $assunto = "Os teus prazos em $nm"; $intro = "Olá!\n\nEm $nm, isto é o que se passa com os prazos que escolheste:";
    } elseif ($dia >= 15 && ($r['fecha'] ?? '') !== $mes) {
        $tipo = 'fecha';
        foreach ($r['prazos'] ?? [] as $id) { $p = $P[$id] ?? null; if ($p && $em($p, $m) && !$em($p, $seg))
            $it[] = '• ' . $p['titulo'] . "\n   " . (isset($p['fonte']) ? $p['fonte'][0] : AV_SITE . '/prazos/#' . $id); }
        $assunto = 'Fecha este mês: não deixes passar'; $intro = "Olá!\n\nEstes prazos que escolheste costumam fechar no fim de $nm:";
    }
    if (!$tipo) continue;
    $ok = !$it || av_email($r['email'], $assunto, "$intro\n\n" . linhas($it) . "\n\nAs datas exatas mudam todos os anos. Confirma sempre na página oficial.\nO teu quadro: " . AV_SITE . "/prazos/quadro/", $sair);
    if ($it) $ok ? $enviados++ : $falhas++;
    if ($ok) av_mexer('subscritores', function ($d) use ($k, $tipo, $mes) { if (isset($d[$k])) $d[$k][$tipo] = $mes; return [$d, null]; });
}
// 24/11 (lote 4): avisos de turmas novas, no máximo um por semana (só quando há turmas que a pessoa ainda não viu)
$T = av_turmas(); $sem = date('o-\\WW'); $tsem = 0;
if ($T['t']) foreach (av_ler('subscritores') as $k => $r) {
    if (empty($r['confirmado']) || (empty($r['turmas']) && empty($r['seg'])) || ($r['tsem'] ?? '') === $sem) continue;
    if ($enviados >= AV_MAX_POR_DIA) break;
    $ids = av_t_ids($r, $T); $novas = array_values(array_diff($ids, $r['tvistos'] ?? []));
    $ok = true;
    if ($novas) {
        $it = [];
        foreach (array_slice($novas, 0, 15) as $id) { $t = $T['t'][$id];
            $it[] = '• ' . $t[0] . "\n   " . implode(' · ', array_filter([$t[6], $t[4], $t[3] ? 'início ' . $t[3] : ''])) . "\n   " . AV_SITE . "/oferta/$id/"; }
        $mais = count($novas) > 15 ? "\n\n…e mais " . (count($novas) - 15) . '. Vê todas em ' . AV_SITE . '/formacao/' : '';
        $n = count($novas);
        $ok = av_email($r['email'], $n === 1 ? 'Há uma turma nova para ti' : "Há $n turmas novas para ti",
            "Olá!\n\nO IEFP publicou " . ($n === 1 ? 'uma turma nova' : "$n turmas novas") . " que correspondem ao que escolheste:\n\n" . implode("\n\n", $it) . $mais
            . "\n\nNão te inscreves diretamente: candidatas-te no portal do IEFP ou no teu centro de emprego, e o IEFP vê se cumpres as condições de cada turma.",
            AV_SITE . '/avisos/sair.php?t=' . $r['sair']);
        if ($ok) { $enviados++; $tsem++; } else $falhas++;
    }
    if ($ok) av_mexer('subscritores', function ($d) use ($k, $sem, $ids) { if (isset($d[$k])) { $d[$k]['tsem'] = $sem; $d[$k]['tvistos'] = $ids; } return [$d, null]; });
}
if ($limpos) av_mexer('subscritores', function ($d) { foreach ($d as $k => $r) if (!$r['confirmado'] && strtotime($r['criado']) < time() - 7 * 86400) unset($d[$k]); return [$d, null]; });
$d = av_ler('subscritores');
echo json_encode(['ok' => true, 'dia' => date('Y-m-d'), 'inscritos' => count(array_filter($d, fn($r) => $r['confirmado'])), 'por_confirmar' => count($d) - count(array_filter($d, fn($r) => $r['confirmado'])), 'enviados' => $enviados, 'turmas' => $tsem, 'falhas' => $falhas, 'apagados' => $limpos]);

// Notícias de educação para /novidades/ (no máximo uma recolha por dia; uma falha aqui não afeta os avisos).
if (is_file(dirname(__DIR__) . '/novidades/noticias.php')) { try { require_once dirname(__DIR__) . '/novidades/noticias.php'; dn_recolher(); } catch (Throwable $e) {} }

// 5 Dez 2026: 1.º email aos Centros Qualifica, 100 por dia útil a partir de 7 Dez (contactos.php; uma falha aqui não afeta o resto).
if (is_file(__DIR__ . '/contactos.php')) { try { require_once __DIR__ . '/contactos.php'; cq_correr(); } catch (Throwable $e) {} }
