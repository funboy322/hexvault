from PIL import Image, ImageChops, ImageDraw, ImageFilter


ROOT = "."


EMERALD = (0, 217, 146, 255)
MINT = (47, 214, 161, 255)
GOLD = (245, 200, 87, 255)
AMBER = (255, 186, 0, 255)
WHITE = (242, 242, 242, 255)
SOFT = (184, 179, 176, 255)
INK = (5, 5, 7, 255)
PANEL = (16, 16, 16, 255)
BORDER = (61, 58, 57, 255)
DARK = (17, 19, 24, 255)
METAL = (124, 133, 145, 255)
RED = (251, 86, 91, 255)
PURPLE = (109, 70, 98, 255)
SKIN = (240, 176, 133, 255)
STEEL = (214, 221, 227, 255)


def lerp(a, b, t):
    return int(a + (b - a) * t)


def vertical_gradient(size, top, bottom):
    w, h = size
    img = Image.new("RGBA", size)
    draw = ImageDraw.Draw(img)
    for y in range(h):
      t = y / max(1, h - 1)
      color = tuple(lerp(top[i], bottom[i], t) for i in range(4))
      draw.line((0, y, w, y), fill=color)
    return img


def add_grid(base, spacing=40, color=(255, 255, 255, 10)):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    w, h = base.size
    for x in range(0, w, spacing):
        draw.line((x, 0, x, h), fill=color, width=1)
    for y in range(0, h, spacing):
        draw.line((0, y, w, y), fill=color, width=1)
    return Image.alpha_composite(base, overlay)


def add_glow(base, bbox, color, blur=24, alpha=90):
    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    glow = color[:3] + (alpha,)
    draw.ellipse(bbox, fill=glow)
    overlay = overlay.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(base, overlay)


def create_icon(path):
    size = 240
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    card = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(card)
    draw.rounded_rectangle((12, 12, size - 12, size - 12), radius=42, fill=PANEL, outline=BORDER, width=4)
    img = Image.alpha_composite(img, card)
    img = add_glow(img, (56, 34, 184, 162), EMERALD, blur=32, alpha=52)
    img = add_glow(img, (92, 126, 148, 182), GOLD, blur=22, alpha=40)

    draw = ImageDraw.Draw(img)
    # hex vault frame
    frame = [(120, 42), (184, 78), (184, 150), (120, 186), (56, 150), (56, 78)]
    inner = [(120, 60), (166, 86), (166, 142), (120, 168), (74, 142), (74, 86)]
    draw.polygon(frame, fill=(10, 12, 16, 255), outline=EMERALD, width=6)
    draw.polygon(inner, fill=(22, 26, 32, 255), outline=(70, 78, 92, 255), width=4)
    shard = [(120, 76), (146, 116), (120, 164), (94, 116)]
    draw.polygon(shard, fill=WHITE, outline=GOLD, width=4)
    draw.line((120, 82, 120, 156), fill=EMERALD, width=4)
    draw.line((102, 116, 138, 116), fill=EMERALD, width=4)

    # notch accents
    draw.rectangle((38, 116, 58, 124), fill=EMERALD)
    draw.rectangle((182, 116, 202, 124), fill=EMERALD)
    draw.rectangle((116, 198, 124, 214), fill=AMBER)

    img.save(path)


def create_bg(path, size=(1176, 874)):
    img = vertical_gradient(size, (7, 10, 14, 255), (2, 4, 6, 255))
    img = add_grid(img, spacing=48, color=(255, 255, 255, 8))
    img = add_glow(img, (40, 140, 520, 720), EMERALD, blur=120, alpha=36)
    img = add_glow(img, (740, 40, 1140, 360), EMERALD, blur=90, alpha=28)
    img = add_glow(img, (40, 660, 340, 920), GOLD, blur=80, alpha=18)

    draw = ImageDraw.Draw(img)
    # large emblem lines
    points = [(588, 170), (806, 300), (806, 556), (588, 686), (370, 556), (370, 300)]
    draw.line(points + [points[0]], fill=(0, 217, 146, 34), width=4)
    draw.line((588, 246, 588, 610), fill=(0, 217, 146, 28), width=4)
    draw.line((460, 428, 716, 428), fill=(0, 217, 146, 28), width=4)

    # side scan bars
    for x in (74, 104, 1100):
        draw.rectangle((x, 90, x + 6, 790), fill=(255, 255, 255, 10))
    for y in range(120, 780, 96):
        draw.rectangle((1020, y, 1100, y + 6), fill=(0, 217, 146, 20))

    img.save(path)


