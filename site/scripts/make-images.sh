#!/bin/sh
# Regenerates the homepage images in site/public/images from the originals in assets/.
# Needs ImageMagick (magick) and cwebp. Run from the repository root.
set -eu

src=assets
ex=assets/examples
out=site/public/images
mkdir -p "$out"

webp() {
  cwebp -quiet -q "$2" -m 6 "$1" -o "$3"
}

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# The full-width hero comparison, at two widths for srcset. Both images get the 4K result's
# aspect ratio. The before side starts from a 540p copy of the original (968 x 540), so the
# difference reads at a glance; the page's caption says so. It is enlarged with bicubic
# resampling, and the 4K result is scaled down.
magick "$ex/launch-original.jpg" -filter Lanczos -resize x540 "$tmp/hero-540p.png"
for w in 1280 2400; do
  h=$((w * 2143 / 3840))
  magick "$tmp/hero-540p.png" -filter Catrom -resize "${w}x${h}!" "$tmp/hero-original.png"
  magick "$ex/launch-seedvr2-4k.webp" -filter Lanczos -resize "${w}x${h}!" "$tmp/hero-seedvr2.png"
  webp "$tmp/hero-original.png" 78 "$out/rocket-launch-original-$w.webp"
  webp "$tmp/hero-seedvr2.png" 78 "$out/rocket-launch-seedvr2-$w.webp"
done

# App window, shown below the examples.
webp "$ex/mugi-screenshot.png" 82 "$out/mugi-app-window-seedvr2-upscale.webp"

# Social card, 1200 x 630. JPEG because some link previews do not read WebP.
magick "$ex/mugi-screenshot-social.png" -resize 1200x630^ -gravity center -extent 1200x630 \
  -quality 86 "$out/mugi-social-card.jpg"

# Before and after pairs. Each pair shares one size so the comparison slider lines up.
# The originals are enlarged with plain bicubic resampling, the way a browser or viewer would.
webp "$ex/launch-original-detail.png" 85 "$out/rocket-launch-detail-original.webp"
webp "$ex/launch-seedvr2-detail.png" 85 "$out/rocket-launch-detail-seedvr2.webp"

magick "$ex/painting-original.jpg" -filter Catrom -resize 1000x1000 "$tmp/painting.png"
webp "$tmp/painting.png" 85 "$out/oil-painting-chefs-original.webp"
webp "$ex/painting-seedvr2-1000px.png" 85 "$out/oil-painting-chefs-seedvr2.webp"

magick "$ex/cartoon-original.jpg" -filter Catrom -resize 512x512 "$tmp/cartoon.png"
webp "$tmp/cartoon.png" 88 "$out/cartoon-cat-original.webp"
webp "$ex/cartoon-anime-6b-2x.png" 88 "$out/cartoon-cat-anime-6b.webp"

# Icons. The tight icon in assets/ has no transparent margin, so it reads well at small sizes.
magick "$src/mugi-icon.png" -resize 512x512 -strip -colors 256 "$out/mugi-icon-512.png"
magick "$src/mugi-icon.png" -resize 180x180 -background white -gravity center -extent 180x180 \
  site/public/apple-touch-icon.png
magick "$src/mugi-icon.png" -resize 32x32 site/public/favicon-32.png
magick "$src/mugi-icon.png" -define icon:auto-resize=48,32,16 site/public/favicon.ico
magick "$src/mugi-icon.png" -resize 192x192 "$tmp/icon-192.png"
cwebp -quiet -q 90 "$tmp/icon-192.png" -o "$out/mugi-icon-192.webp"
