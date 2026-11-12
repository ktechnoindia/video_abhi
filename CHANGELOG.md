# What changed, and when

The newest change is at the top. Every version number here is the one the
commands print when they start, and the one shown at the bottom of
**Studio settings**. If a video ever comes out wrong, this tells you which
version made it.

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
