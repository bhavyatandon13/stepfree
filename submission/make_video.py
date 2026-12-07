"""StepFree explainer: a 62-second motion-graphics video, drawn frame by frame in code.

Run:  py submission/make_video.py      ->  submission/stepfree-explainer.mp4
Needs: pip install pillow numpy imageio imageio-ffmpeg
"""
import math
import os

import imageio.v2 as imageio
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1280, 720, 30
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stepfree-explainer.mp4")
FONTS = "C:/Windows/Fonts/"

VIOLET = (109, 40, 217)
DARK = (46, 16, 101)
PINK = (219, 39, 119)
YELLOW = (250, 204, 21)
WHITE = (255, 255, 255)
SOFT = (245, 243, 255)
INK = (30, 27, 46)
GREY = (120, 113, 140)
GREEN = (22, 163, 74)
RED = (220, 38, 38)

_font_cache = {}


def font(size, bold=True):
    key = (size, bold)
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(FONTS + ("segoeuib.ttf" if bold else "segoeui.ttf"), size)
    return _font_cache[key]


def clamp(x):
    return max(0.0, min(1.0, x))


def ease(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def pop(x):
    """Ease with a small overshoot, for things that 'pop' in."""
    x = clamp(x)
    c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2


def rgba(c, a=1.0):
    return (c[0], c[1], c[2], int(255 * clamp(a)))


def layer(img, draw_fn, alpha=1.0):
    """Draw onto a transparent layer and blend it in, so anything can fade."""
    if alpha <= 0:
        return
    L = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(L))
    if alpha < 1:
        L.putalpha(L.getchannel("A").point(lambda a: int(a * alpha)))
    img.alpha_composite(L)


def text(img, s, xy, size, color, alpha=1.0, bold=True, anchor="mm", rise=0.0):
    x, y = xy
    layer(img, lambda d: d.text((x, y + rise), s, font=font(size, bold), fill=rgba(color), anchor=anchor), alpha)


def appear(t, start, dur=0.6):
    """(alpha, rise) for text that fades in while rising into place."""
    k = ease((t - start) / dur)
    return k, (1 - k) * 28


def background(color, color2=None):
    if color2 is None:
        return Image.new("RGBA", (W, H), rgba(color))
    top = np.array(color, dtype=float)
    bottom = np.array(color2, dtype=float)
    k = np.linspace(0, 1, H)[:, None]
    rows = (top * (1 - k) + bottom * k).astype(np.uint8)
    arr = np.repeat(rows[:, None, :], W, axis=1)
    alpha = np.full((H, W, 1), 255, dtype=np.uint8)
    return Image.fromarray(np.concatenate([arr, alpha], axis=2), "RGBA")


# ---------- little drawings ----------

