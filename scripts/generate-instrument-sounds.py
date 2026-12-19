"""Render Sound Garden clips from GeneralUser GS using TinySoundFont."""

import argparse
from pathlib import Path
import wave

import numpy as np
from tinysoundfont import Synth

from catalog import load_catalog

SAMPLE_RATE = 24000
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
    mono *= .68 / peak
    mono[-960:] *= np.linspace(1, 0, 960)
    return (mono * 32767).astype('<i2')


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
            samples = render(synth, soundfont, program, notes)
            with wave.open(str(assets / f'{instrument}-{style}.wav'), 'wb') as clip:
                clip.setparams((1, 2, SAMPLE_RATE, 0, 'NONE', 'PCM'))
                clip.writeframes(samples.tobytes())


if __name__ == '__main__':
    main()
