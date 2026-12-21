"""Rebuild dist/voices/ja.js from the *fixed* voice-lines.js script only.

Python 3.12 + NumPy, Node, FFmpeg/libmp3lame, VOICEVOX Nemo engine 0.26.0
on loopback. See VOICE.md and dist/voices/ja-LICENSE.txt before distribution.
"""
import base64
import io
import json
from pathlib import Path
import subprocess
import wave
from urllib import parse, request

import numpy as np

ROOT = Path(__file__).resolve().parent
SPEAKER = 10006  # VOICEVOX Nemo 女声6, ノーマル
RATE = 24000
# speed, pitch (octaves), intonation, natural pause in seconds
DIRECTIONS = {
    "hello": (0.98, 0.04, 1.08, 0.17),
    "quick": (1.045, 0.055, 1.08, 0.10),
    "right": (1.03, 0.05, 1.08, 0.12),
    "retry": (0.95, 0.02, 1.00, 0.14),
    "recovered": (0.97, 0.04, 1.06, 0.14),
    "hint": (1.0, 0.025, 1.02, 0.12),
    "narrow": (0.99, 0.03, 1.02, 0.13),
    "review": (0.98, 0.035, 1.04, 0.14),
    "finish": (0.96, 0.02, 1.03, 0.19),
    "advance": (0.96, 0.04, 1.08, 0.17),
    "bouquet": (0.98, 0.045, 1.08, 0.15),
    "bloom": (0.98, 0.035, 1.08, 0.15),
    "pet": (0.96, 0.05, 1.10, 0.14),
    "meal": (0.98, 0.045, 1.08, 0.13),
    "adventure": (0.99, 0.045, 1.07, 0.14),
}
# The local engine only receives the authored lines below. No browser inputs.
def call(path, params=None, body=None):
    url = "http://127.0.0.1:50121/" + path
    if params is None:
        req = url
    else:
        req = request.Request(url + "?" + parse.urlencode(params),
                              b"" if body is None else json.dumps(body).encode(),
                              {"Content-Type": "application/json"})
    with request.urlopen(req, timeout=45) as response:
        data = response.read()
    return data if path == "synthesis" else json.loads(data)


def render(text, role):
    speed, pitch, intonation, pause = DIRECTIONS[role]
    query = call("audio_query", {"speaker": SPEAKER, "text": text})
    query.update(speedScale=speed, pitchScale=pitch, intonationScale=intonation,
                 prePhonemeLength=0.06, postPhonemeLength=0.095,
                 outputSamplingRate=RATE, outputStereo=False)
    for part in query["accent_phrases"]:
        if part["pause_mora"]:
            part["pause_mora"]["vowel_length"] = pause
    raw = call("synthesis", {"speaker": SPEAKER, "enable_interrogative_upspeak": "true"}, query)
    with wave.open(io.BytesIO(raw)) as wav:
        if (wav.getnchannels(), wav.getsampwidth(), wav.getframerate()) != (1, 2, RATE):
            raise ValueError("Unexpected WAV format")
        pcm = np.frombuffer(wav.readframes(wav.getnframes()), "<i2").astype(np.float64) / 32768
    rms = np.sqrt(np.mean(pcm ** 2))
    if not (0.002 < rms < 0.5 and RATE*0.3 < pcm.size < RATE*6):
        raise ValueError((text, rms, pcm.size))
    # Preserve soft consonants. Match loudness, leaving headroom for MP3.
    pcm = np.tanh(pcm * 0.129 / rms) * 0.85
    mp3 = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "-", "-map_metadata", "-1", "-metadata", "artist=VOICEVOX Nemo",
         "-codec:a", "libmp3lame", "-b:a", "56k", "-f", "mp3", "-"],
        input=pcm.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True).stdout
    print(role, text, query["kana"], round(len(pcm) / RATE, 3), flush=True)
    return base64.b64encode(mp3).decode("ascii")


def main():
    source = "require('./dist/voice-lines.js');console.log(JSON.stringify(NiwatchiLines.lines))"
    lines = json.loads(subprocess.check_output(["node", "-e", source], cwd=ROOT))
    if call("version") != "0.26.0" or not any(
        s["name"] == "女声6" and any(style["id"] == SPEAKER for style in s["styles"])
        for s in call("speakers")
    ):
        raise ValueError("Expected VOICEVOX Nemo engine 0.26.0, 女声6")
    result = {}
    for role, groups in lines.items():
        for group in groups:
            for line in group:
                if line not in result:
                    result[line] = render(line, role)
    header = "/* VOICEVOX Nemo 女声6. See ja-LICENSE.txt and write-niwatchi-voices.py. */\n"
    js = header + "globalThis.GardenVoicePacks.ja=" + json.dumps(result, ensure_ascii=False, indent=1) + ";\n"
    (ROOT / "dist/voices/ja.js").write_text(js, encoding="utf-8")
    print(len(result), "lines,", len(js.encode("utf-8")), "bytes")


if __name__ == "__main__":
    main()
