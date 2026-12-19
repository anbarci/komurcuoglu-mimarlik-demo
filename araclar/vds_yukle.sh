#!/bin/sh
# Siteyi VDS'e yükler: git'teki son hâl (araclar ve test hariç) → /var/www/komurcuoglu
set -e
SUNUCU=root@156.233.34.80
ANAHTAR="$HOME/.ssh/oracle_ed25519"
GECICI=$(mktemp -d)
git -C "$(dirname "$0")/.." archive HEAD | tar -x -C "$GECICI"
rsync -az --delete --exclude araclar --exclude test --exclude .onbellek -e "ssh -i $ANAHTAR -o BatchMode=yes" "$GECICI/" "$SUNUCU:/var/www/komurcuoglu/"
ssh -i "$ANAHTAR" -o BatchMode=yes "$SUNUCU" 'mkdir -p /var/www/komurcuoglu/.onbellek && chown -R www-data:www-data /var/www/komurcuoglu'
rm -rf "$GECICI"
echo "yüklendi: https://156.233.34.80/oto.html"
