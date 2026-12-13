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

## Retention rules (creator's request, 03.12.2026) – apply to EVERY new video
**1. Killer hook (0–3 s).** Frame 1 must already be the most spectacular image of the video (a flash-forward of the climax, a character mid-fall/mid-chase, something absurd) – never an establishing shot, never a slow pan. The first spoken line is a shock/curiosity line, then the rule, e.g. "[shocked] This man just shrank to the size of a hamster... In a town where you shrink every time you get angry..." or "Wait till you see who is behind this." Big popup at 0.1 s, punch-zoom/flash (`punch: t0` overlay) on the first word, a loud SFX hit at 0.0 s. Open a loop in the hook that only gets answered in the twist.
**2. No dead air, ever (short attention span).** No shot longer than ~3 s (cut or change camera angle every 1.5–3 s). Camera always moving. A popup, SFX or visual event at least every ~1.5 s. A "pattern interrupt" (punch-zoom, flash, freeze-frame with popup, sudden speed lines, sound hit) every ~5 s. Voice gaps never longer than 0.3 s – write the script tight, no long pauses or "..." except one dramatic beat before the twist. Music never drops to 0; quiet scenes get at least 0.3.
**3. Viewer interaction (call to action) in the middle, not only at the end.** Build in **two** CTA moments, spoken AND shown with the `cta` overlay (see Engine), while the action keeps running underneath:
   - CTA 1 (comment) at ~35–45 % of the video: the main character turns to the camera / points at the viewer, voice: e.g. "Comment 'TINY' if you would stay small!" or "Comment what YOU would do!" → `cta: { kind: 'comment', t0, text: 'COMMENT "TINY"', sub: 'would you stay small?' }`.
   - CTA 2 (follow) at ~65–75 %: "Follow now, part two is even crazier!" / "Follow so you don't miss what happens next!" → `cta: { kind: 'follow', t0, text: 'FOLLOW NOW!', sub: 'part 2 is crazier' }`.
   - End: a question that invites comments + end card. Optional `kind: 'like'` for a "tap the heart" beat.
   Keep each CTA line short (≤ 2 s of speech) so the story doesn't stall.
