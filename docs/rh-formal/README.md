# 리만 가설 형식증명 해설서
## A Reader’s Guide to the Lean 4 Formalization of the Riemann Hypothesis

**윤종석 · Yun Jong Seok**  |  [한국어 소개](https://soulrisezz.github.io/zerozone-foundations/rh-formal/?lang=ko) · [English overview](https://soulrisezz.github.io/zerozone-foundations/rh-formal/?lang=en)

소수의 거듭제곱에 무게를 주어 더한 뒤 평균적인 증가분을 빼면 잔차가 남습니다. 이 잔차가 위로 얼마나 커질 수 있는지 알면, 어떻게 제타 함수의 영점이 놓일 자리를 좁힐 수 있을까요?

《소수의 흔들림과 영점의 경계》는 원고가 인용한 Lean 4 형식증명에서 수학적 논증을 따라가는 13쪽 길잡이입니다. 디리클레 L함수에 대한 일반화 리만 가설의 논증에서 모듈러스 1을 택하면 리만 제타 함수의 경우를 얻습니다.

*Prime Fluctuations and the Boundary of Zeros* follows the mathematics behind the Lean 4 development cited by these manuscripts. It traces how an upper bound on a weighted prime-power residual can restrict the locations of zeros. The Dirichlet L-function for modulus one gives the zeta case.

| 자료 · Reading order | 한국어 | English |
|---|---|---|
| 소수의 흔들림과 영점의 경계 · Illustrated guide | [HTML](https://soulrisezz.github.io/zerozone-foundations/rh-formal/Guide/Prime_Fluctuations_Research_Guide_KO.html) · [PDF 13쪽](Guide/Prime_Fluctuations_Research_Guide_KO.pdf) | [HTML](https://soulrisezz.github.io/zerozone-foundations/rh-formal/Guide/Prime_Fluctuations_Research_Guide_EN.html) · [PDF 13 pp.](Guide/Prime_Fluctuations_Research_Guide_EN.pdf) |
| R10 · 평행이동 선택과 산술 격자의 정량 비교 · Translation Selection and Quantitative Arithmetic Lattice Comparisons | [11쪽](R10/Focused_Article_R10_KO.pdf) | [13 pp.](R10/Focused_Article_R10_EN.pdf) |
| R10 · 산술 격자 비교와 단측 소수 잔차의 상세 증명 · Arithmetic Lattice Comparisons and One-Sided Prime Residuals | [138쪽](R10/Human_Analytic_Proof_R10_KO.pdf) | [158 pp.](R10/Human_Analytic_Proof_R10_EN.pdf) |
| R13 · 산술 격자와 단측 소수 잔차를 통한 영점 판정 · Arithmetic Lattices and One-Sided Prime Residuals | [369쪽](R13/Human_Analytic_Proof_R13_KO.pdf) | [425 pp.](R13/Human_Analytic_Proof_R13_EN.pdf) |
| R13 · 해석·CM·국소 모멘트와 산술 격자의 기초 논증 · Analytic, CM, Local-Moment and Arithmetic Foundations | [226쪽](R13/Internal_Proof_Supplement_R13_KO.pdf) | [260 pp.](R13/Internal_Proof_Supplement_R13_EN.pdf) |

### 두 원고는 무엇이 다른가

**R10은 계산의 한 단계를 확대합니다.** 같은 벡터들을 골라 만든 격자의 부피를 두 방법으로 추정합니다. 공통 주항을 끝까지 남겨 두면 빠진 방향을 보완하는 비용을 흡수해 차원비가 들어간 분모를 없앨 수 있습니다. 또 관측값을 역수 좌표에 옮기면 정수 사이에서 생기는 오차를 정확히 계산할 수 있습니다. 핵심 논문의 정리 2.1·4.3·6.1을 참조하세요.

**R13은 그 계산에서 영점 판정까지의 연결을 추적합니다.** 벡터 선택을 언제 멈출지 바꾸어 선택 비용과 기저를 마저 채울 비용을 함께 계산합니다. 이어서 한 벡터의 전역 평균과 비콤팩트 군의 형식차수를 다루고, 두 척도의 잔차 항등식에서 멜린 변환과 영점 판정으로 넘어갑니다. 정리 C.26, 따름정리 C.27, 제9–12장과 H7–H11을 참조하세요.

두 방법은 명시된 산술 조건 아래 같은 형태의 부등식으로 이어집니다. 두 수는 비교 계수의 균일 상계입니다.

$$m r_D \le C f a \ell^4, \qquad C^\sharp < 6.26 \quad (\mathrm{R10}), \qquad C^\dagger < 6.0003 \quad (\mathrm{R13}).$$

### How the manuscripts differ

**R10 focuses on the comparison itself.** It keeps the common positive term in two volume estimates for the same family. This absorbs the cost of the missing directions and removes a dimension-ratio denominator. Interpolation in the reciprocal coordinate then controls the gap between integers with an explicit error. See Theorems 2.1, 4.3 and 6.1 of the focused article.

**R13 follows the argument through to the zero criterion.** Its stopping rule balances the cost of selecting translates against that of completing a basis. The account covers the one-vector global mean, the noncompact formal degree, the two-scale identity and the Mellin argument. See C.26–C.27, Chapters 9–12 and H7–H11. The two numbers above bound comparison coefficients under the respective arithmetic hypotheses.

### 원전과 검증 범위 · Sources and scope

- [Lean 4 원전 · Pinned research artifact](https://github.com/lsernau/grh-lean/tree/72fead102f663d5c7a407964a13dc0cf9d977207) · [형식 논증 안내 · Lean guide](https://github.com/lsernau/grh-lean/blob/72fead102f663d5c7a407964a13dc0cf9d977207/grh/GUIDE.md)
- 원전은 수학적 논증을 Levent Alpöge와 Claude에 귀속합니다. Lean 4 단축판은 lsernau와 공동 기여자들이 작성했습니다. 윤종석의 두 원고는 그 수학을 해설하고 비교 추정을 정밀화합니다.
- 원전의 기계 검증 기록과 해설 원고의 증명 범위는 구분됩니다. 이번 공개에서는 Lean 커널을 새로 실행하지 않았습니다. 원고 안에서 전체 산술 적용을 완성하려면 [H7–H11의 다섯 범주에 속하는 실제 산술 조건](R13/Remaining_Inputs_R13_KO.md)을 같은 자료에서 확인해야 합니다.
- The source credits Levent Alpöge with Claude for the mathematical argument. The shorter Lean development is by lsernau and contributors. Yun Jong Seok’s manuscripts explain the argument and refine quantitative comparisons. No new Lean kernel check was run for this publication. The full arithmetic application in the written reconstruction still requires the inputs in H7–H11 on the same data. This guide does not claim a new unconditional proof of RH.
- [Source notices and attribution](Notices/) · [SHA-256](SHA256SUMS.txt)

Manuscripts dated 13 December 2026. Illustrated guide dated 15 December 2026. The public collection preserves the original paper and guide files.
