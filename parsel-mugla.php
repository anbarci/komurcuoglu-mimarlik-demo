<?php
// Muğla: Bodrum, Milas ve Seydikemer belediyelerinin herkese açık kent rehberi (Netcad KEOS, /keos/), Datça ve Menteşe'ninki Belsis (belsis()). Diğer ilçelerin açık kaynağı yok.
// Tapu niteliği (arsa, yol, mezarlık) gelmez. parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null.

// adres, dilim orta boylamı, tapu mahalleleri, Belsis'te ilçenin kutusu (29 Aralık 2026'da rehberden derlendi; kaynakta bunların dışında ad yok)
const MUGLA = [
    'DATÇA' => ['ims.datca.bel.tr:4443', 27, ['CUMALI', 'DATÇA', 'EMECİK', 'HIZIRŞAH', 'KARAKÖY', 'KIZLAN', 'MESUDİYE', 'REŞADİYE', 'SINDI', 'YAKA', 'YAZI', 'İSKELE'], '532470,4058062,590441,4075761'],
    'BODRUM' => ['keos.bodrum.bel.tr', 27, ['AKYARLAR', 'AKÇAALAN', 'BAHÇELİEVLER', 'BAHÇEYAKA', 'BİTEZ', 'CEVAT ŞAKİR', 'CUMHURİYET', 'DAĞBELEN', 'DEREKÖY', 'DİRMİL', 'ESKİÇEŞME', 'FARİLYA', 'GERİŞ', 'GÖKPINAR', 'GÖLBAŞI', 'GÖLKÖY', 'GÜMBET', 'GÜMÜŞLÜK', 'GÜNDOĞAN', 'GÜRECE', 'GÜVERCİNLİK', 'KARABAĞ', 'KARAOVA', 'KEMER', 'KIZILAĞAÇ', 'KONACIK', 'KOYUNBABA', 'KUMBAHÇE', 'KUMKÖY', 'KÜÇÜK TAVŞAN ADASI (TÜRKBÜKÜ)', 'KÜÇÜKBÜK', 'MAZIKÖY', 'MUMCULAR', 'MÜSKEBİ', 'PEKSİMET', 'PINARLIBELEN', 'SAZKÖY', 'TEPECİK', 'TEPECİK (KARAOVA)', 'TORBA', 'TURGUTREİS', 'TÜRKBÜKÜ', 'TÜRKKUYUSU', 'UMURCA', 'YAHŞİ', 'YAKAKÖY', 'YALIKAVAK', 'YENİKÖY', 'YENİKÖY (KARAOVA)', 'YOKUŞBAŞI', 'ÇAMARASI', 'ÇAMLIK', 'ÇARŞI', 'ÇIRKAN', 'ÇÖMLEKÇİ', 'ÇİFTLİK', 'İSLAMHANELERİ']],
    'MENTEŞE' => ['ims.mentese.bel.tr', 27, ['AKKAYA', 'AKYER', 'AKÇAOVA', 'ALGI', 'AVCILAR', 'BALIBEY', 'BAYIR', 'BAĞYAKA', 'BOZYER', 'CAMİKEBİR', 'DAĞDİBİ', 'DAĞPINAR', 'DENİZOVA', 'DERİNKUYU', 'DOKUZÇAM', 'DOĞAN', 'DOĞANKÖY', 'DÜĞEREK', 'EMİRBEYAZIT', 'ESENÇAY', 'FADIL', 'GAZELLER', 'GÖKTEPE', 'GÜLAĞZI', 'GÜNLÜCE', 'HACIRÜSTEM', 'KAFACA', 'KARACAÖREN', 'KARAMEHMET', 'KARŞIYAKA', 'KIRAN', 'KOZAĞAÇ', 'KUYUCAK', 'KUZLUK', 'KÖTEKLİ', 'KİRAMETTİN', 'MEKE', 'MURATLAR', 'MUSLİHİTTİN', 'MÜŞTAKBEY', 'ORHANİYE', 'ORTA', 'ORTAKÖY', 'PAŞAPINARI', 'SALİHPAŞAL', 'SALİHPAŞALAR', 'SARNIÇ', 'SUNGUR', 'TAŞLI', 'YARAŞ', 'YEMİŞENDER', 'YENİBAĞYAK', 'YENİCE', 'YENİKÖY', 'YENİKÖY-CEDİT', 'YERKESİK', 'YEŞİLYURT', 'YÖRÜKOĞLU', 'ZEYTİN', 'ÇAKMAK', 'ÇAMOLUK', 'ÇAYBÜKÜ', 'ÇIRPI', 'ÇİFTLİK', 'ÖZLÜCE', 'İKİZCE', 'ŞENYAYLA', 'ŞEYH'], '560000,4090000,660000,4150000'],
    'MİLAS' => ['keos.milas.bel.tr', 27, ['AHMETÇAVUŞ/HAYITLI', 'AKKOVANLIK', 'AKYOL', 'AKÇAKAYA', 'AKÇALI', 'ALATEPE', 'ALAÇAM', 'ASLANYAKA', 'AVŞAR', 'AYDINLIKEVLER', 'AĞAÇLIYÜK', 'BAFA', 'BAHARLI', 'BAHÇEBURUN', 'BAHÇEYENİ', 'BALCILAR', 'BAYIR', 'BAĞDAMLAR', 'BEYCİLER', 'BOZALAN', 'BOĞAZİÇİ', 'BURGAZ', 'CUMHURİYET', 'DAMLIBOĞAZ', 'DANİŞMENT', 'DEMİRCİLER', 'DEREKÖY', 'DERİNCE', 'DÖRTTEPE', 'DİBEKDERE', 'EKİNANBARI', 'EKİNDERE', 'EMEK', 'EPCE', 'ETRENLİ', 'EĞRİDERE', 'FESLEĞEN', 'FİRUZPAŞA', 'FİRUZPAŞA/GAZİPAŞA', 'GAZİPAŞA', 'GÖKBEL', 'GÖKCELER', 'GÖLDERE', 'GÖLYAKA', 'GÜLLÜK', 'GÜMÜŞLÜK', 'GÜNEŞ', 'GÜNLÜK', 'GÜRCEĞİZ', 'GÜRÇAMLAR', 'HACIABDİ', 'HACIAHMETLER', 'HACIİLYAS', 'HASANLAR', 'HAYITLI', 'HÜSAMLAR', 'HİSARBAŞI/HOCABEDRETTİN', 'HİSARCIK', 'K.DİBEKDERE', 'KAFACA', 'KALEM', 'KALINAĞIL', 'KANDAK', 'KARACAAĞAÇ', 'KARACAHİSAR', 'KARAHAYIT', 'KARAKUYU', 'KARAPINAR', 'KARGICAK', 'KARŞIYAKA', 'KAYABAŞI', 'KAYABÜKÜ', 'KAYADERESİ', 'KAYAÖNÜ', 'KAZIKLI', 'KAZIKLIBUCAK', 'KEMİKLER', 'KETENDERE', 'KILAVUZ', 'KIRCAĞIZ', 'KISIRLAR', 'KIYIKIŞLACIK', 'KIZILAĞAÇ', 'KIZILCAKUYU', 'KIZILCAYIKIK', 'KONAK', 'KORU', 'KORUCUK', 'KULTAK', 'KURUDERE', 'KUZYAKA', 'KÖŞK', 'MENTEŞ', 'MEŞELİK', 'MUTLUCA', 'NARHİSAR', 'OLUKBAŞI', 'ORTAKÖY', 'OVAKIŞLACIK', 'PINARARASI', 'PINARCIK', 'PİNAR', 'SAKARKAYA', 'SARIKAYA', 'SAVRAN', 'SEK', 'SELİMİYE', 'SÖĞÜTÇÜK', 'TUZABAT', 'TÜRKEVLERİ', 'ULAŞ', 'YAKAKÖY', 'YAŞYER', 'YOĞUNOLUK', 'YUSUFCA', 'ÇAKIRALAN', 'ÇALLI', 'ÇAM', 'ÇAMLIBELEN', 'ÇAMLICA', 'ÇAMLIYURT', 'ÇAMOVALI', 'ÇANDIR', 'ÇINARLI', 'ÇOMAKDAĞ KIZILAĞAÇ', 'ÇUKUR', 'ÇİFTLİK', 'ÖREN', 'İKİZKÖY', 'İKİZTAŞ', 'İSMETPAŞA', 'İÇME', 'ŞENKÖY', 'ŞEVKETİYE']],
    'SEYDİKEMER' => ['keos.seydikemer.bel.tr', 30, ['ALAÇAT', 'ARSA', 'ARİFLER', 'BAYIR', 'BAĞLIAĞAÇ', 'BEKÇİLER', 'BELENLİ', 'BOĞALAR', 'BOĞAZİÇİ', 'CEYLAN', 'DEMİRLER', 'DERE', 'DODURGA', 'DOĞANLAR', 'DÖĞER', 'EŞEN', 'GERİŞBURNU', 'GÖLBENT', 'GÜNEŞLİ', 'GİRMELER', 'HACIOSMANLAR', 'KABAAĞAÇ', 'KADIKÖY', 'KARADERE', 'KARAKÖY', 'KAYABAŞI', 'KAYACIK', 'KAYADİBİ', 'KEMER', 'KINCILAR', 'KINIK', 'KINIK/DOĞULAR', 'KORUBÜKÜ', 'KUMLUOVA', 'MİNARE', 'ORTAKÖY', 'PAŞALI', 'S.ATLIDERE', 'S.ZORLAR', 'SAHİL PALAMUT', 'SARIYER', 'SEKİ', 'SEYDİLER', 'SÖĞÜTLÜDERE', 'TEMEL', 'UĞURLU', 'Y.ESENKÖY', 'Y.GERİŞBURNU', 'Y.PATLANGIÇ', 'Y.YAKACIK', 'Y.ZORLAR', 'YAKA', 'YAKABAĞ', 'YAYLA ATLIDERE', 'YAYLA CEYLAN', 'YAYLA ELDİREK', 'YAYLA GÖKBEN', 'YEŞİLBARAK', 'ÇALTILAR', 'ÇALTIÖZÜ', 'ÇAMLIKÖY', 'ÇAMURKÖY', 'ÇATAK', 'ÇAYAN', 'ÇAYKENARI', 'ÇOBANLAR', 'ÇOBANİSA', 'ÇUKURBAĞ', 'ÇUKURİNCİR', 'ÇÖKEK', 'ÖREN', 'İZZETTİN']],
];

