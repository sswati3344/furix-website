#!/usr/bin/env bash
# Placeholder media from Pexels (free license, https://www.pexels.com/license/).
# Owner replaces these with real product renders before launch.
set -euo pipefail
mkdir -p public/assets/img/raw public/assets/fonts
img() { curl -sL "https://images.pexels.com/photos/$1/pexels-photo-$1.jpeg?auto=compress&cs=tinysrgb&w=${2:-1600}" -o "public/assets/img/raw/$1.jpg"; }
# candidates: living/sofa
for id in 1571460 1571459 1643383 1648776 1866149 2089698 1457842 276724; do img $id; done
# kitchen
for id in 2724749 2062426 3214064 1080721 2724748 1599791; do img $id; done
# bedroom
for id in 1454806 90317 1743229 2082087 3773575; do img $id; done
# office / commercial
for id in 1957477 667838 245240 1170412 380768; do img $id; done
# bathroom / wardrobe / detail
for id in 1909791 342800 6585757 271624 2251247 1329711; do img $id; done
# workshop / joinery / material (d2m)
for id in 1094767 175709 3822843 5974053 1094770 3637786 1216589 2820884; do img $id; done
# dark architectural (hero candidates)
for id in 1123262 2079249 3288102 2098405 6480707 7031406; do img $id 2400; done
# fonts: Fraunces (display) + Sora (body) via Google Fonts CSS API
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
curl -s -A "$UA" "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,300;0,400;0,500;1,400&family=Sora:wght@300;400;500;600&display=swap" -o /tmp/fonts.css
grep -o 'https://fonts.gstatic.com/[^)]*\.woff2' /tmp/fonts.css | sort -u | while read -r u; do curl -s "$u" -o "public/assets/fonts/$(basename "$u")"; done
cp /tmp/fonts.css public/assets/fonts/source.css
echo "images: $(ls public/assets/img/raw | wc -l), fonts: $(ls public/assets/fonts/*.woff2 2>/dev/null | wc -l)"
