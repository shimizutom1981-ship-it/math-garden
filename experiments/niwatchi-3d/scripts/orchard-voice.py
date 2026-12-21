"""Make an optional, local Japanese speech atlas. Run from the experiment root.
Python 3.12, pyopenjtalk-plus 0.4.1.post11, numpy and ffmpeg/libmp3lame.
Mei voice © 2009–2013 Nagoya Institute of Technology, Dept. of Computer
Science. MMDAgent Project Team, CC BY 3.0. See art/voice-LICENSE.txt.
"""

import json
import re
import shutil
import subprocess
from pathlib import Path
import numpy as np
import pyopenjtalk as jtalk

here = Path(".work/orchard")
here.mkdir(parents=True, exist_ok=True)
script = "import {lines} from './src/orchard/phrases.js';console.log(JSON.stringify(lines()))"
cues = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script]))
number = "ぜろ いっ に さん よん ご ろっ なな はっ きゅう じゅっ じゅういっ じゅうに じゅうさん じゅうよん じゅうご じゅうろっ".split()
names = [
    ("はこの", "箱の"),
    ("はこで", "箱で"),
    ("かご", "籠"),
    ("まず ", "まず、"),
    ("を たそう", "を、足そう"),
    ("あきを", "空きを"),
    ("のこり", "残り"),
    ("からっぽは", "からっぽわ"),
    ("だそう", "出そう"),
    ("だして", "出して"),
    ("いれ", "入れ"),
    ("おして", "押して"),
    ("りんご", "リンゴ"),
    ("10と", "じゅうと"),
    ("10に", "じゅうに"),
    (" なんこ", "、何個"),
    ("なんこ ", "何個、"),
    ("「できた」を", "できた、を"),
]
index = {}
audio = []
phonemes = []
count = 0
for text in cues:
    line = re.sub(r"(\d+)こ", lambda m: number[int(m[1])] + "こ", text)
    for a, b in names:
        line = line.replace(a, b)
    line = line.replace("あと ", "あと、").replace("こ い", "こ、い").replace("こ 出", "こ、出")
    line = line.replace("こ 入", "こ、入").replace("、 ", "、").replace(" ", "")
    if line.endswith("！") and "！" in line[:-1]:
        line = line[:-1].replace("！", "、") + "！"
    phonemes.append(text + "  " + line + "  " + jtalk.g2p(line))
    sound, hz = jtalk.tts(line, speed=1.08, half_tone=1.6)
    assert hz == 48000
    # Remove leading / trailing synthetic pauses. Preserve consonant attacks.
    edge = np.flatnonzero(abs(sound) > 16)
    sample = sound[max(0, edge[0] - 2000) : edge[-1] + 4300]
    rms = np.sqrt(np.mean(sample * sample))
    sample = 0.86 * np.tanh(sample * (0.142 / max(1, rms)))
    audio.extend([sample, np.zeros(5760)])
    index[text] = [round(count / hz, 5), round(len(sample) / hz, 5)]
    count += len(sample) + 5760
target = Path("art/orchard-voice.mp3")
subprocess.run(
    [
        "ffmpeg",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-i",
        "pipe:0",
        "-af",
        "highpass=f=100,lowpass=f=9700",
        "-ar",
        "24000",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "56k",
        "-metadata",
        "artist=MMDAgent Project Team • HTS Voice Mei / Nagoya Institute of Technology",
        "-metadata",
        "copyright=CC BY 3.0 https://creativecommons.org/licenses/by/3.0/",
        "-metadata",
        "title=Niwatchi - Japanese prompts (synthesized, retuned and edited)",
        str(target),
    ],
    input=np.concatenate(audio).astype("<f4").tobytes(),
    check=True,
)
(here / "phonemes.txt").write_text("\n".join(phonemes) + "\n")
Path("art/orchard-voice.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n")
lic = Path(jtalk.__file__).parent / "htsvoice/LICENSE_mei_normal.htsvoice"
shutil.copyfile(lic, "art/voice-LICENSE.txt")
print(len(cues), "cues;", count / hz, "s;", target.stat().st_size, "bytes")