// 3 derecelik dilim (TUREF/ITRF96, GRS80, ölçek 1) → [boylam, enlem]
function tmDerece(float $x, float $y, int $orta): array {
    $a = 6378137; $e2 = 0.00669438002290; $ep = $e2 / (1 - $e2);
    $e1 = (1 - sqrt(1 - $e2)) / (1 + sqrt(1 - $e2));
    $m = $y / ($a * (1 - $e2 / 4 - 3 * $e2 ** 2 / 64 - 5 * $e2 ** 3 / 256));
    $f = $m + (3 * $e1 / 2 - 27 * $e1 ** 3 / 32) * sin(2 * $m) + (21 * $e1 ** 2 / 16 - 55 * $e1 ** 4 / 32) * sin(4 * $m) + 151 * $e1 ** 3 / 96 * sin(6 * $m);
    $t = tan($f) ** 2; $c = $ep * cos($f) ** 2; $k = 1 - $e2 * sin($f) ** 2;
    $n = $a / sqrt($k); $r = $a * (1 - $e2) / $k ** 1.5; $d = ($x - 500000) / $n;
    $enlem = $f - $n * tan($f) / $r * ($d ** 2 / 2 - (5 + 3 * $t + 10 * $c - 4 * $c ** 2 - 9 * $ep) * $d ** 4 / 24
        + (61 + 90 * $t + 298 * $c + 45 * $t ** 2 - 252 * $ep - 3 * $c ** 2) * $d ** 6 / 720);
    $boylam = ($d - (1 + 2 * $t + $c) * $d ** 3 / 6 + (5 - 2 * $c + 28 * $t - 3 * $c ** 2 + 8 * $ep + 24 * $t ** 2) * $d ** 5 / 120) / cos($f);
    return [round($orta + rad2deg($boylam), 8), round(rad2deg($enlem), 8)];
}

