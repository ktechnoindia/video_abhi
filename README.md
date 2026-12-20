# Lyric Video Maker

Makes an animated lyric video from a song and its words.
Everything runs **on your own Mac**. Nothing is uploaded anywhere.

---

## The easy way: the Studio app

Click **Lyric Video Studio** (the saffron Om) in your Applications folder,
Launchpad or Dock. The Studio opens in your browser — no Terminal needed.
Clicking it again while it is open just brings the page back.

When you have finished, click **Close Studio** at the top right of the page.
If a video is still being made, it asks before stopping it.

*Tip:* drag the app from Applications onto your Dock to keep it one click away.

If the app is ever missing (a new Mac, or you moved the LyricVideo folder),
make it again with:

```bash
~/LyricVideo/install_app.sh
```

You can also still start the Studio from Terminal with `~/LyricVideo/studio.sh`.

A page opens in your browser with everything in one place:

* **Left** — all your songs. Click **+ New song** to add one.
* **1 Your song file** — drag your mp3 in, or click to choose it
* **2 The words** — type or paste your lyrics, with a button to get a rough
  draft from the song itself
* **3 How it should look** — drawn scenes or your own picture, blur and
  darkening sliders, wide or tall
* **4 Title and credits**, **4b Your channel** (logo and name)
* **4c The words on screen** — the lettering, its size, the colour of the
  words and the colour a word turns when it is sung, and how dark the strip
  behind them is. Try changes in **▶ Watch it now** before you render.
* **4d Thumbnail** — which picture, the words on it, how high they sit and
  how dark it is, with a button to make just the thumbnail and see it
* **5 Make the video** — four numbered buttons: find the timing, fix it by
  tapping, a 30-second test, then the full video

**Making a Shorts (tall) video?** On a phone, YouTube covers the bottom of a
Short with the channel name and caption, and the right edge with the like
and comment buttons. The words and your logo are kept clear of those places
automatically. In **▶ Watch it now**, the button **Show what Shorts covers**
shades those places so you can see for yourself.

Jobs run one at a time in the background with a progress bar, so you can
line up several songs and leave it working.

**You never need to type a command.**

Everything below is the same work done by typing commands instead, if you
ever prefer that.

---

## The short version

For every new song you do four things:

```
cd ~/LyricVideo
./sync.sh    songs/my-song     # 1. find out when each line is sung
./fix.sh     songs/my-song     # 2. listen and correct the timing by tapping SPACE
./preview.sh songs/my-song     # 3. watch a 30-second test
./make.sh    songs/my-song     # 4. make the final video + YouTube thumbnail
```

That's it. Steps 2 and 3 are optional once you trust the result.

---

## Before anything: open Terminal

1. Press **Command + Space**, type `Terminal`, press **Return**.
2. Type this once, every time you open a new Terminal window:

```bash
cd ~/LyricVideo
```

Everything below assumes you did that. You can copy any command on this
page and paste it into Terminal with **Command + V**, then press **Return**.

---

## Setting up a new song (5 minutes, in Finder)

1. Open Finder and go to **Home → LyricVideo → songs**.
   (Home is the little house icon. If you don't see it, press
   **Command + Shift + H**.)
2. Right-click the folder `_sample` → **Duplicate**.
3. Rename the copy to your song name.
   Use **small letters and dashes**, no spaces:
   `mhara-baba-ramdev`  ✅   `Mhara Baba Ramdev`  ❌
4. Put your song file inside and rename it to **`song.mp3`**
   (`.wav` and `.m4a` also work).