def set_px(tile, pattern, palette):
    for y, row in enumerate(pattern):
        for x, key in enumerate(row):
            if key == ".":
                tile.putpixel((x, y), (0, 0, 0, 0))
            else:
                tile.putpixel((x, y), palette[key])


def paste_tile(sheet, xy, pattern, palette):
    tile = Image.new("RGBA", (8, 8), (0, 0, 0, 0))
    set_px(tile, pattern, palette)
    clear = Image.new("RGBA", (8, 8), (0, 0, 0, 0))
    sheet.paste(clear, xy, clear)
    sheet.paste(tile, xy, tile)


def redraw_tiles(path):
    sheet = Image.open(path).convert("RGBA")

    common = {
        "D": DARK,
        "E": EMERALD,
        "G": GOLD,
        "A": AMBER,
        "W": STEEL,
        "S": SKIN,
        "P": PURPLE,
        "R": RED,
        "M": METAL,
        "I": WHITE,
        "N": PANEL,
        "B": BORDER,
    }

    tiles = {
        (40, 0): [
            "..DDDD..",
            ".DCEECD.",
            ".DCWWCD.",
            ".DSWWSD.",
            ".DCGGCD.",
            ".DPCCPD.",
            ".DP..PD.",
            "..D..D..",
        ],
        (88, 0): [
            "..DDDD..",
            ".DMRRMD.",
            ".DMMMMD.",
            "DDMAAMDD",
            ".DMMMMD.",
            ".DRMMRD.",
            ".DB..BD.",
            "..B..B..",
        ],
        (72, 8): [
            "...WW...",
            "..WEEW..",
            ".WEEEEW.",
            ".WEEEEW.",
            "..WEEW..",
            "..WEEW..",
            "..W..W..",
            "...W....",
        ],
        (72, 56): [
            "..MMMM..",
            ".MWWWWM.",
            ".MWWWWM.",
            ".MWGGWM.",
            ".MWWWWM.",
            ".MWWWWM.",
            ".MMMMMM.",
            "..M..M..",
        ],
        (72, 24): [
            "..GGGG..",
            ".GWWWWG.",
            ".WNNNNW.",
            ".WNGGNW.",
            ".WNNNNW.",
            ".GWWWWG.",
            "..GGGG..",
            "...DD...",
        ],
        (64, 40): [
            "...GG...",
            "..GWWG..",
            ".GWGGWG.",
            ".GWGGWG.",
            "..GWWG..",
            "...GG...",
            "...GG...",
            "........",
        ],
        (0, 64): [
            "...GG...",
            "..GWWG..",
            ".GWIIWG.",
            ".GIEEIG.",
            ".GWIIWG.",
            "..GWWG..",
            "...GG...",
            "........",
        ],
        (56, 32): [
            "...GG...",
            "..GWW...",
            ".GWWE...",
            ".GWEEE..",
            "..GWEE..",
            "...GW...",
            "...GW...",
            "...DD...",
        ],
        (56, 64): [
            "...AA...",
            "..AIIA..",
            "..AIIA..",
            "...WW...",
            "...WW...",
            "..AIIA..",
            "..AIIA..",
            "...AA...",
        ],
    }

    palettes = {}
    for pos, pattern in tiles.items():
        palette = dict(common)
        palette["C"] = (34, 40, 54, 255)
        palettes[pos] = palette

    for pos, pattern in tiles.items():
        paste_tile(sheet, pos, pattern, palettes[pos])

    sheet.save(path)


def main():
    create_icon("icon.png")
    create_bg("bg.png")
    redraw_tiles("colored_tilemap_packed.png")


if __name__ == "__main__":
    main()
