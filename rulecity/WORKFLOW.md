# Rule City – automated pipeline (English TikTok channel)

Channel: TikTok **rule.city5**, posted through **Buffer** (organization "My organization" `6b0d3787a5daea04cad3faed`, channel `6b0d38be8541f09ecbf330c9`).
Language: **English** (voice, captions, signs, post text). Style: bright 3D blocky characters ("In a town where …" stories), copying the look of the creator's reference video, but with **original characters only** (no Roblox/brand names or logos).
The creator works only on a phone. Messages to him are in **German**.

## Approval
On 30.11.2026 the creator explicitly asked to post **3–5 videos every day** on this channel and allowed pushing the videos to this public repo to host them for Buffer. He gave permission to upload and post without asking **until the channel reaches 10,000 followers**. Each run first checks the follower count (vidIQ `vidiq_tiktok_profile` for `rule.city5`); once it is **≥ 10,000**, stop scheduling: render at most as drafts (Buffer `saveToDraft`) and ask him in German whether to continue. If the count can't be read, continue and mention it in the message. Notify him in German after each scheduled post (title + time).
His goal is to **earn money** (TikTok Creator Rewards): every video must be **longer than 1 minute** – never post anything shorter than 61 s.

## Quality rules
- Every video **at least 61 s** (Creator Rewards limit). Aim for 62–68 s.
- Hook in second 0–1 ("In a town where …"), lots of action and camera movement, twist at the end, ending card "FOLLOW FOR PART 2!" or a question + "Like & Follow".
- Check every video 3×: (1) stills at the busiest moments of each shot (`node render.mjs stills t1,t2,…`, tile with ffmpeg and look), (2) contact sheet of the finished cut, (3) audio levels (`volumedetect`, voice clearly above music).

## Pipeline per video
1. **Idea**: take the top open idea in `IDEAS.md`, move it to `POSTED.md` when scheduled.
2. **Script**: 15–17 short punchy sentences, ~58–62 s of speech, ElevenLabs v4 tags (`[excited]`, `[whispering]`, `[shocked]`, `[dramatic]`). Structure: rule → 4–5 funny everyday consequences → main character breaks the rule → chase/action → escape → twist → question + "follow for part two".
3. **Voice**: `creative_generate_speech`, `model_id=eleven_v4`, voice **Liam** `TX3LPaxmHKxFdv7VOQHJ`, `generations_count=1`, then `creative_transcribe_audio` (connect_from = speech node, same flow) for word timings. One `creative_get_flow_run_status` call after ~40 s gives the MP3 URL and the words; download with `curl`.
4. **Engine** (`engine/`, three.js rendered in headless Chrome):
   - `lib.js`: blocky character builder `makeChar` (faces: happy, grin, shock, sleep, angry, calm, tired, determined, love, neutral; hair: spiky, curly, bun, long, cap, side, nightcap, veil, tophat, bald), poses (`runPose`, `idlePose`, `cheerPose`), props (building, tree, lamp, bench, sign, vehicle, treadmill, blitzer = speed camera), `makeShell` scene + `look` camera.
   - `shots.js`: one `S(t0, t1, build)` per shot with absolute times; `update(t)` animates and returns overlays `{speed, flash, flashColor, popups, vignette, endcard}`. **Write a new `shots.js` per story** (copy to `shots_<id>.js` and point `main.js` at it), reuse the helpers.
   - `main.js`: compositor, word-by-word captions from `words_en.json` (`[{w,s,e}]`, punctuation stripped), popups, end card. For a new English-only story set shot times directly from the English word timings and drop the warp (`warp_en.json` exists only because video 1 was timed to a German voice).
   - Install: `npm i three@0.170.0 @fontsource/fredoka playwright-core`; serve with `python3 -m http.server 8123 --bind 127.0.0.1` (start with nohup); Chrome at `/usr/bin/google-chrome` with swiftshader.
5. **Render**: 720×1280, 30 fps, `node render.mjs video <start> <end> parts/x.mp4` in 2–3 chunks split at shot boundaries (2 in parallel), concat with `-c copy`. ~1 min of video ≈ 6–8 min render.
6. **Sound**: `sfx.py` (synth beat + whooshes, beeps, boings, thuds, siren); set the SFX times for the new story. Mix: voice 1.0 + sfx 0.9, `alimiter`.
7. **Host**: copy to `videos/RCxx_<Name>.mp4`, commit, `git -c push.negotiate=true push`, URL `https://raw.githubusercontent.com/J2A5N2I5S/Bob-Videos-/<COMMIT-SHA>/rulecity/videos/<file>.mp4` (always the commit SHA). Check with `curl -sI` that it returns 200.
8. **Schedule** with Buffer `create_post`: `schedulingType=automatic`, `mode=customScheduled`, `metadata.tiktok.isAiGenerated=true`, `metadata.tiktok.title` = hook, text = hook + emoji + "What would you do? 👇" + 5 hashtags (#animation #storytime #whatif #fyp + 1 topic tag).
9. **Slots** (Europe/Berlin, US audience): **Sprint 01.–07.12.2026 (creator's request on 30.11.): 6 per day – 13:00, 15:00, 18:00, 20:00, 23:00, 01:00 (next day); last sprint slot 08.12. 01:00.** Before and after the sprint: **15:00, 20:00, 23:00, 01:00** – 4 per day. Never two in one slot; check `POSTED.md` and Buffer `list_posts` (status scheduled). Buffer free plan: max **10 scheduled posts** at once.
10. **Log** in `POSTED.md` (date, slot, title, Buffer post id, commit), commit + push.
11. **Notify** the creator in German: title, time, short text.

## Engine update (RC02+): one folder per video
- Each new video lives in `engine/rc<NN>/`: `shots.js` (imports helpers from `../kit.js`, exports `SHOTS`, `TOTAL`, optional `ENDTEXT` e.g. 'FOLLOW FOR PART 3!'), `words.json` (from the transcription, tags like `[excited]` removed), `sfx.json`.
- `S(t0, t1, build)` in these files passes **absolute** time T to `update(T)`; popups use absolute `t0`.
- Stills: `VID=rc03 node render.mjs stills 1,5,9` (→ `rc03/stills/`). Video: `VID=rc03 node render.mjs video 0 30.6 rc03/parts/a.mp4`.
- Sound: `python3 sfx2.py rc03` (reads `rc03/sfx.json`: music segments, cut whooshes, events). Mix: **voice 1.5 + sfx 0.42** + `alimiter` (voice ~8 dB above the bed).
- Build outputs (parts, stills, mp3/wav/mp4) are git-ignored; only the final `videos/RCxx_*.mp4` is committed.
- Free "tiny world" trick: put normal-size props in a group scaled ×4.5 so a character looks shrunk (see rc03).
- Contact sheet of chosen stills in fixed order: `./tile.sh rc05 rc05/sheet.png 3 6.5 9` (stills must exist; avoids glob ordering).
- Camera tip: the frame is narrow (9:16) – keep dialogue cameras ~12–20 units away, and make sure raised arms don't cover faces.
