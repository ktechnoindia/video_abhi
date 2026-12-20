"""Text normalisation for matching Hindi / Rajasthani (Marwari) lyrics
against a speech transcript, whether the lyrics are written in
Devanagari or in Roman letters.

The trick: reduce every word to a rough CONSONANT SKELETON. Vowel
spelling is where Devanagari-vs-Roman and Marwari-vs-Hindi disagree
most ("ghodo" / "ghoda" / "घोड़ो"), while consonants stay stable.
"""
import re
import unicodedata

try:
    from indic_transliteration import sanscript
    from indic_transliteration.sanscript import transliterate
    _HAVE_INDIC = True
except Exception:          # the tool still works, just a little weaker
    _HAVE_INDIC = False

DEV_RE = re.compile(r'[ऀ-ॿ]')

# Section headers the user may (or may not) write in lyrics.txt
SECTION_WORDS = {
    'mukhda': 'mukhda', 'mukhada': 'mukhda', 'mukda': 'mukhda',
    'chorus': 'mukhda', 'sthayi': 'mukhda', 'tek': 'mukhda',
    'antara': 'antara', 'antra': 'antara', 'verse': 'antara',
    'intro': 'intro', 'prelude': 'intro',
    'outro': 'outro', 'ending': 'outro', 'end': 'outro',
    'break': 'break', 'music': 'break', 'instrumental': 'break',
    'bridge': 'antara', 'alaap': 'intro', 'aalap': 'intro',
}
# Devanagari spellings of the same headers
SECTION_WORDS.update({
    'मुखड़ा': 'mukhda',     # मुखड़ा
    'मुखडा': 'mukhda',           # मुखडा
    'अंतरा': 'antara',           # अंतरा
    'स्थायी': 'mukhda',     # स्थायी
    'कोरस': 'mukhda',            # कोरस
    'अन्तरा': 'antara',          # अन्तरा
})


def has_devanagari(s):
    return bool(DEV_RE.search(s))


def to_roman(s):
    """Devanagari -> rough Roman. Leaves already-Roman text alone."""
    if not has_devanagari(s):
        return s
    if _HAVE_INDIC:
        try:
            return transliterate(s, sanscript.DEVANAGARI, sanscript.ITRANS)
        except Exception:
            pass
    return s


# digraphs collapsed to a single representative consonant
_DIGRAPHS = [
    ('chh', 'c'), ('shh', 's'), ('sh', 's'), ('ch', 'c'),
    ('th', 't'), ('dh', 'd'), ('kh', 'k'), ('gh', 'g'),
    ('ph', 'p'), ('bh', 'b'), ('jh', 'j'), ('ng', 'n'),
    ('ny', 'n'), ('nn', 'n'), ('mm', 'm'), ('ll', 'l'),
    ('tt', 't'), ('dd', 'd'), ('kk', 'k'), ('ss', 's'),
    ('rr', 'r'), ('aa', 'a'), ('ee', 'i'), ('oo', 'u'),
]
# single-letter equivalences (sounds Hindi/Marwari speakers write either way)
_EQUIV = str.maketrans({
    'v': 'b', 'w': 'b', 'f': 'p', 'z': 'j', 'q': 'k', 'x': 'k',
    'ś': 's', 'ṣ': 's', 'ṭ': 't', 'ḍ': 'd', 'ṇ': 'n', 'ṃ': 'n',
    'ṅ': 'n', 'ñ': 'n', 'ṛ': 'r', 'ḥ': '', 'ḷ': 'l',
})
_VOWELS = set('aeiou')


def skeleton(word):
    """Reduce one word to its consonant skeleton for fuzzy comparison."""
    s = to_roman(word)
    s = unicodedata.normalize('NFKD', s)
    s = s.lower()
    s = re.sub(r"[^a-zÀ-ɏ]", '', s)   # drop punctuation, digits, ~ . ^ etc.
    for a, b in _DIGRAPHS:
        s = s.replace(a, b)
    s = s.translate(_EQUIV)
    s = ''.join(ch for ch in s if ch not in _VOWELS)
    s = re.sub(r'(.)\1+', r'\1', s)             # collapse doubles
    # a trailing glide is written inconsistently: jaya/jai, dhoya/dhoi
    while len(s) > 1 and s[-1] in 'yh':
        s = s[:-1]
    return s


def norm_line(text):
    """Skeleton for a whole line (space separated)."""
    words = [w for w in re.split(r'\s+', text.strip()) if w]
    sk = [skeleton(w) for w in words]
    return ' '.join(x for x in sk if x)


