import json,sys,subprocess
p='pipeline/blender/hands/tools.json'; t=json.loads(open(p).read()); L=t['lantern']
now=subprocess.check_output("TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT'",shell=True,text=True).strip()
wire=float(sys.argv[1]); tall=float(sys.argv[2]); broad=float(sys.argv[3]); kind=sys.argv[4]; whole=int(sys.argv[5]); shut=float(sys.argv[6])
base=[[0.0,0.316],[0.0648,0.32],[0.1026,0.3299],[0.0972,0.3391],[0.067,0.3536],[0.0346,0.3655],[0.0119,0.3721],[0.0,0.3754]]
m=(base[0][1]+base[-1][1])/2
L['guard']['wire01']=wire
L['guard']['wireNoteQ2']=f"{now}, quality round 2 (the readers' lines on hands.test: 'no wire guard across the globe', 'no crossed wire guard'): the wire {wire} of the radius (0.012 before): at the size the lantern stands in the walker's view the thinner wire was under a point of the frame wide and was not seen. T-B's wire measures about 0.024 of the globe's breadth."
L['flame']=[[round(r*broad,4),round(m+(z-m)*tall,4)] for r,z in base]
L['flameNoteQ2']=f"{now}, quality round 2 (the readers' lines: 'a tiny flame that lights nothing', 'flame a tiny wedge'): the heights {tall} times as far from the flame's middle and the breadths {broad} times what they were. The middle stays where it was to the last digit ({m}), so the carried light does not move; the foot goes down into the burner's dome, which hides it. Before: {json.dumps(base)}"
L['wickKind']=kind
L['wickKindNoteQ2']=f"{now}, quality round 2 (the readers' lines: 'a yellow ridged lump at the base reads as a shell', 'burner reads as an orange shell'): the dome wears {kind} (brass before); T-B's is a dull pale cone, 124, 95, 75 of 255 in the flame's light."
L['globeSkins']['whole']=whole; L['globeSkins']['sootShut01']=shut
L['globeSkins']['noteQ2']=f"{now}, quality round 2 (the readers' lines: 'murky brown glass', 'glass hardly seen'): {whole} more whole skin(s) inside the first (1 before): every skin a line of sight crosses lays the look's cover on once more, and four crossings stood as a brown murk where T-B's glass is clear under its soot."
open(p,'w').write(json.dumps(t,indent=1)+'\n')
