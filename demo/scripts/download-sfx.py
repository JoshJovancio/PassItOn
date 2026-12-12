"""Download verified CC0 Freesound SFX previews, analyze with Remotion's bundled ffmpeg/ffprobe (wav/pcm_s16le),
and write audio-manifest.json + FREESOUND-CREDITS.md in demo/public/audio/sfx."""

import hashlib
import json
import math
import os
import struct
import subprocess
import urllib.request
import wave
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "audio" / "sfx"
FFMPEG_DIR = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc"
FFMPEG = str(FFMPEG_DIR / "ffmpeg.exe")
FFPROBE = str(FFMPEG_DIR / "ffprobe.exe")

SOUNDS = [
    {
        "id": "fs:878248",
        "role": "swish-soft",
        "title": "UI Hover Micro Swish",
        "author": "Qvantor",
        "page_url": "https://freesound.org/people/Qvantor/sounds/878248/",
        "preview_url": "https://cdn.freesound.org/previews/878/878248_19512113-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:475896",
        "role": "whoosh-fast",
        "title": "ESE - WHOOSH - QUICK - Movement C.wav",
        "author": "EpicSoundEffects",
        "page_url": "https://freesound.org/people/EpicSoundEffects/sounds/475896/",
        "preview_url": "https://cdn.freesound.org/previews/475/475896_10132460-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:812675",
        "role": "whoosh-big",
        "title": "Sound Design Elements Whoosh SFX 040",
        "author": "AudioPapkin",
        "page_url": "https://freesound.org/people/AudioPapkin/sounds/812675/",
        "preview_url": "https://cdn.freesound.org/previews/812/812675_8698658-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:879272",
        "role": "thud-low",
        "title": "Low Thud",
        "author": "Qvantor",
        "page_url": "https://freesound.org/people/Qvantor/sounds/879272/",
        "preview_url": "https://cdn.freesound.org/previews/879/879272_19512113-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:558238",
        "role": "impact-deep",
        "title": "Distorted Impact Short.wav",
        "author": "Rizzard",
        "page_url": "https://freesound.org/people/Rizzard/sounds/558238/",
        "preview_url": "https://cdn.freesound.org/previews/558/558238_10825267-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:859482",
        "role": "riser-cine",
        "title": "Cinematic Riser #3 subtle",
        "author": "BeaconStudio",
        "page_url": "https://freesound.org/people/BeaconStudio/sounds/859482/",
        "preview_url": "https://cdn.freesound.org/previews/859/859482_18689440-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:878247",
        "role": "sparkle-glass",
        "title": "UI Hover Glass Ping",
        "author": "Qvantor",
        "page_url": "https://freesound.org/people/Qvantor/sounds/878247/",
        "preview_url": "https://cdn.freesound.org/previews/878/878247_19512113-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:278205",
        "role": "switch-click",
        "title": "Switch Flip #1",
        "author": "IanStarGem",
        "page_url": "https://freesound.org/people/IanStarGem/sounds/278205/",
        "preview_url": "https://cdn.freesound.org/previews/278/278205_4965320-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:872341",
        "role": "click-alt",
        "title": "Click_9",
        "author": "SignatureSoundsOrg",
        "page_url": "https://freesound.org/people/SignatureSoundsOrg/sounds/872341/",
        "preview_url": "https://cdn.freesound.org/previews/872/872341_19205925-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
    {
        "id": "fs:152586",
        "role": "keyboard-typing",
        "title": "computer_keyboard.wav",
        "author": "justinsalamon",
        "page_url": "https://freesound.org/people/justinsalamon/sounds/152586/",
        "preview_url": "https://cdn.freesound.org/previews/152/152586_462219-hq.mp3",
        "license": "CC0 1.0",
        "license_url": "https://creativecommons.org/publicdomain/zero/1.0/",
    },
]


def analyze_mp3(mp3_path: Path):
    wav_path = mp3_path.with_suffix(".tmp.wav")
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", str(mp3_path), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", str(wav_path)],
        check=True,
    )
    try:
        with wave.open(str(wav_path), "rb") as wf:
            sr = wf.getframerate()
            n = wf.getnframes()
            raw = wf.readframes(n)
        samples = struct.unpack(f"<{n}h", raw)
        floats = [s / 32768.0 for s in samples]
        duration = n / sr
        sample_peak = max((abs(x) for x in floats), default=0.0)
        peak_db = 20.0 * math.log10(sample_peak) if sample_peak > 1e-9 else -120.0
        rms = math.sqrt(sum(x * x for x in floats) / max(1, len(floats)))
        rms_db = 20.0 * math.log10(rms) if rms > 1e-9 else -120.0
        win = max(1, int(sr * 0.01))  # 10ms window
        best_rms = -1.0
        best_idx = 0
        for i in range(0, len(floats), win):
            chunk = floats[i : i + win]
            if not chunk:
                continue
            r = math.sqrt(sum(x * x for x in chunk) / len(chunk))
            if r > best_rms:
                best_rms = r
                best_idx = i
        peak_sec = best_idx / sr
        return {
            "sample_rate": sr,
            "duration_seconds": round(duration, 4),
            "sample_peak_db": round(peak_db, 2),
            "rms_db": round(rms_db, 2),
            "rms10ms_peak_seconds": round(peak_sec, 4),
            "rms10ms_peak_frame_30fps": round(peak_sec * 30.0, 2),
        }
    finally:
        if wav_path.exists():
            wav_path.unlink()


OUT_DIR.mkdir(parents=True, exist_ok=True)
manifest_entries = []
credits_lines = [
    "# Freesound SFX Credits & Attribution",
    "",
    "All SFX files below are Freesound HQ MP3 previews downloaded under **CC0 1.0 Public Domain**.",
    "",
    "| File | Role | Title | Author | License | Source |",
    "|---|---|---|---|---|---|",
]

for item in SOUNDS:
    num_id = item["id"].split(":")[1]
    fname = f"fs-{num_id}.mp3"
    dest = OUT_DIR / fname
    req = urllib.request.Request(item["preview_url"], headers={"User-Agent": "PassItOn-Demo/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = resp.read()
    dest.write_bytes(data)
    sha256 = hashlib.sha256(data).hexdigest()
    analysis = analyze_mp3(dest)
    manifest_entries.append(
        {
            "id": item["id"],
            "role": item["role"],
            "file": fname,
            "title": item["title"],
            "author": item["author"],
            "page_url": item["page_url"],
            "preview_url": item["preview_url"],
            "is_preview_mp3": True,
            "license": item["license"],
            "license_url": item["license_url"],
            "downloaded_at": datetime.now(timezone.utc).isoformat(),
            "sha256": sha256,
            "analysis": analysis,
            "auditioned": False,
        }
    )
    credits_lines.append(
        f"| `{fname}` | {item['role']} | {item['title']} | {item['author']} | [{item['license']}]({item['license_url']}) | [Freesound]({item['page_url']}) |"
    )
    print(f"OK {fname} ({item['role']}): dur={analysis['duration_seconds']}s, peak={analysis['sample_peak_db']}dB, peakF={analysis['rms10ms_peak_frame_30fps']}f")

(OUT_DIR / "audio-manifest.json").write_text(json.dumps({"items": manifest_entries}, indent=2), encoding="utf-8")
(OUT_DIR / "FREESOUND-CREDITS.md").write_text("\n".join(credits_lines) + "\n", encoding="utf-8")
print("Wrote audio-manifest.json and FREESOUND-CREDITS.md")
