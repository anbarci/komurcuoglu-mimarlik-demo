<?php // php -d zend.assertions=1 -d assert.exception=1 test/parsel-burdur.test.php : dilim koordinatından enlem/boylama, GML'den sınır, girdinin süzülmesi
require __DIR__ . '/../parsel-burdur.php';
[$b, $e] = tmDerece(529036.59564568347, 4101571.121707621, 27); // beklenen: PROJ, +proj=tmerc GRS80
assert(abs($b - 27.326403696) < 1e-8 && abs($e - 37.045146936) < 1e-8);
$halka = fn($tur, $x, $boy) => "<gml:{$tur}BoundaryIs><gml:LinearRing><gml:coordinates decimal=\".\" cs=\",\" ts=\" \">"
    . implode(' ', array_map(fn($p) => ($x + $p[0] * $boy) . ',' . (4100000 + $x - 500000 + $p[1] * $boy) . ',0', [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])) . "</gml:coordinates></gml:LinearRing></gml:{$tur}BoundaryIs>";
$g = gmlGeometri('<gml:Polygon srsName="EPSG:5253">' . $halka('outer', 500000, 100) . $halka('inner', 500020, 10) . '</gml:Polygon>', 27);
assert($g['type'] === 'Polygon' && count($g['coordinates']) === 2 && $g['coordinates'][0][0][0] == 27);
$g = gmlGeometri(str_repeat('<gml:Polygon>' . $halka('outer', 500000, 100) . '</gml:Polygon>', 2), 27);
assert($g['type'] === 'MultiPolygon' && count($g['coordinates']) === 2);
assert(gmlGeometri('<Data />', 27) === null);
$m = burdur('mahalle', 'MERKEZ', '', null, null);
assert(count($m) === 85 && end($m)['son'] === 1);
foreach ($m as $x) assert(preg_match('/^[\p{L}\d .()\/-]{1,80}$/u', $x['id']) === 1); // parsel.php'nin girdi süzgeci
assert(burdur('parsel', 'MERKEZ', "X' OR 1=1", 1, 1) === [] && burdur('parsel', 'BUCAK', 'yok', 1, 1) === []);
echo "tamam\n";
