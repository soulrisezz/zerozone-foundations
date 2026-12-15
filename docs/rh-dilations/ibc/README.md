# 단측 합의 최적 복원과 소수 나머지의 희소 표본화

**Optimal recovery of one-sided sums and sparse sampling of prime remainders**

윤종석 · Yun Jong Seok · 2026-12-16

[한국어 실험](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/ibc/?lang=ko) · [Interactive demo](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/ibc/?lang=en)

## 읽는 순서

- [한국어 통합본](RH_IBC_KO.pdf)의 첫 7쪽은 정보기반 복잡도 보완 논문이다. 이어지는 19쪽에는 [소수 나머지와 영점 복원 원문](../RH_KO.pdf)을 수록했다. 각 논문의 쪽수와 정리 번호는 별개이다.
- [보완 논문](IBC_KO.pdf)의 정리 2.1은 잡음이 있는 좌표 관측의 최소최대 오차를, 정리 3.1은 정확한 선형 관측의 효과를 다룬다. 정리 4.1은 여러 행에서 같은 소수 자료를 사용하고 열마다 부호가 일치할 때의 결과이다.
- 명제 5.1의 1/8은 특정 상자 모형에서 네제곱 표본 하나를 누락했을 때 나타나는 오차의 극한이다. 실제 소수 자료의 관측 수에 대한 하계로 쓸 수 없다.
- 정리 6.1은 실제 소수 자료에서 이진 구간의 상극한을 다룬다. 원문의 보조정리 2.1을 사용한다. 보완 논문 제7절의 긴 구간 극한은 원문 정리 1.2를 전제로 한다. 유한 표본에서 리만 가설의 참·거짓을 확정하거나 미해결 산술 상계를 가정 없이 얻는 절차는 제시하지 않는다.

## Reading order

- The [English edition](RH_IBC_EN.pdf) starts with a seven-page [IBC supplement](IBC_EN.pdf) and continues with the 20-page [original paper](../RH_EN.pdf). Each paper retains its numbering.
- Theorems 2.1, 3.1 and 4.1 treat noisy coordinates, exact linear functionals and data shared by several rows with sign-consistent columns. Proposition 5.1 obtains the limiting error 1/8 for one omitted fourth power on a specified box. Its lower bound concerns that input class.
- Theorem 6.1 uses Lemma 2.1 in the original paper to prove a dyadic limit superior for actual prime data. The separate power-window limit in Section 7 uses the original Theorem 1.2. No finite test for the Riemann hypothesis or unconditional resolution of the arithmetic hypotheses follows.
- These are author manuscripts. AI assistance is disclosed in each paper. No new formal verification is claimed.

## 검산 및 조판 · Reproduction

The ZIP contains the original PDFs and their editable sources in the parent directory. The files below are in the ibc directory. The bundled HTML uses local files for the experiment and paper links. Website navigation requires a connection.

Run these commands in the ibc directory. Python 3.9 or newer suffices for the checks. They use only the standard library, with no random seed. The published results were obtained with Python 3.12.16.

```sh
python3 verify_ibc.py > reproduced.json
diff checks.json reproduced.json
```

The script enumerates 32 sets of queried coordinates and 17,696 integer reply tuples. It also checks two finite adaptive decision trees, a signed tail sum on finite grids, 960 input and reply pairs with shared columns, and rational prime intervals using all primes through 4096. These finite checks illustrate the proofs. They do not verify statements about every real input or infinitely many primes.

For typesetting, use XeLaTeX with amsart, fontspec, mathtools, booktabs, geometry, hyperref, Noto Serif CJK KR and DejaVu Serif. The local build used TeX Live 2025 and PyMuPDF 1.26.6. After installing PyMuPDF for the optional PDF assembly, run the following from the same directory.

```sh
xelatex -halt-on-error IBC_KO.tex
xelatex -halt-on-error IBC_KO.tex
xelatex -halt-on-error IBC_EN.tex
xelatex -halt-on-error IBC_EN.tex
python3 assemble.py ..
```

The assembly checks page renderings and internal and external link destinations against the source PDFs. Font and engine versions can affect fresh builds. Check the downloaded ZIP contents with `sha256sum -c SHA256SUMS.txt` from its extracted top directory before recompiling. The online checksum file covers the published website files, including the ZIP.
