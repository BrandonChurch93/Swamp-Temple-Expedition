#!/bin/bash
# n4325, term 2: a listing of the three folders, read only.
R=/home/user/workspace/Swamp-Temple-Expedition
for F in /dev/shm/hands-suite/work/test-site /dev/shm/hands-suite/work/test-page /dev/shm/hands-suite/work/test-hands-route; do
  echo "## $F"
  echo "du -sm: $(du -sm "$F" | cut -f1) MB"
  echo "files: $(find "$F" -xdev -type f | wc -l); folders: $(find "$F" -xdev -type d | wc -l); other kinds (links, pipes, devices): $(find "$F" -xdev ! -type f ! -type d | wc -l)"
  echo "top: $(find "$F" -mindepth 1 -maxdepth 1 -printf '%f (%y, %TY-%Tm-%Td %TH:%TM) ' )"
  echo "sound files (wav mp3 ogg oga flac m4a aac opus aif aiff wma mid): $(find "$F" -xdev -type f \( -iname '*.wav' -o -iname '*.mp3' -o -iname '*.ogg' -o -iname '*.oga' -o -iname '*.flac' -o -iname '*.m4a' -o -iname '*.aac' -o -iname '*.opus' -o -iname '*.aif' -o -iname '*.aiff' -o -iname '*.wma' -o -iname '*.mid' \) | wc -l)"
  echo "film or clip files (mp4 mov webm mkv avi m4v gif mpg mpeg ts y4m): $(find "$F" -xdev -type f \( -iname '*.mp4' -o -iname '*.mov' -o -iname '*.webm' -o -iname '*.mkv' -o -iname '*.avi' -o -iname '*.m4v' -o -iname '*.gif' -o -iname '*.mpg' -o -iname '*.mpeg' -o -iname '*.ts' -o -iname '*.y4m' \) | wc -l)"
  echo "a .git (any kind): $(find "$F" -xdev -name '.git' | wc -l)"
  echo "links: $(find "$F" -xdev -type l | wc -l); links leading out of the folder: $(find "$F" -xdev -type l -printf '%p\n' | while read -r L; do T=$(readlink -f "$L"); case "$T" in "$F"/*) ;; *) echo "$L";; esac; done | wc -l)"
  echo "Blender files (.blend .blend1 .blend2): $(find "$F" -xdev -type f \( -iname '*.blend' -o -iname '*.blend[0-9]' \) | wc -l)"
  echo "kinds of file by ending: $(find "$F" -xdev -type f -printf '%f\n' | sed 's/.*\.//' | sort | uniq -c | sort -rn | awk '{printf "%s %s; ", $2, $1}')"
  for S in $(find "$F" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort); do
    N=$(find "$F/$S" -xdev -type f | wc -l)
    # files of this built site that today's build of the repo (dist) does not hold under the same name
    X=$( (cd "$F/$S" && find . -xdev -type f | sort) | comm -23 - <(cd $R/dist && find . -xdev -type f | sort) | wc -l)
    # files under models, sound, textures that are not byte for byte a file of the repo's public folder
    echo "  $S: $(du -sm "$F/$S" | cut -f1) MB, $N files, newest $(find "$F/$S" -xdev -type f -printf '%TY-%Tm-%Td %TH:%TM\n' | sort | tail -1), oldest $(find "$F/$S" -xdev -type f -printf '%TY-%Tm-%Td %TH:%TM\n' | sort | head -1); names that today's dist does not hold: $X"
  done
  echo
done
