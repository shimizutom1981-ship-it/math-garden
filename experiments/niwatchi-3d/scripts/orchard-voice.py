"""Build the Japanese speech atlas with a local VOICEVOX Nemo 0.26.0.
See ORCHARD.md for the pinned engine and art/voice-LICENSE.txt for terms.
No engine, microphone, cloud voice service or dictionary is used at play time.
"""

import io
import json
import math
import re
import subprocess
import wave
from pathlib import Path
from urllib import parse, request

import numpy as np

ENGINE = "http://127.0.0.1:50121"
SPEAKER = 10006  # VOICEVOX Nemo 女声6, normal
RATE = 24000
# A small formant lift, with the timing compensated before synthesis.
INPUT_RATE = 24960
HERE = Path(".work/orchard")
LINES = Path("scripts/orchard-lines.json")
# Speed, pitch offset in octaves, pause in seconds.
DIRECTION = {
    "request": (0.946, 0.058, 0.125),
    "guide": (0.936, 0.035, 0.140),
    "question": (0.930, 0.060, 0.136),
    "cheer": (1.005, 0.100, 0.183),
    "sum": (0.942, 0.075, 0.160),
    "count": (0.945, 0.067, 0),
}
COUNTS = (
    "ゼロコ イッコ ニコ サンコ ヨンコ ゴコ ロッコ ナナコ ハッコ キュウコ ジュッコ "
    "ジュウイッコ ジュウニコ ジュウサンコ ジュウヨンコ ジュウゴコ ジュウロッコ"
).split()
ONES = ["", "イチ", "ニ", "サン", "ヨン", "ゴ"]


def call(path, params=None, body=None):
    url = ENGINE + "/" + path
    if params is None:
        req = url
    else:
        data = b"" if body is None else json.dumps(body).encode()
        req = request.Request(url + "?" + parse.urlencode(params), data, {"Content-Type": "application/json"})
    with request.urlopen(req, timeout=45) as response:
        data = response.read()
    return data if path == "synthesis" else json.loads(data)


def check_reading(cue, role, kana):
    # E.g. 四で can become ヨツデ. The addend and the counter have
    # different readings in 一で十一個. Never infer one from the other.
    reading = re.sub("[、'_/？]", "", kana)
    for n in re.findall(r"(\d+)こ", cue):
        if COUNTS[int(n)] not in reading:
            raise ValueError((cue, kana))
    if role == "count" and reading != COUNTS[int(cue[:-1])]:
        raise ValueError((cue, kana))
    if role == "sum":
        n, total = map(int, re.fullmatch(r"10と (\d+)で (\d+)こ！", cue).groups())
        if total != 10 + n or reading != "ジュウト" + ONES[n] + "デ" + COUNTS[total] + "ダネ":
            raise ValueError((cue, kana))
    if "なんこ" in cue and "ナンコ" not in reading:
        raise ValueError((cue, kana))


def tune(mora, semitones=0, duration=1):
    # VOICEVOX uses natural log Hz. Keep devoiced vowels and small ッ unvoiced.
    if mora["pitch"]:
        mora["pitch"] += semitones * math.log(2) / 12
    mora["vowel_length"] *= duration


def direct(query, role):
    speed, pitch, pause = DIRECTION[role]
    query.update(
        speedScale=speed * RATE / INPUT_RATE, pitchScale=pitch,
        prePhonemeLength=0.10, postPhonemeLength=0.14,
        outputSamplingRate=RATE, outputStereo=False,
    )
    parts = query["accent_phrases"]
    for phrase in parts:
        if phrase["pause_mora"]:
            phrase["pause_mora"]["vowel_length"] = pause
        ms = phrase["moras"]
        word = "".join(m["text"] for m in ms)
        for m in ms:
            if m["text"] == "ッ":
                m["vowel_length"] = min(0.115, m["vowel_length"])
        if word.startswith(("ジュウ", "キュウ")):
            ms[1]["vowel_length"] = max(0.077, ms[1]["vowel_length"])
        if word.startswith(tuple(COUNTS)) or word.startswith("ナンコ"):
            tune(ms[0], 1.1, 1.07)
    end = parts[-1]["moras"]
    last = end[-1]
    if role == "question":
        # Lift the vowel gradually. The engine's additional stock upspeak is off.
        tune(last, 0.65, 0.72)
        vowel = last["vowel"]
        glide = dict(last, consonant=None, consonant_length=None,
                     text={"a": "ア", "o": "オ"}[vowel], vowel_length=0.092)
        tune(glide, 3.55)
        end.append(glide)
    elif role == "count":
        tune(last, 1.55, 0.95)
    elif role == "request":
        tune(end[-2], -0.6)
        tune(last, 1.22, 1.05)
    elif role == "guide":
        tune(last, 0.72)
    elif role == "cheer":
        for phrase in parts:
            ms = phrase["moras"]
            if phrase["pause_mora"]:
                tune(ms[-1], 1.15, 1.06)
        tune(last, 2.0, 1.04)
        if sum(len(p["moras"]) for p in parts) > 8:
            tune(last, 1.1, 1.19)
    elif role == "sum":
        # Give the two parts of the sum their own beats before the result.
        tune(parts[1]["moras"][0], 1.8, 1.15)
        tune(parts[1]["moras"][-1], 1.05, 0.92)
        tune(parts[0]["moras"][-1], duration=1.19)
        tune(last, 2.75, 1.18)
    return query


