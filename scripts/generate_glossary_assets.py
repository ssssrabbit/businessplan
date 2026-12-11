#!/usr/bin/env python3
"""
Generate glossary card text via LM Studio (qwen3.8) and selective diagrams via DrawThings.

Usage:
  python3 scripts/generate_glossary_assets.py --app all
  python3 scripts/generate_glossary_assets.py --app surveyor --text-only
  python3 scripts/generate_glossary_assets.py --app lhinvestigator --images-only
"""

import argparse
import base64
import json
import os
import urllib.error
import urllib.request

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

EXAM_CONTEXT = {
    "surveyor": "測量士試験（国土地理院・測量法・測地・写真測量・GIS・応用測量）",
    "lhinvestigator": "土地家屋調査士試験（不動産登記法・民法・土地家屋調査士法・表示に関する登記・測量）",
}


def post_json(url, payload, timeout=120):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def generate_text_lmstudio(term, aliases, exam_name, lm_url, lm_model):
    alias_note = f"（別名・関連表記: {', '.join(aliases)}）" if aliases else ""
    prompt = (
        f"あなたは{exam_name}の専門講師です。\n"
        f"次の試験用語について、スマホ画面の用語カードに表示する簡潔で正確な解説を日本語で作成してください。\n"
        f"用語: {term}{alias_note}\n\n"
        "条件:\n"
        "- 120〜220文字程度の簡潔な解説にする\n"
        "- 試験で問われる定義・基準・数式・法的位置づけ・混同しやすいポイントを優先する\n"
        "- 前置き（「はい、解説します」など）やMarkdown見出しは付けず、解説本文のみを出力する\n"
    )
    payload = {
        "model": lm_model,
        "messages": [
            {"role": "system", "content": "試験対策用の簡潔で正確な日本語解説を出力してください。"},
            {"role": "user", "content": prompt},
        ],
        "temperature": 0.2,
        "max_tokens": 400,
    }
    res = post_json(lm_url, payload, timeout=120)
    content = res["choices"][0]["message"]["content"].strip()
    return content


def generate_image_drawthings(prompt, out_path, dt_url, width=768, height=512, steps=24):
    full_prompt = (
        "Clean flat educational technical diagram on pure white background, "
        "crisp geometric lines, textbook illustration style, high contrast, "
        "minimalist vector schematic, no clutter: " + prompt
    )
    payload = {
        "prompt": full_prompt,
        "negative_prompt": "photorealistic, 3d render, messy background, blurry, watermark, noisy, dark",
        "width": width,
        "height": height,
        "steps": steps,
        "cfg_scale": 6.5,
    }
    res = post_json(dt_url, payload, timeout=300)
    images = res.get("images") or []
    if not images:
        raise RuntimeError("DrawThings returned no images")
    b64 = images[0].split(",", 1)[-1]
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(base64.b64decode(b64))


def sync_glossary_js(app_dir, cards):
    js_path = os.path.join(app_dir, "glossary.js")
    content = "(function () {\n  window.GLOSSARY_CARDS = " + json.dumps(cards, ensure_ascii=False, indent=2) + ";\n})();\n"
    with open(js_path, "w", encoding="utf-8") as f:
        f.write(content)


def process_app(app_name, args):
    app_dir = os.path.join(ROOT_DIR, app_name)
    json_path = os.path.join(app_dir, "glossary_cards.json")
    with open(json_path, "r", encoding="utf-8") as f:
        cards = json.load(f)

    exam_name = EXAM_CONTEXT[app_name]
    updated_text = 0
    updated_img = 0

    for idx, card in enumerate(cards, 1):
        term = card["term"]

        if not args.images_only and (args.force_text or not (card.get("text") or "").strip()):
            try:
                print(f"[{app_name}] ({idx}/{len(cards)}) LM Studio -> {term}")
                card["text"] = generate_text_lmstudio(
                    term, card.get("aliases") or [], exam_name, args.lm_url, args.lm_model
                )
                updated_text += 1
            except Exception as e:
                print(f"  ! LM Studio error for {term}: {e}")

        if not args.text_only and card.get("needsDiagram") and (args.force_image or not (card.get("image") or "").strip()):
            d_prompt = (card.get("diagramPrompt") or term).strip()
            rel_img = f"./images/{card['id']}.png"
            abs_img = os.path.join(app_dir, "images", f"{card['id']}.png")
            try:
                print(f"[{app_name}] DrawThings diagram -> {term} ({rel_img})")
                generate_image_drawthings(d_prompt, abs_img, args.dt_url)
                card["image"] = rel_img
                updated_img += 1
            except Exception as e:
                print(f"  ! DrawThings error for {term}: {e}")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(cards, f, ensure_ascii=False, indent=2)
        f.write("\n")
    sync_glossary_js(app_dir, cards)
    print(f"[{app_name}] Done: +{updated_text} texts, +{updated_img} images")


def main():
    parser = argparse.ArgumentParser(description="Generate glossary texts (LM Studio) and diagrams (DrawThings).")
    parser.add_argument("--app", choices=["surveyor", "lhinvestigator", "all"], default="all")
    parser.add_argument("--lm-url", default="http://localhost:1234/v1/chat/completions")
    parser.add_argument("--lm-model", default="qwen3.8")
    parser.add_argument("--dt-url", default="http://localhost:7860/sdapi/v1/txt2img")
    parser.add_argument("--text-only", action="store_true")
    parser.add_argument("--images-only", action="store_true")
    parser.add_argument("--force-text", action="store_true")
    parser.add_argument("--force-image", action="store_true")
    args = parser.parse_args()

    apps = ["surveyor", "lhinvestigator"] if args.app == "all" else [args.app]
    for app_name in apps:
        process_app(app_name, args)


if __name__ == "__main__":
    main()
