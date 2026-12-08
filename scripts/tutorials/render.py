"""Render illustrated course videos with local Mandarin narration."""

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
LESSON_SCRIPT = Path(__file__).with_name("lesson-scripts.cjs")
NARRATOR = Path(__file__).with_name("narrate.ps1")
ILLUSTRATIONS = ROOT / "public" / "tutorials" / "illustrations"
VIDEOS = ROOT / "public" / "tutorials" / "videos"
MANIFEST = ROOT / "data" / "tutorial-videos.json"
SIZE = (960, 540)
RATE = 24000
PAUSE = 0.32
COLORS = {"ink": "#362923", "muted": "#635248", "accent": "#ac422d", "paper": "#fdf4e9", "soft": "#f6e9dc", "green": "#3f614c"}


def load_course():
    return json.loads(subprocess.check_output(["node", str(LESSON_SCRIPT)], cwd=ROOT, encoding="utf-8"))


def slice_sheet(sheet_path, photo_ids, columns=3, rows=3):
    with Image.open(sheet_path) as sheet:
        width, height = sheet.width / columns, sheet.height / rows
        pad = min(width, height) / 55
        for position, image_id in enumerate(photo_ids):
            left, top = position % columns * width, position // columns * height
            crop = sheet.crop(tuple(round(edge) for edge in (left + pad, top + pad, left + width - pad, top + height - pad)))
            ImageOps.fit(crop.convert("RGB"), (460, 460), Image.Resampling.LANCZOS).save(ILLUSTRATIONS / f"{image_id}.webp", quality=86)


def prepare_illustrations(course, contact_sheets, catalog_sheets, egg_pair):
    if contact_sheets:
        photo_ids = course["recipePhotos"] + course["safetyPhotos"] + course["actionPhotos"]
        for index, name in enumerate(("foundation", "cooking", "meal-safety", "prep", "pan", "pot")):
            slice_sheet(contact_sheets / f"{name}.png", photo_ids[index * 9 : index * 9 + 9])
    if egg_pair:
        slice_sheet(egg_pair, ("scallion-egg", "fried-egg"), columns=2, rows=1)
    if catalog_sheets:
        for name, photo_ids in course["catalogPhotos"].items():
            dimensions = {"columns": 2, "rows": 1} if name == "pair" else {}
            slice_sheet(catalog_sheets / f"{name}.png", photo_ids, **dimensions)

    for lesson in course["lessons"]:
        if not lesson.get("dishes"):
            continue
        montage = Image.new("RGB", (900, 510), COLORS["paper"])
        for index, dish in enumerate(lesson["dishes"]):
            with Image.open(ILLUSTRATIONS / f"{dish}.webp") as photo:
                montage.paste(ImageOps.fit(photo, (292, 510), Image.Resampling.LANCZOS), (index * 304, 0))
        montage.save(ILLUSTRATIONS / f"{lesson['illustration']}.webp", quality=87)


def phrasing(text):
    for original, conversion in (("1/4", "四分之一"), ("1/2", "半"), ("3–4", "三到四"), ("2–3", "二到三"), ("台湾 119", "台湾一一九"), (" · ", "。")):
        text = text.replace(original, conversion)
    text = re.sub(r"(\d+(?:\.\d+)?)\s*°C", r"摄氏\1度", text)
    for unit, word in (("mL", "毫升"), ("mm", "毫米"), ("cm", "厘米"), ("g", "克"), ("L", "升")):
        text = re.sub(r"(\d+(?:\.\d+)?)\s*" + unit + r"\b", r"\1" + word, text)
    return text


def narration_jobs(lessons, scratch):
    jobs = []
    for lesson in lessons:
        for index, scene in enumerate(lesson["scenes"]):
            segments = [scene["text"]]
            if index == 0:
                segments[0] = f"{lesson['title']}。{segments[0]}"
            if scene.get("signal"):
                segments.append(scene["signal"])
            scene["audio"] = []
            for part, text in enumerate(segments):
                filename = scratch / f"{lesson['id']}-{index}-{part}.wav"
                scene["audio"].append((text, filename))
                jobs.append({"text": phrasing(text), "file": str(filename)})
    return jobs


