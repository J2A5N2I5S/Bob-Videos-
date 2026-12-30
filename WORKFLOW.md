# Bob-TikTok – automatischer Ablauf

Kanal: TikTok **„Geisterstunde Toons“** (vidIQ platformAccountId `_0007WbbW8LfGKhF8eXlCVOyupSXLFrU9YRz`).
Sprache: Deutsch. Figur: Strichfigur **Bob** (roter Körper, großer runder Kopf, große Augen) – Code in `engine/bob.py`.
Nebenfiguren: Lena (gelb), Mia (blau, Schleife), Kevin (grün, Kappe, €-Augen, Bösewicht), Tom (lila), Ali (orange).

## Qualitätsregeln (vom Creator vorgegeben)
- Jedes Video **mindestens 61 Sekunden** (Creator-Rewards-Grenze: über 1 Minute).
- Sehr catchy: Hook in Sekunde 0–1, viel Bewegung, starke Emotionen, Twist am Ende, Abspann mit Frage + „Schreib's in die Kommentare!“ + „+ Folge Bob“.
- Jedes Video **3× prüfen**: (1) Testbilder als Kontaktbogen ansehen und Layout/Überlappungen fixen, (2) fertigen Schnitt als Kontaktbogen prüfen, (3) Voiceover-Pegel pro Satz messen (alle Sätze hörbar, leise Sätze anheben).
- Keine Markennamen/Logos (z. B. Energydrinks ohne Marke).

