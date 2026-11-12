#!/bin/bash
# Step 4 - render the finished video plus a YouTube thumbnail.
#   ./make.sh songs/my-bhajan
cd "$(dirname "$0")" || exit 1
if [ -z "$1" ]; then echo "Usage:  ./make.sh songs/<song-folder>"; exit 1; fi
SONG="$1"; shift
./venv/bin/python tools/render.py "$SONG" "$@" || exit 1
DIR=$(./venv/bin/python -c "import sys;sys.path.insert(0,\"tools\");import lvcommon as C;print(C.song_dir(sys.argv[1]))" "$SONG")
echo ""
echo "  Your files are in: $DIR"
open "$DIR" 2>/dev/null
