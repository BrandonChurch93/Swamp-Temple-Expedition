#!/bin/sh
# usage: handin.sh <tools take>/model <bake commit>
set -e
cd /home/user/workspace/Swamp-Temple-Expedition
python3 pipeline/blender/hands/handin.py - "$1" . public agent/hands-quality-bake "$2" | cut -c1-80
python3 pipeline/blender/hands/handin.py - out/work/hq/more06 . public agent/hands-quality-bake 06c2db59 | cut -c1-80
git status --short
