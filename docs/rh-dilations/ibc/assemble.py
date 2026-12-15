"""Merge two independently numbered XeLaTeX papers, resolving local links.

Run in the folder containing IBC_{KO,EN}.pdf. Pass the original RH PDF
directory as the first argument. Requires PyMuPDF 1.26.6.
"""
from pathlib import Path
import sys
import fitz


def internal(source, dest, offset):
    page = int(dest["page"])
    if not 0 <= page < len(source):
        raise ValueError("Unresolved destination")
    point = fitz.Point(dest["to"])
    if dest["kind"] == fitz.LINK_NAMED:
        point = point * source[page].transformation_matrix
    return dict(kind=fitz.LINK_GOTO, page=page+offset, to=point, zoom=0)


def build(lang, original_dir):
    names = (["I. 정보기반 복잡도와 최적 복원", "II. 소수 나머지와 제타 영점 원문"]
             if lang == "KO" else
             ["I. Information complexity and optimal recovery",
              "II. Prime remainders and zeta zeros (original)"])
    sources = [fitz.open(f"IBC_{lang}.pdf"), fitz.open(original_dir/f"RH_{lang}.pdf")]
    merged = fitz.open()
    toc, labels, checks = [], [], []
    for label, source in zip(names, sources):
        offset = len(merged)
        labels.append(dict(startpage=offset, prefix="IBC-" if not offset else "RH-",
                           style="D", firstpagenum=1))
        merged.insert_pdf(source, links=False)
        toc.append([1, label, offset + 1])
        for depth, title, p, d in source.get_toc(False):
            toc.append([depth + 1, title, p + offset, internal(source, d, offset)])
        for src in source:
            dst = merged[src.number + offset]
            links = []
            for entry in src.get_links():
                if entry["kind"] == fitz.LINK_URI:
                    out = dict(kind=fitz.LINK_URI, uri=entry["uri"])
                else:
                    out = internal(source, entry, offset)
                out["from"] = entry["from"]
                dst.insert_link(out)
                links.append(out)
            checks.append((src, links))
    merged.set_toc(toc, collapse=1)
    merged.set_page_labels(labels)
    merged.set_metadata(dict(title=sources[0].metadata["title"] + " | " +
                                   sources[1].metadata["title"],
                             author=sources[0].metadata["author"]))
    path = Path(f"RH_IBC_{lang}.pdf")
    merged.save(path, garbage=4, deflate=True, no_new_id=True)
    merged.close()
    result = fitz.open(path)
    if len(result) != len(checks) or len(result.get_toc()) != len(toc):
        raise ValueError("Page or bookmark count mismatch")
    for idx, (src, links) in enumerate(checks):
        dst = result[idx]
        if src.get_pixmap().samples != dst.get_pixmap().samples:
            raise ValueError(f"Page rendering mismatch on {idx+1}")
        actual = dst.get_links()
        if len(links) != len(actual):
            raise ValueError("Link count mismatch")
        for x, y in zip(links, actual):
            if (x.get("uri"), x.get("page")) != (y.get("uri"), y.get("page")):
                raise ValueError("Destination mismatch")
            if "to" in x and abs(x["to"] - y["to"]) > .15:
                raise ValueError("Position mismatch")
    print(path, len(result), "pages,", sum(len(h) for _, h in checks), "links,", len(toc), "bookmarks")


if __name__ == "__main__":
    for code in ["KO", "EN"]:
        build(code, Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".."))
