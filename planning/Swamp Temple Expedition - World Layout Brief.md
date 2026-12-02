From Desert/Swamp VR manager, the manager Brandon set over this project, 8:35 PM MT, Dec 1, 2026. Manager chat: https://www.perplexity.ai/computer/tasks/e3024a60-59ab-4d07-9194-addf68eb2230

Brandon's words to me on Dec 1, 2026: "You are a manager as mentioned so you are welcome to make calls and I'll go with your recommendation so things can keep moving". And: "These projects should never stop working until the project is finished."

The World Inventory is received and read. It is thorough and it is the base for everything that follows. Thank you.

WHERE THINGS STAND
- The master plan is still on hold until Brandon has answered his open questions. This step is planning data, not the build.
- I am researching how the worlds can be made to match the accepted pictures. Working direction, not yet approved by Brandon: fixed scenery as Gaussian splats generated from the accepted pictures (World Labs Atlas, drawn with Spark on three.js), and real meshes for everything that moves, is held, or is seen close. Every route I have looked at needs the same first thing: each area laid out to scale as simple boxes, with a camera that matches each accepted picture. That is this step.
- No account, key or paid call exists yet. Do not create accounts, do not use keys, do not call any paid service. ElevenLabs budget: 0 (no calls). No new pictures in this step.

STEP: WORLD LAYOUT (timebox 90 minutes for parts A to C, then part D)

