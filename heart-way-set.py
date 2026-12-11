# Sets inside.bounceTimesByArea["8"].times of config/look.json to the number given, by text, the rest of the file as it is.
import json, re, sys
p = 'config/look.json'; s = open(p).read(); new = sys.argv[1]
i = s.index('"bounceTimesByArea": {'); j = s.index('"8": {', i); k = s.index('"times": ', j)
m = re.match(r'"times": ([0-9.]+)', s[k:]); assert m and k - j < 20, (k - j)
s = s[:k] + '"times": ' + new + s[k + m.end():]
open(p, 'w').write(s)
L = json.load(open(p)); print('was', m.group(1), 'now', L['inside']['bounceTimesByArea']['8']['times'])
