"""Apply the Adam B performance curves on the local Adam waveform."""

from __future__ import annotations

import json
from pathlib import Path
import subprocess

import numpy as np
from scipy.interpolate import PchipInterpolator

DIRECTING = json.loads(
    (Path(__file__).resolve().parents[1] / "config/expressive-b.json").read_text(encoding="utf-8")
)


def duration_tier(curve: dict, seconds: float) -> tuple[np.ndarray, np.ndarray]:
    source_times = np.linspace(0, seconds, 101)
    ratios = PchipInterpolator(curve["x"], curve["slow"])(source_times / seconds)
    return source_times, ratios


def fit_tier(source_times: np.ndarray, ratios: np.ndarray) -> np.ndarray:
    increments = (ratios[:-1] + ratios[1:]) * 0.5 * np.diff(source_times)
    return np.r_[0.0, np.cumsum(increments)]


def estimate_seconds(seconds: float, contour: str) -> float:
    return float(fit_tier(*duration_tier(DIRECTING["curves"][contour], seconds))[-1])


def shape_beat(
    samples: np.ndarray, sample_rate: int, contour: str, *,
    fit_samples: int | None = None, emphasis: dict | None = None,
) -> np.ndarray:
    """Adjust register, level and local timing over a beat while retaining its waveform and tones."""
    try:
        import parselmouth
        from parselmouth.praat import call
    except ImportError as error:
        raise RuntimeError("Adam B cần praat-parselmouth. Cài riêng gói đã ghim trong requirements-cpu.txt.") from error

    seconds = len(samples) / sample_rate
    curve = DIRECTING["curves"][contour]
    sound = parselmouth.Sound(samples, sampling_frequency=sample_rate)
    manipulation = call(sound, "To Manipulation", 0.01, 65, 300)
    original_pitch = call(manipulation, "Extract pitch tier")
    pitch = call("Create PitchTier", "Adam B pitch", 0, seconds)
    pitch_offset = PchipInterpolator(curve["x"], curve["pitch"])

    def focus(position: float) -> float:
        if not emphasis:
            return 0.0
        start, end = emphasis["start"], emphasis["end"]
        center = (start + end) / 2
        width = max(0.065, (end - start) / 2.3)
        accent = np.exp(-0.5 * ((position - center) / width) ** 2)
        anticipation = np.exp(-0.5 * ((position - max(0.02, start - 0.065)) / 0.05) ** 2) if start > 0.13 else 0.0
        # A broad curve raises the register over the phrase and leaves lexical tones intact.
        return float(0.95 * accent - 0.42 * anticipation)

    point_count = call(original_pitch, "Get number of points")
    first_voice = call(original_pitch, "Get time from index", 1) if point_count else 0
    last_voice = call(original_pitch, "Get time from index", point_count) if point_count > 1 else seconds
    spoken_span = max(0.05, last_voice - first_voice)
    for index in range(1, point_count + 1):
        time = call(original_pitch, "Get time from index", index)
        f0 = call(original_pitch, "Get value at index", index)
        semitones = float(pitch_offset(time / seconds)) * DIRECTING["pitchStrength"]
        semitones += focus((time - first_voice) / spoken_span)
        call(pitch, "Add point", time, f0 * 2 ** (semitones / 12))
    if call(pitch, "Get number of points"):
        call([manipulation, pitch], "Replace pitch tier")

    source_times, ratios = duration_tier(curve, seconds)
    if fit_samples is not None:
        ratios *= fit_samples / sample_rate / fit_tier(source_times, ratios)[-1]
    target_times = fit_tier(source_times, ratios)
    duration = call("Create DurationTier", "Adam B timing", 0, seconds)
    for time, ratio in zip(source_times, ratios):
        call(duration, "Add point", float(time), float(ratio))
    call([manipulation, duration], "Replace duration tier")
    shaped = call(manipulation, "Get resynthesis (overlap-add)").values[0]

    original_time = np.interp(np.arange(len(shaped)) / sample_rate, target_times, source_times)
    gain_db = PchipInterpolator(curve["x"], curve["db"])(original_time / seconds) * DIRECTING["levelStrength"]
    shaped *= 10 ** (gain_db / 20)
    fade = min(round(0.007 * sample_rate), len(shaped) // 2)
    if fade:
        shaped[:fade] *= np.linspace(0, 1, fade)
        shaped[-fade:] *= np.linspace(1, 0, fade)
    if fit_samples is not None:
        if abs(len(shaped) - fit_samples) > round(0.012 * sample_rate):
            raise ValueError(f"Không khớp thời lượng nhịp {contour}")
        shaped = np.pad(shaped[:fit_samples], (0, max(0, fit_samples - len(shaped))))
    return shaped


def mastering_filter(source: Path, target_lufs: float, sample_rate: int) -> str:
    """Match overall loudness with constant gain and a limiter for brief peaks."""
    measured = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(source), "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        text=True, capture_output=True, check=True,
    ).stderr
    loudness = float(json.loads(measured[measured.index("{"):measured.rindex("}") + 1])["input_i"])
    if not np.isfinite(loudness):
        raise ValueError("Không đo được mức âm lượng của bản đọc Adam B.")
    return (
        f"volume={target_lufs - loudness:.3f}dB,aresample=192000,"
        f"alimiter=limit=0.809:attack=2:release=34:level=false:latency=true,aresample={sample_rate}"
    )
