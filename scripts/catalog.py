"""Read the shared asset catalog and game manifests for the generator scripts."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'app/packages/core-assets'


def load_catalog():
    # catalog.js is `export const catalog = ` followed by a JSON object.
    text = (ASSETS / 'catalog.js').read_text(encoding='utf-8')
    return json.loads(text.split('=', 1)[1])


def load_manifests():
    return [json.loads(path.read_text(encoding='utf-8'))
            for path in sorted((ROOT / 'app/games').glob('*/manifest.json'))]
