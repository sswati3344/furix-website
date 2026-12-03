#!/usr/bin/env bash
# Generate placeholder videos from the Pexels stills (license permits adaptation).
# Owner replaces these with real product demo footage before launch.
set -euo pipefail
mkdir -p public/assets/video
seg() { # $1 in.jpg  $2 out.mp4 : 6s slow zoom-pan segment, 1920x1080
  ffmpeg -y -loglevel error -loop 1 -i "$1" -t 6 -filter_complex \
   "scale=2400:-2,zoompan=z='1.05+0.10*on/150':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=150:s=1920x1080:fps=25" \
   -an -c:v libx264 -pix_fmt yuv420p -preset medium -crf 22 "$2"; }

# hero loop: three dark cinematic interiors
seg public/assets/img/hero-main.jpg  /tmp/h1.mp4
seg public/assets/img/hero-alt-1.jpg /tmp/h2.mp4
seg public/assets/img/hero-alt-2.jpg /tmp/h3.mp4
ffmpeg -y -loglevel error -i /tmp/h1.mp4 -i /tmp/h2.mp4 -i /tmp/h3.mp4 -filter_complex \
 "[0][1]xfade=transition=fade:duration=1:offset=5[a];[a][2]xfade=transition=fade:duration=1:offset=10" \
 -c:v libx264 -pix_fmt yuv420p -crf 22 public/assets/video/hero-loop.mp4

# showcase reel: four gallery rooms
seg public/assets/img/gallery-living-1.jpg   /tmp/s1.mp4
seg public/assets/img/gallery-kitchen-1.jpg  /tmp/s2.mp4
seg public/assets/img/gallery-wardrobe-1.jpg /tmp/s3.mp4
seg public/assets/img/gallery-office-1.jpg   /tmp/s4.mp4
ffmpeg -y -loglevel error -i /tmp/s1.mp4 -i /tmp/s2.mp4 -i /tmp/s3.mp4 -i /tmp/s4.mp4 -filter_complex \
 "[0][1]xfade=transition=fade:duration=1:offset=5[a];[a][2]xfade=transition=fade:duration=1:offset=10[b];[b][3]xfade=transition=fade:duration=1:offset=15" \
 -c:v libx264 -pix_fmt yuv420p -crf 22 public/assets/video/showcase-reel.mp4

ffmpeg -y -loglevel error -i public/assets/video/hero-loop.mp4 -vframes 1 -q:v 3 public/assets/video/hero-poster.jpg
cp public/assets/img/showcase-poster.jpg public/assets/video/showcase-poster.jpg
ls -la public/assets/video/