5. Open **`lyrics.txt`** (double-click → it opens in TextEdit) and type your words:

   * **one lyric line per line** — exactly as you want it to appear on screen
   * **a blank line between sections** (mukhda, antara 1, antara 2 …)
   * Devanagari (`रुणिचा रा धणी`) or Roman (`runicha ra dhani`) — both work
   * **Most accurate: write the whole song out exactly as it is sung,** top
     to bottom, every repeat included — the way it is printed in a bhajan
     book. The tool then lays every line onto the song in that order, so no
     line can be skipped, swapped or put into the wrong repeat.
   * **Quicker: write the mukhda only once.** The tool listens to the song,
     finds every time it is sung again, and shows it each time. This is good,
     but where lines are sung quickly one after another it can miss one.
   * You can tell which way a song was written: `./sync.sh` says
     *"written out as sung"* when it sees the whole song.
   * you *may* write `[mukhda]` or `[antara]` on a line of its own, but you
     don't have to.

   Example:

   ```
   रुणिचा रा धणी म्हारा बाबा रामदेव
   नेजो लहरावे ऊंचो बाबा रो

   सूरज उगे रुणिचा में
   भगता री भीड़ लागे
   ```

6. Open **`song.json`** and change the title and credits.
   This file is fussy: keep every `"quote"`, every `:` and every `,`
   exactly where they are, and **no comma after the last line**.

   ```json
   {
     "title": "म्हारा बाबा रामदेव",
     "singer": "आपका नाम",
     "credits": ["स्वर : आपका नाम", "संगीत : ..."],
     "theme": "baba-ramdev",
     "format": "youtube",
     "karaoke": true
   }
   ```

   | setting | what it does |
   |---|---|
   | `title` | big text on the opening card |
   | `singer` | shown under the title |
   | `credits` | lines shown at the very end |
   | `theme` | which set of background scenes (`baba-ramdev`) |
   | `format` | `"youtube"` = wide 16:9, `"shorts"` = tall 9:16 |
   | `karaoke` | `true` = words light up gold as they are sung |
   | `motion` | how much the background moves (see below) |
   | `background_image` | your own photo instead of the drawn scenes (see below) |

   If `song.json` is broken, the tool tells you so in plain English instead
   of crashing.

---

### Using your own photo as the background

Instead of the drawn scenes you can put a photo behind the words — a picture
of Baba Ramdev, a temple, your own artwork. Blurred, it makes the lyrics
stand out and looks like a proper devotional video.

1. Put the picture **inside the song folder**, next to `song.mp3`
2. In `song.json`, write its file name:

```json
"background_image": "baba.jpg",
"background_blur": 24,
"background_dim": 0.32
```

| setting | what it does |
|---|---|
| `background_image` | the file name of your picture. Leave it `""` to use the drawn scenes instead. |
| `background_blur` | how soft: `0` = sharp, `24` = pleasantly soft, `40` = very soft. Blurring makes the words much easier to read. |
| `background_dim` | how much to darken it: `0` = full brightness, `0.32` = a little darker, `0.6` = much darker. Raise it if a bright photo makes the words hard to read. |
| `background_drift` | `true` (the default) drifts the picture very slowly so it is not frozen. Set `false` to hold it perfectly still. |

**More than one picture?** Give a list and it uses one per section of the
song, changing with a soft fade like the drawn scenes do:

```json
"background_image": ["baba.jpg", "runicha.jpg", "mela.jpg"],
```

Any ordinary picture works — `.jpg`, `.png`, a photo from your phone. It is
blurred once when rendering starts, not on every frame, so it costs no extra
time. A bigger picture than 1920x1080 is fine and will look better.

`songs/test-bhajan` is set up this way, if you want to see it.

---

### How much should the background move?

The `motion` setting in `song.json` controls this:

| value | what you get |
|---|---|
| `"calm"` | **the default.** A quiet living painting: diya flames flicker, flags sway, petals fall, water ripples. No camera movement, nothing moving to the beat. All the animation is in the words. |
| `"still"` | The background is a fixed picture and nothing in it moves at all. |
| `"full"` | Everything moves: the camera slowly pushes in on each scene, dancers and flames move with the dholak, scene changes land on the beat, and long sections get more than one picture. |

The words animate the same way whichever you choose: they arrive one after
another and each one lights up gold as it is sung.

---

## Step 1 — `./sync.sh` — find the timing automatically

```bash
./sync.sh songs/my-song
```

What happens, in order:

1. **Separating the singing from the music.** The slow part — roughly
   1–3 minutes for a 5-minute song.
