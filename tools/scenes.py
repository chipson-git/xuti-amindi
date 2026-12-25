"""ქალაქის სცენის დამატება: 9 სურათი → img/scenes/<id>-<ვარიანტი>.webp და კიდის ფერები js/scene.js-ში.

  python3 tools/scenes.py <id> <1.jpg> ... <9.jpg>

რიგი: დღე, ღამე, დილა/საღამო, წვიმა, წვიმიანი ღამე, თოვლი, თოვლიანი ღამე, ყინვა, ქარი.
ამის შემდეგ ადგილი (კოორდინატი) PLACES-ში უნდა დაემატოს. საჭიროა Pillow.
"""
import os, re, sys
from PIL import Image

NAMES = ['day', 'night', 'golden', 'rain', 'rain-night', 'snow', 'snow-night', 'frost', 'wind']
YS = [0, 330, 660, 990, 1120, 1530, 1659]   # EDGE_STOPS-ის შესაბამისი სიმაღლეები
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def main(pid, files):
    assert re.fullmatch(r'[a-z]+', pid) and len(files) == 9, __doc__
    rows = []
    for name, f in zip(NAMES, files):
        im = Image.open(f).convert('RGB')
        assert abs(im.width / im.height - 9 / 16) < 0.01, f'{f}: საჭიროა 9:16'
        im = im.resize((1125, 2000), Image.LANCZOS).crop((0, 0, 1125, 1660))
        im.save(os.path.join(ROOT, 'img/scenes', f'{pid}-{name}.webp'), 'WEBP', quality=80, method=6)

        def edge(x):
            return ' '.join('#%02x%02x%02x' % im.crop((x, max(0, y - 4), x + 6, min(1660, y + 4))).resize((1, 1), Image.BOX).getpixel((0, 0)) for y in YS)
        rows.append(f"      '{name}': ['{edge(0)}', '{edge(1119)}']")
    p = os.path.join(ROOT, 'js/scene.js')
    s = open(p, encoding='utf8').read()
    block = f'    {pid}: {{\n' + ',\n'.join(rows) + '\n    }'
    old = re.search(rf'    {pid}: \{{\n.*?\n    \}}', s, re.S)
    s = s.replace(old.group(0), block) if old else re.sub(r'(var EDGES = \{\n.*?\n    \})(\n  \};)', lambda m: m[1] + ',\n' + block + m[2], s, count=1, flags=re.S)
    open(p, 'w', encoding='utf8').write(s)


main(sys.argv[1], sys.argv[2:])
