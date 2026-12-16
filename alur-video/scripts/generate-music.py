import pathlib
import subprocess
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
OUT.mkdir(parents=True, exist_ok=True)
SR = 44100
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
BARS = 56
DURATION = BARS * BAR
N = int(round(DURATION * SR))
MUSIC = np.zeros(N, dtype=np.float64)


def midi(note: int) -> float:
    return 440.0 * 2 ** ((note - 69) / 12)


def add(start: float, signal: np.ndarray):
    i = int(round(start * SR))
    if i >= N or i + len(signal) <= 0:
        return
    j = min(N, i + len(signal))
    MUSIC[i:j] += signal[: j - i]


def pluck(freq: float, dur: float, gain: float):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 7.5) * np.minimum(1, t / 0.006)
    tone = (
        np.sin(2 * np.pi * freq * t)
        + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 14)
        + 0.12 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 22)
    )
    return tone * env * gain


def pad(freqs, dur: float, gain: float):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.8)
    tone = np.zeros_like(t)
    for f in freqs:
        tone += np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return tone * env * gain / len(freqs)


def bass(freq: float, dur: float, gain: float):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 3.2) * np.minimum(1, t / 0.01)
    return (np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(4 * np.pi * freq * t)) * env * gain


rng = np.random.default_rng(7)
progressions = [
    [48, 52, 55],  # C
    [43, 47, 50],  # G
    [45, 48, 52],  # Am
    [41, 45, 48],  # F
]
marimba_pattern = [0, 2, 1, 2, 3, 2, 1, 2]

for bar in range(BARS):
    chord = progressions[bar % 4]
    t0 = bar * BAR
    add(t0, pad([midi(n) for n in chord], BAR, 0.16))
    add(t0, bass(midi(chord[0] - 12), BEAT * 1.7, 0.28))
    add(t0 + 2 * BEAT, bass(midi(chord[0] - 12), BEAT * 1.4, 0.2))
    for step in range(8):
        start = t0 + step * BEAT / 2
        idx = marimba_pattern[step]
        if idx == 3:
            note = chord[0] + 12
        else:
            note = chord[idx] + 12
        add(start, pluck(midi(note), 0.6, 0.11 if step % 2 == 0 else 0.08))
        if step % 2 == 1:
            noise = rng.standard_normal(int(0.06 * SR))
            tt = np.arange(len(noise)) / SR
            add(start, noise * np.exp(-tt * 55) * 0.02)
    if bar % 8 == 4:
        sparkle = [76, 79, 81, 84]
        for k, note in enumerate(sparkle):
            add(t0 + BEAT * (k * 0.5 + 1), pluck(midi(note), 0.9, 0.05))

fade_in = int(1.5 * SR)
fade_out = int(2.5 * SR)
MUSIC[:fade_in] *= np.linspace(0, 1, fade_in)
MUSIC[-fade_out:] *= np.linspace(1, 0, fade_out)
peak = np.max(np.abs(MUSIC))
MUSIC = MUSIC / peak * 0.55
pcm = (MUSIC * 32767).astype(np.int16)

wav_path = OUT / "background.wav"
with wave.open(str(wav_path), "wb") as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(pcm.tobytes())

mp3_path = OUT / "background.mp3"
subprocess.check_call(
    [
        "ffmpeg",
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(wav_path),
        "-codec:a",
        "libmp3lame",
        "-b:a",
        "160k",
        str(mp3_path),
    ]
)
wav_path.unlink()
print(f"background.mp3: {DURATION:.3f}s")