function gmlGeometri(string $gml, int $orta): ?array {
    $parcalar = [];
    preg_match_all('~<gml:Polygon\b.*?</gml:Polygon>~s', $gml, $cokgen);
    foreach ($cokgen[0] as $c) {
        preg_match_all('~<gml:(outer|inner)BoundaryIs>.*?<gml:coordinates[^>]*>([^<]+)~s', $c, $s, PREG_SET_ORDER);
        $dis = $ic = [];
        foreach ($s as [, $tur, $kose]) {
            $h = [];
            foreach (preg_split('/\s+/', trim($kose)) as $n) {
                $n = explode(',', $n);
                if (count($n) < 2) return null;
                $h[] = tmDerece((float)$n[0], (float)$n[1], $orta);
            }
            if (count($h) < 4) continue;
            if ($tur === 'outer') $dis[] = $h; else $ic[] = $h;
        }
        if ($dis) $parcalar[] = [$dis[0], ...$ic];
    }
    if (!$parcalar) return null;
    return count($parcalar) === 1 ? ['type' => 'Polygon', 'coordinates' => $parcalar[0]] : ['type' => 'MultiPolygon', 'coordinates' => $parcalar];
}

function muglaAl(string $url, ?array $form = null, int $sure = 5): ?string {
    static $c = null;
    $c ??= curl_init(); // oturum ve sorgu aynı bağlantıdan gider
    curl_setopt_array($c, [CURLOPT_URL => $url, CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => $sure, CURLOPT_USERAGENT => 'Mozilla/5.0']
        + ($form ? [CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query($form)] : [CURLOPT_HTTPGET => true]));
    for ($i = 0; $i < 2; $i++) {
        $y = curl_exec($c);
        if (is_string($y) && curl_getinfo($c, CURLINFO_HTTP_CODE) === 200) return $y;
    }
    return null;
}

