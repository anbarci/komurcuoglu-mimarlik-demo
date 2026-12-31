<?php
// Belediyelerin herkese açık kent rehberi (Netcad KEOS, /keos/): Burdur merkez, Antalya'nın dört ilçesi, İzmir Aliağa. Bu illerin öteki ilçelerinde açık kaynak yok.
// parsel.php içinden çağrılır; sonuç dizi, ulaşılamazsa null.

// ilçe => adres, dilim orta boylamı, rehberin çalışma alanı, tapu mahalleleri (Aralık 2026'da rehberden derlendi; kaynakta bunların dışında ad yok)
const KEOS = [
    'burdur' => ['MERKEZ' => ['keos.burdur.bel.tr:444', 30, 'REHBER6', 'AKIN|AKSU|AKYAKA|AKYAYLA|ARMAĞAN İLCİ|ASKERİYE|ATATÜRK|AZİZİYE|AŞAĞIMÜSLÜMLER|BAHÇELİEVLER|BAYINDIR|BAĞLAR|BAĞSARAY/YUKARI|BAŞMAKÇI|BEREKET|BEŞKAVAK|BOZKURT|BOZLAR|BOĞAZİÇİ|BURÇ|BÜĞDÜZ|CEMİL|CİMBİLLİ|DERE|DEĞİRMENLER|DÜĞER|EMEK|ERİKLİ|FEVZİ ÇAKMAK|GÖKÇEBAĞ|GÜNALAN|GÜNEYYAYLA|HACILAR|HACIÖMER|HALICILAR|KAPAKLI|KARACAÖREN|KARAKENT|KARASENİR|KARAÇAL|KARTALPINAR|KAVACIK|KAYAALTI|KAYIŞ|KIŞLA|KOCAPINAR|KONAK|KOZLUCA|KUMLUCA|KURNA|KURUÇAY|KUYU|KÖKEZ|MEHMET AKİF ERSOY|NECATİ|PAZAR|RECEP|SAKARYA|SARIOVA|SOĞANLI|SULUDERE|SİNAN|TAŞKAPI|TEPE|ULUPINAR|YARIKÖY|YASSIGÜME|YAYLABELİ|YAZIKÖY|YENİ|YENİCE|YEŞİLDAĞ|ZAFER|ÇALLICA|ÇATAĞIL|ÇENDİK|ÇEŞMEDAMI|ÇİNE|ÖZGÜR|ÜÇDİBEK|İLYAS|İĞDELİ|ŞEKEREVLER|ŞİRİNEVLER']],
    'antalya' => [
        'AKSU' => ['keos.aksu.bel.tr', 30, 'REHBER6', 'ALAYLI|ALTINTAŞ|ATATÜRK|BARBAROS|BOZTEPE|CUMHURİYET|CİHADİYE|DUMANLAR|FATİH|FETTAHLI|GÖKDERE|GÜLOLUK|GÜZELYURT|HACIALİLER|KARAÇALI|KARAÖZ|KAYADİBİ|KEMERAĞZI|KONAK|KUMKÖY|KUNDU (ÖZLÜ)|KURŞUNLU|MACUN|MANDIRLAR|MURTUNA|PINARLI|SOLAK|SOĞUCAKSU|TOPALLI|YENİ DUMANLAR|YEŞİL KARAMAN|YURTPINAR|ÇALKAYA|ÇAMKÖY|İHSANİYE|İHSANİYE OVA MEVKİ'],
        'ALANYA' => ['keos.alanya.bel.tr', 33, 'REHBER6', 'AKÇATI|ALACAMİ(DİMALACAMİ)|ALARA|ALİEFENDİ|ASMACA|AVSALLAR|BADEMAĞACI|BASIRLI|BAYIR|BAYIRKOZAĞACI|BAŞKÖY|BEKTAŞ|BELDİBİ|BEYRELİ|BIÇAKCI|BOZTEPE|BUCAK|BURÇAKLAR|BÜYÜKHASBAHÇE|CUMHURİYET|CİKCİLLİ|DEMİRTAŞ|DERETÜRBELİNAS|DEĞİRMENDERE|DİNEK|ELİKESİK|EMİŞBELENİ|FAKIRCALI|GÖZÜBÜYÜK|GÖZÜKÜÇÜKLÜ|GÜMÜŞGÖZE|GÜMÜŞKAVAK(KABABELEDAN)|GÜNEYKÖY|GÜZELBAĞ FATİH|GÜZELBAĞ ZAFER|HACET|HACIKERİMLER|HACIMEHMETLİ|HOCALAR|HİSARİÇİ|KADIPAŞA|KARAKOCALI|KARAMANLAR|KARAPINAR|KARAİSA|KARGICAK|KAYABAŞI|KELLERPINARI|KESTEL|KEŞEFLİ|KIZILCAŞEHİR|KOCAOĞLANLI|KUZYAKA|KÜÇÜKHASBAHÇE|MAHMUTLAR|MAHMUTSEYDİ|OBA|OBAALACAMİ|ODAÖNÜ|OKURCALAR|ORHANKÖY|PAYALLAR|PAŞAKÖY|SABURLAR|SAPADERE|SARAY|SEKİ|SOĞUKPINAR|SUGÖZÜ|SÜLEYMANLAR|TAŞBAŞI|TELATİYE|TEPE|TIRILAR|TOPHANE|TOSLAK|TOSMUR|TÜRKLER|TÜRKTAŞ|ULUGÜNEY|UZUNÖZ|UĞRAK|UĞURLU(KIRVASIL)|YALÇI|YASIRALİ|YAYLAKONAK|YAYLALI|YENİCE|YENİKÖY|YEŞİLÖZ|ÇAKALLAR|ÇALTI|ÇAMLICA|ÇARŞI|ÇIPLAKLI|ÖTEKÖY|ÖZVADİ|ÜZÜMLÜ|İMAMLI|İNCEKUM|İSBATLI|İSHAKLI|ŞEKERHANE|ŞIHLAR'],
        'DÖŞEMEALTI' => ['keos.dosemealti.bel.tr', 30, 'REHBER6', 'AHIRTAŞ|AKKOÇ|ALTINKALE|AYANLAR|AYDINLAR|AŞAĞIOBA|BADEMAĞACI|BAHÇEYAKA|BIYIKLI|CAMİLİ|DERELİ|DÜZLERÇAMI|EKŞİLİ|ILICA|KARADON(SELİMİYE)|KARAMAN|KARATAŞ|KARAVELİLER|KEVŞİRLER|KIRKGÖZYENIKÖY|KOVANLIK|KÖMÜRCÜLER|KİLLİK|MELLIDAĞ|NEBILER|ORTA|TOMALAR|YALINLI|YAĞCA|YEŞILBAYIR|ÇIPLAKLI|ÇIĞLIK'], // kayıtlar 2022'den
        'FİNİKE' => ['keos.finike.bel.tr', 30, 'REHBER', 'AKÇAALAN|ALACADAĞ|ARİF|ASARÖNÜ|BAĞYAKA|BOLDAĞ|DAĞBAĞ|ERNEZ|ESKİMAHALLE|GÖKBÜK|GÖKÇEYAKA|HALLAÇ|HASKÖY|KALE|KARŞIYAKA|KIZILCA|SAHİLKENT|SAKLISU|TURUNÇOVA|YALNIZ|YAZIR|YENİMAHALLE|YEŞİLKÖY|YUVALAR|ÇAVDIR|İNCİRAĞACI|İSKELE'],
    ],
    'izmir' => ['ALİAĞA' => ['keos.aliaga.bel.tr', 27, 'REHBER6', 'ALİAĞA|AŞAĞIŞAKRAN|BAHÇEDERE|BOZKÖY|GÜZELHİSAR|HACIÖMERLİ|HELVACI|HOROZGEDİĞİ|KALABAK|KAPUKAYA|KARAKUZU|KARAKÖY|MİMARSİNAN|SAMURLU|UZUNHASANLAR|YUKARI ŞAKRAN|YUKARIŞEHİTKEMAL|YÜKSEKKÖY|ÇAKMAKLI|ÇALTILIDERE|ÇITAK|ÇORAKLAR|ŞAKRANHASBİEFENDİ|ŞAKRANSAYFİYE|ŞEHİTKEMAL']],
];
// kaynakta noktasız yazılmış adlar; sorgu kaynaktaki yazılışla gider
const KEOS_AD = ['KIRKGÖZYENIKÖY' => 'KIRKGÖZYENİKÖY', 'MELLIDAĞ' => 'MELLİDAĞ', 'NEBILER' => 'NEBİLER', 'YEŞILBAYIR' => 'YEŞİLBAYIR'];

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

