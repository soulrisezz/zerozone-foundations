# ZEROZONE — Final Riemann-hypothesis research manuscript

윤종석 (Yun Jong Seok) · 2026-12-15

**부호 있는 소수 잔여와 비공명 뫼비우스 에너지: 네제곱 판정과 명시적 상계**  
**Signed Prime Remainders and Nonresonant Möbius Energies: Fourth-Power Criteria and Explicit Bounds**

[공식 연구 페이지 / Official research page](https://soulrisezz.github.io/zerozone-foundations/rh-final/)

## 자료 / Files

| 자료 / Material | 한국어 | English |
|---|---|---|
| 주논문 / Manuscript | [PDF · 17쪽](Manuscript/Manuscript_KO.pdf) · [TeX](Manuscript/Manuscript_KO.tex) | [PDF · 18 pp.](Manuscript/Manuscript_EN.pdf) · [TeX](Manuscript/Manuscript_EN.tex) |
| 수학 보충 논문 / Supplement | [PDF · 4쪽](Technical_Supplement/Technical_Supplement_KO.pdf) · [TeX](Technical_Supplement/Technical_Supplement_KO.tex) | [PDF · 4 pp.](Technical_Supplement/Technical_Supplement_EN.pdf) · [TeX](Technical_Supplement/Technical_Supplement_EN.tex) |
| 시각 해설 / Visual guide | [PDF · 7쪽](Guide/Visual_Guide_KO.pdf) · [HTML](Guide/Visual_Guide_KO.html) | [PDF · 7 pp.](Guide/Visual_Guide_EN.pdf) · [HTML](Guide/Visual_Guide_EN.html) |
| 연구 개념 해설 / Concept guide | [PDF · 11쪽](Guide/Prime_Remainders_Concept_Guide_KO.pdf) · [HTML](Guide/Prime_Remainders_Concept_Guide_KO.html) · [MD](Guide/Prime_Remainders_Concept_Guide_KO.md) | [PDF · 11 pp.](Guide/Prime_Remainders_Concept_Guide_EN.pdf) · [HTML](Guide/Prime_Remainders_Concept_Guide_EN.html) · [MD](Guide/Prime_Remainders_Concept_Guide_EN.md) |

오프라인에서는 START_HERE.html을 열어 자료를 탐색할 수 있습니다.  
Open START_HERE.html offline to navigate the files.

## 연구 범위 / Scope

정리 1.1은 RH와 동치인 단측 산술 판정을 제시합니다. 실제 뫼비우스 가중치의 보정 주항, 최적 스펙트럼 경계 및 정확한 이진 에너지 성장 지수는 본문의 정리와 가정에 따라 기술됩니다. 유한 부호 및 에너지 인증은 출판된 유한 높이 영점 인증과 명시된 추정에 의존하며, 무한 척도 상계는 RH 아래의 결과와 구분됩니다. 모든 척도에 대한 충분조건 자체의 무조건 성립이나 보충 논문의 조건부 입력을 새로 증명했다는 주장은 없습니다. 동료심사 전 저자 원고입니다.

Theorem 1.1 gives arithmetic criteria equivalent to RH. The main paper presents the correction term for actual Möbius weights, sharp spectral bounds, and the dyadic energy growth exponent under the stated theorem hypotheses. Finite certificates use published finite-height zero verification and stated estimates; unbounded-scale bounds under RH are distinguished. This author manuscript does not assert a new unconditional proof of the sufficient condition at every scale or of the conditional inputs in the supplement. No journal peer review or acceptance is claimed.

## 재현 / Reproduction

Python 3 표준 라이브러리로 Verification/Computations의 다섯 verify_*.py를 각각 실행합니다. 제공된 JSON은 원고에 동반된 유한 검산 결과입니다. 별도 작업 디렉터리에서 실행하십시오. 유한 계산은 일반 정리의 독립 검증이나 모든 영점의 인증을 뜻하지 않습니다.

Run the five verify_*.py scripts in Verification/Computations with Python 3 (standard library), in a separate working directory. Supplied JSON files are the author's finite-computation results; finite checks are not an independent proof of all theorems or all zeros.

각 TeX 원고는 독립적인 amsart 문서입니다. XeLaTeX(AMS math, mathtools, booktabs, geometry, hyperref, fontspec), Latin Modern 및 Noto CJK 글꼴 환경에서 두 번 이상 빌드합니다.  
Each TeX file is a standalone amsart manuscript. Build at least twice with XeLaTeX and the packages and fonts listed above.

SHA256SUMS.txt: 공개 학술 파일 및 동반 자료의 무결성 목록 / Integrity manifest of public research files.
