#!/bin/bash
# Step 1 - work out when each lyric line is sung.
#   ./sync.sh songs/my-bhajan
cd "$(dirname "$0")" || exit 1
if [ -z "$1" ]; then echo "Usage:  ./sync.sh songs/<song-folder>"; exit 1; fi
exec ./venv/bin/python tools/sync.py "$@"
