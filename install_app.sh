#!/bin/bash
# Makes "Lyric Video Studio" in your Applications folder, so the Studio
# opens with a click instead of a Terminal command. Run it again after
# moving the LyricVideo folder.
cd "$(dirname "$0")" || exit 1
./venv/bin/python tools/make_app.py
