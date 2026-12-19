"""Render the bundled Playful speech clips from Kokoro v1.0."""

import argparse
import json
import wave

from kokoro_onnx import Kokoro
import numpy as np

from catalog import ASSETS, load_catalog, load_manifests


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

    catalog = load_catalog()
    lines = {
        **{m['title']: (m['id'], m['title'].replace('&', 'and') + '!') for m in load_manifests()},
        **{f"Hello, {a['id']}!": (a['id'], f"Hello, {a['id']}!") for a in catalog['animals']},
        **{i['label']: (i['id'], i['spoken']) for i in catalog['instruments']},
    }
    clips = ASSETS / 'voices'
    clips.mkdir(exist_ok=True)
    for name, spoken in lines.values():
        samples, sample_rate = engine.create(spoken, voice='af_bella', speed=0.95)
        save_clip(clips / f'{name}.wav', samples, sample_rate)
        print(name, flush=True)
    index = {label: name for label, (name, _) in lines.items()}
    (ASSETS / 'voice-lines.js').write_text(
        f'export const voiceLines = new Map(Object.entries({json.dumps(index, indent=2)}))\n',
        encoding='utf-8',
    )


if __name__ == '__main__':
    main()
