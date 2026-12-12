# Makes the record of the old check script's runs of Dec 11, 2026 (note n4218, point 3).
# It runs nothing but stat and sha256 on text files; it does not run the old script.
import os, subprocess, hashlib, glob, sys
os.environ["TZ"] = "America/Boise"
base = "/home/user/workspace/Swamp-Temple-Expedition/out/work/sound_builder"
wt = base + "/report-worktree"
outs = sorted(glob.glob(base + "/no-call-check-*.txt") + glob.glob(base + "/n4177/no-call-check-*.txt")
              + glob.glob(base + "/n4179/no-call-check-*.txt") + glob.glob(base + "/n4201/no-call-check-*.txt"))
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def st(fmt, p): return subprocess.run(["stat", "-c", fmt, p], capture_output=True, text=True).stdout.strip()[:19]
def twelve(s):  # 2026-12-11 13:34:41 -> 1:34:41 PM
    h, m, sec = s[11:19].split(":"); h = int(h)
    return "%d:%s:%s %s" % ((h - 1) % 12 + 1, m, sec, "AM" if h < 12 else "PM")
branch = {}
for g in subprocess.run(["git", "-C", wt, "ls-files", "records"], capture_output=True, text=True).stdout.split():
    if "no-call-check" in g and g.endswith(".txt"): branch[sha(wt + "/" + g)] = g
rows = []; rest = set()
for p in outs:
    L = open(p).read().split("\n")
    assert L[0].startswith("no-call-check, Dec 11, 2026, ") and L[-1] == "", p
    printed = L[0].split(", ")[3].replace(" MT", "")
    code = L[-2]; assert code.startswith("exit "), p
    rest.add("\n".join(L[1:-1]))
    rows.append(dict(printed=printed, code=code[5:], path=os.path.relpath(p, base), mod=st("%y", p), birth=st("%w", p),
                     sha=sha(p), copy=branch.get(sha(p), "none"), key=st("%y", p)))
rows.sort(key=lambda r: r["key"])
assert len(rest) == 1
old = "/home/user/workspace/Swamp-Temple-Expedition/out/work/sound/no-call-check.sh"
o = []
w = o.append
w("The runs of the old check script (no-call-check.sh) on Dec 11, 2026, with the network up")
w("Written Dec 11, 2026, for note n4218, point 3. Made by code (stat and sha256 on text files); the old script was not run to make it.")
w("")
w("WHAT IS COUNTED. %d runs: one for each output file the script's lines were saved in. MEASURED: %d files, each with the" % (len(rows), len(rows)))
w("script's own first line (its time) and its own last line (its exit code).")
w("")
w("WHERE EACH TIME COMES FROM. Two readings for each run, both MEASURED:")
w("  a. the time the script printed in its first line (its line 8, the machine's clock in Mountain Time), read from the saved output;")
w("  b. the output file's own time on disk (stat, last written), read at the making of this file.")
w("  A shell history: there is none on this machine (no history file in the home folder, HISTFILE unset: MEASURED), so no time comes from one.")
w("WHERE EACH EXIT CODE COMES FROM. The script's own last line, \"exit N\" (its line 24 prints the code and its line 25 leaves with")
w("  that same code), read from the saved output: MEASURED. The shell's own reading of the code was kept in no file for these runs:")
w("  UNKNOWN as a second reading.")
w("")
w("run | time the script printed (MT) | the output file's time (MT) | exit code | the output on this machine, under out/work/sound_builder/ | its copy on agent/sound-report | sha256 of the output")
for i, r in enumerate(rows, 1):
    w("%2d | %s MEASURED | %s MEASURED | %s MEASURED | %s | %s | %s" % (i, r["printed"], twelve(r["mod"]), r["code"], r["path"], r["copy"], r["sha"]))
w("")
codes = sorted(set(r["code"] for r in rows))
w("Copies: where the last column but one says none, the output stands on this machine alone, at the path named (matched by sha256")
w("against every check output on the branch: MEASURED). Runs 14 and 19 were made after their note's commit.")
w("")
w("IN ALL. %d runs; exit codes seen: %s; first %s MT, last %s MT (the script's printed times)." % (len(rows), ", ".join(codes), rows[0]["printed"], rows[-1]["printed"]))
w("The two readings of the time differ by at most %d s in every run (MEASURED)." % max(abs(int(r["mod"][17:19]) - int(r["printed"].split(":")[2][:2])) % 60 for r in rows))
nb = max(abs((int(r["mod"][11:13])*3600+int(r["mod"][14:16])*60+int(r["mod"][17:19])) - (int(r["birth"][11:13])*3600+int(r["birth"][14:16])*60+int(r["birth"][17:19]))) for r in rows)
w("Each output file's time of making and its time of last writing differ by at most %d s (stat, MEASURED): no output was written twice," % nb)
w("so no run hides under another's file.")
w("")
w("THE OTHER LINES OF EACH OUTPUT. Lines 2 to 7 are the same, letter for letter, in all %d outputs (MEASURED, one sha256 over them):" % len(rows))
for l in list(rest)[0].split("\n"): w("  " + l)
w("")
w("STATED, not measured:")
w("  - That the network was up at each run. No output says how the script was started and no command line was kept. No note of mine")
w("    names a start under no network for any of them; I first started a check that way at note n4215 (5:00 PM MT). That the machine")
w("    had a network that day: this branch's commits stand at 11:47:24 AM, 12:00:44 PM and 1:34:38 PM MT (git, MEASURED) and each was")
w("    pushed right after (the push times were kept in no file).")
w("UNKNOWN:")
w("  - Whether any run asked a resolver. The look-up order on this machine is \"files dns\" (/etc/nsswitch.conf, read: MEASURED) and the answer in every output is the one the")
w("    hosts file gives; what left the machine was not measured.")
w("  - Whether the script ran at other times with its lines sent to the screen alone. Such a run leaves no file and there is no shell")
w("    history. The script file was made at %s MT (stat) and the first saved output is %s MT; I know of no run" % (twelve(st("%w", old)), rows[0]["printed"]))
w("    between or after, and I cannot show there was none.")
w("")
w("The old script: sha256 %s, here at records/n4175/no-call-check.sh, retired (see" % sha(old))
w("records/n4175/no-call-check.sh.RETIRED-2026-12-11.txt). Its last run is run %d above. It is not run again." % len(rows))
open(sys.argv[1], "w").write("\n".join(o) + "\n")
print(len(rows), "rows")
