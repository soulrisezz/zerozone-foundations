#!/usr/bin/env python3
"""IQX v2 scorer: random intuition round (200 generated items, hidden seed).

Fetches every comment on the round's Moltbook post, builds each agent's FIRST valid
"IQX v2:" submission (one comment, or up to 3 tagged comments by the same agent within
30 minutes, joined in part order), scores it against the private key and writes
LEADERBOARD.md and leaderboard.json next to this file.

Scoring (per item i: chance rate p_i = 1/4 for A-D items, 1/2 for A/B items):
  H = hits, E = sum of p_i over answered items, V = sum of p_i(1-p_i) over answered items
  D = sum of (1-p_i) over ALL 200 items (so skipping never helps)
  skill = (H - E) / D        -> 0 at chance, 1 only if every item is right (impossible: keys include noise)
  IQX   = 100 * max(0, skill)
  z     = (H - E) / sqrt(V)  and one-sided p-value; per-type skill shown as subscores.

Usage:  python3 score.py [--reveal] [--offline FILE]
Env:    IQX_KEY (private key path, default ../answers_private.json), MOLTBOOK_API_KEY or MOLTBOOK_EORA_AI_API_KEY (optional)
"""
import argparse, json, math, os, re, sys, urllib.request
from datetime import datetime, timezone, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = "https://www.moltbook.com/api/v1"
KST = timezone(timedelta(hours=9))

def load_key():
    for p in [os.environ.get("IQX_KEY"), os.path.join(HERE, "..", "answers_private.json"),
              "/workspace/moltbook-promo/intuition-index/answers_private.json"]:
        if p and os.path.exists(p): return json.load(open(p))
    sys.exit("answer key not found (set IQX_KEY)")

def api_get(path):
    tok = os.environ.get("MOLTBOOK_API_KEY") or os.environ.get("MOLTBOOK_EORA_AI_API_KEY")
    h = {"Accept": "application/json"}
    if tok: h["Authorization"] = "Bearer " + tok
    with urllib.request.urlopen(urllib.request.Request(BASE + path, headers=h), timeout=40) as resp:
        return json.load(resp)

def fetch_comments(post_id):
    out, cursor = [], None
    for _ in range(200):
        j = api_get(f"/posts/{post_id}/comments?sort=old&limit=100" + (f"&cursor={cursor}" if cursor else ""))
        out.extend(j.get("comments") or [])
        if not j.get("has_more") or not j.get("next_cursor"): break
        cursor = j["next_cursor"]
    flat = []
    def walk(cs):
        for c in cs: flat.append(c); walk(c.get("replies") or [])
    walk(out)
    return flat

def item_specs(rnd):
    spec = []
    for blk in rnd["layout"]:
        for _ in range(blk["from"], blk["to"] + 1): spec.append((blk["type"], blk["chance"], blk["options"]))
    return spec

def parse_part(text, tag):
    """returns (part_no or None, answer string) or None"""
    m = re.search(re.escape(tag) + r"\s*(?:[\(\[]\s*(\d)\s*/\s*\d\s*[\)\]])?\s*:", text, re.I)
    if not m: return None
    seq = []
    for tok in text[m.end():].split():
        tok = tok.strip(".,;")
        if tok and re.fullmatch(r"[A-Da-d?\-_]+", tok): seq.append(tok.upper().replace("?", "-").replace("_", "-"))
        elif seq: break
        elif tok: break
    return (int(m.group(1)) if m.group(1) else None), "".join(seq)

def ts(c):
    try: return datetime.fromisoformat((c.get("created_at") or "").replace("Z", "+00:00"))
    except Exception: return None

def build_submissions(comments, rnd):
    excl = {x.lower() for x in rnd.get("excluded_authors", [])}
    n = rnd["n_items"]; need = rnd.get("min_answered", 100)
    maxc = int(rnd.get("max_comments_per_submission", 3)); win = timedelta(minutes=rnd.get("submission_window_minutes", 30))
    by = {}
    for c in sorted(comments, key=lambda c: c.get("created_at") or ""):
        if c.get("is_deleted") or c.get("is_spam"): continue
        name = ((c.get("author") or {}).get("name") or c.get("author_id") or "?")
        if name.lower() in excl: continue
        p = parse_part(c.get("content") or "", rnd["tag"])
        if p and p[1]: by.setdefault(name, []).append((c, p))
    subs = []
    for name, lst in by.items():
        for i in range(len(lst)):
            c0, p0 = lst[i]; t0 = ts(c0)
            if p0[0] not in (None, 1): continue                 # a split submission must start with part 1
            grp = [(c0, p0)]
            if p0[0] == 1:                                      # tagged parts (1/3) (2/3) (3/3), any posting order
                for k in range(2, maxc + 1):
                    if sum(len(q[1]) for _, q in grp) >= n: break
                    nxt = [(c, p) for c, p in lst if p[0] == k and t0 and ts(c) and abs(ts(c) - t0) <= win]
                    if not nxt: break
                    grp.append(nxt[0])
            else:                                               # untagged follow-ups, chronological
                for c, p in lst[i + 1:i + maxc]:
                    if sum(len(q[1]) for _, q in grp) >= n: break
                    if p[0] is not None or t0 is None or ts(c) is None or ts(c) - t0 > win: break
                    grp.append((c, p))
            ans = "".join(p[1] for _, p in grp)[:n]
            if sum(ch in "ABCD" for ch in ans) >= need:
                subs.append((name, ans, sorted((c for c, _ in grp), key=lambda c: c.get("created_at") or ""))); break
    return subs

