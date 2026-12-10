"""Incorpora CSS, dataset e JavaScript in un unico HTML portatile."""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
output = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "Atlante-v2.html"
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "stile.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="stile.css">', '<style>\n' + css + '</style>')


def inline_script(match):
    source = (root / match[1]).read_text(encoding="utf-8")
    return '<script>\n' + source + '</script>'


html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
output.write_text(html, encoding="utf-8")
