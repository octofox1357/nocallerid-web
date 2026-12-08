#!/usr/bin/env python3
"""ElevenLabs 스톡 보이스로 한국어 대사 생성 (Mac에서 실행).
키는 .env(ELEVENLABS_API_KEY)에서만 읽고 출력하지 않는다.
사용: python3 gen_voice.py <webproto 폴더> <출력 폴더> [ID ...]   (ID 생략 시 mp3 없는 전체)
감정 지시는 data/voice_direction.json 의 tags 를 대사 앞에 붙인다(v3 오디오 태그)."""
import base64, json, os, sys, urllib.request, urllib.error

def load_key(env):
    for line in open(env):
        if line.startswith("ELEVENLABS_API_KEY"):
            return line.split("=", 1)[1].strip().strip('"\'')
    sys.exit("키 없음")

def main():
    web, out = sys.argv[1], sys.argv[2]
    only = sys.argv[3:]
    key = load_key(os.environ.get("ENV_FILE", "/Users/chan/Projects/NoCallerID/.env"))
    cast = json.load(open(f"{web}/data/voice_cast.json"))
    dirs = json.load(open(f"{web}/data/voice_direction.json"))
    spoken_map = json.load(open(f"{web}/data/voice_spoken.json")) if os.path.exists(f"{web}/data/voice_spoken.json") else {}
    text = {}
    for f in os.listdir(f"{web}/locales/ko"):
        text.update(json.load(open(f"{web}/locales/ko/{f}")))
    lines = {}
    for f in sorted(os.listdir(f"{web}/data")):
        if f.startswith("ep"):
            d = json.load(open(f"{web}/data/{f}"))
            for n in d["nodes"].values():
                for l in n.get("lines", []):
                    if l.get("v"): lines[l["v"]] = l
    for phone in json.load(open(f"{web}/data/phone.json")).values():    # 음성사서함은 폰 데이터에 있다
        for m in phone.get("vmail", []):
            if m.get("v"): lines[m["v"]] = m
    os.makedirs(out, exist_ok=True)
    ok = fail = chars = 0
    for vid, l in lines.items():
        if only and vid not in only: continue
        if not only and os.path.exists(f"{out}/{vid}.mp3"): continue
        d = dirs[vid]; voice = cast["voices"][d["v"]]["id"]
        stab = cast["stability"]["clone"] if d["fx"] != "none" else cast["stability"]["real"]
        line_text = spoken_map.get(vid, text[l["k"]])
        # v4 태그는 짧은 감정 단어(1~2개)만 쓴다. 긴 설명 태그는 소리 내어 읽어 버린다.
        spoken = f'{d["tags"]} {line_text}'
        payload = {"text": spoken, "model_id": cast["model"], "language_code": "ko"}
        payload["voice_settings"] = {"stability": 0.3 if cast["model"].startswith("eleven_v4") else stab}
        body = json.dumps(payload).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
                                     data=body, method="POST", headers={"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                open(f"{out}/{vid}.mp3", "wb").write(r.read())
            ok += 1; chars += len(text[l["k"]]); print("ok", vid, flush=True)
        except urllib.error.HTTPError as e:
            fail += 1; print("FAIL", vid, e.code, e.read()[:200], flush=True)
    print(f"done ok={ok} fail={fail} chars={chars}")
main()
