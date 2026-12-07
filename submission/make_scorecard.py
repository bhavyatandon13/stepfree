"""Draws submission/scorecard.png: the Session 3 scorecard with the measured numbers.

Run: py submission/make_scorecard.py
"""
import os

from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "scorecard.png")
F = "C:/Windows/Fonts/"
W, H = 1600, 720
NAVY, INK, GREY, LINE, WHITE, GREEN = (20, 30, 70), (25, 25, 35), (110, 110, 125), (215, 218, 230), (255, 255, 255), (22, 130, 70)

HEAD = ["", "Right (of 5)", "Same twice?", "Time", "Tokens or cost"]
ROWS = [
    ["A · WORKFLOW", "not run", "not run", "not run", "not run"],
    ["B · AGENT", "5 / 5", "Yes (identical labels)", "28 s, then 24 s", "~56,600 / ~56,100 tokens"],
]
NOTES = [
    "A did not run: the OpenRouter key was rejected (401), so /api/triage stopped before any model call.",
    "B: two runs of the same CLAUDE.md job on the same 5 messages. Labels checked in Supabase after each run.",
    "Run 1 used 5 tool calls, run 2 used 4 (it skipped list_tables). Urgent both times: #2 only.",
]


def font(size, bold=False):
    return ImageFont.truetype(F + ("segoeuib.ttf" if bold else "segoeui.ttf"), size)


def main():
    img = Image.new("RGB", (W, H), WHITE)
    d = ImageDraw.Draw(img)
    d.text((60, 40), "Session 3 · Your first agent — Scorecard", font=font(44, True), fill=INK)
    d.text((60, 105), "Job: label Crumb & Co.'s 5 contact messages (category + urgent)", font=font(26), fill=GREY)

    cols = [60, 380, 640, 980, 1220, W - 60]
    top, head_h, row_h = 170, 70, 110
    d.rounded_rectangle([cols[0], top, cols[-1], top + head_h + row_h * len(ROWS)], radius=18, outline=LINE, width=3)
    d.rounded_rectangle([cols[0], top, cols[-1], top + head_h], radius=18, fill=NAVY)
    d.rectangle([cols[0], top + head_h - 18, cols[-1], top + head_h], fill=NAVY)
    for i, h in enumerate(HEAD):
        d.text((cols[i] + 24, top + head_h / 2), h, font=font(26, True), fill=WHITE, anchor="lm")
    for r, row in enumerate(ROWS):
        y = top + head_h + r * row_h
        if r:
            d.line([cols[0], y, cols[-1], y], fill=LINE, width=2)
        for i, cell in enumerate(row):
            colour = INK if i == 0 else (GREY if cell == "not run" else (GREEN if r == 1 and i in (1, 2) else INK))
            size = 30 if i == 0 else 25
            d.text((cols[i] + 24, y + row_h / 2), cell, font=font(size, i == 0), fill=colour, anchor="lm")

    y = top + head_h + row_h * len(ROWS) + 40
    for note in NOTES:
        d.text((60, y), "• " + note, font=font(22), fill=GREY)
        y += 38
    img.save(OUT)
    print("Saved", OUT)


if __name__ == "__main__":
    main()
