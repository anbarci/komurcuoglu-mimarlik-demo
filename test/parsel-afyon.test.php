<?php // php test/parsel-afyon.test.php : aynı numarada çift kayıt, yinelenen çizim, boş sonuç
require __DIR__ . '/../parsel-afyon.php';
$f = fn($x, $alan, $tarih) => ['geometry' => ['type' => 'Polygon', 'coordinates' => [[[$x, 38], [$x + 1, 38], [$x, 39], [$x, 38]]]],
    'properties' => ['tapualan' => $alan, 'tapucinsaciklama' => ' ', 'sistemkayittarihi' => $tarih]];
$s = afyonParsel([$f(30, 0, 1), $f(31, 715.69, 2)], 'SANDIKLI', 'SORKUN', 364, 1);
assert(count($s['secenek']) === 2 && $s['secenek'][0]['alan'] === 715.69 && $s['secenek'][0]['nitelik'] === '');
$s = afyonParsel([$f(30, 5, 1), $f(30, 5, 2)], 'A', 'B', 0, 1);
assert(!isset($s['secenek']) && $s['ozet'] === 'AFYONKARAHİSAR A B 0/1');
assert(afyonParsel([], 'A', 'B', 0, 1) === []);
echo "tamam\n";
