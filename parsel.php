<?php
// Parsel sorgusu ara katmanı: Denizli Büyükşehir açık harita servisi (TKGM kaynaklı), dosya önbellekli.
// Not: TKGM megsiswebapi Aralık 2026'da girişsiz kapandı; bu servis yalnız Denizli'yi kapsar. il=aydin, il=mugla ve il=burdur kendi dosyasına (parsel-<il>.php; demo adresinde Muğla için parsel-mugla-demo.php) gider; Afyon ve Manisa'yı tarayıcı doğrudan sorar (app-oto.js).
header('Content-Type: application/json; charset=utf-8');

$t = $_GET['t'] ?? '';
$dis = in_array($_GET['il'] ?? '', ['aydin', 'mugla', 'burdur'], true) ? $_GET['il'] : null; // Denizli dışı il
$disDosya = __DIR__ . "/parsel-$dis" . ($dis === 'mugla' && ($_SERVER['HTTP_HOST'] ?? '') === 'demo.dijitalvarolus.com' ? '-demo' : '') . '.php';
$sayi = fn($k) => ctype_digit((string)($_GET[$k] ?? '')) ? (int)$_GET[$k] : null;
// Yerel veri dosyası varsa (yalnız geliştirici makinesinde; .yerel git'e ve sunucuya gitmez) internetsiz çalış
$YEREL = __DIR__ . '/.yerel/parsel.sqlite';
if (!$dis && is_file($YEREL)) {
    $pdo = new PDO('sqlite:' . $YEREL);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $don = fn($v) => exit(json_encode($v, JSON_UNESCAPED_UNICODE));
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
            'nitelik' => $row['nitelik'], 'ozet' => trim($row['ilce'] . ' ' . $row['mahalle']) . " $a/$p"]);
    }
    http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}');
}

if ($dis) {
    $adi = fn($k) => is_string($_GET[$k] ?? null) && preg_match('/^[\p{L}\d .()\/-]{1,80}$/u', $_GET[$k]) ? $_GET[$k] : '';
    [$ilce, $mah, $ada, $parsel] = [$adi($t === 'mahalle' ? 'id' : 'i'), $adi('m'), $sayi('a'), $sayi('p')];
    $tamam = $t === 'ilce' || ($t === 'mahalle' && $ilce) || ($t === 'parsel' && $ilce && $mah && $ada !== null && $parsel !== null);
    $url = $tamam ? "$disDosya|$t|$ilce|$mah|$ada|$parsel|" . filemtime($disDosya) : null; // yalnız önbellek anahtarı; dosya değişince eski liste kullanılmaz
    $sure = ($t === 'parsel' ? 7 : 30) * 86400;
} else {
$ARC = 'https://cbsportal.denizli.bel.tr/server/rest/services/megsis/tkgm_parsel/MapServer';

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
}
if (!$url) { http_response_code(400); exit('{"hata":"Eksik ya da hatalı bilgi"}'); }

$dizin = __DIR__ . '/.onbellek';
if (!is_dir($dizin)) mkdir($dizin, 0700);
$dosya = $dizin . '/' . sha1($url) . '.json';
if (is_file($dosya) && time() - filemtime($dosya) < $sure) { readfile($dosya); exit; }

// Belediye servisinin işçilerinden biri bozuk (23 Aralık 2026 ölçümü: aynı anda giden 4 istekten biri düşüyor). Tek tek
// sorulunca hep aynı bozuk işçiye denk gelebiliyor; bu yüzden aynı anda 3 istek gider, ilk sağlam yanıt alınır.
function ilkSaglam(string $url, float $sure): ?array {
    $cm = curl_multi_init(); $acik = []; $veri = null; $bitis = microtime(true) + $sure;
    for ($i = 0; $i < 3; $i++) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT_MS => (int)($sure * 1000), CURLOPT_USERAGENT => 'Mozilla/5.0']);
        curl_multi_add_handle($cm, $c); $acik[] = $c;
    }
    do {
        curl_multi_exec($cm, $calisan);
        while (!$veri && $b = curl_multi_info_read($cm)) {
            $v = curl_getinfo($b['handle'], CURLINFO_HTTP_CODE) === 200 ? json_decode((string)curl_multi_getcontent($b['handle']), true) : null;
            if (is_array($v) && !isset($v['error'])) $veri = $v; // ArcGIS 200 içinde {"error":...} de dönebilir
        }
        if (!$veri && $calisan) curl_multi_select($cm, 0.2);
    } while (!$veri && $calisan && microtime(true) < $bitis);
    foreach ($acik as $c) curl_multi_remove_handle($cm, $c);
    curl_multi_close($cm);
    return $veri;
}
if (!$dis) {
$bitis = microtime(true) + 12; // servis çökükse sunucunun az sayıdaki PHP işçisi uzun süre dolu kalmasın
$veri = null;
for ($n = 0; !$veri && $n < 5 && ($kalan = $bitis - microtime(true)) > 1; $n++) {
    if ($n) usleep(250000);
    $veri = ilkSaglam($url, min(7, $kalan));
}
} else {
    require $disDosya;
    $veri = $dis($t, $ilce, $mah, $ada, $parsel);
}
if (!$veri && !($dis && $veri === [])) {
    if (is_file($dosya)) { readfile($dosya); exit; } // süresi geçmiş yanıt, hiç yanıttan iyidir
    http_response_code(503); exit('{"hata":"Harita servisine ulaşılamadı, biraz sonra tekrar deneyin."}'); // 502 olursa demo önündeki Cloudflare kendi sayfasını koyuyor, mesaj kayboluyor
}

if ($dis) {
    if (!$veri) { http_response_code(404); exit('{"hata":"Bu ada/parsel bulunamadı"}'); }
    $cikti = $veri;
} elseif ($t === 'parsel') {
    $f = $veri['features'][0] ?? null;
    if (!$f) { http_response_code(404); exit('{"hata":"Bu ada/parsel bulunamadı"}'); }
    $pr = $f['properties'] ?? [];
    $cikti = ['geometri' => $f['geometry'] ?? null, 'alan' => (float)($pr['tapualan'] ?? 0),
        'nitelik' => $pr['tapucinsaciklama'] ?? '',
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
// boş liste saklanmaz; önce geçici dosyaya yazılır ki aynı anda okuyan yarım yanıt almasın
if ($cikti && file_put_contents($gecici = $dosya . '.' . getmypid(), $json) !== false) rename($gecici, $dosya);
echo $json;