def flat(text):
    """Skeleton with spaces removed - good for whole-phrase comparison."""
    return norm_line(text).replace(' ', '')


def clean_display(text):
    """Tidy a lyric line for showing on screen."""
    t = text.strip()
    t = re.sub(r'\s+', ' ', t)
    t = re.sub(r'^[\-–—\*•]\s*', '', t)
    return t


def parse_section_header(line):
    """'[antara 2]' / '(mukhda)' / 'Antara:' -> ('antara', 2) else None."""
    s = line.strip()
    # '### [अंतरा 1]' - a heading pasted from a document
    s = re.sub(r'^#+\s*', '', s)
    # '[मुखड़ा / कोरस]' - two names for the same thing; the first is enough
    s = re.sub(r'\s*/[^\]\)\}]*', '', s)
    m = re.match(r'^[\[\(\{]?\s*([A-Za-zऀ-ॿ]+)\s*([0-9]*)\s*[\]\)\}:]*\s*$', s)
    if not m:
        return None
    word = m.group(1).lower()
    kind = SECTION_WORDS.get(word)
    if not kind:
        return None
    # a bare lyric word that happens to be one letter is not a header
    bracketed = s[:1] in '[({' or s.endswith(':')
    if not bracketed and word not in SECTION_WORDS:
        return None
    num = int(m.group(2)) if m.group(2) else None
    return (kind, num)


def parse_lyrics(raw):
    """lyrics.txt -> list of blocks.

    Returns [{'kind': 'mukhda'|'antara'|None, 'num': int|None,
              'lines': [str, ...]}, ...]
    A blank line starts a new block. '[mukhda]' style headers are
    honoured when present and simply absent otherwise.
    """
    blocks = []
    cur = {'kind': None, 'num': None, 'lines': []}
    for raw_line in raw.splitlines():
        line = raw_line.rstrip()
        if not line.strip():
            if cur['lines']:
                blocks.append(cur)
                cur = {'kind': None, 'num': None, 'lines': []}
            continue
        hdr = parse_section_header(line)
        if hdr:
            if cur['lines']:
                blocks.append(cur)
            cur = {'kind': hdr[0], 'num': hdr[1], 'lines': []}
            continue
        if line.lstrip().startswith('#'):
            continue            # '# Song title' - a heading, not something sung
        cur['lines'].append(clean_display(line))
    if cur['lines']:
        blocks.append(cur)
    return blocks


def sung_order(blocks):
    """Every line in the order it is sung - but only when lyrics.txt is
    written out that way. Otherwise None: the mukhda was typed once and
    the matcher finds the repeats.

    A single repeated line proves nothing (a mukhda can end two phrases
    with the same "पीर जी"). Two lines in a row that come round again in
    the same order do: that is a passage written out a second time.
    """
    order = [ln for b in blocks for ln in b['lines'] if flat(ln)]
    keys = [flat(ln) for ln in order]
    pairs = list(zip(keys, keys[1:]))
    return order if len(set(pairs)) < len(pairs) else None


def unique_blocks(blocks):
    """The blocks as a list of DIFFERENT lines, each in its section.

    lyrics.txt can be written two ways: each line once (the mukhda typed a
    single time), or the whole song top to bottom exactly as it is sung.
    Everything that needs "the list of different lines" reads it through
    here, so both ways give the same kind of list.

    In a song written out in full, the later repeats of the mukhda carry
    no heading, and they can bring a new line with them ("मारो हेलो" said
    once more). Such a line belongs where the lines around it belong, so
    it joins their section; a block of entirely new lines with no heading
    belongs to the last heading above it.
    """
    if sung_order(blocks) is None:
        return [dict(b, lines=list(b['lines'])) for b in blocks]
    out, home, last = [], {}, None
    for b in blocks:
        if b.get('kind'):
            same = [i for i, o in enumerate(out)
                    if o.get('kind') == b['kind'] and o.get('num') == b.get('num')]
            if same:
                tgt = same[0]
            else:
                out.append(dict(b, lines=[]))
                tgt = len(out) - 1
            last = tgt
        else:
            seen = [home[flat(ln)] for ln in b['lines'] if flat(ln) in home]
            if seen:
                tgt = max(set(seen), key=seen.count)
            elif last is not None:
                tgt = last
            else:
                out.append(dict(b, lines=[]))
                tgt = len(out) - 1
        for ln in b['lines']:
            k = flat(ln)
            if k and k not in home:
                home[k] = tgt
                out[tgt]['lines'].append(ln)
    return [b for b in out if b['lines']]
