#!/bin/bash
# Check that everything is still installed and working.
cd "$(dirname "$0")" || exit 1
exec ./venv/bin/python tools/doctor.py "$@"
