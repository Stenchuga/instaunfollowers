"""Transkripcija predavanja (faster-whisper) sa čuvanjem usput i nastavkom posle prekida.

Upotreba:
    python3 transcribe.py <audio> <izlaz.txt> [model] [--push] [--times] [--lang=sr|auto|en...]

- Tekst se upisuje u <izlaz.txt> posle svakog segmenta.
- Napredak (do koje sekunde snimka se stiglo) čuva se u <izlaz.txt>.progress.
- Ako se skripta ponovo pokrene sa istim argumentima, nastavlja od mesta gde je stala.
- Sa --push, delimični tekst se commit-uje i push-uje na git otprilike na svakih 10 minuta,
  pa preživi i brisanje kontejnera.
- Sa --times, svaki segment ide u svoj red sa vremenskom oznakom [mm:ss] (ili [h:mm:ss]).
- --lang=auto prepoznaje jezik sam; podrazumevano je srpski.
"""
import os, subprocess, sys, time

import numpy as np
from faster_whisper import WhisperModel

args = [a for a in sys.argv[1:] if not a.startswith("--")]
PUSH = "--push" in sys.argv
TIMES = "--times" in sys.argv
LANG = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--lang=")), "sr")
src, out = args[0], args[1]
model_name = args[2] if len(args) > 2 else "medium"
prog = out + ".progress"

GAP = 1.5            # pauza (s) koja otvara novi pasus
MAX_WORDS = 180      # posle ovoliko reči, novi pasus na kraju rečenice
PUSH_EVERY = 600     # s između git push-eva delimičnog teksta
SR = 16000

COMMIT_TRAILER = ("\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n"
                  "Claude-Session: https://claude.ai/code/session_0162hmdfWyfyLhDShVmuU9m6")


def git_push(msg):
    repo = os.path.dirname(os.path.abspath(out))
    try:
        top = subprocess.run(["git", "-C", repo, "rev-parse", "--show-toplevel"],
                             capture_output=True, text=True, check=True).stdout.strip()
        subprocess.run(["git", "-C", top, "add", "--", os.path.abspath(out)], check=True)
        if subprocess.run(["git", "-C", top, "diff", "--cached", "--quiet"]).returncode == 0:
            return
        subprocess.run(["git", "-C", top, "commit", "-q", "-m", msg + COMMIT_TRAILER], check=True)
        for i in range(4):
            if subprocess.run(["git", "-C", top, "push", "-q", "-u", "origin", "HEAD"]).returncode == 0:
                print(f"push: {msg}", flush=True)
                return
            time.sleep(2 ** (i + 1))
        print("push nije uspeo (nastavljam transkripciju)", flush=True)
    except Exception as e:  # push nikad ne sme da obori transkripciju
        print(f"git greška: {e}", flush=True)


# --- nastavak posle prekida ---
offset = 0.0
if os.path.exists(prog) and os.path.exists(out):
    offset = float(open(prog).read().strip() or 0)
    print(f"NASTAVLJAM od {offset:.0f}s", flush=True)
else:
    open(out, "w", encoding="utf-8").close()

t0 = time.time()
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count())

raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR),
                      "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
total = len(audio) / SR
audio = audio[int(offset * SR):]

segments, info = model.transcribe(
    audio, language=None if LANG == "auto" else LANG, beam_size=5, vad_filter=True,
    initial_prompt=("Ovo je predavanje na srpskom jeziku, napisano latinicom."
                    if LANG in ("sr", "auto") else None),
)
print(f"jezik: {info.language}", flush=True)


def stamp(t):
    t = int(t); h, m, sec = t // 3600, t % 3600 // 60, t % 60
    return f"[{h}:{m:02d}:{sec:02d}]" if h else f"[{m:02d}:{sec:02d}]"

print(f"model učitan za {time.time()-t0:.0f}s, trajanje {total:.0f}s", flush=True)

name = os.path.basename(out)
last_push = time.time()
words, last_end, last_char = 0, None, ""
with open(out, "a", encoding="utf-8") as f:
    first = os.path.getsize(out) == 0
    if not first:              # posle nastavka uvek novi pasus
        f.write("\n\n")
    for s in segments:
        text = s.text.strip()
        if not text:
            continue
        start, end = s.start + offset, s.end + offset
        if TIMES:
            text = f"{stamp(start)} {text}"
        new_para = words > 0 and (TIMES or
            (last_end is not None and start - last_end > GAP)
            or (words > MAX_WORDS and last_char in ".?!")
        )
        if new_para:
            f.write("\n" if TIMES and not (last_end is not None and start - last_end > GAP) else "\n\n")
            words = 0
        elif words > 0:
            f.write(" ")
        f.write(text); f.flush(); os.fsync(f.fileno())
        words += len(text.split()); last_end = end; last_char = text[-1]
        with open(prog, "w") as p:
            p.write(f"{end:.2f}")
        print(f"{end:.0f}/{total:.0f}s  ({time.time()-t0:.0f}s proteklo)", flush=True)
        if PUSH and time.time() - last_push > PUSH_EVERY:
            git_push(f"Delimični transkript {name} ({end/total:.0%})")
            last_push = time.time()
    f.write("\n")

os.remove(prog)
if PUSH:
    git_push(f"Transkript {name} (gotov)")
print(f"GOTOVO za {time.time()-t0:.0f}s", flush=True)
