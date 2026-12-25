# 나비 오피스

나비 오피스 공개 현황판입니다. **꼭지별(4 tracks)** 로 지금 하고 있는 일을 한눈에 보고, 시장 요약과 전체 작업 목록을 필요할 때만 펼쳐 보는 정적 웹페이지예요.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 마크업 (헤더 · 탭 3개 · 요약/시장·아카이브/전체 작업 패널) |
| `styles.css` | 디자인·반응형 스타일 (모바일 우선, 680px 이상 2열 꼭지 그리드) |
| `app.js` | `status.json` 로딩, D-Day 계산, 내 결정 · 꼭지별 현황 · 시장 요약 · 아카이브 · 전체 작업 렌더 |
| `status.json` | 현황 데이터 (아래 스키마) |
| `room/` | (종료) 웹 회의실 정적 페이지 — 기록 보존용 |
| `assets/office-map.jpg` | (미사용) 이전 3D 오피스 맵 일러스트 |

## 화면

- **헤더** — `나비 오피스`, `출국 D-XX`(`status.dday.date`를 KST 기준으로 계산), `동기화 MM/DD HH:MM`(`status.updatedAt`).
- **탭** — `요약`(기본) · `시장·아카이브` · `전체 작업`. 주소 해시(`#summary`·`#market`·`#tasks`)로 바로 열 수 있어요.
- **요약**
  - **내 결정** — `decisions[]`를 카드 한 줄씩(title + detail + 태그). `due`가 있으면 `12/31 마감 · D-6`처럼 강조 표시합니다.
  - **꼭지별 현황** — `tracks[]` 4개를 2×2 그리드(모바일 1열)로. 이모지 + 제목 + 상태 배지 + 한 줄 현재 상태 + 다음 할 일.
  - **오늘의 시장 요약** — 기본 접힘 `<details>`. 접힌 줄에 날짜·휴장/개장 배지·핵심 지표 칩(3Y·10Y·30Y·USD/KRW)만 보이고, 펼치면 전체 지표표·유의사항·3줄 코멘트·`시장·아카이브` 이동 버튼이 나옵니다.
- **시장·아카이브** — 오늘의 `marketBrief` 전체 + `marketArchive[]`(14일치) 목록. 항목을 누르면 그날 지표표와 코멘트가 펼쳐집니다.
- **전체 작업** — `tasks[]`를 `전체`/`진행`/`대기`/`완료` 필터와 개수로 보고, 상태별(진행 → 대기 → 완료)로 묶어 표시합니다.
- **D-Day** — 숫자는 저장하지 않고 브라우저에서 `dday.date`(기본 2027-01-18)로 계산해 `D-48` / `D-DAY` / `D+n`으로 표시합니다.

## status.json 스키마

공개 저장소이므로 실명·연락처·주소·계좌·금액·거래 상대·비공개 링크는 넣지 않습니다. 시장 수치는 공개 시장 데이터만 사용합니다.

### 화면에 쓰는 블록

| 키 | 형 | 설명 |
| --- | --- | --- |
| `updatedAt` | ISO8601(+09:00) | 마지막 갱신 시각. 헤더 `동기화` 표시 |
| `dday` | object | `{ label, date:"YYYY-MM-DD", route }` — 헤더 D-Day 배지와 `useDday` 꼭지 배지 |
| `decisions` | array | `{ id, title, detail, due:"YYYY-MM-DD"\|null, tag }` — `내 결정` 카드. `due`가 있으면 `M/D 마감 · D-n` 강조 |
| `tracks` | array | `꼭지별 현황` 4개. 아래 표 참고 |
| `marketBrief` | object \| null | `{ date, session, asOf, generatedAt, status, warnings[], source, rows[]{ label, value, chg, dir:"up"\|"down"\|"flat" }, summary[], disclaimer? }` — 요약 탭 접힘 카드와 시장 탭 첫 카드 |
| `marketArchive` | array | 위와 같은 형식의 일자별 브리핑(최신이 앞, 14건 유지). 항목 클릭 시 펼침 |
| `tasks` | array | `{ text, state:"done"\|"live"\|"wait", label }` — `전체 작업` 탭의 단일 출처 |
| `stats` | object | `{ completed, running, waiting, note }` — `tasks`가 비었을 때만 참고 |

### `tracks[]` (꼭지별 현황)

| 키 | 형 | 설명 |
| --- | --- | --- |
| `id` | string | `london` · `housing` · `yearend` · `routines` |
| `emoji` | string | 제목 앞 이모지 |
| `title` | string | 꼭지 제목 |
| `state` | string | 한 줄 현재 상태 |
| `next` | string[] | 다음 할 일 목록(없으면 생략) |
| `badgeTone` | string | `accent`(주황) · `slate`(회색) · `warn`(빨강) · `ok`(초록) |
| `useDday` | boolean | `true`면 `dday.date` 기준 `D-n`을 배지로 계산 |
| `due` | "YYYY-MM-DD" | 있으면 `M/D 마감 · D-n`을 배지로 계산 |
| `badge` | string | 위 두 값이 없을 때 표시할 짧은 배지 |

`tracks`가 없거나 비어 있으면 페이지는 `parts[].checklist`·`tasks`·`dday`에서 4개 꼭지를 간단히 만들어 보여 줍니다(fallback).

### 남아 있는 기존 블록 (현재 화면 미사용)

`schema`, `timezone`, `site`, `overall`, `team`, `dailyOutputs`, `activeTasks`, `todayDeadline`, `timeline`, `pins`, `parts`, `spaces`, `meeting`, `feed`, `notice`. 다른 스크립트·기록이 참조하므로 지우지 말고 그대로 유지합니다.

### 갱신 규칙

1. 내용을 고치면 `status.json`만 수정하면 바로 반영됩니다(별도 빌드 없음). `app.js`·`styles.css`·`index.html`을 바꿀 때는 `?v=` 값을 함께 올려 캐시를 비웁니다.
2. 시장 브리핑을 바꿀 때: `marketBrief`의 `date`, `session`, `asOf`, `generatedAt`, `status`, `warnings`, `rows`, `summary`를 새 값으로 교체하고, 같은 날 항목을 `marketArchive` 맨 앞에 둔 뒤 오래된 항목(14건 초과)을 정리합니다. `updatedAt`도 함께 갱신합니다.
3. `tracks[].state`·`next`는 꼭지별 진행에 맞춰 짧게 유지합니다(한 줄 상태 + 다음 3~4개). `useDday`·`due` 배지는 클라이언트가 계산하므로 숫자를 적지 않습니다.
4. `decisions`에서 처리된 안건은 배열에서 빼면 카드가 자동으로 줄어듭니다. 없으면 "결정 대기 항목이 없어요."로 표시됩니다.
5. `tasks`를 바꾸면 `전체 작업` 탭의 필터 개수와 상태별 묶음이 자동으로 따라갑니다.
6. 어떤 블록이 없거나 비어도 페이지는 그 부분만 숨기고 나머지는 정상 표시합니다(로딩 실패 시 상단에 오류 안내).

## 배포

GitHub Pages(`main` 브랜치 `/` 루트)로 배포됩니다. 별도 빌드 과정 없이 정적 파일 그대로 서비스돼요.

## 메모

이 페이지는 비식별 현황만 담습니다. 실명·연락처·주소·금액·거래처 이름·비공개 저장소 링크는 넣지 않습니다.
