"""Writes submission/reflection.pdf (one A4 page). Run: py submission/make_reflection.py"""
import os
import textwrap

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "reflection.pdf")
W, H = 1240, 1754  # A4 at 150 dpi
F = "C:/Windows/Fonts/"

TITLE = "Reflection: what broke and how I fixed it"
META = "Bhavya Tandon  \u00b7  StepFree (stepfree-psi.vercel.app)  \u00b7  23 November 2026"
PARAS = [
    "My contact form first said \u201cnot connected\u201d because the website had no database keys, and then Supabase "
    "rejected every secret key I tried, so I switched to the public (publishable) key and added a Row-Level Security "
    "rule that lets visitors add a message but never read one.",
    "The emails failed silently because the Gmail App password was never actually saved in Vercel\u2019s environment "
    "variables; I added a log line and a reply field that name the missing keys, which showed the problem was the "
    "settings, not the code.",
    "Next.js also refused to build because the version I used had a known security flaw, which I fixed by updating "
    "it to the patched release.",
]


def main():
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 18], fill=(109, 40, 217))
    d.text((110, 140), TITLE, font=ImageFont.truetype(F + "segoeuib.ttf", 52), fill=(30, 27, 46))
    d.text((110, 220), META, font=ImageFont.truetype(F + "segoeui.ttf", 28), fill=(120, 113, 140))
    body = ImageFont.truetype(F + "segoeui.ttf", 34)
    y = 320
    for p in PARAS:
        for line in textwrap.wrap(p, 62):
            d.text((110, y), line, font=body, fill=(30, 27, 46))
            y += 50
        y += 30
    img.save(OUT, "PDF", resolution=150)
    print("Saved", OUT)


if __name__ == "__main__":
    main()
