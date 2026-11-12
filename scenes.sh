#!/bin/bash
# Make a contact sheet picture of every scene in a theme.
#   ./scenes.sh baba-ramdev
cd "$(dirname "$0")" || exit 1
THEME="${1:-baba-ramdev}"
./venv/bin/python tools/render.py --sheet --theme "$THEME" || exit 1
open "themes/$THEME/contact-sheet.png" 2>/dev/null
