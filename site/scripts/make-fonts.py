# Rebuilds the web fonts in site/public/fonts. Both fonts are under the SIL Open Font License 1.1.
#   Absans by Valerio Monopoli (Collletttivo): https://github.com/collletttivo/absans
#     download fonts/Absans-Regular.otf
#   Newsreader by Production Type: https://github.com/google/fonts/tree/main/ofl/newsreader
#     download Newsreader[opsz,wght].ttf and Newsreader-Italic[opsz,wght].ttf
# Put the three files in one folder, then run from the repository root:
#   uv run --no-project --with fonttools --with brotli python site/scripts/make-fonts.py <folder>
# Newsreader is fixed at its display size (opsz 72) and regular weight. Both are cut to Latin.
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

UNICODES = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,"
    "U+2000-206F,U+2074,U+20AC,U+2122,U+2190-2197,U+2212,U+2215"
)
source = Path(sys.argv[1])
out = Path(__file__).resolve().parent.parent / "public" / "fonts"

for name, target in [
    ("Newsreader[opsz,wght].ttf", "newsreader-display.woff2"),
    ("Newsreader-Italic[opsz,wght].ttf", "newsreader-display-italic.woff2"),
]:
    font = instancer.instantiateVariableFont(TTFont(source / name), {"wght": 400, "opsz": 72})
    tmp = source / "display.ttf"
    font.save(tmp)
    subset.main([str(tmp), f"--unicodes={UNICODES}", "--flavor=woff2",
                 "--layout-features=kern,liga,calt,lnum", f"--output-file={out / target}"])

subset.main([str(source / "Absans-Regular.otf"), f"--unicodes={UNICODES}", "--flavor=woff2",
             "--layout-features=*", f"--output-file={out / 'absans-regular.woff2'}"])
