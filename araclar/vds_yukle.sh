#!/bin/sh
# Siteyi VDS'e yükler: git'teki son hâl (araclar ve test hariç) → /var/www/komurcuoglu
set -e
SUNUCU=root@156.233.34.80
ANAHTAR="$HOME/.ssh/oracle_ed25519"
GECICI=$(mktemp -d)
git -C "$(dirname "$0")/.." archive HEAD | tar -x -C "$GECICI"
SURUM=$(git -C "$(dirname "$0")/.." rev-parse --short HEAD)
# tarayıcı eski css/js'yi önbellekten getirmesin: her yüklemede adres değişir
sed -i '' -E "s/(site-oto\.css|app-oto\.js|arsa-olcum\.js|teklif-pdf\.js)\"/\1?v=$SURUM\"/g" "$GECICI/oto.html"
chmod -R a+rX "$GECICI" # sahiplik değişene kadar ziyaretçi yeni dosyada 403 almasın
rsync -az --delete --exclude araclar --exclude test --exclude .onbellek -e "ssh -i $ANAHTAR -o BatchMode=yes" "$GECICI/" "$SUNUCU:/var/www/komurcuoglu/"
ssh -i "$ANAHTAR" -o BatchMode=yes "$SUNUCU" 'mkdir -p /var/www/komurcuoglu/.onbellek && chown -R www-data:www-data /var/www/komurcuoglu'
rm -rf "$GECICI"
echo "yüklendi: https://156.233.34.80/oto.html"
