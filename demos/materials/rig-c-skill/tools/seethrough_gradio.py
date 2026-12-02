#!/usr/bin/env python3
"""Call official See-through Hugging Face Space API to extract a layered PSD."""
from __future__ import annotations

import argparse
import os
import shutil
import tempfile
from pathlib import Path
import httpx
from gradio_client import Client, handle_file
from PIL import Image


def load_hf_token() -> str | None:
    if env := os.environ.get("HF_TOKEN"):
        return env.strip()
    cache = Path.home() / ".cache" / "huggingface" / "token"
    if cache.exists():
        return cache.read_text(encoding="utf-8").strip() or None
    return None


def main() -> None:
    parser = argparse.ArgumentParser(description="Run See-through Space decomposition via Gradio API")
    parser.add_argument("input_image", type=Path, help="Square white-padded PNG from rig-parts inputs")
    parser.add_argument("output_psd", type=Path, help="Destination .psd path")
    parser.add_argument("--resolution", type=int, default=1024, choices=[768, 1024, 1280])
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--no-tblr-split", action="store_true", help="Disable arm/eye/ear L/R split")
    parser.add_argument("--timeout", type=float, default=360.0)
    args = parser.parse_args()

    token = load_hf_token()
    client = Client(
        "24yearsold/see-through-demo",
        token=token,
        httpx_kwargs={"timeout": httpx.Timeout(args.timeout, connect=60.0, read=args.timeout, write=120.0)},
    )
    with tempfile.TemporaryDirectory() as tmp:
        upload = Path(tmp) / "input.jpg"
        Image.open(args.input_image).convert("RGB").save(upload, quality=96)
        job = client.submit(
            image=handle_file(str(upload)),
            resolution=args.resolution,
            seed=args.seed,
            tblr_split=not args.no_tblr_split,
            api_name="/inference",
        )
        res = job.result(timeout=args.timeout)
        args.output_psd.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(Path(res[0]), args.output_psd)
        print(f"Saved PSD ({args.resolution}px) -> {args.output_psd} ({args.output_psd.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
