"""Build the episode's light underscore and switch accents from local synthesis."""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

run = Path(sys.argv[1])
alignment = json.loads((run / "alignment.json").read_text())
voice, rate = sf.read(run / "voice-final.wav")
cues = alignment["cues"]
time = np.arange(voice.size, dtype=np.float64) / rate
rng = np.random.default_rng(5026)
effects = np.zeros_like(voice)

# A low-level slow bed leaves room for the voice and fades at the end.
fade = np.minimum(1, time / 0.20) * np.minimum(1, (time[-1] - time) / 0.65)
bed = fade * (
    0.0045 * np.sin(2 * np.pi * 98 * time) * (0.5 + 0.5 * np.sin(time * 0.83))
    + 0.0030 * np.sin(2 * np.pi * 146.83 * time + 0.22 * np.sin(time * 1.11))
)


def accent(at, length, gain, frequency, noise_gain):
    start = round(at * rate)
    count = min(round(length * rate), voice.size - start)
    t = np.arange(count) / rate
    tone = np.sin(2 * np.pi * (frequency * t - 30 * t * t))
    noise = rng.uniform(-1, 1, count)
    attack = np.minimum(1, t / 0.012)
    envelope = attack * np.exp(-6.5 * t / length)
    effects[start:start + count] += gain * envelope * tone + noise_gain * envelope ** 2 * noise


accent(cues["tap"], 0.16, 0.025, 204, 0.012)
accent(cues["dipHook"], 0.46, 0.064, 101, 0.012)
accent(cues["gate"], 0.32, 0.025, 154, 0.016)
accent(cues["agc"], 0.31, 0.017, 482, 0.002)
accent(cues["trip"], 0.45, 0.066, 84, 0.012)
accent(cues["inject"], 0.31, 0.019, 202, 0.004)
accent(cues["shed"], 0.20, 0.045, 114, 0.021)
mix = voice + bed + effects
peak = float(np.max(np.abs(mix)))
if peak > 0.89:
    mix *= 0.89 / peak
sf.write(run / "mix.wav", mix, rate, subtype="PCM_16")
print(json.dumps({"sampleRate": rate, "voiceSeconds": voice.size / rate,
                  "mixPeakDbfs": float(20 * np.log10(np.max(np.abs(mix)))),
                  "effectsPeakDbfs": float(20 * np.log10(np.max(np.abs(bed + effects))))}))
