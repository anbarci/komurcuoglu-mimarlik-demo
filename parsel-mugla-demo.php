<?php
// Yalnız demo adresinde: Büyükşehir servisi (parsel-mugla.php) yurt dışındaki demo sunucusuna yanıt vermiyor. Demo kalkınca bu dosya, testi ve arsa-olcum.js cizimOku silinir.
// Bodrum ve Seydikemer belediyelerinin herkese açık kent rehberi (Netcad KEOS, /keos/), Datça ve Menteşe'ninki Belsis (belsis()).
// Tapu niteliği (arsa, yol, mezarlık) gelmez. parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null.

require_once __DIR__ . '/parsel-keos.php'; // KEOS işlevleri orada

// adres, dilim orta boylamı, tapu mahalleleri, Belsis'te ilçenin kutusu (29 Aralık 2026'da rehberden derlendi; kaynakta bunların dışında ad yok)
const MUGLA = [
    'DATÇA' => ['ims.datca.bel.tr:4443', 27, ['CUMALI', 'DATÇA', 'EMECİK', 'HIZIRŞAH', 'KARAKÖY', 'KIZLAN', 'MESUDİYE', 'REŞADİYE', 'SINDI', 'YAKA', 'YAZI', 'İSKELE'], '532470,4058062,590441,4075761'],
    'BODRUM' => ['keos.bodrum.bel.tr', 27, ['AKYARLAR', 'AKÇAALAN', 'BAHÇELİEVLER', 'BAHÇEYAKA', 'BİTEZ', 'CEVAT ŞAKİR', 'CUMHURİYET', 'DAĞBELEN', 'DEREKÖY', 'DİRMİL', 'ESKİÇEŞME', 'FARİLYA', 'GERİŞ', 'GÖKPINAR', 'GÖLBAŞI', 'GÖLKÖY', 'GÜMBET', 'GÜMÜŞLÜK', 'GÜNDOĞAN', 'GÜRECE', 'GÜVERCİNLİK', 'KARABAĞ', 'KARAOVA', 'KEMER', 'KIZILAĞAÇ', 'KONACIK', 'KOYUNBABA', 'KUMBAHÇE', 'KUMKÖY', 'KÜÇÜK TAVŞAN ADASI (TÜRKBÜKÜ)', 'KÜÇÜKBÜK', 'MAZIKÖY', 'MUMCULAR', 'MÜSKEBİ', 'PEKSİMET', 'PINARLIBELEN', 'SAZKÖY', 'TEPECİK', 'TEPECİK (KARAOVA)', 'TORBA', 'TURGUTREİS', 'TÜRKBÜKÜ', 'TÜRKKUYUSU', 'UMURCA', 'YAHŞİ', 'YAKAKÖY', 'YALIKAVAK', 'YENİKÖY', 'YENİKÖY (KARAOVA)', 'YOKUŞBAŞI', 'ÇAMARASI', 'ÇAMLIK', 'ÇARŞI', 'ÇIRKAN', 'ÇÖMLEKÇİ', 'ÇİFTLİK', 'İSLAMHANELERİ']],
    'MENTEŞE' => ['ims.mentese.bel.tr', 27, ['AKKAYA', 'AKYER', 'AKÇAOVA', 'ALGI', 'AVCILAR', 'BALIBEY', 'BAYIR', 'BAĞYAKA', 'BOZYER', 'CAMİKEBİR', 'DAĞDİBİ', 'DAĞPINAR', 'DENİZOVA', 'DERİNKUYU', 'DOKUZÇAM', 'DOĞAN', 'DOĞANKÖY', 'DÜĞEREK', 'EMİRBEYAZIT', 'ESENÇAY', 'FADIL', 'GAZELLER', 'GÖKTEPE', 'GÜLAĞZI', 'GÜNLÜCE', 'HACIRÜSTEM', 'KAFACA', 'KARACAÖREN', 'KARAMEHMET', 'KARŞIYAKA', 'KIRAN', 'KOZAĞAÇ', 'KUYUCAK', 'KUZLUK', 'KÖTEKLİ', 'KİRAMETTİN', 'MEKE', 'MURATLAR', 'MUSLİHİTTİN', 'MÜŞTAKBEY', 'ORHANİYE', 'ORTA', 'ORTAKÖY', 'PAŞAPINARI', 'SALİHPAŞAL', 'SALİHPAŞALAR', 'SARNIÇ', 'SUNGUR', 'TAŞLI', 'YARAŞ', 'YEMİŞENDER', 'YENİBAĞYAK', 'YENİCE', 'YENİKÖY', 'YENİKÖY-CEDİT', 'YERKESİK', 'YEŞİLYURT', 'YÖRÜKOĞLU', 'ZEYTİN', 'ÇAKMAK', 'ÇAMOLUK', 'ÇAYBÜKÜ', 'ÇIRPI', 'ÇİFTLİK', 'ÖZLÜCE', 'İKİZCE', 'ŞENYAYLA', 'ŞEYH'], '560000,4090000,660000,4150000'],
    'SEYDİKEMER' => ['keos.seydikemer.bel.tr', 30, ['ALAÇAT', 'ARSA', 'ARİFLER', 'BAYIR', 'BAĞLIAĞAÇ', 'BEKÇİLER', 'BELENLİ', 'BOĞALAR', 'BOĞAZİÇİ', 'CEYLAN', 'DEMİRLER', 'DERE', 'DODURGA', 'DOĞANLAR', 'DÖĞER', 'EŞEN', 'GERİŞBURNU', 'GÖLBENT', 'GÜNEŞLİ', 'GİRMELER', 'HACIOSMANLAR', 'KABAAĞAÇ', 'KADIKÖY', 'KARADERE', 'KARAKÖY', 'KAYABAŞI', 'KAYACIK', 'KAYADİBİ', 'KEMER', 'KINCILAR', 'KINIK', 'KINIK/DOĞULAR', 'KORUBÜKÜ', 'KUMLUOVA', 'MİNARE', 'ORTAKÖY', 'PAŞALI', 'S.ATLIDERE', 'S.ZORLAR', 'SAHİL PALAMUT', 'SARIYER', 'SEKİ', 'SEYDİLER', 'SÖĞÜTLÜDERE', 'TEMEL', 'UĞURLU', 'Y.ESENKÖY', 'Y.GERİŞBURNU', 'Y.PATLANGIÇ', 'Y.YAKACIK', 'Y.ZORLAR', 'YAKA', 'YAKABAĞ', 'YAYLA ATLIDERE', 'YAYLA CEYLAN', 'YAYLA ELDİREK', 'YAYLA GÖKBEN', 'YEŞİLBARAK', 'ÇALTILAR', 'ÇALTIÖZÜ', 'ÇAMLIKÖY', 'ÇAMURKÖY', 'ÇATAK', 'ÇAYAN', 'ÇAYKENARI', 'ÇOBANLAR', 'ÇOBANİSA', 'ÇUKURBAĞ', 'ÇUKURİNCİR', 'ÇÖKEK', 'ÖREN', 'İZZETTİN']],
];