// Belsis rehberi köşe koordinatı vermiyor, parseli yalnız resim olarak çiziyor. Resim ve köşelerinin boylam/enlemi tarayıcıya gider,
// sınır orada okunur (arsa-olcum.js cizimOku); İstanbul sunucusunda PHP'nin resim eklentisi yok.
function belsis(string $sunucu, int $orta, string $kutu, string $olcut): ?array {
    $al = fn($p) => muglaAl("https://$sunucu/Services/ImsService.asmx/Request?" . http_build_query($p + ['project' => 'KRH_PROJECT', 'serviceType' => 'BelsisWMS',
        'version' => '1.3.0', 'styles' => '', 'crs' => 'EPSG:32786', 'format' => 'image/png']), null, 9);
    $y = (string)$al(['Request' => 'GetFeatureInfo', 'criteria' => $olcut, 'layers' => 'PARSEL_ALN', 'queryLayers' => 'PARSEL_ALN', 'infoFormat' => 'text/xml', 'bbox' => $kutu, 'width' => 200, 'height' => 200,
        'i' => '', 'j' => '', 'featureCount' => 5, 'getFromCache' => 'false', 'selectionType' => '4;ADAPARSEL;MAHALLE', 'entityName' => '', 'entityText' => '', 'zoomFactor' => '', 'exceptions' => '']);
    if (!preg_match('~<FeatureCount>(\d+)~', $y, $adet)) return null;
    if (!(int)$adet[1]) return [];
    if (!preg_match('~<BoundingBox minx="([\d.]+)" miny="([\d.]+)" maxx="([\d.]+)" maxy="([\d.]+)"~', $y, $k)) return null;
    // GetMap'e drawCriteria GÖNDERME: süzgeç isteğe özel değil, belediyenin sunucusunda herkese kalıyor (29 Aralık 2026'da Datça'da oldu, geri alındı).
    // yanıttaki kare, parselin uzun boyunun tam iki katı; resim parselin çevresinde %5 payla istenir
    [$x, $yy, $r] = [($k[1] + $k[3]) / 2, ($k[2] + $k[4]) / 2, ($k[3] - $k[1]) * 0.2625];
    $resim = (string)$al(['Request' => 'GetMap', 'service' => 'WMS', 'layers' => 'PARSEL_ALN', 'transparent' => 'true', 'bbox' => implode(',', [$x - $r, $yy - $r, $x + $r, $yy + $r]), 'width' => 1000, 'height' => 1000, 'sessionId' => '']);
    if (strncmp($resim, "\x89PNG", 4)) return null;
    return ['resim' => base64_encode($resim), 'adet' => (int)$adet[1], 'kose' => array_map(fn($p) => tmDerece($x + $p[0] * $r, $yy + $p[1] * $r, $orta), [[-1, 1], [1, 1], [1, -1], [-1, -1]])];
}

