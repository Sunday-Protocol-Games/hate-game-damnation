#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Asks for the pictures in art/pictures.toml that aren't there yet: python3 -I tools/pictures.py [id ...]

Only the makers need this. It uses OpenAI's image tool, through the Codex CLI. tools/shrink.py makes the game's pictures."""
import re, subprocess, sys, tempfile, tomllib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ART = Path(__file__).resolve().parent.parent / "art"
BOOK = tomllib.loads((ART / "pictures.toml").read_text())


def make(job):
    folder, style, size, one = job
    to = ART / folder / f"{one['id']}.jpg"
    if to.exists() and one["id"] not in sys.argv[1:]:
        return
    prompt = f"Use the built-in image generation tool to make ONE image, {size}. {style} {one['ask']}"
    ask = ["codex", "exec", "-C", tempfile.mkdtemp(), "--skip-git-repo-check", "-s", "workspace-write", "--ephemeral",
           "-m", "gpt-6.1-terra", "-c", 'model_reasoning_effort="low"', "--", prompt]
    done = subprocess.run(ask, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=600)
    log = done.stdout + done.stderr
    session = re.search(r"session id: (\S+)", log)
    made = sorted((Path.home() / ".codex/generated_images" / session[1]).glob("*.png")) if session else []
    if not made:
        return print(one["id"], "no picture:", log[-300:], flush=True)
    subprocess.run(["convert", str(made[-1]), "-resize", "1000x1000", "-quality", "92", str(to)], check=True)
    print(one["id"], "made", flush=True)


jobs = [("portraits", BOOK["face_style"], "1024x1024", one) for one in BOOK["face"]]
jobs += [("coins", BOOK["coin_style"], "1536x1024", one) for one in BOOK["coin"]]
with ThreadPoolExecutor(5) as pool:
    list(pool.map(make, jobs))
