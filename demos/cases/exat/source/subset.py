import json
import re
from argparse import ArgumentParser
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup
from fontTools import subset
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8"))


def characters():
    page = BeautifulSoup((ROOT / "index.html").read_text(encoding="utf-8"), "html.parser")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    variable = set()
    for element in page.select(".playground-title, .proximity-letters .letter"):
        variable.update(element.extract().get_text(strip=True))

    # 试字台在切换字族与字重时沿用同一段输入。
    static = set(" ".join(page.body.stripped_strings)) - set("\r\n\t")
    for marker in re.findall(r'\bcontent:\s*"([^"]+)"', css):
        static.update(marker)
    medium = static.copy()
    for group in read_json("assets/jsons/glyphset.json").values():
        for cell in group:
            medium.update(cell["char"])
    return static, medium, variable


def build(originals):
    manifest = read_json("assets-manifest.json")
    static, medium, variable = characters()
    (ROOT / "fonts").mkdir(exist_ok=True)
    for asset in manifest["assets"]:
        if not asset["path"].startswith("fonts/"):
            continue
        source = originals / Path(urlsplit(asset["sourceUrl"]).path).name
        options = subset.Options()
        options.drop_tables.append("FFTM")
        options.name_IDs = ["*"]
        options.name_languages = ["*"]
        options.name_legacy = True
        options.layout_features = ["ccmp", "kern", "liga", "locl", "mark", "mkmk", "rlig"]
        chars = static
        if asset["family"] == "Exat Variable":
            chars = variable
        elif asset["family"] == "Exat" and asset["weight"] == 500:
            chars = medium
            options.layout_features += [f"ss{i:02}" for i in range(5, 13)]

        dest = ROOT / asset["path"]
        with TTFont(source, recalcTimestamp=False) as font:
            cutter = subset.Subsetter(options=options)
            cutter.populate(unicodes=map(ord, chars))
            cutter.subset(font)
            font.save(dest)
        asset["bytes"] = dest.stat().st_size

    (ROOT / "assets-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("originals", type=Path)
    build(parser.parse_args().originals)
