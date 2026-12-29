<?php // php -d zend.assertions=1 -d assert.exception=1 test/parsel-mugla.test.php : ağa çıkmadan; mahalle listesi ve aynı numaralı parsellerden seçim
require __DIR__ . '/../parsel-mugla.php';
$m = fn($bugun, $tapu) => ['attributes' => ['mahallead' => $bugun, 'tapu_mah_adi' => $tapu]];
assert(array_column(muglaMahalle([$m('Kısırlar', 'KISIRLAR'), $m('Kısırlar', 'MUMCULAR'), $m('İnlice', 'İNLİCE'), $m('Seki', null), $m('Seki', 'Y.ESENKÖY')]), 'ad') === ['Kısırlar', 'İnlice', 'Seki', 'MUMCULAR', 'Y.ESENKÖY']);
$p = fn($x, $bugun, $tapu, $alan = 857.83) => ['geometry' => ['type' => 'Polygon', 'coordinates' => [[[$x, 37], [29, 37], [29, 38], [$x, 37]]]],
    'properties' => ['ilcead' => 'Milas', 'mahallead' => $bugun, 'tapu_mah_adi' => $tapu, 'tapuyuzolcumu' => $alan, 'tapucinsaciklama' => ' Arsa']];
$bir = muglaSec([$p(27, 'Ulaş', 'KALINAĞIL'), $p(28, 'Kalınağıl', 'ULAŞ')], 'Kalınağıl', '1/2'); // tapuda Kalınağıl yazan seçilir
assert($bir['yer'] === 'Ulaş' && $bir['alan'] === 857.83 && $bir['nitelik'] === 'Arsa' && $bir['ozet'] === 'MUĞLA Milas Kalınağıl 1/2');
assert(muglaSec([$p(27, 'Seki', null, null)], 'Seki', '1/2')['alan'] === 0.0); // tapu adı boşsa bugünkü mahalleyle bulunur
assert(count(muglaSec([$p(27, 'Seki', 'SEKİ'), $p(28, 'Seki', 'SEKİ'), $p(28, 'Seki', 'SEKİ')], 'Seki', '1/2')['secenek']) === 2);
assert(muglaSec([], 'Seki', '1/2') === []);
assert(count(mugla('ilce', '', '', null, null)) === 13 && mugla('mahalle', "Ula' OR 1=1", '', null, null) === []);
echo "tamam\n";
