# tools_builder, n4642 (2): the take of the mend against the take of the mend with the cut merged, tick by tick.
import sys, math
def rd(p):
    return [l.split() for l in open(p)]
a = rd(sys.argv[1]); b = rd(sys.argv[2])
print('ticks: the mend %d; the mend with the cut %d; added %d' % (len(a), len(b), len(b) - len(a)))
first = next((i for i in range(min(len(a), len(b))) if a[i][2] != b[i][2]), None)
print('the first tick whose inputs differ: %s (the same through tick %s)' % (first, None if first is None else first - 1))
print('the input of that tick: the mend %s, the mend with the cut %s (a sum of the tick\'s inputs, 16 letters)' % (a[first][2], b[first][2]))
