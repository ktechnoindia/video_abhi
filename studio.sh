#!/bin/bash
# Lyric Video Studio - everything in one web page.
#   ./studio.sh
cd "$(dirname "$0")" || exit 1
exec ./venv/bin/python tools/studio.py "$@"