def speak(jobs, scratch):
    jobs_file = scratch / "narration.json"
    jobs_file.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
    shell = shutil.which("pwsh") or shutil.which("powershell")
    if shell is None:
        raise RuntimeError("Windows PowerShell with a Mandarin offline voice is required.")
    subprocess.run([shell, "-NoProfile", "-NonInteractive", "-File", str(NARRATOR), str(jobs_file)], check=True)


def wrap(text, font, max_width):
    tokens = re.findall(r"\d+(?:[./–-]\d+)?(?:\s?(?:°C|[a-zA-Z]+))?|[a-zA-Z]+|.", text)
    lines = []
    current = ""
    for token in tokens:
        if current and font.getlength(current + token) > max_width:
            if token in "，。！？、；：）》」”":
                lines.append(current.rstrip() + token)
                current = ""
            else:
                lines.append(current.rstrip())
                current = token.lstrip()
        else:
            current += token
    if current.strip():
        lines.append(current.rstrip())
    return lines


def text_lines(draw, lines, font, x, y, step, fill):
    for line in lines:
        draw.text((x, y), line, fill=fill, font=font)
        y += step
    return y


def round_photo(frame, photo, box):
    x, y, width, height = box
    cropped = ImageOps.fit(photo, (width, height), Image.Resampling.LANCZOS)
    mask = Image.new("L", (width, height))
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, width - 1, height - 1), radius=21, fill=255)
    frame.paste(cropped, (x, y), mask)


def load_font(size, bold=False):
    font_root = Path(os.environ.get("WINDIR", r"C:\Windows")) / "Fonts"
    return ImageFont.truetype(str(font_root / ("msyhbd.ttc" if bold else "msyh.ttc")), size)


def slide(lesson, scene, index, image_path):
    image = Image.new("RGB", SIZE, COLORS["paper"])
    draw = ImageDraw.Draw(image)
    if lesson.get("dishes"):
        for row, dish in enumerate(lesson["dishes"]):
            with Image.open(ILLUSTRATIONS / f"{dish}.webp") as photo:
                round_photo(image, photo, (592, 26 + row * 151, 343, 143))
    else:
        scene_photo = scene.get("picture", {}).get("illustration", lesson["illustration"])
        with Image.open(ILLUSTRATIONS / f"{scene_photo}.webp") as photo:
            round_photo(image, photo, (592, 26, 343, 445))

    small_font = load_font(19, True)
    draw.text((35, 22), f"灶台进化  /  {lesson['category']}", font=small_font, fill=COLORS["accent"])
    title_font = load_font(36, True)
    title_bottom = text_lines(draw, wrap(lesson["title"], title_font, 525), title_font, 35, 55, 44, COLORS["ink"])
    label_font = load_font(21, True)
    label_width = round(label_font.getlength(scene["label"])) + 24
    draw.rounded_rectangle((35, title_bottom + 10, 35 + label_width, title_bottom + 48), radius=10, fill=COLORS["accent"])
    draw.text((47, title_bottom + 15), scene["label"], font=label_font, fill="white")

    body_top = title_bottom + 63
    for font_size in range(31, 21, -1):
        body_font = load_font(font_size)
        secondary_font = load_font(max(21, font_size - 4))
        body = wrap(scene["text"], body_font, 517)
        signal = wrap(scene.get("signal", ""), secondary_font, 489)
        line_height = font_size + 10
        signal_height = secondary_font.size + 8
        if body_top + len(body) * line_height + (len(signal) * signal_height + 25 if signal else 0) < 479:
            break
    body_bottom = text_lines(draw, body, body_font, 35, body_top, line_height, COLORS["ink"])
    if signal:
        draw.rounded_rectangle((35, body_bottom + 4, 558, body_bottom + len(signal) * signal_height + 23), radius=10, fill="#e6eee1")
        text_lines(draw, signal, secondary_font, 48, body_bottom + 10, signal_height, COLORS["green"])

    total = len(lesson["scenes"])
    draw.rounded_rectangle((35, 504, 848, 511), radius=4, fill="#ebdbcc")
    draw.rounded_rectangle((35, 504, 35 + round(813 * (index + 1) / total), 511), radius=4, fill=COLORS["accent"])
    draw.text((875, 491), f"{index + 1}/{total}", font=small_font, fill=COLORS["muted"])
    image.save(image_path, format="PNG")


