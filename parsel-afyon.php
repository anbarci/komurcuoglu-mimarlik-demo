<?php
// Afyonkarahisar İl Özel İdaresi açık harita servisi (Tkgm Parseller, ilin tamamı). İlçe ve köy adla sorulur.
// parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null. Parsellerin binde 4'ünde ilçe/köy boş, onlar bulunamaz.

function afyonSor(array $par, string $bicim = 'json'): ?array {
    $c = curl_init('https://cbs.afyonozelidare.gov.tr/server/rest/services/APPLICATION/PARSELSORGU/MapServer/1/query?' . http_build_query($par + ['f' => $bicim]));
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 6, CURLOPT_USERAGENT => 'Mozilla/5.0']);
    for ($i = 0; $i < 2; $i++) {
        $y = curl_exec($c);
        $v = is_string($y) && curl_getinfo($c, CURLINFO_HTTP_CODE) === 200 ? json_decode($y, true) : null;
        if (is_array($v) && !isset($v['error'])) return $v;
    }
    return null;
}

function afyonParsel(array $ozellikler, string $ilce, string $mah, int $ada, int $parsel): array {
    // aynı numarada eski ve yeni kayıt birlikte durabiliyor (Sorkun 364/1): yenisi üstte, ziyaretçi seçer
    usort($ozellikler, fn($a, $b) => ($b['properties']['sistemkayittarihi'] ?? 0) <=> ($a['properties']['sistemkayittarihi'] ?? 0));
    $sonuc = []; $gorulen = [];
    foreach ($ozellikler as $f) {
        $g = $f['geometry'] ?? null;
        if (!$g || in_array($g, $gorulen, true)) continue;
        $gorulen[] = $g;
        $sonuc[] = ['geometri' => $g, 'alan' => (float)($f['properties']['tapualan'] ?? 0), 'nitelik' => trim($f['properties']['tapucinsaciklama'] ?? ''),
            'yer' => $mah, 'ozet' => "AFYONKARAHİSAR $ilce $mah $ada/$parsel"];
    }
    return count($sonuc) > 1 ? ['secenek' => $sonuc] : ($sonuc[0] ?? []);
}

// $ilce ve $mah parsel.php'de harf/rakam/boşluk/-./() dışına kapatılmış adlardır (tırnak giremez)
function afyon(string $t, string $ilce, string $mah, ?int $ada, ?int $parsel): ?array {
    if ($t === 'parsel') {
        $v = afyonSor(['where' => "ilce_adi='$ilce' AND koy_adi='$mah' AND adano='$ada' AND parselno='$parsel'",
            'outFields' => 'tapualan,tapucinsaciklama,sistemkayittarihi', 'returnGeometry' => 'true'], 'geojson');
        return $v ? afyonParsel($v['features'] ?? [], $ilce, $mah, $ada, $parsel) : null;
    }
    $alan = $t === 'ilce' ? 'ilce_adi' : 'koy_adi';
    $v = afyonSor(['where' => $t === 'ilce' ? 'ilce_adi IS NOT NULL' : "ilce_adi='$ilce'", 'outFields' => $alan, 'returnDistinctValues' => 'true', 'returnGeometry' => 'false']);
    return $v ? array_map(fn($f) => ['ad' => $f['attributes'][$alan], 'id' => $f['attributes'][$alan]], $v['features'] ?? []) : null;
}
