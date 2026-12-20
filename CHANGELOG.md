# What changed, and when

The newest change is at the top. Every version number here is the one the
commands print when they start, and the one shown at the bottom of
**Studio settings**. If a video ever comes out wrong, this tells you which
version made it.

## 1.2 — 12 November 2026

**19 new themes for songs that are not devotional** — romantic, sad, party,
monsoon, film, ghazal, wedding, patriotic and more. Each is a complete look:
a moving background, its own colours, its own lettering, and its own way of
bringing the words on (coming into focus, typed letter by letter, popping in,
flickering on like neon, dropping in like rain, gliding, floating on a wave).
They have no Om and no religious symbols, and end on the song's title.

- 9 new lettering styles, all with Devanagari: Kalam (handwritten), Amita
  (calligraphy), Yatra One (film poster), Rozha One, Laila, Baloo 2, Teko,
  Poppins and Eczar. Choose them per song in **4c The words on screen**.
- The theme menu is in two groups: Devotional, and Songs.
- **Adding a song now fills in the words for you.** With the words box
  empty, the Studio listens to the song straight away and puts a rough draft
  in the box, marked as a draft to correct. Before, the draft went into a
  separate file the Studio never showed. Words you have written are never
  replaced, and what was heard is saved for finding the timing afterwards.
- **The lyrics draft is about twice as accurate.** Measured against the true
  lyrics of म्हारा बाबा रामदेव: 20 of its 32 lines now come out spelled exactly
  right (before: 10), and 28 heard right (before: 23). How:
  - a stronger listening model, Whisper large-v3-turbo (a 1.6 GB download,
    then offline). The medium model was tried and did worse.
  - the song is heard one sung passage at a time, cut at pauses, so a moment
    where the model gets stuck spoils only that passage, and music breaks are
    never heard as words.
  - the song's title (when written in Devanagari) is given as a hint.
  - a passage that comes out garbled, or in English or other letters, is
    listened to again and the better attempt kept; any leftover foreign
    letters are removed.
  - the Studio lists the words the model was least sure of, with their
    times, so they are checked first.
  Finding the timing uses the same listening, so it benefits too.
  Bigger models were measured too and not adopted: Whisper large-v3 (3 GB)
  scored 21-22 of 32 - no better than turbo within run-to-run variation - and
  took 14 minutes instead of 1; a Hindi-trained model (IIT Madras) scored 3
  of 32, because it learned from speech, not singing; a cleaner vocal
  separation gave 18 of 32.
- **Fairer "check by ear" list.** Each line is now checked against two
  listeners: the large model, and the small model hearing the whole song,
  which writes down every repeat the large one skips. A line is marked only
  when what was heard there disagrees, or nothing was heard at all - not for
  a low score from the aligner, which was measured to mean nothing. On
  म्हारा बाबा रामदेव this marks 7 lines, each a real doubt.
- The song length shows straight away, not only after the timing is found.
- The song themes draw quickly: 10–26 ms a frame (Neon Nights 46 ms),
  faster than the drawn devotional scenes.

## 1.1 — 12 November 2026

**Getting the words onto the right moment**
- You can now write `lyrics.txt` out exactly as the song is sung, every
  repeat included. The whole song is then laid onto the audio in one pass,
  in that order, so a line can no longer be skipped, swapped with its
  neighbour or put into the wrong repeat. On म्हारा बाबा रामदेव this placed
  all 77 sung lines (before: 45, with two lyric lines never shown at all),
  and 64 of the 73 lines the listening model could hear agree with it
  (before: 33 of 43).
- Writing the mukhda once still works exactly as before.
- Headings pasted from a document — `# Title`, `### [अंतरा 1]`,
  `[मुखड़ा / कोरस]` — are understood, and the title is not put on screen.
- A new second opinion: where the listening model heard clearly different
  words at a line's moment, the line is marked for you to check.

**Look**
- Studio card **4c The words on screen**: lettering, size, colour of the
  words, colour of a sung word, and the dark strip behind them.
- Studio card **4d Thumbnail**: choose the picture, the words, their height
  and the darkness, and make the thumbnail on its own.
- Shorts: the words now sit clear of the caption and buttons YouTube draws
  over the bottom and right of a Short (they used to sit underneath them),
  and the logo keeps clear of the search bar. **Watch it now** can shade
  those covered places.

**Opening the Studio**
- **Lyric Video Studio** is now a Mac app: click it in Applications, Launchpad
  or the Dock and the Studio opens in your browser, with no Terminal.
  **Close Studio** in the page shuts it down (and asks first if a video is
  still being made). `./install_app.sh` makes the app again if needed.

**Rendering**
- A stopped render carries on from where it stopped instead of starting
  again. It is made a minute at a time and every finished minute is kept.
- The quality check (`tools/check.py`) can be given the song folder and
  picks the full video in it, checking its length against the song.

## 1.0 — 11 November 2026

The first complete version. Everything below already works.

**Getting the words onto the right moment**
- Finds the timing by itself: separates the voice from the music, listens to
  the singing, and matches what it hears against your `lyrics.txt`.
- A mukhda you typed once is placed at every repeat, however many times it
  comes round.
- Lines are pulled onto the real moment the voice starts, so a line never
  appears half a beat early.
- Lines it is unsure about are marked for you to check by ear, so you listen
  to about seven lines instead of fifty.
- Sections (intro, mukhda, antara, music, outro) are worked out from the
  singing, and a short instrumental fill inside a verse is treated as part of
  that verse instead of becoming its own scene.

**Fixing by hand**
- Tap-along editor: press SPACE on each line as the song plays.
- Nudge a whole line, or click one word and move just that word.
- "Next line to check" jumps to the lines it is unsure about.
- Your work saves itself, so closing the window cannot lose it.

**The look**
- Five themes: Baba Ramdev Ji, Khatu Shyam Ji, Mata Rani, Shiv, Krishna.
- All of them Hindu devotional — saffron, red, gold, marigold, cream. No
  crescents, no domes, no green-dominant palettes. Night scenes use a full
  moon or plain stars.
- Your own photo as the background, with blur, dimming and a slow drift.
- Title card, credits card, a watermark through the whole video and your
  channel name and logo on the thumbnail.
- Lyrics in the lower third on a soft dark band with a gold line, and
  optional word-by-word colouring.

**Making the video**
- Wide for YouTube or tall for Shorts, or both in one go.
- 1080p by default; 4K and 720p available.
- Sound levelled to YouTube's own loudness, with optional fade in and out.
- A thumbnail is made at the same time.
- Progress and a time-left estimate while it runs, and temporary files are
  cleaned up after.

**The Studio**
- One page for everything: add a song, upload the audio, a background photo
  and your logo, type the lyrics, choose the theme, find the timing, preview
  and render.
- Settings every new song inherits, so you set them once.
- "Do all songs" queues the whole library.
- Rename, duplicate and delete a song, and free up working space.
- Live preview that plays the real video in the browser before you render.

**Checks**
- `./test.sh` — 207 checks over the timing logic, your songs, the themes and
  the pages. Also the "Check everything" button in Studio settings.
- `./doctor.sh` — checks the programs and models are all installed.
