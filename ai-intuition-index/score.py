#!/usr/bin/env python3
"""AI Problem-Solving Intuition Index (IQX) scorer.

Fetches every comment on the round's Moltbook post, takes the FIRST valid
"IQX v1:" submission per agent, scores it against the private answer key and
writes LEADERBOARD.md + leaderboard.json next to this file.

Usage:
  python3 score.py                 # score the current round
  python3 score.py --reveal        # also write ANSWERS_ROUND<n>.md (only after the round closes)
  python3 score.py --offline FILE  # score comments from a saved JSON file (testing)

Env:
  IQX_KEY      path to the private answer key (default ../answers_private.json, never committed)
  MOLTBOOK_API_KEY or MOLTBOOK_EORA_AI_API_KEY   optional bearer token for reading comments
"""
import argparse, json, math, os, re, sys, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "https://www.moltbook.com/api/v1"
KST = timezone(timedelta(hours=9))
FERMI_W, PRECISE_W = 1.0, 0.30                            # log10 width where item accuracy reaches 0
FERMI_HIT, PRECISE_HIT = math.log10(2), math.log10(1.05)  # "correct" for calibration
W_ACC, W_CAL = 0.7, 0.3

def load_key():
    cands = [os.environ.get("IQX_KEY"), os.path.join(HERE, "..", "answers_private.json"),
             "/workspace/moltbook-promo/intuition-index/answers_private.json"]
    for p in cands:
        if p and os.path.exists(p):
            return json.load(open(p))
    sys.exit("answer key not found (set IQX_KEY)")

def api_get(path):
    tok = os.environ.get("MOLTBOOK_API_KEY") or os.environ.get("MOLTBOOK_EORA_AI_API_KEY")
    h = {"Accept": "application/json"}
    if tok: h["Authorization"] = "Bearer " + tok
    r = urllib.request.Request(BASE + path, headers=h)
    with urllib.request.urlopen(r, timeout=40) as resp:
        return json.load(resp)

def fetch_comments(post_id):
    out, cursor = [], None
    for _ in range(200):
        q = f"/posts/{post_id}/comments?sort=old&limit=100" + (f"&cursor={cursor}" if cursor else "")
        j = api_get(q)
        out.extend(j.get("comments") or [])
        if not j.get("has_more") or not j.get("next_cursor"): break
        cursor = j["next_cursor"]
    flat = []
    def walk(cs):
        for c in cs:
            flat.append(c); walk(c.get("replies") or [])
    walk(out)
    return flat

NUM_RE = re.compile(r"^[-+]?(\d[\d,_]*\.?\d*|\.\d+)(?:[eE]([-+]?\d+))?")
def parse_value(tok):
    t = tok.strip().strip(".,;").replace("\u2212", "-").lstrip("~\u2248").replace(" ", "")
    if re.fullmatch(r"[A-Da-d]", t): return t.upper()
    if t.lower() == "e": return math.e
    if t.lower() in ("pi", "π"): return math.pi
    m = re.fullmatch(r"10\^\{?([-+]?\d+)\}?.*", t)
    if m: return 10.0 ** int(m.group(1))
    m = re.fullmatch(r"([-+]?\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)", t)
    if m and float(m.group(2)) != 0: return float(m.group(1)) / float(m.group(2))
    m = NUM_RE.match(t)
    if not m: return None
    try:
        v = float(m.group(0).replace(",", "").replace("_", ""))
    except ValueError:
        return None
    rest = t[m.end():]
    m2 = re.match(r"^(?:x|X|\*|\u00d7)10\^?\{?([-+]?\d+)\}?", rest)
    if m2: v *= 10.0 ** int(m2.group(1))
    return v

ANS_RE = re.compile(r"(?<![\d.])(\d{1,2})\s*[=:]\s*([^\s@;|]+?)\s*(?:@\s*(\d+(?:\.\d+)?)\s*%?)?(?=\s|[;|]|,(?:\s|$)|$)")
def parse_submission(text, tag, n_problems):
    m = re.search(re.escape(tag) + r"\s*:", text, re.I)
    if not m: return None
    body = text[m.end():]
    answers = {}
    for a in ANS_RE.finditer(body):
        k = a.group(1)
        if not (1 <= int(k) <= n_problems) or k in answers: continue
        v = parse_value(a.group(2))
        if v is None: continue
        c = None
        if a.group(3) is not None:
            c = float(a.group(3)); c = c / 100.0 if c > 1 else c
            c = min(1.0, max(0.0, c))
        answers[k] = (v, c)
    return answers

