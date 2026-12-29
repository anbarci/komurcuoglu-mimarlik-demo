<?php
// Muğla'nın 13 ilçesi: Büyükşehir'in herkese açık "İmar Durum Sorgulama" sayfasının (plan.mugla.bel.tr) parsel katmanı; TKGM kaynaklı, tapu alanı ve niteliğiyle.
// Yurt dışındaki demo sunucusuna yanıt vermiyor, orada parsel-mugla-demo.php kullanılır. parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null.

const MUGLA_ILCE = ['Bodrum', 'Dalaman', 'Datça', 'Fethiye', 'Kavaklıdere', 'Köyceğiz', 'Marmaris', 'Menteşe', 'Milas', 'Ortaca', 'Seydikemer', 'Ula', 'Yatağan'];
// katman adresi sayfanın ayarından (api/Gis/ConfigService/List, CityBlockParcelQuery_Parcels); sorgu durursa önce oraya bakılır
const MUGLA_PARSEL = 'https://plan.mugla.bel.tr/api/Gis/Proxy?https://ZTJkNjA4OTMtY2U4OC00Zjg4LTkzNWMtMjE0ZjhiMjFlZGIy.gissrv.org/query?';

function muglaSor(array $par): ?array {
    $c = curl_init(MUGLA_PARSEL . http_build_query($par, '', '&', PHP_QUERY_RFC3986));
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 6, CURLOPT_USERAGENT => 'Mozilla/5.0']);
    for ($i = 0; $i < 3; $i++) { // servisin dört sunucusundan biri hep hata veriyor (29 Aralık 2026), yeniden sorulunca sıradaki yanıtlıyor
        $v = json_decode((string)curl_exec($c), true);
        if (isset($v['features'])) return $v['features'];
    }
    return null;
}

// İstanbul sunucusunda mbstring yok
function muglaBuyuk(?string $x): string {
    return strtoupper(strtr(trim((string)$x), ['i' => 'İ', 'ı' => 'I', 'ç' => 'Ç', 'ğ' => 'Ğ', 'ö' => 'Ö', 'ş' => 'Ş', 'ü' => 'Ü', 'â' => 'Â', 'î' => 'Î', 'û' => 'Û']));
}

// liste: bugünkü mahalle adları ve tapuda yazan eski adlar (29 Aralık 2026'da 27.000 parselde ikisi farklı, "Y.Esenköy" gibi 4.500'ünün adı yalnız tapuda)
function muglaMahalle(array $v): array {
    $ad = [];
    foreach (['mahallead', 'tapu_mah_adi'] as $k) foreach (array_column($v, 'attributes') as $a) {
        $x = trim((string)$a[$k]);
        if ($x !== '') $ad += [muglaBuyuk($x) => ['ad' => $x, 'id' => $x]];
    }
    return array_values($ad);
}

// aynı numarada tapu mahallesi tutan parsel önce gelir; yoksa bugünkü mahallesi tutanlar
function muglaSec(array $v, string $mah, string $no): array {
    $tapu = array_filter($v, fn($f) => muglaBuyuk($f['properties']['tapu_mah_adi'] ?? '') === muglaBuyuk($mah));
    $sonuc = $gorulen = [];
    foreach ($tapu ?: $v as $f) {
        if (empty($f['geometry']) || in_array($f['geometry'], $gorulen, true)) continue; // aynı parsel iki kez yazılmış olabiliyor
        $gorulen[] = $f['geometry'];
        $o = $f['properties'];
        $sonuc[] = ['geometri' => $f['geometry'], 'alan' => (float)($o['tapuyuzolcumu'] ?? 0), 'nitelik' => trim((string)($o['tapucinsaciklama'] ?? '')),
            'yer' => $o['mahallead'], 'ozet' => "MUĞLA {$o['ilcead']} $mah $no"];
    }
    return count($sonuc) > 1 ? ['secenek' => $sonuc] : ($sonuc[0] ?? []);
}

// N'…': N olmadan servis ş, ğ, ı, İ harfli adı hata vermeden "yok" sayıyor; tapu adı büyük harfli ve "Kısırlar" ile "KISIRLAR" ona göre ayrı. $mah parsel.php'de harf/rakam/boşluk/-./() dışına kapatılmış addır (tırnak giremez)
function mugla(string $t, string $ilce, string $mah, ?int $ada, ?int $parsel): ?array {
    if ($t === 'ilce') return array_map(fn($x) => ['ad' => $x, 'id' => $x], MUGLA_ILCE);
    if (!in_array($ilce, MUGLA_ILCE, true)) return [];
    if ($t === 'mahalle') {
        $v = muglaSor(['f' => 'json', 'where' => "ilcead=N'$ilce'", 'outFields' => 'mahallead,tapu_mah_adi', 'returnDistinctValues' => 'true', 'returnGeometry' => 'false']);
        return $v === null ? null : muglaMahalle($v);
    }
    $v = muglaSor(['f' => 'geojson', 'where' => "ilcead=N'$ilce' AND (mahallead=N'$mah' OR tapu_mah_adi IN (N'$mah', N'" . muglaBuyuk($mah) . "')) AND ada='$ada' AND parsel='$parsel'",
        'outFields' => 'ilcead,mahallead,tapu_mah_adi,tapuyuzolcumu,tapucinsaciklama', 'outSR' => 4326]);
    return $v === null ? null : muglaSec($v, $mah, "$ada/$parsel");
}
