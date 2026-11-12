#!/bin/bash
# Step 2 - open the tap-along timing editor in your browser.
#   ./fix.sh songs/my-bhajan
cd "$(dirname "$0")" || exit 1
if [ -z "$1" ]; then echo "Usage:  ./fix.sh songs/<song-folder>"; exit 1; fi
exec ./venv/bin/python tools/editor.py "$@"
