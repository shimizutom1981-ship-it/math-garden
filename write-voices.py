"""Rebuild optional English voice packs from the fixed in-app course data.

Run with kokoro-onnx 0.4.9, FFmpeg, and the Kokoro v1.0 model files
(kokoro-v1.0.int8.onnx, voices-v1.0.bin, in that order). The model is
not part of the web app. No recordings or learner data are inputs.
"""
import base64
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

model, voices = sys.argv[1:]
opts = ort.SessionOptions()
opts.intra_op_num_threads = 3
opts.inter_op_num_threads = 1
session = ort.InferenceSession(model, sess_options=opts, providers=["CPUExecutionProvider"])
voice = Kokoro.from_session(session, voices)
program = """
require('./dist/garden-english-data.js');
const packs={};
for (const {type,cards} of Object.values(GardenEnglishData.games)) {
  const lines=packs[type]??=[];
  for(const card of cards){
    lines.push(card.en);
    for (const [a,,b] of card.replies||[])lines.push(a,b);
  }
}
console.log(JSON.stringify(packs));
"""
data = json.loads(subprocess.check_output(["node", "-e", program]))
folder = Path("dist/voices")
folder.mkdir(exist_ok=True)
cache = {}
for key, prompts in data.items():
    result = {}
    for prompt in dict.fromkeys(prompts):
        if prompt not in cache:
            samples, rate = voice.create(prompt + ("." if prompt.isalpha() else ""),
                                         voice="af_heart", speed=0.82, lang="en-us", trim=False)
            assert np.isfinite(samples).all()
            ends = np.flatnonzero(np.abs(samples) > 0.004)
            samples = np.pad(samples[ends[0]:ends[-1] + 1], (rate // 9, rate // 5))
            samples *= 0.86 / np.max(np.abs(samples))
            assert rate * 0.45 < len(samples) < rate * 25, prompt
            sound = subprocess.run(
                ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(rate),
                 "-ac", "1", "-i", "-", "-map_metadata", "-1", "-codec:a", "libmp3lame",
                 "-b:a", "48k", "-f", "mp3", "-"],
                input=samples.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True)
            cache[prompt] = base64.b64encode(sound.stdout).decode()
            print(key, len(cache), round(len(samples) / rate, 2), prompt, flush=True)
        result[prompt] = cache[prompt]
    header = "/* Original lesson prompts. Synthetic voice via Kokoro-82M v1.0. See write-voices.py. */\n"
    out = header + "globalThis.GardenVoicePacks." + key + "=" + json.dumps(result, indent=1) + ";\n"
    (folder / (key + ".js")).write_text(out, encoding="utf-8")
