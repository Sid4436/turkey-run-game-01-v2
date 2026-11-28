#!/bin/bash
# Takes the four screenshots with headless Chromium from the running local server (node serve.ts)
# and writes them as JPEGs into screenshots/. Usage: CHROME=<chrome binary> tools/shots.sh
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-chromium}"
TMP=$(mktemp -d)
shoot() { # scene
  "$CHROME" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=1280,800 \
    --virtual-time-budget=5000 --screenshot="$TMP/$1.png" "http://localhost:8080/?shot=$1&seed=1" >/dev/null 2>&1
}
for scene in title kitchen barn escaped; do shoot $scene; done
# The canvas sits in the same place in every shot: find it on the bright title screen, then crop
# each shot to it and save at the game's own 960x540.
python3 - "$TMP" <<'EOF'
import sys
from PIL import Image, ImageChops
tmp = sys.argv[1]
title = Image.open(f'{tmp}/title.png').convert('RGB')
bg = Image.new('RGB', title.size, (0x2b, 0x1a, 0x12))
box = ImageChops.difference(title, bg).point(lambda v: 255 if v > 24 else 0).getbbox()
# the canvas is 16:9 and fills the width; the title's dark edges can trim the found box a little
width = title.size[0]
box = (0, box[1], width, box[1] + round(width * 9 / 16))
for scene, name in [('kitchen', '1-kitchen-chase'), ('title', '2-title'), ('barn', '3-barn-search'), ('escaped', '4-escaped')]:
    Image.open(f'{tmp}/{scene}.png').convert('RGB').crop(box).resize((960, 540), Image.LANCZOS).save(f'screenshots/{name}.jpg', quality=86)
print('canvas box', box)
EOF
rm -rf "$TMP"
ls -l screenshots
