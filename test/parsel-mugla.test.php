<?php // php -d zend.assertions=1 -d assert.exception=1 test/parsel-mugla.test.php : dilim koordinatından enlem/boylama, GML'den sınır
require __DIR__ . '/../parsel-mugla.php';
[$b, $e] = tmDerece(529036.59564568347, 4101571.121707621, 27); // beklenen: PROJ, +proj=tmerc GRS80
assert(abs($b - 27.326403696) < 1e-8 && abs($e - 37.045146936) < 1e-8);
$halka = fn($tur, $x, $boy) => "<gml:{$tur}BoundaryIs><gml:LinearRing><gml:coordinates decimal=\".\" cs=\",\" ts=\" \">"
    . implode(' ', array_map(fn($p) => ($x + $p[0] * $boy) . ',' . (4100000 + $x - 500000 + $p[1] * $boy) . ',0', [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]])) . "</gml:coordinates></gml:LinearRing></gml:{$tur}BoundaryIs>";
$g = gmlGeometri('<gml:Polygon srsName="EPSG:5253">' . $halka('outer', 500000, 100) . $halka('inner', 500020, 10) . '</gml:Polygon>', 27);
assert($g['type'] === 'Polygon' && count($g['coordinates']) === 2 && $g['coordinates'][0][0][0] == 27);
$g = gmlGeometri(str_repeat('<gml:Polygon>' . $halka('outer', 500000, 100) . '</gml:Polygon>', 2), 27);
assert($g['type'] === 'MultiPolygon' && count($g['coordinates']) === 2);
assert(gmlGeometri('<Data />', 27) === null);
assert(mugla('parsel', 'BODRUM', "X' OR 1=1", 1, 1) === [] && mugla('parsel', 'YOK', 'YAHŞİ', 1, 1) === []);
assert(array_column(mugla('mahalle', 'MİLAS', '', null, null), 'ad')[134] === 'Listede yok' && count(mugla('ilce', '', '', null, null)) === 5);
assert(mugla('parsel', 'DATÇA', "X' OR 1=1", 1, 1) === []);
$_SERVER['HTTP_HOST'] = 'demo.dijitalvarolus.com';
assert(array_column(mugla('ilce', '', '', null, null), 'ad') === ['DATÇA', 'BODRUM', 'MENTEŞE', 'SEYDİKEMER']);
echo "tamam\n";
