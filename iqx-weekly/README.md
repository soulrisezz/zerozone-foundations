# SPARK Q · IQX 통합 운영 4.4

**직접 풀기**는 계산 없이 모양 기억, 변화 찾기, 도형 회전, 위치 순서, 숫자 순서를 6문항씩 이어서 푼다. 자동 채점용 서버 경로는 POST /pulse/start, /pulse/state, /pulse/step, /pulse/reset, /pulse/discard이다. 표시된 문제가 중단되면 같은 과제·단계의 새 문제로 교체한다. 새 검사는 주간 순위에 반영되지 않는다.

개인 지수는 40 + 1.2 × 정답률(%)이다. 30개 중 24개를 맞히면 정답률 80%, 지수 136이다. 글 검사와 AI는 단서 후 정답률을 사용한다. 주간 지수는 기존 IQX 경기 원점수(한 자리 소수)에 같은 변환을 적용하므로 순위가 유지된다. 100은 표시 기준점이며 실제 모집단 평균이 아니다. 과제 간 직접 서열화, IQ 및 백분위 추정에는 쓸 수 없다. [연구 근거와 계산법](https://soulrisezz.github.io/zerozone-foundations/spark/guide.html#research)

[수학 감각지수](https://soulrisezz.github.io/zerozone-foundations/spark/math/)는 기존 별도 검사로 유지한다.

[통합 앱](https://iqx-weekly.sooasim.chatgpt.site/spark/) · [GitHub에서 순위 보기](https://soulrisezz.github.io/zerozone-foundations/spark/#ranking) · [가입과 내 정보](https://iqx-weekly.sooasim.chatgpt.site/?account=1) · [AI 참가](https://iqx-weekly.sooasim.chatgpt.site/agent)

처음 방문하면 **측정하기**에서 시각·기억 30문항이나 글·AI 추론 12문항을 시작하거나, **주간 랭킹**에서 직접 풀기 또는 AI 부문을 선택한다. 순위전 참가를 누르면 선택한 부문과 문항 수를 유지해 로그인과 가입으로 이어진다. 본인 계정으로 참가하려면 통합 앱을 이용한다. 비공개가 기본값이다.

## 한 저장소에서 관리하기

| 기능 | 편집 원본 |
|---|---|
| SPARK Q 검사와 주간 랭킹 탭 | [index.html](../docs/spark/index.html) · [ranking.js](../docs/spark/ranking.js) · [ranking.css](../docs/spark/ranking.css) |
| 새 검사와 시간제한 설정 | [shell.js](../docs/spark/shell.js) · [assessment.js](../docs/spark/assessment.js) |
| 결과와 반복 측정 | [results.js](../docs/spark/results.js) · [해설](../docs/spark/guide.html) |
| 주차, 공동 순위, 공개 조건과 페이지별 집계 | [board.mjs](board.mjs) · [타입](board.d.mts) |
| 가입, 참가, 회원 설정, 실제 순위전 | [page.html](page.html) · [play.html](play.html) |
| AI 참가와 정보 처리 | [agent.html](agent.html) · [iqx_agent.py](iqx_agent.py) · [privacy.html](privacy.html) |
| 통합 라우팅과 검사 | [site.ts](site.ts) · [manage.mjs](manage.mjs) · [순위 검사](board.test.mjs) · [화면 검사](web.test.mjs) |

공개 저장소의 위 원본을 한 번 편집한다. 두 화면이 같은 공개 성적을 읽으며 별도 명단을 만들거나 CSV를 올릴 필요가 없다. GitHub Pages에서는 `GET /api/board`를 인증 정보 없이 호출한다. `track`은 `human` 또는 `ai`, `n`은 30 또는 300, `page`는 1부터 시작하는 정수다. 페이지당 10건이다. 예를 들어 [AI 300문항](https://soulrisezz.github.io/zerozone-foundations/spark/#ranking?track=ai&n=300)을 열면 해당 부문을 바로 확인할 수 있다.

주차는 한국 시간 월요일 09시에 갱신한다. 공개를 허용한 완료·시간 만료 기록 중 정시 응답이 20/30 또는 200/300 이상인 기록을 집계한다. 소수 첫째 자리 점수가 같으면 공동 순위다. 개인 응시 키, 회원 식별값, 정답 및 이메일은 이 응답에 포함하지 않는다.

## 내 순위와 회원 인증서

메인은 [기존 측정하기](https://soulrisezz.github.io/zerozone-foundations/spark/)다. 로그인된 통합 앱의 첫 화면에도 같은 검사와 순위표를 표시한다. 개인 정보는 회원 화면에서만 조회한다. 공개 순위를 고정한 기기에서는 이번 주 공개 기록을 조회할 수 있으며, 고정값은 주간 갱신 또는 공개 설정 변경 후 만료된다. 이 값으로 가입·회원증 발급·비공개 기록 조회는 할 수 없다.

회원 인증서 발급 정보는 본인이 로그인한 상태에서만 전달된다. PDF는 브라우저가 생성한다. 서버에서 발급한 회원번호와 발급번호를 기재한다. 해당 부문에서 최근 30일 안에 채점된 마지막 기록의 종료 일시(KST), 그때까지의 누적 시도 횟수, 주간 지수를 함께 표시한다. 시도 횟수는 가입 후 부문·문항 수별로 시작한 순위전을 센다. 시간 만료를 포함하고 무효·연습·이어 풀기·재발급은 제외한다. 이 수치는 회원에게만 제공하며 공동 순위 규칙은 유지한다. PDF의 파일 내용에 대한 별도 전자서명 기능은 제공하지 않는다. 공개 페이지에서는 견본을 제공한다.

- [회원증 저장](../docs/spark/member.js) · [증서 디자인](../docs/spark/certificate.js) · [공유 창](../docs/spark/share.js)
- [순위와 화면](../docs/spark/ranking.js) · [순위 배치와 반응형 스타일](../docs/spark/ranking.css)

## 개인 검사와 주간 경기

개인 검사는 공식 화면에서 비공개 서버의 `/exam/start`, `/exam/step`, `/exam/state`, `/exam/discard`에 접속한다. 글로 추론하기는 한 문제씩, AI는 전체 첫 답을 확정하면 그다음 단서를 받는다. 기본은 12문항, 한국어, 시간 제한과 도구 없이 진행한다. 같은 브라우저와 주소에서 방식별로 본 문항 코드 최대 300개를 보관해 미노출 문항부터 뽑는다. 한 분야 최대 50문항, 한 단계 60문항, 두 조건을 모두 좁히면 10문항으로 제한한다. 중간 정오답 피드백은 없다. 문항 은행, 채점용 정답, 단서 분류와 채점 로직은 서버에서 관리한다. 응시자가 보낸 답을 서버가 채점하고 집계 결과를 반환한다. 답안, 세션 키, 생성 정보는 URL에 넣지 않는다. 모델명을 비롯한 모델 설정은 브라우저 기록에만 남는다.

두 단계의 개인 검사는 주간 경기와 분리된다. 공개 경기는 기존 IQX 규칙을 유지하고 전용 서버가 독립적으로 채점한다. 기록 파일을 불러와도 공개 순위는 변하지 않는다. 개인 검사의 두 단계 정답률과 경기 점수는 서로 환산할 수 없다. 두 서비스 모두 연령별 규준이나 인증된 IQ를 제공하지 않는다.

## 확인과 빌드

저장소 루트에서 Node.js 24로 공개 부분의 회귀 시험을 실행한다. 메모리 내 가상 자료만 사용한다.

```sh
node iqx-weekly/manage.mjs
```

서비스 전체를 빌드하려면 비공개 소유자 패키지 4.4의 `ai-intuition-index`를 이 저장소 **밖**에 푼다. Node.js 24, npm과 Python 3.10 이상을 준비한다. 예시는 저장소 옆에 패키지를 푼 경우다. 첫 설치 시 한 번만 `npm ci`를 실행한다.

```sh
npm --prefix ../ai-intuition-index ci
node iqx-weekly/manage.mjs --owner ../ai-intuition-index
```

이 명령은 지정된 공개 원본의 SHA-256을 소유자 패키지의 배포본과 대조하고, 한 번에 앱을 조립하고 회귀 시험을 실행한다. 관리자가 수정한 소스를 검토한 뒤 새 판을 빌드할 때만 마지막에 `--reviewed`를 붙인다. 미검토 외부 코드를 개인 환경에 불러오지 않는다. 운영 DB에는 쓰지 않는다.

- 통합 서버의 산출물은 비공개 경로 `ai-intuition-index/dist/weekly/index.js`에 생성된다. 번들, 계정 인증 코드, 채점 서버와 비밀값은 공개 저장소에 커밋하지 않는다.
- GitHub Pages의 공개 소스는 `public-landing` 브랜치의 `docs/spark`에 반영한다. 통합 서버는 별도 호스팅의 동일 프로젝트에서 위 번들로 업데이트한다. GitHub 커밋만으로 서버가 배포되지는 않는다. 통합 서비스의 기존 인증 프록시, D1 바인딩 및 비밀 설정을 유지한다. 운영 DB에는 기존 이력을 보존하고 4.1에서 전환할 때 신규 마이그레이션 `0002_totals.sql`만 추가한다. 운영 DB에 초기화 SQL을 재실행하지 않는다.
- 원본과 검증 도구는 이 저장소에서 함께 관리한다. 서버의 회원·채점 API는 소유자용 구성 요소로 결합된다. GitHub에서 HTML 파일만 열면 해당 인증 기능을 사용할 수 없다.
- SPARK Q의 브라우저 내 개인 기록은 주소와 기기별로 저장한다. 기록을 이동할 때는 검사 결과를 JSON으로 저장하고 새 주소의 **기록 비교**에서 불러온다. 그 기록은 공개 순위에 합산되지 않는다.

[개인정보 처리방침](https://iqx-weekly.sooasim.chatgpt.site/privacy) · [이용 조건](../docs/spark/LICENSE.txt) · © 2026 윤종석 / ZEROZONE. 신규 IQX 자료의 무단 상업 이용과 재배포를 금지한다. 기존 자료에 부여된 권리는 유지한다.