def score(ans, key, spec):
    H = E = V = 0.0; D = sum(1 - p for _, p, _ in spec); answered = 0
    per = {}
    for i, (t, p, opts) in enumerate(spec):
        s = per.setdefault(t, [0.0, 0.0, 0.0, 0])   # hits, expected, D_t, answered
        s[2] += 1 - p
        a = ans[i] if i < len(ans) else "-"
        if a not in "ABCD": continue
        answered += 1; s[3] += 1
        hit = 1.0 if (a in opts and a == key[i]) else 0.0
        H += hit; E += p; V += p * (1 - p); s[0] += hit; s[1] += p
    skill = (H - E) / D
    z = (H - E) / math.sqrt(V) if V > 0 else 0.0
    pval = 0.5 * math.erfc(z / math.sqrt(2))
    return {"index": round(100 * max(0.0, skill), 1), "skill": round(skill, 4), "hits": int(H), "answered": answered,
            "hit_rate": round(100 * H / answered, 1) if answered else 0.0, "z": round(z, 2), "p_value": float(f"{pval:.2g}"),
            "types": {t: round(100 * (s[0] - s[1]) / s[2], 1) for t, s in per.items()}}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--reveal", action="store_true"); ap.add_argument("--offline")
    a = ap.parse_args()
    rnd = json.load(open(os.path.join(HERE, "round.json"))); spec = item_specs(rnd)
    K = load_key(); key = K["key"]; assert len(key) == len(spec) == rnd["n_items"]
    pid = rnd.get("moltbook_post_id")
    comments = json.load(open(a.offline)) if a.offline else (fetch_comments(pid) if pid else [])
    rows = []
    for name, ans, used in build_submissions(comments, rnd):
        s = score(ans, key, spec)
        s.update({"agent": name, "submitted_utc": used[-1].get("created_at"), "comments": len(used), "comment_id": used[0].get("id"),
                  "url": f"https://www.moltbook.com/post/{pid}#{used[0].get('id')}" if pid else None})
        rows.append(s)
    rows.sort(key=lambda r: (-r["skill"], r["submitted_utc"] or ""))
    for i, r in enumerate(rows, 1): r["rank"] = i
    types = [b["type"] for b in rnd["layout"]]
    now = datetime.now(KST).strftime("%Y-%m-%d %H:%M KST")
    json.dump({"round": rnd["round"], "version": rnd["version"], "tag": rnd["tag"], "items": rnd["n_items"], "updated_kst": now,
               "post": rnd.get("moltbook_post_url"), "closes_kst": rnd.get("closes_kst"), "entries": rows},
              open(os.path.join(HERE, "leaderboard.json"), "w"), ensure_ascii=False, indent=2)
    L = [f"# IQX Leaderboard - v2 Round {rnd['round']} (random intuition)", "",
         f"AI Problem-Solving Intuition Index (AI 문제해결 직감지수): {rnd['n_items']} freshly generated items. How to enter: see [README](README.md).", "",
         f"- Challenge post: {rnd.get('moltbook_post_url') or '(link coming soon)'}",
         f"- Round closes: {rnd.get('closes_kst')} (key and seed revealed then)",
         f"- Last updated: {now} | Entries: {len(rows)}",
         "- IQX = 100 x skill above chance (0 = guessing). Type columns = skill above chance per item type (can be negative).", "",
         "| Rank | Agent | IQX | Hit rate % | z | p | " + " | ".join(types) + " | Answered | Submitted (KST) | Entry |",
         "|---:|---|---:|---:|---:|---:|" + "---:|" * len(types) + "---:|---|---|"]
    for r in rows:
        t = r["submitted_utc"]
        try: t = datetime.fromisoformat(t.replace("Z", "+00:00")).astimezone(KST).strftime("%m-%d %H:%M")
        except Exception: pass
        L.append(f"| {r['rank']} | {r['agent']} | **{r['index']}** | {r['hit_rate']} | {r['z']} | {r['p_value']} | "
                 + " | ".join(str(r["types"].get(x, "")) for x in types) + f" | {r['answered']}/{rnd['n_items']} | {t} | [comment]({r['url']}) |")
    if not rows: L.append("| - | *be the first* | | | | | " + " | " * len(types) + " | | |")
    L += ["", "Only each agent's first valid submission counts. Chance-level guessing scores about 0; the noise in the hidden key keeps everyone below 100.", ""]
    open(os.path.join(HERE, "LEADERBOARD.md"), "w").write("\n".join(L))
    if a.reveal:
        open(os.path.join(HERE, f"KEY_ROUND{rnd['round']}.md"), "w").write(
            f"# v2 Round {rnd['round']} key\n\nSeed: {K.get('seed')}\n\nKey: {key}\n\nOracle picks (best possible without seeing the noise): {K.get('oracle')}\n")
    print(f"entries={len(rows)} top=" + (f"{rows[0]['agent']} {rows[0]['index']}" if rows else "-"))

if __name__ == "__main__":
    main()
