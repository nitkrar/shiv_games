"""Render the bundled Playful speech clips from Kokoro v1.0."""

import argparse
import json
from pathlib import Path
import wave

from kokoro_onnx import Kokoro
import numpy as np

TITLES = {
    'Rain & Puddles': ('rain-and-puddles', 'Rain and Puddles!'),
    'Peek-a-Boo Barn': ('peek-a-boo-barn', 'Peek-a-boo Barn!'),
    'Big Shape Nest': ('big-shape-nest', 'Big Shape Nest!'),
    'Sound Garden': ('sound-garden', 'Sound Garden!'),
    'Snack Time Helper': ('snack-time-helper', 'Snack Time Helper!'),
}
ANIMALS = ('goat', 'sheep', 'horse', 'cow', 'pig', 'hen', 'duck', 'rabbit',
           'donkey', 'turkey', 'alpaca', 'dog')
INSTRUMENTS = {
    'Bell': ('bell', 'A bell!'),
    'Guitar': ('guitar', 'A guitar!'),
    'Drum': ('drum', 'A drum!'),
    'Piano': ('piano', 'A piano!'),
    'Xylophone': ('xylophone', 'A xylophone!'),
    'Tambourine': ('tambourine', 'A tambourine!'),
    'Maracas': ('maracas', 'Maracas!'),
}


def save_clip(path, samples, sample_rate):
    peak = np.max(np.abs(samples))
    if not np.isfinite(peak) or peak <= 0:
        raise ValueError(f'No speech generated for {path.name}')
    samples = np.clip(samples / peak * 0.78, -1, 1)
    frames = (samples * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as clip:
        clip.setparams((1, 2, round(sample_rate * 1.14), 0, 'NONE', 'PCM'))
        clip.writeframes(frames.tobytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', help='Path to kokoro-v1.0.int8.onnx')
    parser.add_argument('voices', help='Path to voices-v1.0.bin')
    args = parser.parse_args()
    engine = Kokoro(args.model, args.voices)

    lines = {
        **TITLES,
        **{f'Hello, {animal}!': (animal, f'Hello, {animal}!') for animal in ANIMALS},
        **INSTRUMENTS,
    }
    package = Path(__file__).resolve().parents[1] / 'app/packages/core-audio'
    clips = package / 'voices'
    clips.mkdir(exist_ok=True)
    for name, spoken in lines.values():
        samples, sample_rate = engine.create(spoken, voice='af_bella', speed=0.95)
        save_clip(clips / f'{name}.wav', samples, sample_rate)
        print(name, flush=True)
    index = {label: name for label, (name, _) in lines.items()}
    (package / 'voice-lines.js').write_text(
        f'export const voiceLines = new Map(Object.entries({json.dumps(index, indent=2)}))\n',
        encoding='utf-8',
    )


if __name__ == '__main__':
    main()
