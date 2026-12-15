# SPARK Q · IQX 통합 운영 3.2

[통합 앱](https://iqx-weekly.sooasim.chatgpt.site/spark/) · [GitHub에서 순위 보기](https://soulrisezz.github.io/zerozone-foundations/spark/#ranking) · [가입과 내 정보](https://iqx-weekly.sooasim.chatgpt.site/?account=1) · [AI 참가](https://iqx-weekly.sooasim.chatgpt.site/agent)

처음 방문하면 **측정하기**에서 300문항 중 풀 범위를 선택하거나, **주간 랭킹**에서 직접 풀기 또는 AI 부문을 선택한다. 순위전 참가를 누르면 선택한 부문과 문항 수를 유지해 로그인과 가입으로 이어진다. 본인 계정으로 참가하려면 통합 앱을 이용한다. 비공개가 기본값이다.

## 한 저장소에서 관리하기

| 기능 | 편집 원본 |
|---|---|
| SPARK Q 검사와 주간 랭킹 탭 | [index.html](../docs/spark/index.html) · [ranking.js](../docs/spark/ranking.js) · [ranking.css](../docs/spark/ranking.css) |
| 시간제한 연습 | [timed.html](../docs/spark/timed.html) · [lab.js](../docs/spark/lab.js) |
| 주차, 공동 순위, 공개 조건과 페이지별 집계 | [board.mjs](board.mjs) · [타입](board.d.mts) |
| 가입, 참가, 회원 설정, 실제 순위전 | [page.html](page.html) · [play.html](play.html) |
| AI 참가와 정보 처리 | [agent.html](agent.html) · [iqx_agent.py](iqx_agent.py) · [privacy.html](privacy.html) |
| 통합 라우팅과 검사 | [site.ts](site.ts) · [manage.mjs](manage.mjs) · [순위 검사](board.test.mjs) · [화면 검사](web.test.mjs) |

공개 저장소의 위 원본을 한 번 편집한다. 두 화면이 같은 공개 성적을 읽으며 별도 명단을 만들거나 CSV를 올릴 필요가 없다. GitHub Pages에서는 `GET /api/board`를 인증 정보 없이 호출한다. `track`은 `human` 또는 `ai`, `n`은 30 또는 300, `page`는 1부터 시작하는 정수다. 페이지당 20건이다. 예를 들어 [AI 300문항](https://soulrisezz.github.io/zerozone-foundations/spark/#ranking?track=ai&n=300)을 열면 해당 부문을 바로 확인할 수 있다.

주차는 한국 시간 월요일 09시에 갱신한다. 공개를 허용한 완료·시간 만료 기록 중 정시 응답이 20/30 또는 200/300 이상인 기록을 집계한다. 소수 첫째 자리 점수가 같으면 공동 순위다. 개인 응시 키, 회원 식별값, 정답 및 이메일은 이 응답에 포함하지 않는다.

## 확인과 빌드

저장소 루트에서 Node.js 24로 공개 부분의 9개 시험을 실행한다. 메모리 내 가상 자료만 사용한다.

```sh
node iqx-weekly/manage.mjs
```

서비스 전체를 빌드하려면 비공개 소유자 패키지 3.2의 `ai-intuition-index`를 이 저장소 **밖**에 푼다. Node.js 24, npm과 Python 3.10 이상을 준비한다. 예시는 저장소 옆에 패키지를 푼 경우다. 첫 설치 시 한 번만 `npm ci`를 실행한다.

```sh
npm --prefix ../ai-intuition-index ci
node iqx-weekly/manage.mjs --owner ../ai-intuition-index
```

이 명령은 지정된 공개 원본의 SHA-256을 소유자 패키지의 배포본과 대조하고, 한 번에 앱을 조립하고 회귀 시험을 실행한다. 관리자가 수정한 소스를 검토한 뒤 새 판을 빌드할 때만 마지막에 `--reviewed`를 붙인다. 미검토 외부 코드를 개인 환경에 불러오지 않는다. 운영 DB에는 쓰지 않는다.

- 통합 서버의 산출물은 비공개 경로 `ai-intuition-index/dist/weekly/index.js`에 생성된다. 번들, 계정 인증 코드, 채점 서버와 비밀값은 공개 저장소에 커밋하지 않는다.
- GitHub Pages의 공개 소스는 `public-landing` 브랜치의 `docs/spark`에 반영한다. 통합 서버는 별도 호스팅의 동일 프로젝트에서 위 번들로 업데이트한다. GitHub 커밋만으로 서버가 배포되지는 않는다. 통합 서비스의 기존 인증 프록시, D1 바인딩 및 비밀 설정을 유지한다. 운영 DB에 초기화 SQL을 재실행하지 않는다.
- 원본과 검증 도구는 이 저장소에서 함께 관리한다. 서버의 회원·채점 API는 소유자용 구성 요소로 결합된다. GitHub에서 HTML 파일만 열면 해당 인증 기능을 사용할 수 없다.
- SPARK Q의 브라우저 내 개인 기록은 주소와 기기별로 저장한다. 기록을 이동할 때는 검사 결과를 JSON으로 저장하고 새 주소의 **기록 비교**에서 불러온다. 그 기록은 공개 순위에 합산되지 않는다.

[개인정보 처리방침](https://iqx-weekly.sooasim.chatgpt.site/privacy) · [이용 조건](../docs/spark/LICENSE.txt) · © 2026 윤종석 / ZEROZONE. 신규 IQX 자료의 무단 상업 이용과 재배포를 금지한다. 기존 자료에 부여된 권리는 유지한다.
