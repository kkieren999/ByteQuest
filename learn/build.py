"""Build a standalone classroom copy with no runtime dependencies."""
import argparse
import base64
import json
import mimetypes
import re
from pathlib import Path


def inline(path):
    mime = mimetypes.guess_type(path.name)[0]
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


parser = argparse.ArgumentParser()
parser.add_argument("--preview", type=Path, help="Build an isolated teacher test copy at this path")
preview = parser.parse_args().preview
assets = Path("assets")
images = {path.stem: inline(path) for path in sorted(assets.glob("*.png"))}
html = Path("index.html").read_text()
html = re.sub(r'  <link\s+rel="preload"\s+[^>]+>\n', "", html)
# Follow the exact order of the linked styles and scripts, including new themes.
for tag, element, extension in [
    ('link rel="stylesheet" href', "style", "css"),
    ("script src", "script", "js"),
]:
    end = " />" if element == "style" else "></script>"
    html = re.sub(
        rf'<{tag}="([\w.-]+\.{extension})(?:\?v=[\w.-]+)?"{end}',
        lambda m: f"<{element}>{Path(m[1]).read_text()}</{element}>",
        html,
    )
html = html.replace('const asset = (n) => "assets/" + n + ".png";',
                    'const pictures = ' + json.dumps(images) + '; const asset = n => pictures[n];')
if preview:
    # Keep all shortcuts and mock profiles outside the student distribution.
    if preview.resolve() in {Path("Ctrl-Academy.html").resolve(), Path("index.html").resolve()}:
        parser.error("Choose a separate path for the preview")
    if html.count("practice.start();") != 1 or html.count('"ctrlAcademyWeek"') != 1:
        raise RuntimeError("Check the test bootstrap and storage key before packaging")
    html = (html.replace("<title>ByteQuest", "<title>Teacher preview · ByteQuest")
            .replace('"ctrlAcademyWeek"', '"byteQuestClassroomPreview"')
            .replace("localStorage.getItem(", "previewStorage.getItem(")
            .replace("localStorage.setItem(", "previewStorage.setItem(")
            .replace('Progress saves automatically. Use the same device and browser profile next time.',
                     'Teacher preview · Refresh to return to test options. Sample missions reset on refresh.')
            .replace('My progress report</h1>', 'My progress report · Teacher preview</h1>')
            .replace('ByteQuest · Years 7–10 digital skills", 1560', 'ByteQuest · Teacher preview", 1560')
            .replace("practice.start();", Path("tests/preview.js").read_text()))
for path in sorted(assets.rglob("*")):
    if not path.is_file():
        continue
    if path.suffix == ".txt":
        html += "<!--\n" + path.read_text() + "\n-->"
    elif path.as_posix() in html:
        html = html.replace(path.as_posix(), inline(path))
(preview or Path("Ctrl-Academy.html")).write_text(html)
