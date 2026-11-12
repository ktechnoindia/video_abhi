#!/bin/bash
# Checks that the studio is working properly.
# Run this after anything changes, before you trust a render.
cd "$(dirname "$0")" || exit 1
PY=./venv/bin/python
[ -x "$PY" ] || PY=python3
fail=0

echo ""
echo "1. The parts that work out the timing"
echo "   -----------------------------------"
"$PY" -I tests/test_core.py || fail=1

echo ""
echo "2. The songs in your studio"
echo "   -------------------------"
"$PY" -I tests/test_songs.py || fail=1

echo ""
echo "3. The themes and the pages"
echo "   -------------------------"
"$PY" -I tests/test_files.py || fail=1

echo ""
if [ "$fail" = 0 ]; then
  echo "Everything passed. The studio is fine."
else
  echo "Something failed above. Look at the lines marked FAIL."
fi
exit $fail