function rehberAl(string $url, ?array $form = null, int $sure = 5): ?string {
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

// $mah boşsa mahalle adı yazılmamış kayıtlarda aranır; adlar sabit listeden gelir (XML'e dışarıdan metin girmez)
function keosParsel(string $sunucu, int $orta, string $yer, string $mah, string $no, string $alan = 'REHBER6'): ?array {
    // rehber her ziyaretçiye oturum numarası verir, sorgu onunla gider
    if (!preg_match('/session\w*["\']?\s*[:=]\s*["\']([0-9a-f]{32})/i', (string)rehberAl("https://$sunucu/keos/"), $o)) return null;
    $esit = fn($k, $v) => "<PropertyIsEqualTo><PropertyName>$k</PropertyName><Literal>$v</Literal></PropertyIsEqualTo>";
    $y = rehberAl("https://$sunucu/Netgis7/ncwebgisservice.asmx/RunXML", ['WorkSpace' => $alan, 'ServiceName' => 'CONMAN.GETINFOEX', 'SessionId' => $o[1],
        'DataXML' => '<GetInfoEx version="2.0"><GetInfo><LayerName>kentrehberi_parsel</LayerName><Filter><And>' . $esit('adaparsel', $no) . ($mah === '' ? '<Or><PropertyIsNull><PropertyName>tapu_mah_adi</PropertyName></PropertyIsNull>' . $esit('tapu_mah_adi', '-') . $esit('tapu_mah_adi', '') . '</Or>' : $esit('tapu_mah_adi', $mah))
            . '</And></Filter><MaxRecordCount>30</MaxRecordCount></GetInfo></GetInfoEx>', 'ServiceDependency' => ''], 9); // Burdur 3-4 sn'de yanıtlıyor
    $y = html_entity_decode((string)$y, ENT_QUOTES | ENT_XML1, 'UTF-8');
    if (strpos($y, 'FeatureCollection') === false) return null; // İstanbul sunucusu PHP 7.4: str_contains yok
    preg_match_all('~<gml:featureMember\b.*?</gml:featureMember>~s', $y, $kayit);
    $sonuc = []; $gorulen = [];
    foreach ($kayit[0] as $k) {
        $g = gmlGeometri($k, $orta);
        if (!$g || in_array($g, $gorulen, true)) continue; // çizimi olmayan ya da iki kez yazılmış kayıt
        $gorulen[] = $g;
        $al = fn($ad) => preg_match("~<$ad>([^<]+)~", $k, $e) ? trim(html_entity_decode($e[1], ENT_QUOTES | ENT_XML1, 'UTF-8')) : '';
        $sonuc[] = ['geometri' => $g, 'alan' => (float)($al('tapuyuzolcum') ?: $al('alan')), 'nitelik' => $al('aciklama'), 'yer' => $mah, 'ozet' => trim("$yer $mah") . " $no"];
    }
    return count($sonuc) > 1 ? ['secenek' => $sonuc] : ($sonuc[0] ?? []);
}

function keosIl(string $il, string $t, string $ilce, string $mah, ?int $ada, ?int $parsel): ?array {
    $ad = fn($x) => ['ad' => KEOS_AD[$x] ?? $x, 'id' => $x];
    if ($t === 'ilce') return array_map($ad, array_keys(KEOS[$il]));
    if (!isset(KEOS[$il][$ilce])) return [];
    [$sunucu, $orta, $alan, $mahalleler] = KEOS[$il][$ilce];
    $mahalleler = explode('|', $mahalleler);
    // her rehberde bazı parsellerin mahalle adı yazmıyor (Burdur'da altıda biri)
    if ($t === 'mahalle') return array_merge(array_map($ad, $mahalleler), [['ad' => 'Bulunamadıysa bunu seçin', 'id' => 'yok', 'son' => 1]]);
    if ($mah !== 'yok' && !in_array($mah, $mahalleler, true)) return [];
    return keosParsel($sunucu, $orta, ($il === 'izmir' ? 'İZMİR' : strtoupper($il)) . " $ilce", $mah === 'yok' ? '' : $mah, "$ada/$parsel", $alan);
}
function burdur(...$x): ?array { return keosIl('burdur', ...$x); }
function antalya(...$x): ?array { return keosIl('antalya', ...$x); }
function izmir(...$x): ?array { return keosIl('izmir', ...$x); }
