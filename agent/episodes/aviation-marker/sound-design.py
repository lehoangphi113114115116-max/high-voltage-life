"""Generate original, understated Foley from approved animation cues."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[3]
RUN = ROOT / "agent/runs/aviation-marker"
timing = json.loads((ROOT / "src/episodes/aviation-marker/timing.json").read_text())
cues = timing["cues"]
rate = 48_000
mix = np.zeros((round(timing["durationInFrames"] / 30 * rate), 2), np.float32)
rng = np.random.default_rng(500)
events = []

def add(start, name, seconds, gain, pan, waveform):
    t = np.arange(round(seconds * rate)) / rate
    left, right = 1 - max(0,pan), 1 + min(0,pan)
    beg = max(0, round(start * rate))
    count = min(len(t), len(mix) - beg)
    samples = waveform(t)[:count] * gain
    mix[beg:beg+count] += samples[:,None] * [left,right]
    events.append({"seconds":round(start,3),"effect":name,"duration":seconds})

def swell(t):
    noise = sosfilt(butter(2,[150,780],btype="bandpass",fs=rate,output="sos"),rng.uniform(-1,1,len(t)))
    return noise * np.sin(np.pi*t/t[-1])**2

def rotor(t):
    noise = sosfilt(butter(2,[65,250],btype="bandpass",fs=rate,output="sos"),rng.uniform(-1,1,len(t)))
    blades = (.32+.68*np.sin(2*np.pi*8*t)**4)*(np.sin(2*np.pi*54*t)*.38 + noise*.5)
    return blades*np.sin(np.pi*t/t[-1])**2

def click(t):
    return (.58*np.sin(2*np.pi*620*t)+.25*np.sin(2*np.pi*980*t))*np.exp(-t*30)*np.minimum(1,t*800)

def tone(t):
    return (.6*np.sin(2*np.pi*329.6*t)+.27*np.sin(2*np.pi*493.9*t))*np.minimum(1,t*16)*np.exp(-t*5)

add(cues["tower"],"Gió nhẹ khi dựng cột",.60,.095,-.15,swell)
add(cues["helicopter"],"Rotor ở xa, dưới giọng đọc",3.8,.052,-.24,rotor)
add(cues["install"],"Vỏ cầu tiến vào",.64,.105,.18,swell)
add(cues["install"]+1.25,"Kẹp khép",.17,.075,.14,click)
add(cues["multiple"]+1.65,"Nhấn khi các điểm đánh dấu hiện đủ",.70,.047,-.10,tone)
add(cues["light"]+.72,"Nhấn nhẹ khi đèn xuất hiện",.60,.040,.08,tone)
sf.write(RUN / "effects.wav",mix,rate,subtype="PCM_24")
(RUN / "sound-cues.json").write_text(json.dumps({"license":"Tín hiệu gốc tạo bằng mã của dự án", "events":events},ensure_ascii=False,indent=2)+"\n")
