#!/bin/bash
# Työkaluissa on polkuja muotoa /home/claude/...; tämä linkittää ne tähän repoon.
set -e; R=$(cd "$(dirname "$0")" && pwd); mkdir -p /home/claude/sc
for a in testi:peli gnmt:gnmt puvut:puvut src3:src3 v2:v2; do ln -sfn "$R/${a#*:}" "/home/claude/${a%%:*}"; done
ln -sfn "$R/studio" "$R/peli/luk"
(cd /home/claude/sc && [ -d node_modules/three ] || (cd /home/claude/sc && npm init -y >/dev/null && npm i three@0.147.0 >/dev/null))
pip install --break-system-packages -q pillow numpy scipy trimesh playwright || true
python3 -m playwright install chromium || true
