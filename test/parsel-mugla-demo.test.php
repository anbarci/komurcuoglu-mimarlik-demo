<?php // php -d zend.assertions=1 -d assert.exception=1 test/parsel-mugla-demo.test.php : ağa çıkmadan; listede olmayan ad reddedilir
require __DIR__ . '/../parsel-mugla-demo.php';
assert(mugla('parsel', 'BODRUM', "X' OR 1=1", 1, 1) === [] && mugla('parsel', 'YOK', 'YAHŞİ', 1, 1) === []);
assert(array_column(mugla('mahalle', 'MENTEŞE', '', null, null), 'ad')[68] === 'Listede yok' && count(mugla('ilce', '', '', null, null)) === 4);
assert(mugla('parsel', 'DATÇA', "X' OR 1=1", 1, 1) === []);
echo "tamam\n";