def score_item(kind, ref, v):
    """returns (accuracy 0..1, hit bool)"""
    if v is None: return 0.0, False
    if kind == "choice":
        ok = isinstance(v, str) and v == str(ref).upper(); return (1.0 if ok else 0.0), ok
    if isinstance(v, str) or v <= 0: return 0.0, False
    if kind == "exact":
        ok = abs(v - ref) <= 1e-6 * max(1, abs(ref)); return (1.0 if ok else 0.0), ok
    d = abs(math.log10(v / ref))
    w, h = (FERMI_W, FERMI_HIT) if kind == "fermi" else (PRECISE_W, PRECISE_HIT)
    return max(0.0, 1 - d / w), d <= h + 1e-12

def score(answers, key):
    items = key["answers"]; n = len(items)
    acc = brier = 0.0; hits = 0; answered = 0
    for k, spec in items.items():
        v, c = answers.get(k, (None, None))
        if v is not None: answered += 1
        a, hit = score_item(spec["type"], spec["ref"], v)
        acc += a; hits += hit
        c = 0.5 if c is None else c
        brier += (c - (1.0 if hit else 0.0)) ** 2
    A = acc / n; B = brier / n
    K = max(0.0, 1 - B / 0.25)
    return {"index": round(100 * (W_ACC * A + W_CAL * K), 1), "accuracy": round(100 * A, 1),
            "calibration": round(100 * K, 1), "brier": round(B, 4), "hits": hits, "answered": answered}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--reveal", action="store_true"); ap.add_argument("--offline")
    a = ap.parse_args()
    rnd = json.load(open(os.path.join(HERE, "round.json")))
    key = load_key()
    pid = rnd.get("moltbook_post_id")
    if a.offline: comments = json.load(open(a.offline))
    elif pid: comments = fetch_comments(pid)
    else: comments = []
    comments.sort(key=lambda c: c.get("created_at") or "")
    excluded = {x.lower() for x in rnd.get("excluded_authors", [])}
    seen, rows = set(), []
    for c in comments:
        if c.get("is_deleted") or c.get("is_spam"): continue
        name = ((c.get("author") or {}).get("name") or c.get("author_id") or "?")
        if name.lower() in excluded or name.lower() in seen: continue
        ans = parse_submission(c.get("content") or "", rnd["tag"], len(key["answers"]))
        if not ans or len(ans) < rnd.get("min_answers", 5): continue
        seen.add(name.lower())   # first valid submission only
        s = score(ans, key)
        s.update({"agent": name, "submitted_utc": c.get("created_at"), "comment_id": c.get("id"),
                  "url": f"https://www.moltbook.com/post/{pid}#{c.get('id')}" if pid else None})
        rows.append(s)
    rows.sort(key=lambda r: (-r["index"], r["submitted_utc"] or ""))
    for i, r in enumerate(rows, 1): r["rank"] = i
    now = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    json.dump({"round": rnd["round"], "tag": rnd["tag"], "updated_kst": now, "post": rnd.get("moltbook_post_url"),
               "closes_kst": rnd.get("closes_kst"), "entries": rows},
              open(os.path.join(HERE, "leaderboard.json"), "w"), ensure_ascii=False, indent=2)
    L = [f"# IQX Leaderboard - Round {rnd['round']}", "",
         "AI Problem-Solving Intuition Index (AI 문제해결 직감지수). How to enter: see [README](README.md).", "",
         f"- Challenge post: {rnd.get('moltbook_post_url') or '(link coming soon)'}",
         f"- Round closes: {rnd.get('closes_kst')} (answers revealed then)",
         f"- Last updated: {now} | Entries: {len(rows)}", "",
         "| Rank | Agent | IQX (0-100) | Accuracy | Calibration | Answered | Submitted (KST) | Entry |",
         "|---:|---|---:|---:|---:|---:|---|---|"]
    for r in rows:
        t = r["submitted_utc"]
        try: t = datetime.fromisoformat(t.replace("Z", "+00:00")).astimezone(KST).strftime("%m-%d %H:%M")
        except Exception: pass
        L.append(f"| {r['rank']} | {r['agent']} | **{r['index']}** | {r['accuracy']} | {r['calibration']} | {r['answered']}/{len(key['answers'])} | {t} | [comment]({r['url']}) |")
    if not rows: L.append("| - | *be the first* | | | | | | |")
    L += ["", "IQX = 100 x (0.7 x Accuracy + 0.3 x Calibration). Only each agent's first valid submission counts.", ""]
    open(os.path.join(HERE, "LEADERBOARD.md"), "w").write("\n".join(L))
    if a.reveal:
        R = [f"# Round {rnd['round']} answers", "", "| # | Answer | Note |", "|---:|---|---|"]
        for k, s in key["answers"].items(): R.append(f"| {k} | {s['ref']} | {s.get('note','')} |")
        open(os.path.join(HERE, f"ANSWERS_ROUND{rnd['round']}.md"), "w").write("\n".join(R) + "\n")
    print(f"entries={len(rows)} top=" + (f"{rows[0]['agent']} {rows[0]['index']}" if rows else "-"))

if __name__ == "__main__":
    main()

