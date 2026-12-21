<?php
// TKGM parsel sorgusu için ara katman: il/ilçe/mahalle listeleri ve parsel geometrisi, dosya önbellekli.
header('Content-Type: application/json; charset=utf-8');

$t = $_GET['t'] ?? '';
$sayi = fn($k) => ctype_digit((string)($_GET[$k] ?? '')) ? (int)$_GET[$k] : null;
$API = 'https://cbsapi.tkgm.gov.tr/megsiswebapi.v4/api'; // v3.1 Aralık 2026'da kapatıldı ("Uygulamayı güncelleyiniz")

switch ($t) {
    case 'il':      $url = 'https://parselsorgu.tkgm.gov.tr/app/modules/administrativeQuery/data/ilListe.json'; $sure = 30 * 86400; break;
    case 'ilce':    $id = $sayi('id'); $url = $id ? "$API/idariYapi/ilceListe/$id" : null; $sure = 30 * 86400; break;
    case 'mahalle': $id = $sayi('id'); $url = $id ? "$API/idariYapi/mahalleListe/$id" : null; $sure = 30 * 86400; break;
    case 'parsel':
        [$m, $a, $p] = [$sayi('m'), $sayi('a'), $sayi('p')];
        $url = ($m && $a !== null && $p !== null) ? "$API/parsel/$m/$a/$p" : null; $sure = 7 * 86400; break;
    default: $url = null;
}
if (!$url) { http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}'); }

$dizin = __DIR__ . '/.onbellek';
if (!is_dir($dizin)) mkdir($dizin, 0700);
$dosya = $dizin . '/' . sha1($url) . '.json';
if (is_file($dosya) && time() - filemtime($dosya) < $sure) { readfile($dosya); exit; }

$c = curl_init($url);
curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_USERAGENT => 'Mozilla/5.0',
    CURLOPT_HTTPHEADER => ['Referer: https://parselsorgu.tkgm.gov.tr/']]);
$govde = curl_exec($c);
$kod = curl_getinfo($c, CURLINFO_HTTP_CODE);

$veri = $govde ? json_decode($govde, true) : null;
if ($kod === 404) { http_response_code(404); exit('{"hata":"Bu ada/parsel bulunamadı"}'); }
if ($kod !== 200 || !$veri || strpos($govde, 'güncelleyiniz') !== false) { http_response_code(502); exit('{"hata":"Tapu Kadastro servisine ulaşılamadı"}'); }

if ($t === 'parsel') {
    $p = $veri['properties'] ?? [];
    $cikti = ['geometri' => $veri['geometry'] ?? null, 'alan' => (float)str_replace(['.', ','], ['', '.'], $p['alan'] ?? '0'),
        'nitelik' => $p['nitelik'] ?? '', 'mevkii' => $p['mevkii'] ?? '', 'ozet' => trim(($p['ilceAd'] ?? '') . ' ' . ($p['ozet'] ?? ''))];
} else {
    $cikti = array_map(fn($f) => ['ad' => $f['properties']['text'], 'id' => $f['properties']['id']], $veri['features'] ?? []);
}
$json = json_encode($cikti, JSON_UNESCAPED_UNICODE);
file_put_contents($dosya, $json);
echo $json;
