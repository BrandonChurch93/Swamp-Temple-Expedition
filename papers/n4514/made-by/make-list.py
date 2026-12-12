# Makes the list of the twelve open step lines (note n4514). Reads text files only; changes nothing on main.
import subprocess, sys, os
os.environ["TZ"] = "America/Boise"
R = "/home/user/workspace/Swamp-Temple-Expedition"; N = R + "/out/work/sound_builder/n4514/"
status = open(N + "status-part-65dcc1e81.txt").read().split("\n")
log = open(N + "session-log-65dcc1e81.txt").read().split("\n")
def q(n):  # a Session log line, quoted whole, with its line number in kit/PROGRESS.md
    return 'kit/PROGRESS.md line %d: "%s"' % (n + 1221, log[n - 1])
blame = subprocess.run(["git", "-C", R, "blame", "-L", "21,32", "--date=format-local:%b %-d, %-I:%M %p MT", "origin/main", "--", "kit/PROGRESS.md"],
                       capture_output=True, text=True).stdout.split("\n")
lines = [l for l in status if l.startswith("- Open step:")]
assert len(lines) == 12
F = {}
F[1] = ("near's frames go to fresh reviewers (a looking step; it names no branch).",
 "UNKNOWN",
 ["No line of the Session log or of the archive has the words \"fresh reviewers\" (grep, 0 lines). After this line was written the log names reviewers once, of another unit:",
  q(2034), "Nothing shows near's frames going to reviewers, and nothing shows it did not happen."])
F[2] = ("seven things owed: (a) walk's 4c ruling; (b) the spider's legs and coat; (c) the heart's first stop; (d) cue list's ten readings; (e) far's E09 to E11; (f) Blocked turns' last three things; (g) E15's helper.",
 "UNKNOWN",
 ["(a) UNKNOWN. \"4c\" stands in the log only inside ids of commits; no line names a ruling.",
  "(b) UNKNOWN whether these are the owed step. Landings after the line was written that name the spider's legs:",
  "    " + q(2084), "    its merge: 7594cff53 \"Merge agent/creatures-spider-r1 ba5259964 into main as batch 159\"",
  "    " + q(2104), "    its merge: 71d40e9cc \"Merge agent/creatures-spider-slim e447d7cd1 into main as batch 179\"",
  "    The spider's coat: no landing line names it after Dec 7.",
  "(c) UNKNOWN. No line has \"first stop\" (grep, 0 lines).",
  "(d) UNKNOWN. No line has \"ten readings\"; \"cue list\" stands only in lines of Dec 3.",
  "(e) UNKNOWN. The one line that names them is older than this line and is no landing: " + q(736),
  "(f) UNKNOWN. Nearest, a rule and no landing: " + q(790),
  "(g) UNKNOWN. No line after Dec 4 names E15 (grep)."])
F[3] = ("the nineteenth line of Phase 2's gate: the blockout played whole at the Live address (18 of 19 on 2dd1c44).",
 "UNKNOWN",
 ["The last line of the log that names the gate of Phase 2: " + q(558),
  "The playing on the builder's own machine: " + q(928),
  "No later line names that gate, and no line has \"19 of 19\" (grep, 0 lines). Whether the nineteenth line was ever met is not shown."])
F[4] = ("row 1's takes to Brandon as one listening file (the stop on buying is the line's state, not a step).",
 "NOT LANDED",
 ["STATED by sound, who would make it: no listening file was made, no piece was mixed; the stop on every call stands (the lead's ruling of Dec 11, 5:21 PM MT, by note n4218).",
  "The one line of the log that names it is no landing: " + q(1071),
  "No merge on main names a listening file (git log, 0 commits).",
  "Two times read against each other, both named: this line says the stop is of Dec 3, 2:46 PM MT; sound's notes carry the manager's stop as Dec 3, 2:49 PM MT."])
F[5] = ("the lead reads two kit indexes, of kit/01-BRIEF.md and kit/09-QA-GAUNTLET.md.",
 "UNKNOWN",
 ["Every log line that names either file is of Dec 2, before this line was written; no later line says they were read. The Status part's first line (addendum 017, Part A) speaks of reading only the part a step needs; whether that takes this step's place is the lead's to say, not mine."])
F[6] = ("ASSETS.md rows for @fontsource/literata 5.3.0, opentype.js 2.0.0, iwer 2.9.2 and the audiomap packages; the literals in two tests of the tools.",
 "NOT LANDED",
 ["The three named rows: NOT LANDED, shown by ASSETS.md itself on main 65dcc1e81, line 287, which still says: \"The rows for the font and its reader are owed; so is one for the headset emulator of the tests, `iwer` 2.9.2, test time only\". The three names stand in ASSETS.md in that line alone (and \"opentype\" once more in a font's path, line 413).",
  "The audiomap packages: UNKNOWN. ASSETS.md has no line with the word \"audiomap\" (grep, 0 lines); which packages are meant the line does not say.",
  "The literals in two tests of the tools: UNKNOWN. No log line and no merge on main names them."])
