#!/bin/bash
# Make a new theme (a new set of background scenes).
#   ./new_theme.sh                 (it will ask you questions)
#   ./new_theme.sh khatu-shyam --copy-from baba-ramdev
cd "$(dirname "$0")" || exit 1
exec ./venv/bin/python tools/new_theme.py "$@"
