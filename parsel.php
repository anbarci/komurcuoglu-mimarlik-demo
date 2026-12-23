<?php
// Parsel sorgusu ara katmanı: Denizli Büyükşehir açık harita servisi (TKGM kaynaklı), dosya önbellekli.
// Not: TKGM megsiswebapi Aralık 2026'da girişsiz kapandı; bu servis yalnız Denizli'yi kapsar.
header('Content-Type: application/json; charset=utf-8');

$t = $_GET['t'] ?? '';
$sayi = fn($k) => ctype_digit((string)($_GET[$k] ?? '')) ? (int)$_GET[$k] : null;
// Yerel veri dosyası varsa (yalnız geliştirici makinesinde; .yerel git'e ve sunucuya gitmez) internetsiz çalış
$YEREL = __DIR__ . '/.yerel/parsel.sqlite';
if (is_file($YEREL)) {
    $pdo = new PDO('sqlite:' . $YEREL);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $don = fn($v) => exit(json_encode($v, JSON_UNESCAPED_UNICODE));
    if ($t === 'il') $don([['ad' => 'Denizli', 'id' => 42]]);
    if ($t === 'ilce') {
        $r = $pdo->query('SELECT DISTINCT ilce_id, ilce FROM parsel ORDER BY ilce')->fetchAll(PDO::FETCH_NUM);
        $don(array_map(fn($x) => ['ad' => $x[1], 'id' => (int)$x[0]], $r));
    }
    if ($t === 'mahalle') {
        $id = $sayi('id'); if (!$id) { http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}'); }
        $st = $pdo->prepare('SELECT DISTINCT mahalle_id, mahalle FROM parsel WHERE ilce_id = ? ORDER BY mahalle');
        $st->execute([$id]);
        $don(array_map(fn($x) => ['ad' => $x[1], 'id' => (int)$x[0]], $st->fetchAll(PDO::FETCH_NUM)));
    }
    if ($t === 'parsel') {
        [$m, $a, $p] = [$sayi('m'), $sayi('a'), $sayi('p')];
        if (!($m && $a !== null && $p !== null)) { http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}'); }
        $st = $pdo->prepare('SELECT geom, tapualan, nitelik, ilce, mahalle FROM parsel WHERE mahalle_id = ? AND adano = ? AND parselno = ? LIMIT 1');
        $st->execute([$m, (string)$a, (string)$p]);
        $row = $st->fetch(PDO::FETCH_ASSOC);
        if (!$row) { http_response_code(404); exit('{"hata":"Bu ada/parsel bulunamadı"}'); }
        $don(['geometri' => json_decode($row['geom']), 'alan' => (float)$row['tapualan'],
            'nitelik' => $row['nitelik'], 'mevkii' => '', 'ozet' => trim($row['ilce'] . ' ' . $row['mahalle']) . " $a/$p"]);
    }
    http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}');
}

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

// Belediye servisi arada bir isteği geri çeviriyor, ikinci istek geçiyor. ArcGIS 200 içinde {"error":...} de dönebilir
$bitis = microtime(true) + 12; // servis çökükse sunucunun az sayıdaki PHP işçisi uzun süre dolu kalmasın
for ($n = 0; $n < 3 && ($kalan = $bitis - microtime(true)) > 1; $n++) {
    if ($n) usleep(400000);
    $c = curl_init($url);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT_MS => (int)(min(7, $kalan) * 1000), CURLOPT_USERAGENT => 'Mozilla/5.0']);
    $govde = curl_exec($c);
    $veri = curl_getinfo($c, CURLINFO_HTTP_CODE) === 200 ? json_decode((string)$govde, true) : null;
    if (is_array($veri) && !isset($veri['error'])) break;
    $veri = null;
}
if (!$veri) {
    if (is_file($dosya)) { readfile($dosya); exit; } // süresi geçmiş yanıt, hiç yanıttan iyidir
    http_response_code(502); exit('{"hata":"Harita servisine ulaşılamadı, biraz sonra tekrar deneyin."}');
}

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
if ($cikti) file_put_contents($dosya, $json, LOCK_EX); // boş liste saklanmaz
echo $json;