// Belsis rehberi köşe koordinatı vermiyor, parseli yalnız resim olarak çiziyor. Resim ve köşelerinin boylam/enlemi tarayıcıya gider,
// sınır orada okunur (arsa-olcum.js cizimOku); İstanbul sunucusunda PHP'nin resim eklentisi yok.
function belsis(string $sunucu, int $orta, string $kutu, string $olcut): ?array {
    $al = fn($p) => rehberAl("https://$sunucu/Services/ImsService.asmx/Request?" . http_build_query($p + ['project' => 'KRH_PROJECT', 'serviceType' => 'BelsisWMS',
        'version' => '1.3.0', 'styles' => '', 'crs' => 'EPSG:32786', 'format' => 'image/png']), null, 7); // en çok 4 deneme: 28 sn, sayfa 35 sn bekliyor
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
    if ($t === 'ilce') return $ad(array_keys(MUGLA));
    [$sunucu, $orta, $mahalleler, $kutu] = (MUGLA[$ilce] ?? [null, 0, []]) + [3 => null];
    // Seydikemer'de binlerce, Menteşe'de az sayıda parselin mahalle adı kaynakta boş; onlar listenin sonundaki bu seçenekle bulunur
    $yok = 'Listede yok';
    if ($t === 'mahalle') return array_merge($ad($mahalleler), in_array($ilce, ['MENTEŞE', 'SEYDİKEMER'], true) ? [['ad' => $yok, 'id' => $yok, 'son' => 1]] : []);
    if ($mah !== $yok && !in_array($mah, $mahalleler, true)) return [];
    if (!$sunucu) return [];
    if ($kutu) {
        $b = belsis($sunucu, $orta, $kutu, "ADAPARSEL='$ada/$parsel' AND " . ($mah === $yok ? 'MAHALLE IS NULL' : "MAHALLE='$mah'"));
        $yer = $mah === $yok ? '' : $mah;
        return $b ? $b + ['alan' => 0, 'nitelik' => '', 'yer' => $yer, 'ozet' => trim("MUĞLA $ilce $yer") . " $ada/$parsel"] : $b;
    }
    return keosParsel($sunucu, $orta, "MUĞLA $ilce", $mah === $yok ? '' : $mah, "$ada/$parsel");
}