def timestamp(seconds):
    millis = round(seconds * 1000)
    minutes, millis = divmod(millis, 60000)
    hours, minutes = divmod(minutes, 60)
    second, millis = divmod(millis, 1000)
    return f"{hours:02}:{minutes:02}:{second:02}.{millis:03}"


def encode(lesson, scratch):
    directory = scratch / lesson["id"]
    directory.mkdir()
    track = ["WEBVTT", ""]
    timeline = []
    chapters = []
    playhead = 0.0
    silence = bytes(round(RATE * PAUSE) * 2)

    with wave.open(str(directory / "audio.wav"), "wb") as audio:
        audio.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        for index, scene in enumerate(lesson["scenes"]):
            image = directory / f"scene-{index:02}.png"
            slide(lesson, scene, index, image)
            start = playhead
            chapters.append({
                "label": scene["label"], "text": scene["text"], "startSeconds": round(start, 2),
                "picture": scene.get("picture", {"illustration": lesson["illustration"], "alt": f"{lesson['title']}图示。"}),
            })
            for text, filename in scene["audio"]:
                with wave.open(str(filename), "rb") as part:
                    if (part.getnchannels(), part.getsampwidth(), part.getframerate()) != (1, 2, RATE):
                        raise ValueError(f"Unexpected audio format in {filename.name}")
                    frames = part.getnframes()
                    audio.writeframes(part.readframes(frames))
                end = playhead + frames / RATE
                track.extend([f"{timestamp(playhead)} --> {timestamp(end)}", text, ""])
                audio.writeframes(silence)
                playhead = end + PAUSE
            timeline.extend([f"file {image.name}", f"duration {playhead - start:.4f}"])
        timeline.append(f"file {image.name}")

    (directory / "frames.txt").write_text("\n".join(timeline), encoding="utf-8")
    output = directory / "lesson.mp4"
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([
        ffmpeg, "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "1", "-i", "frames.txt", "-i", "audio.wav",
        "-vf", "fps=8", "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "36k", "-movflags", "+faststart", "-shortest", str(output),
    ], cwd=directory, check=True)
    target = VIDEOS / f"{lesson['id']}.mp4"
    copied = target.with_suffix(".mp4.tmp")
    shutil.copyfile(output, copied)
    copied.replace(target)
    (VIDEOS / f"{lesson['id']}.vtt").write_text("\n".join(track), encoding="utf-8", newline="\n")
    print(f"{lesson['id']} {math.ceil(playhead)}s", flush=True)
    return lesson["id"], {"illustration": lesson["illustration"], "durationSeconds": math.ceil(playhead), "chapters": chapters}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--contact-sheets", type=Path, help="Directory containing the six original PNG contact sheets")
    parser.add_argument("--catalog-sheets", type=Path, help="Directory containing the four PNG sheets for the Chinese and Western collections")
    parser.add_argument("--egg-pair", type=Path, help="An optional two-column photo sheet of thoroughly cooked fried eggs")
    parser.add_argument("--only", action="append", help="Only render this lesson ID, e.g. recipe-bok-choy. May be repeated.")
    args = parser.parse_args()

    course = load_course()
    lessons = [lesson for lesson in course["lessons"] if args.only is None or lesson["id"] in args.only]
    if not lessons:
        parser.error(f"Unknown lesson {args.only}")
    ILLUSTRATIONS.mkdir(parents=True, exist_ok=True)
    VIDEOS.mkdir(parents=True, exist_ok=True)
    prepare_illustrations(course, args.contact_sheets, args.catalog_sheets, args.egg_pair)

    with tempfile.TemporaryDirectory(prefix="zaotai-tutorials-") as directory:
        scratch = Path(directory)
        print(f"Recording Mandarin narration for {len(lessons)} tutorials", flush=True)
        speak(narration_jobs(lessons, scratch), scratch)
        print("Encoding MP4 video and WebVTT captions", flush=True)
        with ThreadPoolExecutor(max_workers=4) as worker:
            result = dict(worker.map(lambda lesson: encode(lesson, scratch), lessons))

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8")) if args.only and MANIFEST.exists() else {}
    manifest.update(result)
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
