#!/bin/bash
# Step 3 - render a quick 30-second test clip.
#   ./preview.sh songs/my-bhajan
cd "$(dirname "$0")" || exit 1
if [ -z "$1" ]; then echo "Usage:  ./preview.sh songs/<song-folder>  [--start 45]"; exit 1; fi
SONG="$1"; shift
./venv/bin/python tools/render.py "$SONG" --preview 30 --quality 88 "$@" || exit 1
DIR=$(./venv/bin/python -c "import sys;sys.path.insert(0,\"tools\");import lvcommon as C;print(C.song_dir(sys.argv[1]))" "$SONG")
open "$DIR/preview.mp4" 2>/dev/null