2. **Listening for the words.** The speech model writes down what it hears.
3. **Matching your lyrics.** Your own lines (the ones that go on screen) are
   matched to what was heard, allowing for different spellings.

At the end it prints a small report:

```
     lyric lines placed on the timeline : 24
     average confidence                 : 81%
     repeated lines found (mukhda etc.):
        रुणिचा रा धणी म्हारा बाबा रामदेव         x4
     sections:
        Intro       0:00 ->  0:12   (intro)
        Mukhda      0:12 ->  0:34   (mukhda)
        ...
```

This step does three things, and the third is the important one: after a
rough transcript, it runs **forced alignment**, which takes your own
lyrics and finds exactly where each word falls. That is why lines no
longer go missing and why each word can light up at the right moment.

It saves two files into your song folder:

* **`timings.json`** — when each line appears (the video uses this)
* **`lyrics.srt`** — subtitles you can upload to YouTube separately

**Auto-sync is never perfect.** That is what step 2 is for.

If it says *"These lyric lines were NOT found in the audio"*, don't worry —
you can place them by hand in step 2.

---

## Don't want to type the lyrics from scratch?

```bash
./words.sh songs/my-song
```

This listens to the song and writes a **rough** draft of what it hears, with
blank lines where the music plays. It will get plenty of words wrong —
Marwari devotional singing is hard for a computer — but correcting a draft is
usually faster than typing from nothing.

**In the Studio this happens by itself:** add a song file while the words box
is empty and it starts listening straight away. A minute or two later the
draft appears in the words box, under a line starting with `#` that says it
is a draft. Correct the words, delete that line, and press **Save words**.

If you had already written words, they are never replaced: the draft is
kept in `transcript-draft.txt`, and the Studio offers it under the words box
with a button to use it.

What it heard is saved, so **① Find the timing** afterwards does not listen
to the song all over again.

---

### Which lines should you check?

You do not have to listen to the whole song to find mistakes. After
`./sync.sh`, every line carries a score for how certain the computer is
about it, and the Studio lists only the doubtful ones under
**5 Make the video**, like this:

```
7 line(s) worth checking by ear - everything else was locked onto the audio.

  2:17  हो घर-घर होवे पूजा थारी   100%
        not locked onto the audio, very short for its number of words
  2:51  ड्योढ़ी पे शीश झुकावाँ      52%
        low match score
```

Click the time next to a line and the tap-along editor opens **at that
moment, with that line selected**. In the editor those lines are
highlighted, and the **Next line to check** button hops straight to the
next one.

A line gets flagged when any of these are true:

* it was never locked onto the audio (only rough timing)
* its match score is below 60%
* it is on screen too briefly to be sung
* it stays on screen far too long

So on a typical song you check five or six lines instead of fifty.

---

## Step 2 — `./fix.sh` — the tap-along editor

```bash
./fix.sh songs/my-song
```

A page opens in your browser. Terminal will look frozen — that's correct,
it is running the page. **Leave it alone until you're finished.**

How to use it:

1. Click **▶ Play**.
2. **Each time a new line starts being sung, tap the SPACEBAR.**
   The selected line jumps to that moment and the next line is selected.
   You are literally tapping along with the song.
3. A line slightly off? Click it, then press **←** (earlier) or **→** (later).
   Each tap is 0.1 seconds. Hold **Shift** for 0.5 seconds.
4. Press **R** to replay just that line and check it.
5. Click **Save timings** (or press **Command + S**).

Other useful keys:

| key | what it does |
|---|---|
| `Space` | set the start of the selected line to now |
| `Enter` | play / pause |
| `↑` `↓` | choose a different line |
| `←` `→` | nudge the line earlier / later |
| `R` | replay this line |
| `D` | the line is sung again here — add a repeat |
| `Backspace` | delete this line from the timeline |
| `Command + Z` | undo |
| `Command + S` | save |

* The **Speed** button plays at 0.75× or 0.5× — much easier to tap accurately.
* Lines the computer couldn't find appear at the bottom left under
  *"Lyric lines not on the timeline yet"*. Play up to the right moment and
  click **Add here**.