def wheelchair(d, cx, cy, s, col, spin=0.0):
    w = max(3, int(s * 0.07))
    c = rgba(col)
    r = s * 0.5
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=c, width=w)
    for k in range(4):  # spokes, turning as it rolls
        a = spin + k * math.pi / 4
        d.line([cx - r * math.cos(a), cy - r * math.sin(a), cx + r * math.cos(a), cy + r * math.sin(a)], fill=c, width=max(2, w // 2))
    sr = s * 0.12
    d.ellipse([cx + 0.62 * s - sr, cy + 0.38 * s - sr, cx + 0.62 * s + sr, cy + 0.38 * s + sr], outline=c, width=w)
    d.line([cx - 0.15 * s, cy - 0.15 * s, cx + 0.5 * s, cy - 0.15 * s], fill=c, width=w)  # seat
    d.line([cx - 0.15 * s, cy - 0.15 * s, cx - 0.28 * s, cy - 0.8 * s], fill=c, width=w)  # backrest
    d.line([cx + 0.5 * s, cy - 0.15 * s, cx + 0.62 * s, cy + 0.26 * s], fill=c, width=w)  # leg rest
    hr = s * 0.17
    d.ellipse([cx + 0.05 * s - hr, cy - 1.12 * s - hr, cx + 0.05 * s + hr, cy - 1.12 * s + hr], fill=c)  # head
    d.line([cx + 0.0 * s, cy - 0.92 * s, cx + 0.02 * s, cy - 0.3 * s], fill=c, width=w)  # body
    d.line([cx + 0.02 * s, cy - 0.3 * s, cx + 0.45 * s, cy - 0.3 * s], fill=c, width=w)  # thigh
    d.line([cx + 0.45 * s, cy - 0.3 * s, cx + 0.55 * s, cy + 0.15 * s], fill=c, width=w)  # shin
    d.line([cx + 0.02 * s, cy - 0.75 * s, cx + 0.35 * s, cy - 0.55 * s], fill=c, width=w)  # arm


def tick(d, cx, cy, s, col):
    d.line([cx - s * 0.5, cy, cx - s * 0.15, cy + s * 0.35, cx + s * 0.55, cy - s * 0.4], fill=rgba(col), width=max(4, int(s * 0.16)), joint="curve")


def cross(d, cx, cy, s, col):
    w = max(4, int(s * 0.16))
    d.line([cx - s * 0.45, cy - s * 0.45, cx + s * 0.45, cy + s * 0.45], fill=rgba(col), width=w)
    d.line([cx - s * 0.45, cy + s * 0.45, cx + s * 0.45, cy - s * 0.45], fill=rgba(col), width=w)


def badge(img, cx, cy, s, good, alpha=1.0, scale=1.0):
    col = GREEN if good else RED
    s = s * scale

    def fn(d):
        d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=rgba(col))
        (tick if good else cross)(d, cx, cy, s * 1.1, WHITE)

    layer(img, fn, alpha)


# ---------- scenes ----------

def s_title(t, dur):
    img = background(DARK, VIOLET)
    k = pop(t / 0.9)

    def logo(d):
        s = 150 * max(k, 0.01)
        d.rounded_rectangle([W / 2 - s / 2, 230 - s / 2, W / 2 + s / 2, 230 + s / 2], radius=int(s * 0.22), fill=rgba(YELLOW))
        wheelchair(d, W / 2 - s * 0.1, 230 + s * 0.12, s * 0.42, DARK)

    layer(img, logo)
    a, r = appear(t, 0.7)
    text(img, "StepFree", (W / 2, 380), 96, WHITE, a, rise=r)
    a, r = appear(t, 1.4)
    text(img, "Know before you book.", (W / 2, 460), 40, YELLOW, a, bold=False, rise=r)
    a, r = appear(t, 2.4)
    text(img, "Hotels and taxis your parent's wheelchair can actually use.", (W / 2, 530), 28, WHITE, a * 0.9, bold=False, rise=r)
    return img


def s_problem(t, dur):
    img = background(SOFT)
    a, r = appear(t, 0.1)
    text(img, "\u201cWheelchair accessible\u201d", (W / 2, 90), 58, INK, a, rise=r)
    a, r = appear(t, 1.0)
    text(img, "...but is it really?", (W / 2, 155), 40, PINK, a, bold=False, rise=r)

    ground = 560

    def hotel(d):
        d.rectangle([760, 250, 1100, ground - 40], fill=rgba(VIOLET))
        for row in range(3):
            for col in range(4):
                x = 785 + col * 80
                y = 275 + row * 60
                d.rectangle([x, y, x + 45, y + 35], fill=rgba(YELLOW, 0.85))
        d.rectangle([900, ground - 150, 960, ground - 40], fill=rgba(DARK))  # door
        d.text((930, 232), "HOTEL", font=font(30), fill=rgba(DARK), anchor="mm")
        d.rectangle([700, ground - 40, 1130, ground - 20], fill=rgba(GREY))  # step 1
        d.rectangle([680, ground - 20, 1150, ground], fill=rgba(GREY))  # step 2
        d.line([0, ground, W, ground], fill=rgba(INK, 0.4), width=3)

    layer(img, hotel, ease(t / 0.8))

    roll = ease((t - 1.2) / 2.8)
    x = 120 + roll * 430
    layer(img, lambda d: wheelchair(d, x, ground - 52, 105, INK, spin=-roll * 9))

    if t > 4.2:
        badge(img, 640, 330, 52, False, scale=pop((t - 4.2) / 0.5))
    a, r = appear(t, 4.8)
    text(img, "One step at the door can ruin the whole trip.", (W / 2, 640), 34, INK, a, rise=r)
    return img


def s_measure(t, dur):
    img = background(VIOLET, DARK)
    a, r = appear(t, 0.1)
    text(img, "1. Tell us the chair's width", (W / 2, 90), 54, WHITE, a, rise=r)
    layer(img, lambda d: wheelchair(d, W / 2 - 40, 440, 165, WHITE), ease(t / 0.6))

    grow = ease((t - 1.2) / 2.0)
    left, right = W / 2 - 200, W / 2 + 200
    mid = W / 2

    def arrow(d):
        if grow <= 0:
            return
        x1, x2 = mid - (mid - left) * grow, mid + (right - mid) * grow
        y = 590
        d.line([x1, y, x2, y], fill=rgba(YELLOW), width=6)
        for x, sgn in ((x1, 1), (x2, -1)):
            d.polygon([(x, y), (x + 22 * sgn, y - 13), (x + 22 * sgn, y + 13)], fill=rgba(YELLOW))
            d.line([x, y - 40, x, y + 40], fill=rgba(YELLOW), width=4)

    layer(img, arrow)
    cm = int(round(66 * grow))
    if grow > 0:
        text(img, f"{cm} cm", (W / 2, 640), 52, YELLOW)
    a, r = appear(t, 3.6)
    text(img, "That one number is all we need.", (W / 2, 160), 32, WHITE, a * 0.9, bold=False, rise=r)
    return img


def s_doors(t, dur):
    img = background(SOFT)
    a, r = appear(t, 0.1)
    text(img, "2. Every door is checked against it", (W / 2, 80), 50, INK, a, rise=r)
    a, r = appear(t, 0.6)
    text(img, "Measured on site with a tape measure. A door at least as wide as the chair fits.", (W / 2, 135), 24, GREY, a, bold=False, rise=r)

    doors = [("Entrance", 85, True), ("Washroom", 80, True), ("Lift", 60, False)]
    chair = 66
    px_per_cm = 3.0
    base = 560
    for i, (name, cm, ok) in enumerate(doors):
        start = 1.0 + i * 2.2
        k = ease((t - start) / 0.7)
        cx = 260 + i * 380
        w = cm * px_per_cm

        def door(d, cx=cx, w=w, k=k):
            h = 300
            d.rectangle([cx - w / 2 - 14, base - h - 14, cx + w / 2 + 14, base], fill=rgba(VIOLET))
            d.rectangle([cx - w / 2, base - h, cx + w / 2, base], fill=rgba(WHITE))
            d.ellipse([cx + w / 2 - 26, base - h / 2 - 7, cx + w / 2 - 12, base - h / 2 + 7], fill=rgba(DARK))

        layer(img, door, k)
        text(img, name, (cx, base + 40), 30, INK, k)
        text(img, f"{cm} cm", (cx, base - 330), 34, VIOLET, k)

        check = ease((t - start - 0.8) / 0.6)

        def chair_bar(d, cx=cx, check=check):
            cw = chair * px_per_cm
            y = base - 120
            d.rectangle([cx - cw / 2, y - 10, cx - cw / 2 + cw * check, y + 10], fill=rgba(PINK, 0.85))

        layer(img, chair_bar, k)
        if t > start + 1.5:
            badge(img, cx, base - 200, 34, ok, scale=pop((t - start - 1.5) / 0.45))

    a, r = appear(t, 8.0)
    text(img, "Pink bar = your parent's 66 cm chair", (W / 2, 668), 26, PINK, a, rise=r)
    return img


def s_proof(t, dur):
    img = background(DARK)
    a, r = appear(t, 0.1)
    text(img, "3. Proof, not promises", (W / 2, 80), 54, WHITE, a, rise=r)

    k = ease((t - 0.6) / 0.8)
    cx, cy, cw, ch = W / 2, 380, 620, 360
    y_off = (1 - k) * 60

    def photo(d):
        x0, y0 = cx - cw / 2, cy - ch / 2 + y_off
        d.rounded_rectangle([x0 - 10, y0 - 10, x0 + cw + 10, y0 + ch + 10], radius=18, fill=rgba(WHITE))
        d.rectangle([x0, y0, x0 + cw, y0 + ch], fill=rgba((214, 211, 222)))
        d.polygon([(x0 + 60, y0 + ch - 40), (x0 + cw - 60, y0 + ch - 140), (x0 + cw - 60, y0 + ch - 40)], fill=rgba(GREY))  # ramp
        d.line([x0 + 60, y0 + ch - 70, x0 + cw - 60, y0 + ch - 170], fill=rgba(INK), width=6)  # handrail
        d.text((x0 + cw / 2, y0 + ch - 20), "Ramp at the entrance", font=font(22, False), fill=rgba(INK), anchor="mm")

    layer(img, photo, k)

    band = ease((t - 1.8) / 0.6)

    def stamp(d):
        x0, y0 = cx - cw / 2, cy - ch / 2 + y_off
        d.rectangle([x0, y0, x0 + cw * band, y0 + 54], fill=rgba(VIOLET))
        if band > 0.95:
            d.text((x0 + 18, y0 + 27), "23 Nov 2026, 2:05 pm IST  \u00b7  Sample Sea View Hotel", font=font(24), fill=rgba(WHITE), anchor="lm")

    layer(img, stamp)

    a, r = appear(t, 3.4)
    text(img, "Live photos, stamped with the date and time they were taken.", (W / 2, 610), 28, WHITE, a, bold=False, rise=r)
    a, r = appear(t, 4.8)
    text(img, "Photos older than 30 minutes are refused.", (W / 2, 655), 30, YELLOW, a, rise=r)
    return img


def s_taxi(t, dur):
    img = background(YELLOW)
    a, r = appear(t, 0.1)
    text(img, "4. Taxis too \u2014 a plain Yes or No", (W / 2, 90), 52, INK, a, rise=r)

    ground = 540
    drive = ease((t - 0.5) / 2.0)
    vx = -400 + drive * 760

    def van(d):
        d.rounded_rectangle([vx, ground - 190, vx + 420, ground - 40], radius=26, fill=rgba(VIOLET))
        d.rectangle([vx + 300, ground - 175, vx + 400, ground - 120], fill=rgba(SOFT))  # windscreen
        d.rectangle([vx + 30, ground - 175, vx + 120, ground - 120], fill=rgba(SOFT))
        for wx in (vx + 90, vx + 330):
            d.ellipse([wx - 36, ground - 76, wx + 36, ground - 4], fill=rgba(INK))
            d.ellipse([wx - 14, ground - 54, wx + 14, ground - 26], fill=rgba(GREY))
        d.line([0, ground, W, ground], fill=rgba(INK, 0.5), width=3)

    layer(img, van)

    ramp = ease((t - 2.8) / 1.0)
    if ramp > 0:
        def ramp_fn(d):
            # Folds down from upright against the back of the van to resting on the road.
            x0, y0 = vx, ground - 40
            ex = x0 - 125 * ramp
            ey = (ground - 172) * (1 - ramp) + ground * ramp
            d.line([x0, y0, ex, ey], fill=rgba(INK), width=12)

        layer(img, ramp_fn)

    if t > 4.0:
        sc = pop((t - 4.0) / 0.5)
        badge(img, 1020, 300, 70, True, scale=sc)
        text(img, "YES", (1020, 420), 64, GREEN, clamp((t - 4.0) / 0.4))
    a, r = appear(t, 5.0)
    text(img, "Door width and inside height, checked against the chair.", (W / 2, 640), 30, INK, a, bold=False, rise=r)
    return img


def s_form(t, dur):
    img = background(SOFT)
    a, r = appear(t, 0.1)
    text(img, "Questions? Write to us", (W / 2, 80), 54, INK, a, rise=r)

    steps = [
        (0.6, "Form", "Name, email,\nmessage"),
        (1.8, "Supabase", "New row saved\n(RLS on)"),
        (3.0, "Email", "Alert to us +\nreply to you"),
    ]
    for i, (start, title, sub) in enumerate(steps):
        k = pop((t - start) / 0.6)
        cx = 250 + i * 390
        cy = 360

        def card(d, cx=cx, k=k, title=title, sub=sub, i=i):
            s = max(k, 0.01)
            w, h = 260 * s, 200 * s
            d.rounded_rectangle([cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2], radius=int(24 * s), fill=rgba(WHITE), outline=rgba(VIOLET), width=4)
            if k > 0.8:
                if i == 0:
                    for j in range(3):
                        d.rounded_rectangle([cx - 90, cy - 55 + j * 34, cx + 90, cy - 33 + j * 34], radius=6, fill=rgba((233, 228, 250)))
                elif i == 1:
                    for j in range(3):
                        d.ellipse([cx - 60, cy - 70 + j * 36, cx + 60, cy - 40 + j * 36], outline=rgba(VIOLET), width=4)
                else:
                    d.rectangle([cx - 80, cy - 60, cx + 80, cy + 30], outline=rgba(VIOLET), width=5)
                    d.line([cx - 80, cy - 60, cx, cy - 5, cx + 80, cy - 60], fill=rgba(VIOLET), width=5)

        layer(img, card, clamp((t - start) / 0.3))
        a2, r2 = appear(t, start + 0.4)
        text(img, title, (cx, cy + 140), 34, VIOLET, a2, rise=r2)
        for j, line in enumerate(sub.split("\n")):
            text(img, line, (cx, cy + 185 + j * 32), 24, GREY, a2, bold=False, rise=r2)
        if i < 2:
            ar = ease((t - start - 0.7) / 0.5)

            def arrow(d, cx=cx, ar=ar):
                x1, x2 = cx + 145, cx + 145 + 100 * ar
                d.line([x1, cy, x2, cy], fill=rgba(PINK), width=6)
                if ar > 0.9:
                    d.polygon([(x2 + 18, cy), (x2, cy - 12), (x2, cy + 12)], fill=rgba(PINK))

            layer(img, arrow)
    return img


def s_end(t, dur):
    img = background(VIOLET, PINK)
    k = pop(t / 0.8)

    def logo(d):
        s = 120 * max(k, 0.01)
        d.rounded_rectangle([W / 2 - s / 2, 200 - s / 2, W / 2 + s / 2, 200 + s / 2], radius=int(s * 0.22), fill=rgba(YELLOW))
        wheelchair(d, W / 2 - s * 0.1, 200 + s * 0.12, s * 0.42, DARK)

    layer(img, logo)
    a, r = appear(t, 0.5)
    text(img, "Travel with dignity.", (W / 2, 340), 72, WHITE, a, rise=r)
    a, r = appear(t, 1.2)
    text(img, "Measured places. Live proof. Checked against your chair.", (W / 2, 420), 30, WHITE, a * 0.95, bold=False, rise=r)
    a, r = appear(t, 2.0)

    def url(d):
        d.rounded_rectangle([W / 2 - 290, 490, W / 2 + 290, 560], radius=35, fill=rgba(YELLOW))
        d.text((W / 2, 525), "stepfree-psi.vercel.app", font=font(34), fill=rgba(DARK), anchor="mm")

    layer(img, url, a)
    return img


SCENES = [
    (s_title, 6.0),
    (s_problem, 9.0),
    (s_measure, 8.0),
    (s_doors, 10.0),
    (s_proof, 9.0),
    (s_taxi, 8.0),
    (s_form, 6.5),
    (s_end, 5.5),
]
FADE = 0.35  # seconds of fade through dark between scenes


def main():
    total = sum(d for _, d in SCENES)
    writer = imageio.get_writer(OUT, fps=FPS, codec="libx264", quality=8, pixelformat="yuv420p", macro_block_size=16)
    n = 0
    for fn, dur in SCENES:
        frames = int(round(dur * FPS))
        for f in range(frames):
            t = f / FPS
            img = fn(t, dur)
            edge = min(t, dur - t)
            if edge < FADE:
                dim = Image.new("RGBA", (W, H), (20, 8, 45, int(255 * (1 - edge / FADE))))
                img.alpha_composite(dim)
            writer.append_data(np.asarray(img.convert("RGB")))
            n += 1
        print(f"{fn.__name__}: done ({n / FPS:.1f}s of {total:.1f}s)", flush=True)
    writer.close()
    print(f"Saved {OUT} ({n} frames, {n / FPS:.1f} s)")


if __name__ == "__main__":
    main()
