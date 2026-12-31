<?php // php -d zend.assertions=1 -d assert.exception=1 test/parsel.test.php : parsel.php'yi geçici klasörde, belediye yerine taklit servisle çalıştırır (ağa çıkmaz)
$d = sys_get_temp_dir() . '/parsel-test-' . getmypid(); mkdir($d);
$port = 4931; $kok = "http://127.0.0.1:$port";
file_put_contents("$d/parsel.php", str_replace('https://cbsportal.denizli.bel.tr/server/rest/services/megsis/tkgm_parsel/MapServer', "$kok/taklit.php", file_get_contents(__DIR__ . '/../parsel.php'), $n));
assert($n === 1);
file_put_contents("$d/taklit.php", <<<'P'
<?php $w = $_GET['where']; $g = fn($x) => ['type' => 'Polygon', 'coordinates' => [[[$x, 37], [$x + .001, 37], [$x, 37.001], [$x, 37]]]];
$f = fn($x, $a) => ['geometry' => $g($x), 'properties' => ['tapualan' => $a, 'tapucinsaciklama' => 'Arsa', 'tapumahallead' => 'X', 'ilcead' => 'Y']];
if (strpos($w, 'ilce_objectid') === 0) exit('{"features":[]}');
if ($w === '1=1') exit('{"features":[{"attributes":{"ilcead":"Çal","ilce_objectid_tapu":5}},{"attributes":{"ilcead":null,"ilce_objectid_tapu":6}}]}');
if (strpos($w, "adano='1'")) exit(json_encode(['features' => [$f(29, 100)]]));
if (strpos($w, "adano='2'")) exit(json_encode(['features' => [$f(29, 100), $f(29, 100)]])); // iki kez yazılmış aynı parsel
if (strpos($w, "adano='3'")) exit(json_encode(['features' => [$f(29, 100), $f(30, 200)]])); // aynı numarada iki ayrı parsel
exit('{"features":[]}');
P);
file_put_contents("$d/parsel-aydin.php", <<<'P'
<?php function aydin($t, $ilce, $mah, $ada, $parsel) {
    if (is_file(__DIR__ . '/kapali')) return null;
    if ($t === 'mahalle') return [];
    if ($ada === 8) return ['nitelik' => "a\xDEb"];
    return $t === 'parsel' && $ada === 9 ? [] : ['ozet' => "$ilce|$mah|$ada/$parsel"];
}
P);
$s = proc_open(['php', '-S', "127.0.0.1:$port", '-t', $d], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $b, $d, ['PHP_CLI_SERVER_WORKERS' => '4'] + getenv());
register_shutdown_function(function () use ($s, $d) {
    $p = proc_get_status($s)['pid']; exec("pkill -P $p"); proc_terminate($s);
    exec('rm -rf ' . escapeshellarg($d));
});
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);
$al = function (string $q) use ($kok) {
    $c = curl_init("$kok/parsel.php?$q"); curl_setopt($c, CURLOPT_RETURNTRANSFER, true); $y = curl_exec($c);
    return [curl_getinfo($c, CURLINFO_HTTP_CODE), json_decode($y, true)];
};
// Denizli
assert($al('t=ilce') === [200, [['ad' => 'Çal', 'id' => 5]]]);
assert($al('t=parsel&m=1&a=1&p=1')[1]['alan'] == 100);
assert(!isset($al('t=parsel&m=1&a=2&p=1')[1]['secenek']));
assert(array_column($al('t=parsel&m=1&a=3&p=1')[1]['secenek'] ?? [], 'alan', 'yer') == ['X' => 200] && count($al('t=parsel&m=1&a=3&p=1')[1]['secenek']) === 2);
assert($al('t=parsel&m=1&a=4&p=1')[0] === 404);
foreach (['', 't=parsel&m=1&a=-1&p=1', "t=parsel&m=1&a=1'&p=1", 't=mahalle', 't[]=ilce', 't=parsel&m[]=1&a=1&p=1', 't=parsel&il=yok&m=1&a=1'] as $q) assert($al($q)[0] === 400, $q);
// öteki iller
$ay = fn($a, $m = 'YEN%C4%B0') => $al("t=parsel&il=aydin&i=EFELER&m=$m&a=$a&p=1");
assert($ay(1) === [200, ['ozet' => 'EFELER|YENİ|1/1']]);
assert($ay(8)[1]['nitelik'] === "a\u{FFFD}b" && $al('t=mahalle&il=aydin&id=EFELER')[0] === 503);
assert($ay(9)[0] === 404 && $ay(1, "X'--")[0] === 400);
copy(__DIR__ . '/../parsel-keos.php', "$d/parsel-keos.php");
assert($al('t=ilce&il=antalya')[1][0]['ad'] === 'AKSU' && $al('t=ilce&il=izmir')[1][0]['ad'] === 'ALİAĞA'); // aynı dosyadaki iller birbirinin önbelleğini okumaz
touch("$d/kapali");
assert($ay(1)[0] === 200 && $ay(2)[0] === 503); // saklanan yanıt durur, yenisi alınamaz
foreach (glob("$d/.onbellek/*.json") as $f) touch($f, time() - 8 * 86400);
assert($ay(1)[0] === 200); // süresi geçmiş yanıt, hiç yanıttan iyidir
unlink("$d/kapali");
// yavaş belediye sunucunun bütün işçilerini tutamaz: aynı anda en çok 3 sorgu dışarı çıkar, saklanan yanıtlar yine açılır
$k = array_map(fn($i) => fopen("$d/.onbellek/sira$i", 'c'), [0, 1, 2]);
foreach ($k as $x) assert(flock($x, LOCK_EX | LOCK_NB)); // önceki istekler kilit bırakmamış
assert($ay(12)[0] === 503 && $ay(1)[0] === 200 && $al('t=parsel&m=1&a=5&p=1')[0] === 503);
array_map('unlink', glob("$d/.onbellek/*.json"));
assert($al('t=ilce&il=antalya')[0] === 200 && $al('t=mahalle&il=antalya&id=AKSU')[0] === 200); // dosyada yazılı listeler sıra beklemez
flock($k[1], LOCK_UN);
assert($ay(12)[0] === 200);
// eski yanıtlar birikmez
touch($eski = "$d/.onbellek/" . sha1('x') . '.json', time() - 91 * 86400);
assert($ay(11)[0] === 200); clearstatcache(); assert(!is_file($eski));
// internetsiz geliştirici kopyası aynı biçimi verir
mkdir("$d/.yerel"); $p = new PDO("sqlite:$d/.yerel/parsel.sqlite");
$p->exec("CREATE TABLE parsel(ilce_id INTEGER,ilce,mahalle_id INTEGER,mahalle,adano,parselno,geom,tapualan,nitelik)");
foreach ([[1, 100, '{"a":1}'], [3, 100, '{"a":1}'], [3, 200, '{"a":2}']] as [$a, $m2, $g]) $p->exec("INSERT INTO parsel VALUES(5,'Çal',1,'X','$a','1','$g',$m2,'Arsa')");
assert($al('t=parsel&m=1&a=1&p=1')[1]['alan'] == 100 && count($al('t=parsel&m=1&a=3&p=1')[1]['secenek']) === 2 && $al('t=parsel&m=1&a=4&p=1')[0] === 404);
echo "tamam\n";
