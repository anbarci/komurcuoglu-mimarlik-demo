<?php
// Parsel sorgusu ara katmanı: Denizli Büyükşehir açık harita servisi (TKGM kaynaklı), dosya önbellekli.
// Not: TKGM megsiswebapi Aralık 2026'da girişsiz kapandı; bu servis yalnız Denizli'yi kapsar.
header('Content-Type: application/json; charset=utf-8');

$t = $_GET['t'] ?? '';
$sayi = fn($k) => ctype_digit((string)($_GET[$k] ?? '')) ? (int)$_GET[$k] : null;
$ARC = 'https://cbsportal.denizli.bel.tr/server/rest/services/megsis/tkgm_parsel/MapServer';

// Denizli-only il listesi; servise gitmeye gerek yok
if ($t === 'il') { exit(json_encode([['ad' => 'Denizli', 'id' => 42]], JSON_UNESCAPED_UNICODE)); }

$q = fn($katman, $par, $bicim = 'json') => "$ARC/$katman/query?" . http_build_query($par) . '&f=' . $bicim;
switch ($t) {
    case 'ilce':
        $url = $q(0, ['where' => '1=1', 'outFields' => 'ilce_objectid_tapu,ilcead', 'returnDistinctValues' => 'true',
            'returnGeometry' => 'false', 'orderByFields' => 'ilcead']);
        $sure = 30 * 86400; break;
    case 'mahalle':
        $id = $sayi('id');
        $url = $id ? $q(0, ['where' => "ilce_objectid_tapu=$id", 'outFields' => 'mahalle_tapukimlikno,tapumahallead',
            'returnDistinctValues' => 'true', 'returnGeometry' => 'false', 'orderByFields' => 'tapumahallead']) : null;
        $sure = 30 * 86400; break;
    case 'parsel':
        [$m, $a, $p] = [$sayi('m'), $sayi('a'), $sayi('p')];
        // m, a, p ctype_digit ile tam sayıya çevrildi; tırnak içine yalnız bu sayılar girer (enjeksiyon yok)
        $url = ($m && $a !== null && $p !== null)
            ? $q(0, ['where' => "mahalle_tapukimlikno=$m AND adano='$a' AND parselno='$p'",
                'outFields' => 'tapualan,tapucinsaciklama,tapumahallead,ilcead', 'outSR' => '4326', 'returnGeometry' => 'true'], 'geojson')
            : null;
        $sure = 7 * 86400; break;
    default: $url = null;
}
if (!$url) { http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}'); }

$dizin = __DIR__ . '/.onbellek';
if (!is_dir($dizin)) mkdir($dizin, 0700);
$dosya = $dizin . '/' . sha1($url) . '.json';
if (is_file($dosya) && time() - filemtime($dosya) < $sure) { readfile($dosya); exit; }

$c = curl_init($url);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 25, CURLOPT_USERAGENT => 'Mozilla/5.0']);
$govde = curl_exec($c);
$kod = curl_getinfo($c, CURLINFO_HTTP_CODE);
$veri = $govde ? json_decode($govde, true) : null;

// ArcGIS 200 içinde {"error":...} dönebilir
if ($kod !== 200 || !is_array($veri) || isset($veri['error'])) { http_response_code(502); exit('{"hata":"Harita servisine ulaşılamadı"}'); }

if ($t === 'parsel') {
    $f = $veri['features'][0] ?? null;
    if (!$f) { http_response_code(404); exit('{"hata":"Bu ada/parsel bulunamadı"}'); }
    $pr = $f['properties'] ?? [];
    $cikti = ['geometri' => $f['geometry'] ?? null, 'alan' => (float)($pr['tapualan'] ?? 0),
        'nitelik' => $pr['tapucinsaciklama'] ?? '', 'mevkii' => '',
        'ozet' => trim(($pr['ilcead'] ?? '') . ' ' . ($pr['tapumahallead'] ?? '')) . " $a/$p"];
} else {
    $al = $t === 'ilce' ? ['ilcead', 'ilce_objectid_tapu'] : ['tapumahallead', 'mahalle_tapukimlikno'];
    $cikti = [];
    foreach ($veri['features'] ?? [] as $f) {
        $ad = $f['attributes'][$al[0]] ?? null; $id = $f['attributes'][$al[1]] ?? null;
        if ($ad !== null && $id !== null) $cikti[] = ['ad' => $ad, 'id' => (int)$id];
    }
}
$json = json_encode($cikti, JSON_UNESCAPED_UNICODE);
file_put_contents($dosya, $json);
echo $json;
