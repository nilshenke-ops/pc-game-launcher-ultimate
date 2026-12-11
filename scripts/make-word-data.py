#!/usr/bin/env python3
"""Builds web/src/lib/wordle-data.json for "Wörtle": 5-letter German words.
Sources: enz/german-wordlist (spelling list, CC BY-SA / GPL) for valid guesses, hermitdave/FrequencyWords (MIT) for common words.
Usage: python3 scripts/make-word-data.py words.txt de_50k.txt web/src/lib/wordle-data.json en_50k.txt (English list removes borrowed English words)"""
import json, re, sys
words_path, freq_path, out = sys.argv[1:4]
en_path = sys.argv[4] if len(sys.argv) > 4 else None
english = {l.split()[0] for i, l in enumerate(open(en_path, encoding="utf-8")) if i < 30000} if en_path else set()
OK = re.compile(r"^[a-zäöü]{5}$")
valid, upper = set(), set()
for line in open(words_path, encoding="utf-8", errors="ignore"):
    w = line.strip()
    if len(w) == 5 and re.fullmatch(r"[A-Za-zÄÖÜäöü]{5}", w):
        valid.add(w.lower())
        if w[0].isupper(): upper.add(w.lower())
lower_only = {w for w in valid if w not in upper}
NAMES = set("peter klaus hans karl paul frank jörg uwe jens kurt rolf dirk lars sven timo tobi nils mark lutz egon ralf horst bernd ernst fritz gerd heinz franz anton georg ulrich maria sarah julia laura lisa lena anna emma sophie nadja petra sabine brigitte erika elise berlin paris wien rom london texas hitler adolf hamburg köln bonn essen trier mainz bayern sachsen india japan china kanada italien polen spanien afrika asien europa amerika russland".split())
answers = []
for i, line in enumerate(open(freq_path, encoding="utf-8")):
    w = line.split()[0]
    if i > 22000: break
    if OK.match(w) and w in valid and w not in NAMES and w not in english and not w.endswith(("es", "em")) and (w in lower_only or w in upper) and w not in answers:
        answers.append(w)
    if len(answers) >= 2200: break
json.dump({"answers": " ".join(answers), "valid": " ".join(sorted(valid))}, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(answers), "answers,", len(valid), "valid guesses")