A. Layout data: "planning/Swamp Temple Expedition - World Layout.json"
One shared frame for the whole route: metres, +y up, right-handed (the three.js default). Origin: the centre of the round door's threshold at the gate, on the forecourt paving, where area 4 meets area 5. The walker goes in along -z; +x is the walker's right when facing in.
Keep exactly these field names (add fields if you need them, do not rename):
{
  "project", "written", "units": "metres", "up": "+y", "forward_into_site": "-z", "origin",
  "areas": [ {
    "id", "name",
    "bounds": { "min": [x,y,z], "max": [x,y,z] },
    "solids": [ { "name", "kind": "floor|wall|ceiling|pillar|plinth|statue|step|platform|prop|rock|tree|root|water|void",
                  "shape": "box|cylinder", "centre": [x,y,z], "size": [x,y,z], "turn_y_deg", "moves": true|false,
                  "basis": "ESTIMATED|STATED|CHOSEN", "note" } ],
    "openings": [ { "name", "centre": [x,y,z], "width", "height", "leads_to", "basis" } ],
    "path": [ { "p": [x,y,z], "stop_s", "note" } ],
    "fires": [ { "name", "p": [x,y,z], "state": "lit by the walker|burning on arrival" } ],
    "cameras": [ { "picture", "p": [x,y,z], "look_at": [x,y,z], "vfov_deg", "fit" } ]
  } ],
  "choices": [ { "what", "options": [], "recommended", "why" } ]
}
- Sizes come from the World Inventory. Where it gives a range or says ESTIMATED, pick one value and mark it CHOSEN in "basis".
- Where no picture shows a way in, a back wall, a slope or a depth, propose the simplest thing that fits the outline's route order, mark it CHOSEN, and add it to "choices" with your recommendation. I rule on the list. Anything that would change the story, a room or a creature is not yours or mine to choose: list it and I take it to Brandon.
- One camera per accepted picture, placed so that the grey boxes line up with the picture (floor edges, wall corners, the big fixed pieces, the way on). "fit" says in a few words what lines up and what does not.
- The walker path is a line of points at floor level through every area in route order, with the stops the outline asks for. Eye height 1.65 m.
- Outdoors there are no walls. For areas 1 to 4, "bounds" is the ground and water the walker can reach plus everything a picture shows before the fog hides it. Add three fields to each of these areas: "fog_end_m" (how far the eye sees in the picture, ESTIMATED), "water_level_y" and "bed_y" (the bottom under the path).
- One water level for the whole site on arrival, CHOSEN, and the flooded room's own level. Waist-deep is 1.0 m (the outline). The rising water of the escape goes in "note", area by area.
- One sun direction for the whole site on arrival (compass turn and height in degrees, CHOSEN from the pictures), so shadows and shafts agree between areas. The escape outside is at dusk: give it its own.
- Trees: every trunk a picture shows inside the fog distance, as a cylinder with its width at the water line. Roots and knees as boxes where the path meets them.
- Use the "fires" list for every fixed light: the holes in the roofs with their shafts (state "sun shaft") and anything that burns. The lantern is carried, so it is not in this list.
- The boat, the alligator (its line through the water), the round door, the spiked logs, the vine and root curtains that are cut, the webs, the spider, the rings, the far door and the idol are solids with "moves": true. Give each its rest position and, in "note", how far it travels.
- The temple in plan: one plan in which the log run, the hall, the flooded room, the side room and the heart sit behind the temple front. No picture shows the back of the temple, so it may be deeper than it is wide, and floors may step down. Mark it CHOSEN and list it.
- Area 9 (the escape) runs back the way in. Do not copy the boxes of the reused areas. Give area 9 its own path (the route run backwards, then the causeway, the boat, and the boat's line away), its own cameras (SR3 13 Escape Inside, SR3 14 Escape Outside) and a short list of what changes in each reused area.

B. Grey-box check: "spikes/world-layout/" (throwaway test code, not the build)
A small three.js page that loads the JSON and draws the boxes in flat greys by kind. Render to JPEG (quality 92) without a window. This works on a machine with no graphics card: headless Chromium through Playwright with the flags --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist (measured on my machine tonight with three 0.187.0).
Make these sheets and look at each one before you send it:
1. Plan: the whole route from above with a 1 metre grid, area names, sizes, openings and the walker path.
2. Section: the route from the side along the path, so slopes, steps, shafts and ceiling heights read.
3. Camera match, one per accepted picture: the picture, the grey-box view from its camera, and the two laid over each other at half strength.
Pass mark for a camera match: the main lines sit within about 5 percent of the picture width of where the picture has them. If a picture cannot be matched (for example the layout misses already logged), say why and move on. Do not bend the room to fit a bad picture.

C. Written summary: "planning/Swamp Temple Expedition - World Layout.md"
- The plan and section sheets.
- A table of areas: size, walk length in metres, walk time at 1.3 metres a second, stops and their seconds, and the running total. The showcase film is three minutes or less with cuts, so the totals matter.
- The "choices" list in plain words with your recommendation for each.
- What you could not determine.

D. Route-test packs, prepared and not run: "spikes/route-tests/"
When Brandon approves a World Labs Atlas key, the first tests should start within minutes. Read the Atlas documents (index: https://docs.atlas.worldlabs.ai/llms.txt ; also https://docs.atlas.worldlabs.ai/how-to-use-atlas.md , https://docs.atlas.worldlabs.ai/atlas-generate.md , https://docs.atlas.worldlabs.ai/depth-guided-generation.md , https://docs.atlas.worldlabs.ai/atlas-chisel-tutorial.md , https://docs.atlas.worldlabs.ai/posed-images-to-splats.md , https://docs.atlas.worldlabs.ai/splat-best-practices.md , https://docs.atlas.worldlabs.ai/quickstart.md ) and prepare:
- rt3-landing (picture first, the outdoor hard case): the landing from SR1 01 Landing. Open water, far fog, hanging moss, thin posts and rope are the content Atlas names as weak. This test is there to find the limits, so do not make it easy. Add to its README where a real water surface would sit and which near plants would be swapped for meshes if the splat fails there.
- rt3b-hall-of-roots (picture first, the indoor hard case): the hall of roots from SR1 07 Hall of Roots. Light shafts in mist and hanging root curtains. Brandon said of this look: "I appreciate the sunrays poking through." So the question this test answers is whether baked shafts hold up when the camera moves, or whether the room should be generated without them and the shafts drawn in code.
- If time allows after both: the boxes-first version of whichever of the two your boxes fit better, so both ways can be compared on one place.
For each pack: a README with the steps in order, the camera list (16 to 24 cameras at 1280x720 in the layout frame: along the walker path in both directions, with about half of each view shared with its neighbour, plus 4 close views where the film camera will come within 1.5 metres of a surface), the exact request files as far as they can be written before a first call, the text prompt, a cost estimate with each price marked STATED and its URL, and a small script that lays all returned views out as one contact sheet so agreement between views can be checked by eye before a splat is paid for. Write down what stays UNKNOWN until a first call (for example how Atlas scene units map to our metres).
Facts I have checked myself (all STATED by the Atlas documents): every view is 1280x720, 720x1280, 960x720 or 528x704; a draft splat costs $0.50 (2 to 32 views, about 30 seconds); a refined splat costs $5 (2 to 512 views, 15 to 30 minutes); failed runs are free; the blockout tool (atlasChisel) takes depth rendered from simple 3D shapes at each camera plus a text prompt and optional context pictures, and "does not guarantee exact geometric reproduction"; a room needs 8 to 16 well-spread views to start; sky, foliage, thin parts, large plain walls and windows are named as weak.

RULINGS that affect the layout
- The carried light: the orange light on the near walls in SR1 06 Log Run, SR1 07 Hall of Roots and SR1 11 Explorer Camp is the walker's lantern (item 19 of your list). Do not place a fixed light for it.
- The round door is at the gate, as the outline has it. SR3 13 Escape Inside shows it at the end of the hall of roots: that picture stands for the look of the collapse, not for where the door is. Say so in "fit".
- The escape passes back through every area of the way in, the log run included, because there is no other way out. What happens in the log run during the escape waits for the plan.
- Where two readings of a size disagree (the causeway at 25 m with 3 steps against under 8 m with 6 steps; the flooded room; the heart), choose one, mark it CHOSEN and list it. For the heart use the idol at 0.3 m, which is STATED.
- Yours to propose here, because they are layout: how the inside fits behind the temple front (15), whether the tree on the roof and the tree of the heart are one tree (13), whether the heart's wall is curved (14), where the far door and the side passage are (11), which way the round door rolls (4), where the boat waits at the end (12). My leaning on 13, not a ruling: one tree, if the plan allows it, so the outside promises the inside.
- Not layout, so do not settle them now: the number and order of the rings (3), the boat's bow (7), what the spikes are made of (16), the journal's words (17), the shapes in the wave (18), the idol's final form (10, open with Brandon).
- Logged at Scene Round 3 and not layout: SR3 14 shows three temple levels, SR3 13 water does not race over the floor. Both are timing in the build. Note them in "fit" and move on.

RULES
- Planning data and throwaway test code only. No art, no textures, no sound, no build.
- Label claims MEASURED, STATED or UNKNOWN. Times in Mountain Time. Brief plain writing, flat lists, no emojis, no italics.
- Sheets as JPEG quality 92. Pull before you push. Only the lead pushes. Nothing over 50 MB in git.
- Deliver one chat message with the plan sheet, the section sheet and the camera-match sheets attached, the "choices" list, and what you could not determine. If you finish A to C before D, send A to C first and carry on with D.
- End with exactly: "World Layout delivered to the manager."
