<?php
// Teklif PDF'i: sitenin ürettiği PDF'i saklar (POST) ve 30 gün boyunca tahmin edilemez adresinden açar (GET ?d=...).
$DIZIN = __DIR__ . '/.onbellek/teklif';
$OMUR = 30 * 86400;
$hata = function (int $kod, string $m) { http_response_code($kod); header('Content-Type: application/json; charset=utf-8'); exit(json_encode(['hata' => $m], JSON_UNESCAPED_UNICODE)); };
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $d = $_GET['d'] ?? '';
    $f = is_string($d) && preg_match('/\A[a-f0-9]{20}\z/', $d) ? "$DIZIN/$d.pdf" : '';
    if (!$f || !is_file($f) || filemtime($f) < time() - $OMUR) { http_response_code(404); header('Content-Type: text/plain; charset=utf-8'); exit('Bu teklif bulunamadı ya da süresi doldu.'); }
    header('Content-Type: application/pdf');
    header('Content-Length: ' . filesize($f));
    header('Content-Disposition: inline; filename="komurcuoglu-teklif-istegi.pdf"');
    header('Cache-Control: private, max-age=3600');
    readfile($f);
    exit;
}

// başka sitenin formu gönderemesin: bu içerik türü tarayıcıda ön izin ister
if (($_SERVER['CONTENT_TYPE'] ?? '') !== 'application/pdf') $hata(415, 'PDF bekleniyor');
$pdf = file_get_contents('php://input', false, null, 0, 1000001);
if (strlen($pdf) > 1000000) $hata(413, 'Dosya çok büyük');

// Yalnız sitenin ürettiği yapı kabul edilir: JPEG sayfalar çıkarılınca bağlantı, betik ya da başka nesne kalmamalı
$yer = 0; $kalan = ''; $sayfa = 0;
while (preg_match('~/Filter/DCTDecode/Length (\d{1,7})>>stream\n~', $pdf, $e, PREG_OFFSET_CAPTURE, $yer)) {
    $bas = $e[0][1] + strlen($e[0][0]); $boy = (int)$e[1][0];
    $r = @getimagesizefromstring(substr($pdf, $bas, $boy));
    if (!$r || $r[2] !== IMAGETYPE_JPEG || $r[0] !== 1240 || $r[1] !== 1754) $hata(400, 'Geçersiz dosya');
    $kalan .= substr($pdf, $yer, $bas - $yer); $yer = $bas + $boy; $sayfa++;
}
$kalan .= substr($pdf, $yer);
preg_match_all('~/([^\s/<>\[\]()]*)~', $kalan, $adlar);
$izinli = ['Type', 'Catalog', 'Pages', 'Count', 'Kids', 'Page', 'Parent', 'MediaBox', 'Resources', 'XObject', 'R', 'Contents', 'Length', 'Subtype', 'Image', 'Width', 'Height', 'ColorSpace', 'DeviceRGB', 'BitsPerComponent', 'Filter', 'DCTDecode', 'Size', 'Root'];
if (strncmp($pdf, "%PDF-1.4\n", 9) || !$sayfa || $sayfa > 6 || strlen($kalan) > 8000 || strpos($kalan, '(') !== false || array_diff($adlar[1], $izinli)) $hata(400, 'Geçersiz dosya');

if (!is_dir($DIZIN) && !@mkdir($DIZIN, 0700, true) && !is_dir($DIZIN)) $hata(500, 'Kaydedilemedi');
$kilit = fopen("$DIZIN/kilit", 'c+');
if (!$kilit || !flock($kilit, LOCK_EX)) $hata(500, 'Kaydedilemedi');
foreach (glob("$DIZIN/*.pdf") as $f) if (filemtime($f) < time() - $OMUR) unlink($f);
// kilit dosyası bugünün sayımını tutar: kişi başı günde 30, toplam 1000 dosya
$sayim = json_decode(stream_get_contents($kilit), true) ?: [];
if (($sayim['gun'] ?? '') !== date('Y-m-d')) $sayim = ['gun' => date('Y-m-d')];
$kim = substr(hash('sha256', $sayim['gun'] . $_SERVER['REMOTE_ADDR']), 0, 16);
if (($sayim[$kim] ?? 0) >= 30 || count(glob("$DIZIN/*.pdf")) >= 1000) $hata(429, 'Çok fazla istek');
$d = bin2hex(random_bytes(10));
if (file_put_contents("$DIZIN/$d.pdf", $pdf) !== strlen($pdf)) { @unlink("$DIZIN/$d.pdf"); $hata(500, 'Kaydedilemedi'); }
$sayim[$kim] = ($sayim[$kim] ?? 0) + 1;
rewind($kilit); ftruncate($kilit, 0); fwrite($kilit, json_encode($sayim)); fclose($kilit);
header('Content-Type: application/json');
// kısa adresi nginx çevirir (araclar/nginx-teklif.conf); yereldeki php -S çeviremez
echo json_encode(['yol' => PHP_SAPI === 'cli-server' ? "teklif.php?d=$d" : "teklif/$d.pdf"], JSON_UNESCAPED_SLASHES);
