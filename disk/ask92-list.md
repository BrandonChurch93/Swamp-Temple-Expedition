# ASK 92: what could go from engine's disk, listed before anything goes

Written 7:41 AM MT, Dec 12, by engine_builder. Nothing has been removed. The list waits on the deputy's word.

The ruling (the lead, 7:21 AM MT, Dec 12, as the deputy's note n4519 gives it): yes to both, on the terms of ASK 88;
before, the kit's reading and a list of names and sizes; each pack is a build product of a pushed commit; one that a
branch not yet landed still needs, or that is no build product, stays and is named; the profiles go only if no running
browser holds them; after, the free space.

## The kit's reading (done before this list, each part whole)

- kit/addenda/007, line 104: anything removed from the machine to make room is read in addendum 002, Part A, rule 5
  and addendum 004, rule 10.
- kit/addenda/002, Part A, rule 5 (line 44): nothing of the folders of the planning days goes into the repo and none
  of it is deleted. Neither the store nor the profiles lie in those folders.
- kit/addenda/004, rule 10 (lines 63 to 69): count before a step that writes much; removed with one line in the log is
  what a command makes again quickly and no running step uses (a package cache is named); never removed without word
  are the planning folders, notes, an unpushed commit, a bought sound, and what exists on this machine alone and takes
  long to make again. The store is a cache under node_modules that a build writes again; no entry in the go list is
  the only copy of anything (its plain model is in a commit at the host).

## The store of packed models (node_modules/.cache/showcase-packed-models)

MEASURED. 2,334 files, all plain files, all named as a pack is; 1,458 MB by du.

How an entry is shown a build product of a pushed commit: the build (vite.config.ts line 196, src/build/pack-site.ts
line 49) writes each pack under the name "sha256 of the plain model's bytes, a dash, the packer's version, .glb".
So I summed the bytes of every model blob that the host's branches reach (4,677 blobs, 5,561 MB, by git rev-list
--objects --remotes and git cat-file) and matched the sums to the names. Every one of the 2,334 entries matches a
model in a pushed commit: none is "no build product", none comes from a commit that only this machine has.

Which entries a head still needs: the host's 495 branch heads were read (git ls-remote at 7:27 AM; a tree this clone
lacks was read at the host, 46 of them). main is d8275c992. A branch counts as landed when its head lies in main
(348); the other 146 count as not landed, 22 of them papers' branches that share no history with main. Branches that
exist here only, the heads of the 14 trees on this disk and the model files lying in them were read too: they need
nothing beyond what main and the branches not landed need.

| part | entries | MB | file |
|---|---|---|---|
| could go: needed by no head | 500 | 553.7 | disk/ask92-store-go.txt |
| stays: main d8275c992 needs it | 567 | 226.2 | disk/ask92-store-kept.txt, kind M |
| stays: a branch not landed needs it (main does not) | 1,267 | 672.6 | disk/ask92-store-kept.txt, kind U |
| no build product | 0 | 0 | |

The wall end (agent/core-wall-end) and the particles' key (agent/core-particles-key) are among the branches not
landed: what they need stays.

Against my mail of 7:02 AM: I said 1,220 MB in 1,761 entries that no model of main uses, counted in my tree on
main 71d40e9cc. Against main d8275c992 today it is 1,767 entries (500 and 1,267), 1,226 MB; why six more, UNKNOWN,
not looked into (main has moved 20 and more commits). By the ruling 1,267 of them stay, because a branch at the host
that has not landed still carries the model. What goes is 553.7 MB, not 1,220.

The 1,267, by the day of the newest head that needs each (disk/ask92-branches-not-landed.txt has every branch, its
head, its day and what it pins):

| newest head that needs it | entries | MB |
|---|---|---|
| Dec 5 | 139 | 91.0 |
| Dec 6 | 83 | 22.9 |
| Dec 7 | 300 | 202.4 |
| Dec 8 | 102 | 58.0 |
| Dec 9 | 356 | 134.9 |
| Dec 11 | 13 | 1.1 |
| Dec 12 | 274 | 162.4 |

They stay, all of them. Whether a branch of Dec 5 to 9 is still in use is not mine to say.

## The browser profiles (/tmp/playwright_chromiumdev_profile-*)

MEASURED. 29 folders, 111.5 MB by du; disk/ask92-profiles.txt has each with its size, its last writing and its lock.

How I know no running browser holds one, read at 7:40 AM: no process on the machine has "chrom" or "headless_shell"
or a profile's path in its command line; no process has a file open under any profile or stands in one (the fd and
cwd links under /proc); 26 profiles carry a lock that names a process number and none of those processes exists, 3
carry no lock. The check is run again just before the removal; a profile that a browser holds then stays.

## Sum

Could go: 500 packs, 553.7 MB, and 29 profiles, 111.5 MB: 665 MB. Free now: work disk 505 MB, memory disk 2,667 MB.
The lists were made by out/work/scratch/store-list.py (reads only).

## Done (written 8:20 AM MT, Dec 12)

On the deputy's word (note n4528) exactly the names of the two lists at 6c6d22180 were taken away, one by one, each
checked first (a pack: a plain file of that name and the listed size; a profile: a folder of that name that no process
names, holds open, stands in or locks). MEASURED: packs 2,334 before, 500 gone (553.7 MB), none left out, 1,834 after;
profiles 29 before, 29 gone, 0 after; no browser process ran. Work disk 505 MB free before, 1,171 after; memory disk
2,665. The names as they went: disk/ask92-removed.txt. Done by out/work/scratch/ask92-go.py.
