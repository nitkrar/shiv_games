"""Render Sound Garden clips from GeneralUser GS using TinySoundFont."""

import argparse
from pathlib import Path
import wave

import numpy as np
from tinysoundfont import Synth

from catalog import load_catalog

SAMPLE_RATE = 24000
# Gated RMS targets in dBFS. Gentle clips sit 6 dB under Upbeat and start more softly.
STYLES = {'gentle': (-29, .03), 'upbeat': (-23, .01)}
PEAK_CEILING = 10 ** (-1 / 20)
# Entries use General MIDI program numbers, or percussion keys where the program is None.
INSTRUMENTS = {
    'bell': (112, (72, 79)),
    'guitar': (24, (55, 59, 62)),
    'drum': (None, (45, 45)),
    'piano': (0, (60, 64, 67)),
    'xylophone': (13, (72, 76, 79)),
    'tambourine': (None, (54, 54)),
    'maracas': (None, (70, 70, 70)),
}


def render(synth, soundfont, program, keys):
    percussion = program is None
    channel = 9 if percussion else 0
    synth.sounds_off()
    synth.program_select(channel, soundfont, 0, program or 0, is_drums=percussion)
    chunks = []
    for key in keys:
        synth.noteon(channel, key, 78)
        chunks.append(synth.generate(int(SAMPLE_RATE * .14)))
        synth.noteoff(channel, key)
    chunks.append(synth.generate(int(SAMPLE_RATE * .54)))
    stereo = np.concatenate([np.frombuffer(chunk, dtype=np.float32) for chunk in chunks])
    mono = stereo.reshape(-1, 2).mean(axis=1)
    peak = np.max(np.abs(mono))
    if not np.isfinite(peak) or peak <= 0:
        raise ValueError(f'No sound generated for program {program}, notes {keys}')
    return mono / peak


def loudness(samples, window=.05):
    """Mean power in dBFS over the 50 ms windows within 30 dB of the loudest one.

    The gate is relative so the reading does not change when the clip is scaled."""
    size = int(SAMPLE_RATE * window)
    power = np.array([np.mean(samples[i:i + size] ** 2) for i in range(0, len(samples) - size, size)])
    return 10 * np.log10(np.mean(power[power > power.max() / 1000]))


def level(samples, target, attack):
    fade_in = int(SAMPLE_RATE * attack)
    samples[:fade_in] *= np.linspace(0, 1, fade_in)
    samples[-960:] *= np.linspace(1, 0, 960)
    samples *= 10 ** ((target - loudness(samples)) / 20)
    peak = np.max(np.abs(samples))
    if peak > PEAK_CEILING:
        samples *= PEAK_CEILING / peak
    return (samples * 32767).astype('<i2')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('soundfont', help='Path to GeneralUser-GS.sf2')
    args = parser.parse_args()
    ids = [item['id'] for item in load_catalog()['instruments']]
    if sorted(ids) != sorted(INSTRUMENTS):
        raise SystemExit(f'INSTRUMENTS must cover the catalog instruments: {ids}')
    synth = Synth(samplerate=SAMPLE_RATE)
    soundfont = synth.sfload(args.soundfont)
    assets = Path(__file__).resolve().parents[1] / 'app/games/sound-garden/assets'
    assets.mkdir(exist_ok=True)
    for instrument, (program, keys) in INSTRUMENTS.items():
        for style, notes in [('gentle', keys[:1]), ('upbeat', keys)]:
            samples = level(render(synth, soundfont, program, notes), *STYLES[style])
            with wave.open(str(assets / f'{instrument}-{style}.wav'), 'wb') as clip:
                clip.setparams((1, 2, SAMPLE_RATE, 0, 'NONE', 'PCM'))
                clip.writeframes(samples.tobytes())


if __name__ == '__main__':
    main()