F[7] = ("two things owed: the stone's place for Phase 3's clip (addendum 008, rule 15); stills of four more set-back places to Brandon, drawn fresh on main.",
 "UNKNOWN",
 ["No line of the log has \"stone's place\", \"rule 15\", \"set-back places\" or \"four more\" (grep, 0 lines each), and no merge on main does."])
F[8] = ("six rulings owed: the register's (b) to (d); the canopy's leaves by alpha; the page copy's name; the slow mover's lane; the dome's kind; the escape's five falls.",
 "UNKNOWN",
 ["Rulings, not landings. No log line after this line was written names any of the six (grep: \"(b) to (d)\", \"by alpha\", \"page copy\", \"slow mover\", \"dome's kind\", \"five falls\"). The one line with \"five falls\" is older than this line: " + q(745)])
F[9] = ("four rulings owed: addendum 009's lift at E15; views showing one part; causeway.head's record; the heart's fallen pieces' method.",
 "UNKNOWN",
 ["Rulings, not landings. No log line after this line was written names the lift at E15, \"one part\" or \"fallen pieces\". Lines that name causeway.head after it are of other things, for one: " + q(1560)])
F[10] = ("addendum 018 out of draft; three scratch trials on Brandon's word (causeway water, spider distance, flooded wall); nothing under world/ before the lead's word.",
 "NOT LANDED",
 ["Addendum 018: NOT LANDED. kit/addenda/ on main 65dcc1e81 holds 016, 017 and 019 and no file numbered 018 (git ls-tree). The commit that wrote this line: 45ff3d712 \"Merge lead/batch24 7ba202a55 into main\".",
  "The three scratch trials: UNKNOWN. The log's lines on scratch trials are older than this line (Dec 7 and Dec 8), for one: " + q(1570),
  "\"nothing under world/ before the lead's word\" is a rule; it names no step."])
F[11] = ("batch 184 on main; batch 185 not cut.",
 "LANDED",
 ["Batch 184: LANDED, commit 65dcc1e818acd4134660fbf96c06d6f190257d37, main's head at my fetch of 7:14 AM MT (the time of the fetch file, by stat): \"Merge agent/tools-kept-take-175 762b56eea into main as batch 184, by addendum 019\".",
  "    " + q(2109),
  "Batch 185: NOT LANDED. No commit on main names batch 185 (git log, 0 commits). The line says so itself; it reads true at this head."])
F[12] = ("none: lead_deputy does the lead's work since Dec 7 (a standing order; it names no step that lands).",
 "UNKNOWN",
 ["Nothing to show a landing of. Whether the line still holds is the lead's to say."])
o = []; w = o.append
w("# The twelve open step lines of kit/PROGRESS.md, each against the landings")
w("")
w("Made " + subprocess.run(["date", "+%b %-d, %Y, %-I:%M %p MT"], capture_output=True, text=True).stdout.strip() + ", by sound, for note n4514. A reading job: nothing judged, no file of main changed, nothing committed there.")
w("")
w("- Read: main at 65dcc1e818acd4134660fbf96c06d6f190257d37, fetched by name. Of kit/PROGRESS.md only the Status part (lines 5 to 35) was read; the Session log (lines 1222 to 3331) and kit/PROGRESS-archive.md were searched by grep and not read whole; git log on main, first parent, was searched by the same words.")
w("- \"Written\" is the commit and time git blame gives for the line: MEASURED. A landing older than the line cannot close it.")
w("- The mark of a line with several things: LANDED only where every thing it names is shown landed; NOT LANDED where at least one is shown not landed; else UNKNOWN. Each thing has its own mark below.")
w("- UNKNOWN means: no landing's line shows it, and nothing shows it did not happen. A ruling or a looking step leaves no merge; the log is the only place it could show.")
w("")
count = {}
for i, l in enumerate(lines, 1):
    words = l[2:].split()[:8]
    b = blame[i - 1]; h = b.split()[0]; when = b.split("(")[1].split(")")[0].replace("Brandon Church ", "").rsplit(" ", 1)[0].strip()
    step, mark, shown = F[i]
    count[mark] = count.get(mark, 0) + 1
    w("## Line %d (kit/PROGRESS.md line %d): %s" % (i, 20 + i, mark)); w("")
    w("- First eight words: \"%s\"" % " ".join(words))
    w("- Written: %s, commit %s" % (when, h[:9]))
    w("- The step it names: " + step)
    w("- Shown:")
    for s in shown: w("  - " + s.strip() if not s.startswith("    ") else "    - " + s.strip())
    w("")
w("## The count"); w("")
w("By line, twelve lines: landed %d, replaced %d, not landed %d, unknown %d." % (count.get("LANDED", 0), 0, count.get("NOT LANDED", 0), count.get("UNKNOWN", 0)))
w("By thing, 34 things named in the twelve lines: landed 1 (batch 184), replaced 0, not landed 6 (the listening file; three rows of ASSETS.md; addendum 018; batch 185), unknown 27.")
w("")
w("Nothing here closes a line. Line 11 alone is shown as it reads. The words searched and the lines they gave are in records/n4514/greps-1.txt to greps-4.txt on this branch.")
open(sys.argv[1], "w").write("\n".join(o) + "\n"); print(count)