def synthesize(query):
    audio = call("synthesis", {"speaker": SPEAKER, "enable_interrogative_upspeak": "false"}, query)
    with wave.open(io.BytesIO(audio)) as sound:
        assert (sound.getnchannels(), sound.getsampwidth(), sound.getframerate()) == (1, 2, RATE)
        pcm = np.frombuffer(sound.readframes(sound.getnframes()), dtype="<i2").astype(float) / 32768
    # Keep unvoiced consonants intact. Match loudness without flattening vowels.
    edge = np.flatnonzero(abs(pcm) > 0.0015)
    x = pcm[max(0, edge[0] - 830):edge[-1] + 1470]
    x *= 0.108 / np.sqrt(np.mean(x * x))
    over = abs(x) > 0.62
    x[over] = np.sign(x[over]) * (0.62 + 0.22 * np.tanh((abs(x[over]) - 0.62) / 0.22))
    return x


def build():
    HERE.mkdir(parents=True, exist_ok=True)
    lines = json.loads(LINES.read_text())
    script = "import {lines} from './src/orchard/phrases.js';console.log(JSON.stringify(lines()))"
    keys = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script]))
    if set(keys) != set(lines):
        raise ValueError(set(keys).symmetric_difference(lines))
    manifest = call("engine_manifest")
    if (manifest["name"], call("version")) != ("VOICEVOX Nemo Engine", "0.26.0"):
        raise ValueError("Expected VOICEVOX Nemo Engine 0.26.0 on localhost:50121")
    directions = {}
    for key in keys:
        role, line = lines[key]
        q = call("audio_query", {"speaker": SPEAKER, "text": line})
        check_reading(key, role, q["kana"])
        directions[key] = direct(q, role)
    (HERE / "phonemes.txt").write_text("".join(
        f"{key}  {lines[key][1]}  {q['kana']}\n" for key, q in directions.items()
    ))
    audio, index = [], {}
    count = 0
    gap = np.zeros(round(INPUT_RATE * 0.105))
    for i, (key, q) in enumerate(directions.items(), 1):
        sample = synthesize(q)
        index[key] = [round(count / INPUT_RATE, 6), round(len(sample) / INPUT_RATE, 6)]
        audio.extend([sample, gap])
        count += len(sample) + len(gap)
        print(i, key, index[key][1], flush=True)
    # One resample for the whole atlas, with timestamps measured in input frames.
    target = HERE / "orchard-voice.mp3"
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(INPUT_RATE),
        "-ac", "1", "-i", "pipe:0", "-af", "highpass=f=72,lowpass=f=10800",
        "-ar", str(RATE), "-c:a", "libmp3lame", "-b:a", "64k",
        "-metadata", "artist=VOICEVOX Nemo",
        "-metadata", "comment=VOICEVOX Nemo 女声6 / https://voicevox.hiroshiba.jp/nemo/term/",
        "-metadata", "title=にわっちの りんごやさん", str(target)
    ], input=np.concatenate(audio).astype("<f4").tobytes(), check=True)
    target.replace("art/orchard-voice.mp3")
    Path("art/orchard-voice.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
    print(len(keys), "cues,", count / INPUT_RATE, "seconds")


if __name__ == "__main__":
    build()
