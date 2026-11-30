from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

work = Path(__file__).resolve().parent
assets = work.parents[1] / "demo" / "borrowed-blue" / "assets"
fonts = work / "fonts"
scale = 2
width, height = 1500, 1000
serif = fonts / "InstrumentSerif-Regular.ttf"
italic = fonts / "InstrumentSerif-Italic.ttf"
sans = fonts / "BarlowSemiCondensed-Medium.ttf"
bold = fonts / "BarlowSemiCondensed-SemiBold.ttf"

def font(file, size):
    return ImageFont.truetype(str(file), round(size * scale))

def make_labels(night):
    layer = Image.new("RGBA", (width * scale, height * scale))
    pen = ImageDraw.Draw(layer)
    black = "#232b33"
    title = "#f6efd7" if night else "#202935"
    accent = "#efd376" if night else "#97452b"
    gray = "#516067"
    def lines(points, color, size=1):
        pen.line([(round(x * scale), round(y * scale)) for x, y in points], fill=color, width=round(size * scale))
    def text(x, y, value, face, size, color=black, anchor="ls", tracking=0):
        f = font(face, size)
        if not tracking:
            pen.text((x * scale, y * scale), value, fill=color, font=f, anchor=anchor)
        else:
            if anchor == "rs":
                x -= (f.getlength(value) / scale + tracking * (len(value) - 1))
            for c in value:
                pen.text((x * scale, y * scale), c, fill=color, font=f, anchor="ls")
                x += f.getlength(c) / scale + tracking
    def rect(x, y, w, h, color):
        pen.rectangle((round(x*scale), round(y*scale), round((x+w)*scale), round((y+h)*scale)), fill=color)
    # The press mark takes its shape from a folded, four-point specimen label.
    cx, cy = 57, 47
    diamonds = [((0,-17),(5,-4),(0,0),(-4,-4)),((17,0),(4,5),(0,0),(4,-4)),((0,17),(-5,4),(0,0),(4,4)),((-17,0),(-4,-5),(0,0),(-4,4))]
    for k, diamond in enumerate(diamonds):
        pen.polygon([((cx+x)*scale,(cy+y)*scale) for x,y in diamond], fill=black if k % 2 == 0 else "#8c5138")
    text(83, 60, "Gemini Press", serif, 39)
    text(750, 53, "BOTANICAL IMPRESSIONS", bold, 14, anchor="ms", tracking=0)
    text(1461, 53, "FOLIO   N° 01", sans, 16, anchor="rs", tracking=1.9)
    lines([(39,77),(1461,77)],black,1)
    text(80,152,"A CYANOTYPE",bold,14,accent,tracking=2.2)
    text(70, 306, "Borrowed", serif, 178, title)
    text(76, 470, "Blue", italic, 222, title)
    # The two small reference marks connect a specimen label with its engraving.
    text(82, 822, "Fig. i", italic, 25, title)
    lines([(84,834),(128,834),(156,809)],title,1)
    lines([(39,889),(1461,889)],black,1)
    text(40, 922, "SPECIMEN   /   01", bold, 13, gray, tracking=1.8)
    text(38, 970, "Athyrium filix-femina", italic, 49)
    text(616, 922, "PROCESS", bold, 13, gray, tracking=1.8)
    text(616, 958, "Contact cyanotype", serif, 32)
    lines([(576,913),(576,967)],"#afa997",1)
    lines([(914,913),(914,967)],"#afa997",1)
    text(950, 922, "IMPRESSION", bold, 13, gray, tracking=1.8)
    text(949, 958, "II   /   Water wash" if night else "I   /   Sun exposure", serif, 31)
    swatches = ["#eacd79","#9ca78a","#5c929d","#256280","#133a69","#132644"]
    for i, col in enumerate(swatches):
        rect(1258+i*34,923,31,29,col)
    text(1258, 972, "EXPOSURE STRIP", sans, 12, gray, tracking=1.35)
    return layer


for name, night in (("dayInk", False), ("nightInk", True)):
    make_labels(night).save(assets / f"{name}.png", optimize=True)