function mugla(string $t, string $ilce, string $mah, ?int $ada, ?int $parsel): ?array {
    $ad = fn($l) => array_map(fn($x) => ['ad' => $x, 'id' => $x], $l);
    // keos.milas.bel.tr yurt dışındaki demo sunucusuna yanıt vermiyor (29 Aralık 2026), orada listelenmez
    $milas = ($_SERVER['HTTP_HOST'] ?? '') !== 'demo.dijitalvarolus.com';
    if ($t === 'ilce') return $ad(array_values(array_filter(array_keys(MUGLA), fn($x) => $x !== 'MİLAS' || $milas)));
    [$sunucu, $orta, $mahalleler, $kutu] = (MUGLA[$ilce] ?? [null, 0, []]) + [3 => null];
    // Milas ve Seydikemer'de binlerce, Menteşe'de az sayıda parselin mahalle adı kaynakta boş; onlar listenin sonundaki bu seçenekle bulunur
    $yok = 'Listede yok';
    if ($t === 'mahalle') return array_merge($ad($mahalleler), in_array($ilce, ['MENTEŞE', 'MİLAS', 'SEYDİKEMER'], true) ? [['ad' => $yok, 'id' => $yok, 'son' => 1]] : []);
    if ($mah !== $yok && !in_array($mah, $mahalleler, true)) return [];
    if (!$sunucu) return [];
    if ($kutu) {
        $b = belsis($sunucu, $orta, $kutu, "ADAPARSEL='$ada/$parsel' AND " . ($mah === $yok ? 'MAHALLE IS NULL' : "MAHALLE='$mah'"));
        $yer = $mah === $yok ? '' : $mah;
        return $b ? $b + ['alan' => 0, 'nitelik' => '', 'yer' => $yer, 'ozet' => trim("MUĞLA $ilce $yer") . " $ada/$parsel"] : $b;
    }
    // rehber her ziyaretçiye oturum numarası verir, sorgu onunla gider
    if (!preg_match('/session\w*["\']?\s*[:=]\s*["\']([0-9a-f]{32})/i', (string)muglaAl("https://$sunucu/keos/"), $o)) return null;
    $esit = fn($k, $v) => "<PropertyIsEqualTo><PropertyName>$k</PropertyName><Literal>$v</Literal></PropertyIsEqualTo>";
    $y = muglaAl("https://$sunucu/Netgis7/ncwebgisservice.asmx/RunXML", ['WorkSpace' => 'REHBER6', 'ServiceName' => 'CONMAN.GETINFOEX', 'SessionId' => $o[1],
        'DataXML' => '<GetInfoEx version="2.0"><GetInfo><LayerName>kentrehberi_parsel</LayerName><Filter><And>' . $esit('adaparsel', "$ada/$parsel") . ($mah === $yok ? '<PropertyIsNull><PropertyName>tapu_mah_adi</PropertyName></PropertyIsNull>' : $esit('tapu_mah_adi', $mah))
            . '</And></Filter><MaxRecordCount>12</MaxRecordCount></GetInfo></GetInfoEx>', 'ServiceDependency' => '']);
    $y = html_entity_decode((string)$y, ENT_QUOTES | ENT_XML1, 'UTF-8');
    if (strpos($y, 'FeatureCollection') === false) return null; // İstanbul sunucusu PHP 7.4: str_contains yok
    preg_match_all('~<gml:featureMember\b.*?</gml:featureMember>~s', $y, $kayit);
    $sonuc = []; $gorulen = [];
    foreach ($kayit[0] as $k) {
        $g = gmlGeometri($k, $orta);
        if (!$g || in_array($g, $gorulen, true)) continue; // çizimi olmayan ya da iki kez yazılmış kayıt
        $gorulen[] = $g;
        $sonuc[] = ['geometri' => $g, 'alan' => preg_match('~<alan>([\d.]+)~', $k, $e) ? (float)$e[1] : 0, 'nitelik' => '',
            'yer' => $yer = $mah === $yok ? '' : $mah, 'ozet' => trim("MUĞLA $ilce $yer") . " $ada/$parsel"];
    }
    return count($sonuc) > 1 ? ['secenek' => $sonuc] : ($sonuc[0] ?? []);
}