## Pipeline pro Video
1. **Idee** aus `IDEEN.md` nehmen (oberste offene), danach in `POSTED.md` eintragen.
2. **Skript**: 15–18 kurze Sätze, ~55–60 s Sprechzeit, mit v4-Tags wie `[excited]`, `[sad]`, `[shocked]`.
3. **Voiceover**: ElevenLabs `creative_generate_speech`, `model_id=eleven_v4`, Stimme **Benjamin** `RmZ01TOgdqtIMGL9JpV7`, `generations_count=1`. Nach ~40 s `creative_get_flow_run_status`, MP3 per `curl` von `elevenlabsusercontent.com` laden.
4. **Sätze finden**: Pausen per RMS-Analyse (siehe frühere Läufe), Sätze den Zeilen zuordnen.
5. **Szenen**: eine Szene pro Satz, Szenendauer = Satzlänge + 0,3–0,8 s; Gesamtlänge ≥ 61 s. Vorlage: `engine/bob14.py` (neueste, mit Tieren + Sprechblasen `say()`) bzw. `engine/bob11.py` (datengetriebene Szenenstarts `ST`, Silhouetten, Bühne, Spiegel etc.). Weitere Requisiten in `bob3–bob10.py`.
6. **Rendern**: 1080×1920, 30 fps, pro Szene eigene MP4 (libx264 crf 18 veryfast), dann concat.
7. **Ton**: Vorlage `engine/audio11.py` (synthetische Musik nach Stimmung + SFX, Voiceover mit Ducking). Voiceover-Segmente in `voNN_segments.py`.
8. **Upload**: MP4 in dieses Repo committen + pushen, dann `vidiq_video_upload` mit `https://raw.githubusercontent.com/J2A5N2I5S/bob-videos-/<COMMIT-SHA>/<datei>.mp4` (immer Commit-SHA, nicht `main`, wegen Cache).
9. **TikTok**: `vidiq_social_post_draft_create` mit privacyLevel `PUBLIC_TO_EVERYONE`, allowComment true, musicUsageConfirmed true, isAiGenerated true. Text: Hook-Frage + Emoji + 5 Hashtags (#waswärewenn #animation #fürdich + 2 Themen-Tags).
10. **Termin** (Europe/Berlin), nie zwei im selben Slot, belegte Slots in `POSTED.md` prüfen:
    - **Sprint-Woche 01.–07.12.2026** (vom Creator am 30.11.2026 bestellt): 6 Videos pro Tag, Slots **09:00 / 12:00 / 15:00 / 17:00 / 19:00 / 21:00**. Die Aufgabe läuft dann 6× täglich (07:37, 09:37, 10:37, 11:37, 13:37, 21:37).
    - **Ab 08.12.2026**: wieder 3 pro Tag, Slots **12:00 / 17:00 / 19:00**. Nur die Läufe um 07:37, 10:37 und 13:37 machen ein Video, die anderen enden ohne Nachricht.
    - ElevenLabs-Guthaben vor jedem Voiceover prüfen (ca. 1.300 Credits pro Video).
11. **Freigabe**: Der Creator hat am 30.11.2026 ausdrücklich erlaubt, **bis einschließlich 09.01.2027** alles ohne Nachfrage zu posten. Danach: nur Entwurf anlegen und Freigabe erfragen.
12. **Benachrichtigen**: dem Creator per Nachricht Titel, Termin und Text melden.

## Laufnotizen
- **30.12.2026 07:37 (Video 60):** Nach Pause seit 19.12. wieder gestartet. vidIQ-Tagescredits zuerst mit `vidiq_daily_credits_claim` holen (+20), dann kostet die Profil-Statistik 5. ElevenLabs hatte 121.093 Zeichen frei; Voiceover kostete 803 Credits, 88,0 s → mit Pausen 98,3 s. Vorlage jetzt `engine/bob60.py` (eigener `town()`-Wrapper füllt Himmel + Rasen auch bei starkem Herauszoomen – ohne ihn gibt es oben einen dunklen Streifen und rechts weiße Flächen; Gras/Bahn-Rechtecke immer ≥ 3000 hoch). Neue Requisiten: `toaster()` (Glüh-Schlitze, Hebel, Blitz-Augen, Beinchen, Flug-Flammen), `toast()` mit Blitz + Biss, `kitchen(night, win_open)`, `station()` + `train()`, `sports()` + `finish_line()` + `pistol()`, `classroom()` + `cactus()` mit Gesicht, `church_tower()` mit eigener `bell()`, `rathaus()`, `site()` (Gerüst, Leitern, Kran) + `hook()`, `fountain()`/`fountain_front()` + `splash_fx()`, `lunchbox()`, `bulb()`, `big_clock()` + `screen_clock()`. Render 18 Teile parallel ≈ 2 min. Repo-Push geht auf die alte URL (GitHub meldet Umzug nach `J2A5N2I5S/Bob-Videos-`); Raw-Link mit `Bob-Videos-` + Commit-SHA funktionierte.

- **30.12.2026 10:37 (Video 61):** Vorlage `engine/bob61.py`. Neue Helfer: `silhouette()` (Figur per push_group/mask als Schatten), `ground_shadow()` (flacher Boden-Schatten per Matrix), `shadow_guy()` (Schatten als Figur mit weißen Augen, Sonnenbrille, traurig/fröhlich), `suitcase()`, `note()` mit Daumenabdruck, `postcard()` Sonnenhafen, `school()` (Backstein, Hüpfkästchen, Korb), `fair()` (Riesenrad, Zelte, Wimpel), `windmill()` + `landscape(off)` (Felder → Fluss → Meer, scrollend), `beach(dusk)` + `umbrella()` + `shell()`, `tv_room()` + `sofa()`, `kescher()`, `big_jar()` mit Deckel, `price_sign()`, `boat2()` + `harbor()` + `harbor_wall()`. Achtung: `ui`-Elemente liegen in Weltkoordinaten (Kamera!), Zettel/Postkarten tief genug setzen, damit sie nicht in die Untertitel ragen. ElevenLabs: 795 Credits, 91,8 s → 102,1 s. Geflüsterter Satz (Zeile 17) bleibt etwas leiser (0,083) – noch gut hörbar. add_repo-Tool war nicht verfügbar, Repo lag schon geklont (detached HEAD → `git checkout main`).

- **30.12.2026 13:37 (Video 62):** Vorlage `engine/bob62.py`. Neue Helfer: `lion()` (brüllt/gähnt/schläft, kippt per `tilt`), `elephant()` (Rüssel `trunk` 0..1, Zirkushut), `circus_ball()`, `monkey()`, `giraffe()` mit beweglichem Hals `neck` + `giraffe_headpos()`, `keeper()`, `zoo()` + `fence()` + `zoo_sign()`, `poster()`, `tent_inside()` (Zeltbahnen, Lichterkette, Tribüne, Manege), `spotlight()`, `front_crowd(cheer, panic)`, `trapeze()`, `flute()` + `notes()`, `cashbox()`, `net()`, `confetti()`, `cup()` + `splash_drops()`, `thought()`-Blase, `yawn_bob()` + `yq()` + `yawn_wave()`, `zzz()`. **Satzgrenzen jetzt per ElevenLabs `creative_transcribe_audio` (connect_from = Sprach-Node, kostet 0 Credits) mit Wort-Zeitstempeln** – viel genauer als RMS-Raten. `WT()` setzt Effekt-Texte auf y ≥ 700, sonst kollidieren sie mit zweizeiligen Untertiteln. Im Bett: Bob-x ≈ Bett-x − 250 (bei w=700), sonst liegt der Kopf unter der Decke. ElevenLabs: 856 Credits, 95,8 s → 106,1 s. Render ≈ 2 min.
