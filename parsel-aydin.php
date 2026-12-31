<?php
// Aydın Büyükşehir açık harita servisi (Maks_Parsel). Servis köşe koordinatı vermez, çizimi SVG olarak verir;
// koordinatlar parselin kapsamı ile bu SVG'den çıkarılır. Tapu alanı yoktur (alan 0 döner, sayfa çizimden hesaplar).
// parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null.

function aydinAl(string $yol, array $par): ?string {
    static $c = null, $bitis = null;
    $c ??= curl_init(); // aynı bağlantı yeniden kullanılır, art arda istekler hızlanır
    $bitis ??= microtime(true) + 20; // çok seçenekli parselde 11 istek gider; hepsi birden en çok 20 sn
    curl_setopt_array($c, [CURLOPT_URL => 'https://cbs.aydin.bel.tr/server/rest/services/Maks_Parsel/MapServer' . $yol . '?' . http_build_query($par),
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_USERAGENT => 'Mozilla/5.0']);
    for ($i = 0; $i < 2 && ($kalan = $bitis - microtime(true)) > 0; $i++) {
        curl_setopt($c, CURLOPT_TIMEOUT_MS, (int)min(6000, $kalan * 1000 + 1));
        $y = curl_exec($c);
        if (is_string($y) && curl_getinfo($c, CURLINFO_HTTP_CODE) === 200) return $y;
    }
    return null;
}

function aydinSor(array $par): ?array {
    $v = json_decode((string)aydinAl('/0/query', $par + ['returnGeometry' => 'false', 'f' => 'json']), true);
    return is_array($v) && !isset($v['error']) ? $v : null;
}

// SVG'deki ilk yol parselin kendisidir (sonrakiler etiket). Kapsam ve çıktı Web Mercator, sonuç enlem/boylam.
function svgGeometri(string $svg, array $k, int $px): ?array {
    if (!preg_match('/matrix\(([^)]+)\)[^>]*>\s*<path d="([^"]+)"/', $svg, $e)) return null;
    $m = array_map('floatval', preg_split('/[\s,]+/', trim($e[1])));
    if (count($m) !== 6) return null;
    $olcek = ($k[2] - $k[0]) / $px;
    $halkalar = [];
    foreach (array_slice(explode('M', $e[2]), 1) as $h) {
        preg_match_all('/-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/', $h, $s);
        $r = [];
        foreach (array_chunk(array_map('floatval', $s[0]), 2) as $n) {
            if (count($n) < 2) break;
            $x = $k[0] + ($m[0] * $n[0] + $m[4]) * $olcek;
            $y = $k[3] - ($m[3] * $n[1] + $m[5]) * $olcek;
            $r[] = [round(rad2deg($x / 6378137), 8), round(rad2deg(2 * atan(exp($y / 6378137)) - M_PI / 2), 8)];
        }
        if (count($r) < 3) continue;
        if ($r[0] !== end($r)) $r[] = $r[0];
        $halkalar[] = $r;
    }
    if (!$halkalar) return null;
    // dış sınır ile delik ters yönde çizilir; en büyük halkanın yönü dış sınırdır
    $yon = function (array $r): float {
        $a = 0;
        for ($i = 1; $i < count($r); $i++) $a += ($r[$i - 1][0] - $r[0][0]) * ($r[$i][1] - $r[0][1]) - ($r[$i][0] - $r[0][0]) * ($r[$i - 1][1] - $r[0][1]);
        return $a;
    };
    $icinde = function (array $p, array $r): bool {
        $i = false;
        for ($a = 1; $a < count($r); $a++) {
            [$x1, $y1] = $r[$a - 1]; [$x2, $y2] = $r[$a];
            if (($y1 > $p[1]) !== ($y2 > $p[1]) && $p[0] < ($x2 - $x1) * ($p[1] - $y1) / ($y2 - $y1) + $x1) $i = !$i;
        }
        return $i;
    };
    usort($halkalar, fn($a, $b) => abs($yon($b)) <=> abs($yon($a)));
    $dis = $yon($halkalar[0]) > 0;
    $parcalar = [];
    foreach ($halkalar as $r) if (($yon($r) > 0) === $dis) $parcalar[] = [$r];
    foreach ($halkalar as $r) {
        if (($yon($r) > 0) === $dis) continue;
        // deliğin bir köşesi dış sınıra değebilir; köşelerin çoğuna bakılır (son köşe ilkinin aynısı)
        foreach ($parcalar as &$p) if (count(array_filter(array_slice($r, 1), fn($n) => $icinde($n, $p[0]))) * 2 >= count($r) - 1) { $p[] = $r; break; }
        unset($p);
    }
    return count($parcalar) === 1 ? ['type' => 'Polygon', 'coordinates' => $parcalar[0]] : ['type' => 'MultiPolygon', 'coordinates' => $parcalar];
}

