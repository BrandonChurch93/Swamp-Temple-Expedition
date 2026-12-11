# The reading of addendum 007, Part A, rule 2, and the count of its rule 3. Part A itself is read first, by sed.
P = "kit/PROGRESS.md"
L = open(P, encoding="utf-8").read().split("\n")
heads = [i for i, l in enumerate(L) if l.startswith("## ")]
def section(name):
    k = [i for i in heads if L[i] == "## " + name]
    assert len(k) == 1, name
    nxt = [i for i in heads if i > k[0]]
    end = nxt[0] if nxt else len(L)
    return "\n".join(L[k[0]:end]).rstrip() + "\n\n"
names = ["Status", "Notes from Brandon", "Blocked turns", "Open items", "Review items not done", "For Brandon to decide", "Running jobs", "Running agents", "Last report block"]
out = []
count = 0
for n in names:
    t = section(n)
    b = len(t.encode("utf-8"))
    count += b
    out.append(t)
    print("%7d  %s" % (b, n))
body = [l for l in section("Session log").split("\n")[1:] if l.strip()]
tail = body[-15:]
while len(tail) > 1 and len("\n".join(tail).encode("utf-8")) > 4000:
    tail = tail[1:]
t = "## Session log (its last %d lines)\n\n" % len(tail) + "\n".join(tail) + "\n\n"
b = len(t.encode("utf-8"))
count += b
out.append(t)
print("%7d  Session log, its last %d lines" % (b, len(tail)))
notes = open("out/work/lead-notes.md", encoding="utf-8").read()
nb = len(notes.encode("utf-8"))
count += nb
print("%7d  the lead's notes (2,000 at most)" % nb)
A = open("AGENTS.md", encoding="utf-8").read().split("\n")
k = [i for i, l in enumerate(A) if l == "## Never"]
assert len(k) == 1
nxt = [i for i, l in enumerate(A) if l.startswith("## ") and i > k[0]]
never = "\n".join(A[k[0]:(nxt[0] if nxt else len(A))]).rstrip() + "\n"
text = "".join(out) + "=== out/work/lead-notes.md ===\n" + notes + "\n=== AGENTS.md, Never ===\n" + never
open("out/work/after-compaction-read.txt", "w", encoding="utf-8").write(text)
over = count > 24000 or nb > 2000
print("rule 3 count (PROGRESS parts + notes): %d of 24000 bytes%s" % (count, "  OVER: bring the sections back to form in this turn" if over else ""))
print("out/work/after-compaction-read.txt: %d bytes" % len(text.encode("utf-8")))
