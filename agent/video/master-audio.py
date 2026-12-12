"""Mix an unchanged voice timeline and optional stereo effects, then master to the HQ preset."""
import argparse
import json
from pathlib import Path
import re
import subprocess

PRESET = Path(__file__).with_name("facebook-ready-hq-v5.json")

def ffmpeg(*args):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-y", *map(str, args)],
        check=True, capture_output=True, text=True,
    )

def meters(output):
    return json.loads(re.findall(r"\{\s*\"input_i\".*?\}", output, re.S)[-1])

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("voice", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--effects", type=Path)
    parser.add_argument("--intentional-pauses", type=Path)
    parser.add_argument("--preset", type=Path, default=PRESET)
    args = parser.parse_args()
    gate = ["node", str(Path(__file__).with_name("voice-first.mjs")), "check", str(args.voice)]
    if args.intentional_pauses:
        gate.append(str(args.intentional_pauses))
    subprocess.run(gate, check=True, stdout=subprocess.DEVNULL)
    cfg = json.loads(args.preset.read_text())["audio"]
    norm = f"loudnorm=I={cfg['targetLufs']}:TP={cfg['masterTruePeak']}:LRA={cfg['loudnessRange']}"
    inputs = ["-i", args.voice]
    if args.effects:
        inputs += ["-i", args.effects]
        # One sidechain copy leaves the foreground voice unprocessed by the ducking envelope.
        graph = (
            "[0:a]aformat=sample_rates=48000:channel_layouts=mono,"
            "pan=stereo|c0=c0|c1=c0,asplit=2[v][key];"
            "[1:a][key]sidechaincompress=threshold=0.035:ratio=2.7:attack=22:release=210[bed];"
            "[v][bed]amix=inputs=2:duration=first:normalize=0[mix];[mix]"
        )
    else:
        graph = "[0:a]aformat=sample_rates=48000:channel_layouts=mono,pan=stereo|c0=c0|c1=c0,"
    first = meters(ffmpeg(*inputs, "-filter_complex", graph + norm + ":print_format=json", "-f", "null", "-").stderr)
    measured = ":".join(f"{out}={first[key]}" for out, key in (
        ("measured_I","input_i"),("measured_TP","input_tp"),("measured_LRA","input_lra"),
        ("measured_thresh","input_thresh"),("offset","target_offset"),
    ))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg(*inputs, "-filter_complex", graph + norm + ":" + measured + ":linear=true",
           "-ar", cfg["sampleRate"], "-ac", cfg["channels"], "-c:a", cfg["pcmCodec"], args.output)
    result = meters(ffmpeg("-i", args.output, "-af", norm + ":print_format=json", "-f", "null", "-").stderr)
    minimum, maximum = cfg.get("loudnessWindow", (-16, -14))
    if not minimum <= float(result["input_i"]) <= maximum or float(result["input_tp"]) > cfg["maxTruePeak"]:
        raise ValueError(f"Audio failed loudness or true-peak validation: {result}")
    print(json.dumps(result))

if __name__ == "__main__":
    main()