**4. One or two small slips of the tongue.** Put one (max. two) natural mispronunciation/stumble in the script, e.g. "the most dange– dangerous street", "Hugo was the size of a hamst– a hamster", "a giant vacuum clea– cleaner". Write it with a dash in the prompt so Liam actually stumbles; keep it in the captions as transcribed. Never on the hook line, never on the title words, never on the CTA lines.
**5. Script length/structure stays:** ≥ 61 s total (aim 62–68 s), ElevenLabs v4 tags; structure now: hook (flash-forward + shock line) → rule → 3–4 fast consequences → CTA 1 → main character breaks the rule → chase/action → CTA 2 → escape → twist (answers the hook's open loop) → question + "follow for part two".
**Check:** in the 3× quality check also verify the first 3 s frame by frame (stills at 0.1, 0.8, 1.6, 2.5 s), that both CTA cards are visible and readable, and that no gap > 0.3 s exists in the voice (look at words.json).

**Schedule (creator, 07.12.2026, replaces older plans): 3 videos per day, slots 15:00, 18:00 and 23:00 Europe/Berlin, runs at 06:43, 10:43 and 14:43 (1 video each; use the next free slot ≥ 30 min ahead).**

**Look (creator, 03.12.2026):** every video must look exactly like RC15 "Money Rain" – always render with this engine (`engine/kit.js`/`lib.js`, Fredoka popups, one-word captions, soft shadows). Never use a different renderer.

## Pipeline per video
1. **Idea**: take the top open idea in `IDEAS.md`, move it to `POSTED.md` when scheduled.
2. **Script**: short punchy sentences, ~60–64 s of speech, ElevenLabs v4 tags (`[excited]`, `[whispering]`, `[shocked]`, `[dramatic]`). Follow the **Retention rules** above (hook, no dead air, 2 CTAs, 1–2 slips of the tongue).
3. **Voice**: `creative_generate_speech`, `model_id=eleven_v4`, voice **Liam** `TX3LPaxmHKxFdv7VOQHJ`, `generations_count=1`, then `creative_transcribe_audio` (connect_from = speech node, same flow) for word timings. One `creative_get_flow_run_status` call after ~40 s gives the MP3 URL and the words; download with `curl`.
4. **Engine** (`engine/`, three.js rendered in headless Chrome):
   - `lib.js`: blocky character builder `makeChar` (faces: happy, grin, shock, sleep, angry, calm, tired, determined, love, neutral; hair: spiky, curly, bun, long, cap, side, nightcap, veil, tophat, bald), poses (`runPose`, `idlePose`, `cheerPose`), props (building, tree, lamp, bench, sign, vehicle, treadmill, blitzer = speed camera), `makeShell` scene + `look` camera.
   - `shots.js`: one `S(t0, t1, build)` per shot with absolute times; `update(t)` animates and returns overlays `{speed, flash, flashColor, popups, vignette, endcard}`. **Write a new `shots.js` per story** (copy to `shots_<id>.js` and point `main.js` at it), reuse the helpers.
   - `main.js`: compositor, word-by-word captions from `words_en.json` (`[{w,s,e}]`, punctuation stripped), popups, end card. For a new English-only story set shot times directly from the English word timings and drop the warp (`warp_en.json` exists only because video 1 was timed to a German voice).
   - Install: `npm i three@0.170.0 @fontsource/fredoka playwright-core`; serve with `python3 -m http.server 8123 --bind 127.0.0.1` (start with nohup); Chrome at `/usr/bin/google-chrome` with swiftshader.
5. **Render**: 720×1280, 30 fps, `node render.mjs video <start> <end> parts/x.mp4` in 2–3 chunks split at shot boundaries (2 in parallel), concat with `-c copy`. ~1 min of video ≈ 6–8 min render.
6. **Sound**: `sfx.py` (synth beat + whooshes, beeps, boings, thuds, siren); set the SFX times for the new story. Mix: voice 1.0 + sfx 0.9, `alimiter`.
7. **Host**: copy to `videos/RCxx_<Name>.mp4`, commit, `git -c push.negotiate=true push`, URL `https://raw.githubusercontent.com/j2a5n2i5s/bob-videos-/<COMMIT-SHA>/rulecity/videos/<file>.mp4` (always the commit SHA; lowercase owner/repo – the mixed-case URL returned 404 on 08.12.2026; on 11.12.2026 the lowercase URL stayed 404 right after the push (cached) while `J2A5N2I5S/bob-videos-` returned 200 – try both). Check with `curl` that it returns 200 and the full size.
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
- **Overlays for retention (03.12.):** `update(T)` may also return `cta: { kind: 'follow' | 'comment' | 'like', t0, text, sub }` (animated card with tapping hand at 79 % height; keep it on screen ~2–3 s; captions stay at 60 %) and `punch: t0` (white flash for 0.18 s from absolute time t0 – use for pattern interrupts together with a quick camera push-in). Add matching SFX (`popup`, `ding`, `hit`) in `sfx.json`.
- **Buffer media (09.12.2026):** `upload_asset` is refused (connector lacks permission). Attach the video directly in `create_post` as `assets: [{ video: { url: "<raw.githubusercontent URL with SHA>" } }]` – this works.
- **Hosting/mix notes (12.12.2026):** raw URL that returned 200 right after the push was the exact repo spelling `https://raw.githubusercontent.com/J2A5N2I5S/Bob-Videos-/<SHA>/…` (both lowercase variants were 404) – try that first. Mix voice 1.5 + sfx 0.42 gave voice ≈ bed (dense SFX); RC35 used **voice 2.2 + sfx 0.25** + `alimiter=limit=0.95` → voice −19.4 dB vs bed −27.4 dB, total mean −18.5 dB. Always measure both with `volumedetect`.
- **Run notes (13.12.2026):** vidIQ had no credits left, so the follower count could not be read (run continued as allowed). Repo is checked out detached – push with `git push origin HEAD:main`. Liam reads ~238 words in ~78.5 s → `atempo=1.2` gives 65.4 s + 2.6 s end card = 68 s (scale words.json by 1/1.2). Mix that hit the target: **voice 1.9 + sfx 0.32** + `alimiter=limit=0.95` → voice −17.4 dB / bed −26.7 dB, total mean −19.1 dB. Both lowercase and exact-case raw URLs returned 200 right after the push.
- **Run notes (13.12.2026, RC39):** 206 words → Liam 75.8 s raw → `atempo=1.2` = 63.1 s + 2.9 s end card = 66.0 s. Mix **voice 1.5 + sfx 0.26** + `alimiter=limit=0.95` → voice −19.8 dB / bed −28.2 dB, total mean −19.0 dB. Two parallel render chunks took ~4 min in total. Discard the `package.json` change npm makes before `git pull --rebase`.
- **Run notes (13.12.2026, RC40):** vidIQ again out of credits (follower count unreadable). 214 words → Liam 75.2 s raw → `atempo=1.2` = 62.6 s + 3.0 s end card = 65.6 s. Mix **voice 2.1 + sfx 0.22** + `alimiter=limit=0.95` → voice −19.9 dB / bed −29.5 dB, total mean −19.3 dB (voice 1.5 + sfx 0.26 only gave 5 dB separation this time). Fredoka popups drop the letter I in "RIVAL" (renders "RVAL") – check popup words in stills and rephrase if a letter is missing.
