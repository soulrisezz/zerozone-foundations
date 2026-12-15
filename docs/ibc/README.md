# ZEROZONE · Information-based complexity

[한국어](https://soulrisezz.github.io/zerozone-foundations/ibc/) · [English](https://soulrisezz.github.io/zerozone-foundations/ibc/?lang=en)

2026-12-16 · 윤종석 · Yun Jong Seok

논문 17편과 보론 2편을 수록했다. 영문 19개 파일과 국문 9개 파일에 원문 1,940쪽과 새 분석 62쪽이 들어 있다. 각 PDF 앞의 IBC 쪽은 별도 번호를 사용한다. 원문 인용과 수식 번호는 원래 번호를 따른다. 원본 PDF는 기존 공개 위치에 두었다.

The 28 PDFs combine a new article on information costs with the corresponding manuscript. Open the PDF bookmarks to navigate the two parts. Each new analysis specifies the admissible data. In particular a lower bound on freely varying coefficients is a worst-case result for that family. It does not establish a lower bound on the arithmetic work for a single known sequence. The assumptions on the arithmetic input, including H7–H11 where applicable, still apply.

## Reproduction

* `catalog.json` maps every extended PDF to its source manuscript, SHA-256 digest, added pages, and editable TeX for the new part.
* To typeset the new parts, place the contents of the source archive in `docs/ibc/` in a checkout of the repository. Use XeLaTeX twice or Tectonic on each `src/*.tex`. The build uses Tectonic 0.17.0, URW P052 and Nimbus Sans, with TeX Gyre Pagella and Heros as fallbacks. Korean editions also use xeCJK and Noto Serif CJK KR and Noto Sans CJK KR.
* Run `python combine.py` from a working copy after building all new PDFs. The script checks the original PDF digests before inserting the new parts and recreates the files under `editions/`. Use PyMuPDF 1.26.6 and Python 3.12. PDF producer settings, font versions and creation metadata can affect rebuilt hashes.
* Run each script in `checks/` with Python 3.12. The Fourier tests use NumPy 2.3.5 and SciPy 1.17.0. The other scripts use the standard library. Selected exact and numerical tests appear in `audit.txt`. They test examples, not the complete proofs.
* In a checkout run `sha256sum -c SHA256SUMS.txt` from this directory. The editions ZIP is assembled locally by the website from the 28 verified PDFs and the catalog. Original manuscripts are accessible by their existing URLs.

## Editorial status

These are research preprints. Generative AI was used for the mathematical drafting, translation, typesetting and checks of the additions. No journal review or new Lean verification is represented. The editable sources cover the new material. Original manuscripts and their existing notices retain their previous status.
