#!/bin/bash
# Get a rough written draft of what is sung, to help you write lyrics.txt.
#   ./words.sh songs/my-song
cd "$(dirname "$0")" || exit 1
if [ -z "$1" ]; then echo "Usage:  ./words.sh songs/<song-folder>"; exit 1; fi
exec ./venv/bin/python tools/transcribe.py "$@"
