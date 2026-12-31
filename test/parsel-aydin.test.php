<?php // php test/parsel-aydin.test.php : SVG'den koordinat çıkarma (delik ve iki parça)
require __DIR__ . '/../parsel-aydin.php';
$kare = fn($x, $y, $b, $ters = false) => 'M' . implode(' L', array_map(fn($p) => "$p[0] $p[1]", $ters
    ? [[$x, $y], [$x, $y + $b], [$x + $b, $y + $b], [$x + $b, $y], [$x, $y]] : [[$x, $y], [$x + $b, $y], [$x + $b, $y + $b], [$x, $y + $b], [$x, $y]])) . ' ';
$svg = fn($d) => '<g transform="matrix(1 0 0 -1 500 500)">' . "\n<path d=\"{$d}Z \" /></g><path d=\"M0 0 L1 1 L2 0 Z\"/>";
$k = [3000000, 4500000, 3001000, 4501000];
$g = svgGeometri($svg($kare(-100, -100, 200) . $kare(-20, -20, 40, true)), $k, 1000);
assert($g['type'] === 'Polygon' && count($g['coordinates']) === 2);
[$x, $y] = $g['coordinates'][0][0]; // resmin ortasından 100 m sol alt
assert(abs(deg2rad($x) * 6378137 - 3000400) < .01 && abs(log(tan(M_PI / 4 + deg2rad($y) / 2)) * 6378137 - 4500400) < .01);
$g = svgGeometri($svg($kare(-100, -100, 50) . $kare(100, 100, 80) . $kare(110, 110, 10, true)), $k, 1000);
assert($g['type'] === 'MultiPolygon' && count($g['coordinates'][0]) === 2 && count($g['coordinates'][1]) === 1);
$g = svgGeometri($svg($kare(-100, -100, 200) . 'M-100 0 L-50 20 L-50 -20 L-100 0 '), $k, 1000); // delik dış sınıra bir köşesinden değiyor
assert(count($g['coordinates']) === 2);
assert(svgGeometri('<svg/>', $k, 1000) === null);
echo "tamam\n";