function aydinCizim(int $oid): ?array {
    $e = aydinSor(['objectIds' => $oid, 'returnExtentOnly' => 'true', 'outSR' => 3857])['extent'] ?? null;
    if (!is_array($e)) return null;
    if (!is_numeric($e['xmin'] ?? null)) return []; // çizimi olmayan kayıt
    [$cx, $cy] = [($e['xmin'] + $e['xmax']) / 2, ($e['ymin'] + $e['ymax']) / 2];
    $y = max($e['xmax'] - $e['xmin'], $e['ymax'] - $e['ymin']) * .55 + 1;
    $px = (int)min(4096, max(1000, ceil($y * 2 / 4))); // katman 1/24.000'den uzakta çizilmez: piksel en çok 4 m
    $k = [$cx - $y, $cy - $y, $cx + $y, $cy + $y];
    $svg = aydinAl('/export', ['bbox' => implode(',', $k), 'bboxSR' => 3857, 'imageSR' => 3857, 'size' => "$px,$px", 'dpi' => 96, 'format' => 'svg',
        'layers' => 'show:0', 'layerDefs' => '{"0":"objectid=' . $oid . '"}', 'f' => 'image']);
    return $svg === null ? null : svgGeometri($svg, $k, $px);
}

// $ilce ve $mah parsel.php'de harf/rakam/boşluk/-./() dışına kapatılmış adlardır (tırnak giremez)
function aydin(string $t, string $ilce, string $mah, ?int $ada, ?int $parsel): ?array {
    if ($t === 'ilce') {
        $v = aydinSor(['where' => '1=1', 'outFields' => 'ilce_ad', 'returnDistinctValues' => 'true']);
        return $v ? array_map(fn($f) => ['ad' => $f['attributes']['ilce_ad'], 'id' => $f['attributes']['ilce_ad']], $v['features'] ?? []) : null;
    }
    if ($t === 'mahalle') {
        // parsellerin %9'unda tapu mahallesi boş; onlar bugünkü mahalle adıyla bulunur, listede ikisi de durur
        $v = aydinSor(['where' => "ilce_ad='$ilce'", 'outFields' => 'tapu_mahalle,maks_mahalle', 'returnDistinctValues' => 'true']);
        if (!$v) return null;
        $ad = [];
        foreach ($v['features'] ?? [] as $f) foreach ($f['attributes'] as $a) if ($a) $ad[$a] = ['ad' => $a, 'id' => $a];
        return array_values($ad);
    }
    $v = aydinSor(['where' => "ilce_ad='$ilce' AND (tapu_mahalle='$mah' OR maks_mahalle='$mah') AND adano='$ada' AND parselno='$parsel'",
        'outFields' => 'objectid,tapu_mahalle,maks_mahalle,tapucinsac']);
    if (!$v) return null;
    $bulunan = array_column($v['features'] ?? [], 'attributes');
    // önce tapu mahallesi tutanlar, sonra tapu mahallesi boş olanlar, en son yalnız bugünkü mahallesi tutanlar
    foreach ([fn($a) => $a['tapu_mahalle'] === $mah, fn($a) => !$a['tapu_mahalle'], fn($a) => true] as $sec) {
        if ($s = array_values(array_filter($bulunan, $sec))) { $bulunan = $s; break; }
    }
    $sonuc = []; $gorulen = [];
    foreach (array_slice($bulunan, 0, 5) as $a) { // shortcut: aynı numarada en çok 5 parsel gösterilir, veride daha çoğu görülürse artırılır
        $g = aydinCizim((int)$a['objectid']);
        if ($g === null) return null;
        if (!$g || in_array($g, $gorulen, true)) continue; // kaynakta iki kez yazılmış aynı parsel
        $gorulen[] = $g;
        $sonuc[] = ['geometri' => $g, 'alan' => 0, 'nitelik' => $a['tapucinsac'] ?? '',
            'yer' => implode(', ', array_unique(array_filter([$a['tapu_mahalle'], $a['maks_mahalle']]))),
            'ozet' => "AYDIN $ilce " . ($a['tapu_mahalle'] ?: $a['maks_mahalle']) . " $ada/$parsel"];
    }
    return count($sonuc) > 1 ? ['secenek' => $sonuc] : ($sonuc[0] ?? []);
}
