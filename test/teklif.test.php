<?php // php -d zend.assertions=1 -d assert.exception=1 test/teklif.test.php : kaydedilen PDF'te gelen dosyanın yapısından bir şey kalmaz (ağa çıkmaz)
$d = sys_get_temp_dir() . '/teklif-test-' . getmypid(); mkdir($d); copy(__DIR__ . '/../teklif.php', "$d/teklif.php");
$s = proc_open([PHP_BINARY, '-S', '127.0.0.1:4932', '-t', $d], [1 => ['file', '/dev/null', 'w'], 2 => ['file', '/dev/null', 'w']], $b, $d);
register_shutdown_function(function () use ($s, $d) { proc_terminate($s); exec('rm -rf ' . escapeshellarg($d)); });
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', 4932); $i++) usleep(100000);
$yolla = function (string $a, string $b) {
    $c = curl_init('http://127.0.0.1:4932/teklif.php');
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_POSTFIELDS => $a . $b, CURLOPT_HTTPHEADER => ['Content-Type: application/pdf', 'X-Ilk-Boy: ' . strlen($a)]]);
    $y = curl_exec($c); return [curl_getinfo($c, CURLINFO_HTTP_CODE), json_decode($y, true)['yol'] ?? ''];
};
$jpeg = fn(int $g) => "\xFF\xD8\xFF\xC0\x00\x11\x08" . pack('nn', 1754, $g) . "\x03\x01\x11\x00\x02\x11\x00\x03\x11\x00\xFF\xD9"; // yalnız ölçü başlığı olan en küçük JPEG
$pdf = fn(string $j) => "%PDF-1.4\n/Annots 9 0 R\n<</Filter/DCTDecode/Length " . strlen($j) . ">>stream\n$j\nendstream /JavaScript(kötü)";
[$kod, $yol] = $yolla($pdf($jpeg(1240)), $pdf($jpeg(1240)));
assert($kod === 200, (string)$kod);
$c = file_get_contents("http://127.0.0.1:4932/$yol");
assert(strpos($c, 'Annots') === false && strpos($c, 'JavaScript') === false);
// xref adresleri kendi nesnelerimizi gösterir
preg_match('~startxref\n(\d+)\n%%EOF$~', $c, $e); assert(substr($c, (int)$e[1], 5) === "xref\n");
preg_match_all('~^(\d{10}) 00000 n ~m', substr($c, (int)$e[1]), $x); assert(count($x[1]) === 5);
foreach ($x[1] as $i => $y) assert(strpos($c, ($i + 1) . " 0 obj\n", (int)$y) === (int)$y);
assert($yolla($pdf($jpeg(1000)), $pdf($jpeg(1240)))[0] === 400 && $yolla('%PDF-1.4', '%PDF-1.4')[0] === 400);
echo "tamam\n";
