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
5. **Szenen**: eine Szene pro Satz, Szenendauer = Satzlänge + 0,3–0,8 s; Gesamtlänge ≥ 61 s. Vorlage: `engine/bob11.py` (datengetriebene Szenenstarts `ST`, Silhouetten, Bühne, Spiegel etc.). Weitere Requisiten in `bob3–bob10.py`.
6. **Rendern**: 1080×1920, 30 fps, pro Szene eigene MP4 (libx264 crf 18 veryfast), dann concat.
7. **Ton**: Vorlage `engine/audio11.py` (synthetische Musik nach Stimmung + SFX, Voiceover mit Ducking). Voiceover-Segmente in `voNN_segments.py`.
8. **Upload**: MP4 in dieses Repo committen + pushen, dann `vidiq_video_upload` mit `https://raw.githubusercontent.com/J2A5N2I5S/bob-videos-/<COMMIT-SHA>/<datei>.mp4` (immer Commit-SHA, nicht `main`, wegen Cache).
9. **TikTok**: `vidiq_social_post_draft_create` mit privacyLevel `PUBLIC_TO_EVERYONE`, allowComment true, musicUsageConfirmed true, isAiGenerated true. Text: Hook-Frage + Emoji + 5 Hashtags (#waswärewenn #animation #fürdich + 2 Themen-Tags).
10. **Termin**: nächster freier Slot **12:00 / 17:00 / 19:00** (Europe/Berlin), max. 3 pro Tag, nie zwei im selben Slot. Belegte Slots in `POSTED.md` prüfen.
11. **Freigabe**: Der Creator hat am 30.11.2026 ausdrücklich erlaubt, **bis einschließlich 09.01.2027** alles ohne Nachfrage zu posten. Danach: nur Entwurf anlegen und Freigabe erfragen.
12. **Benachrichtigen**: dem Creator per Nachricht Titel, Termin und Text melden.
