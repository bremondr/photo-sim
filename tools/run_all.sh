#!/usr/bin/env bash
# Run every screenshot script into one folder: tools/run_all.sh <outdir>
set -e
cd "$(dirname "$0")/.."
export PHOTO_SIM_SHOTS="${1:-shots/run}"
python3 tools/scn.py a
python3 tools/vtop.py
python3 tools/v3d.py d
python3 tools/protoshot.py p
python3 tools/states.py
python3 tools/inter.py
