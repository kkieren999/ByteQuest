"""Build a standalone classroom copy with no runtime dependencies."""
import base64
import json
import mimetypes
import re
from pathlib import Path


def inline(path):
    mime = mimetypes.guess_type(path.name)[0]
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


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
for path in sorted(assets.rglob("*")):
    if not path.is_file():
        continue
    if path.suffix == ".txt":
        html += "<!--\n" + path.read_text() + "\n-->"
    elif path.as_posix() in html:
        html = html.replace(path.as_posix(), inline(path))
Path("Ctrl-Academy.html").write_text(html)