* You can also fix a spelling by clicking straight on the words in the list.

When you're done, go back to Terminal and press **Control + C** to stop it.

Your original auto-sync is kept as `timings.autosync.json` in case you want
to start over.

---

## Step 3 — `./preview.sh` — a quick 30-second test

```bash
./preview.sh songs/my-song
```

Renders only the first 30 seconds and opens it. Takes about a minute.
Check: are the words in time? Do the letters look right? Is the audio there?

To test a different part of the song (say from 1:15):

```bash
./preview.sh songs/my-song --start 75
```

---

## Step 4 — `./make.sh` — the real video

```bash
./make.sh songs/my-song
```

This renders every frame and writes, into your song folder:

* **`my-song.mp4`** — the finished video, ready to upload to YouTube
  (1920×1080, 30 fps, H.264 + AAC audio)
* **`thumbnail.jpg`** — 1280×720 picture for the YouTube thumbnail

A 5-minute song takes roughly 8–15 minutes on your MacBook. It shows a
percentage and the time remaining. You can keep using your Mac, but it will
feel slower — it is doing a lot of drawing.

**If a render stops part way** — you pressed Stop, closed the lid, or the Mac
restarted — just start it again. It is made one minute at a time, and every
finished minute is kept, so it carries on from where it stopped:
*"carrying on from where the last render stopped (3 of 5 minutes already
made)"*. If you changed anything in between (the timing, a setting, the
picture), it notices and starts afresh, so an old minute can never end up in
a new video.

When it finishes, the folder opens in Finder.

---

## A working example is already there

`songs/test-bhajan` is a complete, finished example made during setup: a short
test song with Hindi words, its `lyrics.txt`, its `song.json` and a rendered
`thumbnail.jpg`. Open it to see exactly how a song folder should look. You can
run any of the four commands on it to try them out:

```bash
./preview.sh songs/test-bhajan
```

Delete the folder whenever you like — nothing else depends on it.

---

## The pictures (themes)

A **theme** is the whole look of a video: the background and how it moves,
the colours, the lettering, and how the words appear. Choose one in the Studio
under **3 How it should look**. There are two kinds.

**Devotional — drawn scenes** (12–14 folk-art scenes each, Om on the title):
Baba Ramdev Ji · Khatu Shyam Ji · Mata Rani · Shiv · Krishna

**Songs — moods and colours** (for film, romantic, sad, party or any other
song; no religious symbols):

| Theme | The feel | Lettering | How the words appear |
|---|---|---|---|
| Romantic Sunset | pink and peach sky, soft lights, hearts | calligraphy | come into focus |
| Chandni Raat | full moon, stars, fireflies | elegant | fade in |
| Gulaab | deep red, falling rose petals | bold and dramatic | rise up |
| Love Letter | handwritten ink on lined paper | handwritten | typed letter by letter |
| Golden Hour | warm evening sun and rays | film titles | glide in |
| Baarish | monsoon rain on a window, lightning | round | drop in |
| Judaai | sad songs — slow, blue, misty | traditional | come into focus |
| Cinematic | film look with black bars, grain | film titles | fade in |
| Neon Nights | glowing pink grid and 80s sun | modern | flicker on like a neon sign |
| Dance Party | bright colours, confetti, equaliser | tall | pop in, sung word jumps on the beat |
| Retro Bollywood | old film poster, sunburst, grain | film poster | pop in |
| Lo-fi Chill | soft purple, slow drifting shapes | round | float on a gentle wave |
| Samundar | ocean waves, sea and sky | plain | glide in |
| Aurora | northern lights over hills | elegant | come into focus |
| Basant | spring — yellow fields, butterflies | round | pop in |
| Minimal Light | clean white, dark lettering | modern | glide in |
| Ghazal Mehfil | candlelight, deep and warm | calligraphy | fade in |
| Desh Bhakti | the tricolour, waving | film poster | rise up |
| Shaadi | wedding lights and marigolds | bold and dramatic | pop in |

Every song theme changes its picture slightly between the opening, the
mukhda, the antaras and the music breaks, so the video follows the song.
Anything in **4c The words on screen** (lettering, size, colours) overrides
the theme for that one song.

