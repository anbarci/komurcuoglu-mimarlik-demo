#!/bin/sh
# Siteyi yükler: git'teki son hâl (araclar ve test hariç)
#   sh araclar/vds_yukle.sh        → https://156.233.34.80/oto.html
#   sh araclar/vds_yukle.sh demo   → https://demo.dijitalvarolus.com/komurcuoglu/ (hikm3t VPS)
set -e
SUNUCU=root@156.233.34.80
ANAHTAR="$HOME/.ssh/oracle_ed25519"
HEDEF=/var/www/komurcuoglu; SAHIP=www-data; ADRES=https://156.233.34.80/oto.html
if [ "$1" = demo ]; then
  SUNUCU=root@77.73.20.45
  ANAHTAR="$HOME/.ssh/hikm3t_ed25519"
  HEDEF=/home/dijitalvarolus-demo/htdocs/demo.dijitalvarolus.com/komurcuoglu; SAHIP=dijitalvarolus-demo; ADRES=https://demo.dijitalvarolus.com/komurcuoglu/
fi
GECICI=$(mktemp -d)
git -C "$(dirname "$0")/.." archive HEAD | tar -x -C "$GECICI"
SURUM=$(git -C "$(dirname "$0")/.." rev-parse --short HEAD)
# tarayıcı eski css/js'yi önbellekten getirmesin: her yüklemede adres değişir
sed -i '' -E "s/(site-oto\.css|app-oto\.js|arsa-olcum\.js|teklif-pdf\.js)\"/\1?v=$SURUM\"/g" "$GECICI/oto.html"
# Burdur merkez, Aliağa ve Aksu rehberleri yurt dışındaki demo sunucusuna yanıt vermiyor
if [ "$1" = demo ]; then
  sed -i '' -E 's#<option value="(burdur|izmir)">[^<]*</option>##g' "$GECICI/oto.html"
  sed -i '' "/^        'AKSU' =>/d" "$GECICI/parsel-keos.php"
fi
chmod -R a+rX "$GECICI" # sahiplik değişene kadar ziyaretçi yeni dosyada 403 almasın
rsync -az --delete --exclude araclar --exclude test --exclude .onbellek -e "ssh -i $ANAHTAR -o BatchMode=yes" "$GECICI/" "$SUNUCU:$HEDEF/"
ssh -i "$ANAHTAR" -o BatchMode=yes "$SUNUCU" "mkdir -p $HEDEF/.onbellek && chown -R $SAHIP:$SAHIP $HEDEF"
rm -rf "$GECICI"
echo "yüklendi: $ADRES"
