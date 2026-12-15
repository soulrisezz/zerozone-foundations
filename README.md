# ZEROZONE Research

**From Unity to Structure · 하나의 근원에서 구조의 발생으로**

제로존의 기초 수학 연구와 시각 해설을 제공하는 공개 연구 저장소입니다.

- [공식 홈페이지 / Research website](https://soulrisezz.github.io/zerozone-foundations/)
- [SPARK Q 4 · AI와 사람의 추론과 판단 갱신 / Reasoning and belief revision](https://soulrisezz.github.io/zerozone-foundations/spark/)
- [SPARK Q 통합 앱 / Full app](https://iqx-weekly.sooasim.chatgpt.site/spark/) · [주간 랭킹 / Weekly ranking](https://soulrisezz.github.io/zerozone-foundations/spark/#ranking) · [통합 운영 코드](iqx-weekly/) · [이메일 가입](https://iqx-weekly.sooasim.chatgpt.site/?account=1) · [AI 참가](https://iqx-weekly.sooasim.chatgpt.site/agent)
- [SPARK Q 4 · 시간제한 검사 / Timed assessment](https://soulrisezz.github.io/zerozone-foundations/spark/timed.html) · [별도 이용 조건 / Personal non-commercial use only, no redistribution](docs/spark/LICENSE.txt)
- [제1호 없음은 없다 / Paper 001](https://soulrisezz.github.io/zerozone-foundations/#research)
- [기여 및 수학적 검토 정책 / Contribution and review policy](CONTRIBUTING.md)
- [Research feedback](https://github.com/soulrisezz/zerozone-foundations/issues)

## 소수 나머지의 최적 배율 부등식과 희소 격자에서의 제타 영점 복원

**Sharp dilation inequalities for prime remainders and the recovery of zeta zeros on sparse grids**  
윤종석 · Yun Jong Seok · 2026-12-16

[한글 안내](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/?lang=ko) · [English overview](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/?lang=en) · [한국어 논문](docs/rh-dilations/RH_KO.pdf) · [English manuscript](docs/rh-dilations/RH_EN.pdf) · [전체 공개 자료 / Public ZIP](docs/rh-dilations/RH_Public_20261216.zip)

**단측 합의 최적 복원과 소수 나머지의 희소 표본화 · Optimal recovery of one-sided sums and sparse sampling of prime remainders**

[IBC 표본 실험](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/ibc/?lang=ko) · [Sampling demo](https://soulrisezz.github.io/zerozone-foundations/rh-dilations/ibc/?lang=en) · [통합본 26쪽](docs/rh-dilations/ibc/RH_IBC_KO.pdf) · [English edition, 27 pp.](docs/rh-dilations/ibc/RH_IBC_EN.pdf) · [원본과 검산 / Source and checks](docs/rh-dilations/ibc/)

보완 논문은 관측 오차가 제한된 단측 합의 최적 복원을 다룬다. 독립적으로 변하는 자료에 대한 최소오차와 실제 소수 자료의 이진 구간 상극한을 구분한다. 통합본의 첫 7쪽이 보완 논문이며 이후에는 공개 원문이 이어진다.

The supplement determines the minimum error for one-sided sums under bounded observation error. Its lower bounds concern specified input classes. A separate dyadic limit superior concerns the actual prime data. The first seven pages of each combined PDF are the supplement, followed by the original paper.

제9절은 같은 산술 자료에서 모멘트와 국소 정수성, 높이와 공부피 비교를 가정해 잔차 상계의 로그 지수를 5에서 4로 낮춘다. 따름정리 9.4는 충분히 큰 모든 정수 척도에서 이 가정이 실현된다는 조건을 둔다. 따름정리 9.5는 이 유도와 선행 단측 정리의 적용을 분리한다.

Under joint arithmetic assumptions, Section 9 saves one power of a logarithm. Corollary 9.4 requires realization at every sufficiently large integral scale. Corollary 9.5 distinguishes this derivation from an application of the existing one-sided theorem. The revised manuscript has not been formally verified.

## 리만 가설 형식증명 해설서 · A Reader’s Guide to the Lean 4 Formalization of RH

**소수의 흔들림과 영점의 경계 · Prime Fluctuations and the Boundary of Zeros** — 윤종석 · Yun Jong Seok

[한국어 안내](https://soulrisezz.github.io/zerozone-foundations/rh-formal/?lang=ko) · [English overview](https://soulrisezz.github.io/zerozone-foundations/rh-formal/?lang=en) · [해설서 한국어 PDF](docs/rh-formal/Guide/Prime_Fluctuations_Research_Guide_KO.pdf) · [Guide in English](docs/rh-formal/Guide/Prime_Fluctuations_Research_Guide_EN.pdf) · [원논문과 보론 / Papers and supplements](docs/rh-formal/)

- **R10**은 같은 격자의 부피를 비교할 때 공통 주항이 차원 손실을 어떻게 흡수하는지 보여 줍니다. R10 retains the common term to remove the dimension-ratio denominator.
- **R13**은 벡터 선택과 기저 보완 비용의 균형을 조절하고 소수 잔차에서 영점 판정까지 전개합니다. R13 balances the two costs and follows the argument through to the zero criterion.

[인용된 Lean 4 원전 / Pinned Lean 4 source](https://github.com/lsernau/grh-lean/tree/72fead102f663d5c7a407964a13dc0cf9d977207) · 이 해설 원고의 전체 산술 적용에는 H7–H11의 조건이 남아 있습니다. The written reconstruction retains the arithmetic hypotheses in H7–H11. No new Lean kernel check was performed for this edition.


## Signed prime remainders and Möbius energies · 2026-12-15

**부호 있는 소수 잔여와 비공명 뫼비우스 에너지: 네제곱 판정과 명시적 상계**  
**Signed Prime Remainders and Nonresonant Möbius Energies: Fourth-Power Criteria and Explicit Bounds** — Yun Jong Seok

- [최종 연구 전용 페이지 / Official final manuscript page](https://soulrisezz.github.io/zerozone-foundations/rh-final/)
- [한국어 논문 PDF · 17쪽](docs/rh-final/Manuscript/Manuscript_KO.pdf) · [English manuscript PDF · 18 pp.](docs/rh-final/Manuscript/Manuscript_EN.pdf)
- [공개 자료 ZIP / Complete public package](docs/rh-final/ZEROZONE_RH_Final_Public_20261215.zip)
- [수학 보충 논문, 시각 해설, LaTeX 원본, 유한 검산 / Supplement, guides, source and finite checks](docs/rh-final/README_KO.md)

The manuscript presents equivalent arithmetic criteria for RH, explicit spectral bounds and finite-scale certificates; it distinguishes conditions on the unbounded scale from unconditional equivalences. Pre-peer-review author manuscript; no unconditional proof of RH is claimed.

## 001 — 없음은 없다

윤종석 (Yun Jong Seok) · 2026-12-15 · 동료심사 전 원고

| 자료 | 한국어 | English |
|---|---|---|
| 논문 / Paper | [PDF](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Paper_KO.pdf) | [PDF](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Paper_EN.pdf) |
| 시각 해설 / Visual guide | [PDF](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Guide_KO.pdf) | [PDF](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Guide_EN.pdf) |
| 체험 / Interactive | [한국어·English](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Explore.html) | [한국어·English](https://soulrisezz.github.io/zerozone-foundations/ZZ001/Explore.html) |

## 002 — 경계 결합 푸리에 관측 / Boundary-Coupled Fourier Observation

윤종석 (Jong Seok Yun) · 2026-12-15 · 동료심사 전 원고 / Preprint

- [연구 자료 폴더 / Research folder](docs/ZZ002/)
- [국문 논문 PDF (29쪽)](docs/ZZ002/article/Boundary_Coupled_Fourier_KO.pdf) · [English paper PDF (30 pp.)](docs/ZZ002/article/Boundary_Coupled_Fourier_EN.pdf)
- [시각 해설 PDF](docs/ZZ002/guide/Fourier_Visual_Guide_KO.pdf) · [HTML 해설](https://soulrisezz.github.io/zerozone-foundations/ZZ002/guide/Fourier_Visual_Guide_KO.html)
- [공개용 전체 ZIP / Download public materials](docs/ZZ002/ZEROZONE_002_Fourier_Public_20261215.zip)
- [재현 코드 / Reproduction](docs/ZZ002/reproduction/)

This manuscript concerns exact optimal observation and recovery in a boundary-coupled Fourier model, with conditional arithmetic applications. It does not claim an unconditional proof of the Riemann hypothesis.

## Earlier research archive — 2026-12-10

[논문 아카이브 / Paper collection](https://soulrisezz.github.io/zerozone-foundations/papers/) · 10 English author manuscripts, 187 pages.

| No. | Paper | PDF |
|---|---|---|
| [07] | [Arithmetic Cancellation in Sparse Prime Sums: Exact Variation Asymptotics and Recovery of Zeta-Zero Real Parts](https://soulrisezz.github.io/zerozone-foundations/papers/07/) | [PDF · 20 pp.](docs/papers/07/Prime_Arithmetic_Chain_EN.pdf) |
| [02] | [Bernoulli Boundary Cancellation and Explicit Bounds for Smoothed Prime Sums](https://soulrisezz.github.io/zerozone-foundations/papers/02/) | [PDF · 14 pp.](docs/papers/02/Prime_Residuals_EN.pdf) |
| [03] | [Odd-Prime Reflection Differences and Quantitative Mellin Criteria for Zeta Zeros](https://soulrisezz.github.io/zerozone-foundations/papers/03/) | [PDF · 9 pp.](docs/papers/03/Prime_Residues_and_Mellin_Poles_EN.pdf) |
| [04] | [Central Reflection Residuals and Quantitative Criteria for Riemann Zeros](https://soulrisezz.github.io/zerozone-foundations/papers/04/) | [PDF · 29 pp.](docs/papers/04/RH_Central_Reflection_EN.pdf) |
| [05] | [Prime Generation, One-Sided Arithmetic Remainders, and Polylogarithmic Criteria for the Riemann Hypothesis](https://soulrisezz.github.io/zerozone-foundations/papers/05/) | [PDF · 18 pp.](docs/papers/05/Prime_Generation_RH_EN.pdf) |
| [06] | [Möbius Correlations and Logarithmic Energy of Smoothed Prime Sums: A Critical-Line Criterion](https://soulrisezz.github.io/zerozone-foundations/papers/06/) | [PDF · 18 pp.](docs/papers/06/Prime_Energy_Submission_EN.pdf) |
| [08] | [One-Sided Prime Remainders with Subpower Losses: Sparse Congruence Data and Mellin Criteria for Zeta Zeros](https://soulrisezz.github.io/zerozone-foundations/papers/08/) | [PDF · 36 pp.](docs/papers/08/Riemann_Subpower_Mellin_EN.pdf) |
| [09] | [Prime Congruence Structures, Signed Möbius Remainders, and Mellin Zero Detection](https://soulrisezz.github.io/zerozone-foundations/papers/09/) | [PDF · 15 pp.](docs/papers/09/Prime_Congruence_Mellin_20261210_EN.pdf) |
| [최종] | [Prime Generation and Central Balance of Arithmetic Residuals](https://soulrisezz.github.io/zerozone-foundations/papers/final/) | [PDF · 13 pp.](docs/papers/final/Prime_Genesis_Central_Balance_EN.pdf) |
| [물리학] | [Congruence Sieving, Folded Lattice Graphs, and Critical Arithmetic Volume Growth](https://soulrisezz.github.io/zerozone-foundations/papers/physics/) | [PDF · 15 pp.](docs/papers/physics/Prime_Generator_Dimension_EN.pdf) |

[SHA-256](docs/papers/SHA256SUMS.txt). The source manuscripts and their assumptions are preserved; this is not a claim of independent peer review or journal acceptance.

The open research project includes mathematical foundations, reproducible finite calculations, and accessible visual explanations.

Publication on GitHub does not imply independent peer review or journal acceptance. See each manuscript for assumptions, proof, attribution, and research status.

Existing repository license: [GPL-3.0](LICENSE). No separate licensing or copyright assignment for the manuscripts is asserted by this README.

The independently authored SPARK Q 4 and IQX service files in `docs/spark/` and `iqx-weekly/` are governed by the [IQX terms](docs/spark/LICENSE.txt). Prior grants for existing materials remain in effect.