**Try before you render:** pick a theme, then press **▶ Watch it now**.

See a theme's pictures as one sheet:

```bash
./scenes.sh baba-ramdev
```

Each part of the song gets a fitting scene, and scenes change with a smooth
1-second fade at section boundaries. Something always moves — flags wave,
diya flames flicker, petals fall, people walk, the horse gallops.

To start a new theme later (for a different deity or style):

```bash
./new_theme.sh
```

It asks you two questions and makes the folder. To begin from a copy of the
existing one:

```bash
./new_theme.sh khatu-shyam --copy-from baba-ramdev
```

Then tell Claude what scenes you want in it — the scenes are code, and that
part is a programming job.

---

## If something goes wrong

**First, run the check-up:**

```bash
./doctor.sh
```

It tests every part and prints `OK` or `FAIL` for each. Show the result to
Claude if anything fails.

**Then run the checks:**

```bash
./test.sh
```

This is different from `doctor.sh`. The doctor checks that the *programs* are
installed; this checks that the *studio itself* is still working properly —
the way it works out the timing, the timing of every song you have, the
themes, and the pages. It prints `ok` for each check and `FAIL` with an
explanation for anything wrong, then a total at the end. There is a
**Check everything** button in Studio settings that does the same thing.

Run it after anything changes, before you trust a render. The version number
is printed by every command and shown at the bottom of Studio settings, and
`CHANGELOG.md` says what changed in each version.

| what you see | what it means |
|---|---|
| `I cannot find the song folder` | check the spelling and that you typed `songs/` in front |
| `No audio file in ...` | the song must be inside the folder and called `song.mp3` |
| `song.json is not valid JSON` | a missing `"` or a stray `,` — compare it with `songs/_sample/song.json` |
| `No timings.json yet` | run `./sync.sh` first |
| Words appear at the wrong time | run `./fix.sh` and tap along |
| Devanagari looks broken | that shouldn't happen — the fonts are bundled. Run `./doctor.sh` |
| The Mac gets very slow while rendering | normal. Close other apps; 8 GB of memory is tight |

**Running out of memory during `./sync.sh`?** Use a smaller chunk size:

```bash
./sync.sh songs/my-song --segment 5
```

**Want it faster and don't mind slightly worse timing?**

```bash
./sync.sh songs/my-song --no-demucs
```

**Hindi coming out badly?** Try the bigger model (slower, needs more memory):

```bash
./sync.sh songs/my-song --model medium
```

---

## Where everything lives

```
~/LyricVideo/
├── sync.sh  fix.sh  preview.sh  make.sh  scenes.sh  new_theme.sh  doctor.sh
├── test.sh            the checks
├── CHANGELOG.md       what changed in each version
├── tests/             the checks themselves
├── songs/
│   ├── _sample/          ← copy this folder for each new song
│   └── my-song/
│       ├── song.mp3          your song            (you provide)
│       ├── lyrics.txt        your words           (you provide)
│       ├── song.json         title and credits    (you provide)
│       ├── timings.json      when each line shows (made by sync / fix)
│       ├── lyrics.srt        subtitles for YouTube
│       ├── my-song.mp4       THE VIDEO
│       └── thumbnail.jpg     THE THUMBNAIL
├── themes/baba-ramdev/   the drawings
├── fonts/                Devanagari fonts, bundled so you never need internet
├── lib/   tools/         the program itself
└── venv/                 the installed Python tools
```

Temporary working files go in a hidden `.work` folder inside the song and are
cleaned up automatically.

---

## Things worth knowing

* **Nothing goes online.** Separation, speech recognition, drawing and
  encoding all happen on your Mac. The only time the internet is used is the
  very first run, to download the speech model (about 0.5 GB, kept forever).
* **The video is always exactly as long as your song.**
* **It renders frame by frame, not by recording the screen** — so moving the
  mouse or switching apps cannot spoil it.
* **Re-running `./make.sh` gives a byte-identical video** if nothing changed.
* **Back up your song folders.** They contain your words and your timing work.
