# Nabi Office

나비 합동 비서실(Nabi Office) 공개 현황판입니다. 3D 아이소메트릭 오피스 맵 위의 핀을 눌러 공간별 현황을 보고, 회의실·작업실·현황·메모 탭을 오갈 수 있는 정적 웹페이지예요.

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 마크업 |
| `styles.css` | 디자인·반응형 스타일 |
| `app.js` | 탭 전환, 핀 상세 카드, D-Day 계산, 결재함·시장 요약·타임라인 렌더, 메모 저장 |
| `status.json` | 현황 데이터 (아래 스키마) |
| `assets/office-map.jpg` | 3D 아이소메트릭 오피스 일러스트 |

## 기능

- **오피스** — 상단 KPI 요약 바(출국 D-Day · 결재 대기 · 오늘 마감 · 오늘 결과물) → 오피스 인트로(짧은 요약, 긴 메모는 접기) → 👥 합동 비서실 3인 보드(나비·공명·뮤즈) → 📦 오늘의 결과물 / ⚡ 수행 중인 업무 → 📋 내 결재함(결정만 남은 안건) → 📈 오늘의 시장 요약 → 지도 위 6개 핀(대회의실·지휘실·런던 준비·일정·메일·문서실·라운지)과 상세 카드. `모션 ON` 버튼으로 핀의 부유 모션을 켜고 끌 수 있어요.
- **결과물 상세 보기** — `오늘의 결과물` 항목을 누르면 시트가 열려 **요약 → 핵심 수치 → 핵심 내용 → 진행 과정(누가·언제·무엇을) → 각주**를 보여 줍니다. 3인 보드 카드의 `오늘 진행 기록 보기`와 `수행 중인 업무`의 `자세히 보기`도 같은 시트를 씁니다. 데스크톱은 가운데 다이얼로그, 모바일은 아래에서 올라오는 시트이며 Esc·배경 탭·닫기 버튼으로 닫습니다. 상세 블록이 없는 항목은 예전처럼 한 줄로만 표시됩니다.
- **회의실** — 회의실 사용 현황과 이번 주 안건
- **작업실** — 4개 파트의 오늘 작업과 체크리스트 진도
- **시장 요약** — 날짜 칩(최근 2일 이상)과 상태 배지(정상 / 부분 정상)로 지난 브리핑을 전환해 봅니다.
- **현황** — 작업 보드 자동 집계, 🗓 타임라인(이번 주 / 12월 마감 / 출국 직전), 파트별 체크리스트, 최근 활동
- **메모** — 브라우저 `localStorage`에 저장되는 로컬 메모 (서버 없음)
- **D-Day** — `status.json`의 `dday.date`(기본 2027-01-18)를 브라우저에서 계산해 `D-48` / `D-DAY` / `D+n`으로 표시합니다. 숫자는 저장하지 않습니다.

## status.json 스키마 (v3)

상단 공통

| 키 | 형 | 설명 |
| --- | --- | --- |
| `schema` | number | 현재 `3` |
| `updatedAt` | ISO8601(+09:00) | 마지막 갱신 시각 |
| `dday` | object | `{ label, date:"YYYY-MM-DD", route }` — 남은 일수는 클라이언트가 계산 |
| `overall` | object | `{ state, activeParts, totalParts, headline, summaryShort, summary }` — `summaryShort`(2~3줄)를 첫 화면에 보이고, 긴 `summary`는 `전체 메모 보기` 안에 접어 둡니다. `summaryShort`가 없으면 `summary`를 그대로 씁니다. |
| `stats` | object | `{ completed, running, waiting, note }` — 화면은 `tasks` 배열에서 다시 세므로 참고값 |
| `todayDeadline` | object \| null | `{ time:"HH:MM", label }` — 상단 KPI `오늘 마감` 칸. 없으면 `없음`으로 표시됩니다. |
| `team` | array | `{ id, name, platform, icon, tone:"orange"\|blue\|violet\|green", role, duties[], status, statusState:"live"\|wait\|hold"\|done, recent, next }` — 합동 비서실 3인 보드(나비·공명·뮤즈). 없으면 카드가 숨겨집니다. 선택: `statusNote`(뱅지 아래 한 줄 설명 — 보류·수정 대기 사유), `logSummary`, `log[]{ at, who, what }`(오늘 진행 기록 시트). |
| `dailyOutputs` | array | `{ time:"HH:MM", state:"done"\|live", stateLabel, title, detail }` — 오늘 나온 결과물 피드(KPI `오늘 결과물` 칸도 이 배열의 완료 건수를 셉니다). 아래 **상세 블록**을 선택으로 더하면 항목이 눌러지는 카드가 됩니다. |
| `activeTasks` | array | `{ state:"live"\|hold"\|wait", stateLabel:"보완 중"\|…, title, detail }` — 현재 수행 중인 업무. 상세 블록을 더하면 `자세히 보기` 버튼이 붙습니다. |

### 상세 블록 (선택 — `dailyOutputs[]`·`activeTasks[]`·`team[].log`)

| 키 | 형 | 설명 |
| --- | --- | --- |
| `summary` | string | 시트 맨 위 요약 문단. `**굵게**`만 허용하고 나머지는 텍스트로 그립니다. |
| `facts` | array | `{ label, value, note }` — 숫자 표. `note`가 `+`/`-`로 시작하면 색이 갈립니다. `factsTitle`로 제목을 바꿀 수 있습니다(기본 `숫자`). |
| `highlights` | array | string 배열 — 불릿. `**굵게**` 허용. `highlightsTitle`(기본 `핵심`). |
| `process` | array | `{ at, who, what }` — 진행 과정 타임라인. `processTitle`(기본 `진행 과정`). `team[].log`도 같은 형식입니다. |
| `footnote` | string | 시트 맨 아래 각주(구분선 위). |

상세 블록이 하나도 없으면 그 항목은 예전처럼 한 줄로만 표시되고 눌리지 않습니다. 상세 내용은 **공개 저장소에 올라가는 글**이므로 요약·수치·역할 표기만 넣고, 실명·연락처·주소·계좌·금액·거래 상대는 넣지 않습니다.

새 블록 3개

| 키 | 형 | 설명 |
| --- | --- | --- |
| `marketBrief` | object \| null | `{ date, session, asOf, generatedAt, status, warnings[], source, rows[], summary[], disclaimer }`. `status` = `"정상"`/`"부분 정상"`, `warnings[]` = `["DXY 지연"]` 같은 짧은 사유. `rows[]` = `{ label, value, chg, dir:"up"|"down"|"flat" }`, `summary[]` = 짧은 문장 배열(권장 3줄). 없으면 카드가 숨겨집니다. |
| `marketArchive` | array | `[{ date, session, asOf, status, warnings[], rows[], summary[] }]` — 일자별 브리핑(최신 날짜가 앞). 카드 위 날짜 칩으로 전환해 봅니다. 없으면 `marketBrief` 한 장만 표시합니다. |
| `decisions` | array | `{ id, title, detail, due:"YYYY-MM-DD"\|null, tag }` — 위에서부터 결재함 카드에 표시. `due`는 `D-18` 칩으로 계산됩니다. |
| `timeline` | array | `{ id, label, range, items[]{ date, text, state:"done"|"live"|"wait"|"key", flag? } }` — 시간축 그룹(예: 이번 주 / 12월 마감 / 출국 직전). |

기존 블록

| 키 | 설명 |
| --- | --- |
| `pins[]` | `{ id, group, label, x, y, delay }` — 지도 위 핀 좌표(%) |
| `parts[]` | `{ id, kind, name, status, statusClass, owner, icon, tone, desc, checklist[]{ text, done }, list[]…, jump, jumpLabel }` |
| `spaces[]` | 회의실·라운지 등 공간 상세 |
| `meeting` | `{ rooms[], agenda[] }` |
| `tasks[]` | `{ text, state:"done"|"live"|"wait", label }` — 현황 통계·작업 보드의 단일 출처 |
| `feed[]` | `{ source, text, at }` — 최근 활동 |
| `notice` | 하단 안내 문구 |

### 갱신 규칙 (자동 갱신용)

1. 아침 브리핑 요약을 매일 갱신할 때는 `team[].recent`·`team[].next`, `dailyOutputs`, `activeTasks`, `todayDeadline`, `overall.summaryShort`도 함께 손봅니다(공개 저장소이므로 실명·회사명·금액·거래소/종목명은 일반 표현으로).
2. `marketBrief`만 바꿀 때: `date`, `asOf`, `generatedAt`, `status`, `warnings`, `rows`, `summary`를 새 값으로 교체하고 `updatedAt`도 함께 갱신합니다. 같은 날 항목을 `marketArchive` 맨 앞에도 넣고 오래된 항목(5~10일 초과)을 정리합니다. `decisions`·`timeline`·`parts`는 건드리지 않습니다.
3. `decisions`에서 처리된 안건은 배열에서 빼면 카드가 자동으로 줄어듭니다. 3건이 비면 카드가 숨겨집니다.
4. `timeline` 항목의 `state`는 `done`/`live`/`wait`/`key` 중 하나만 씁니다.
5. `parts[].checklist`의 `done`만 바꾸면 진행률(%)과 `n/m 완료`가 자동 계산됩니다. 임의의 `progress` 숫자는 쓰지 않습니다.
6. `tasks`를 바꾸면 현황의 완료·진행·대기 숫자가 자동으로 따라갑니다.
7. 어떤 블록이 없거나 비어도 페이지는 그 카드만 숨기고 나머지는 정상 표시합니다.
8. 상세 블록(`summary`·`facts`·`highlights`·`process`·`footnote`)을 채울 때는 공개 가능한 요약만 씁니다. 작업 원문·회의록 링크 대신 이 페이지 안에서 읽을 수 있는 문장으로 적고, 민감정보가 0건인지 커밋 전에 확인합니다.
9. 결과물 상세는 `status.json`만 고치면 바로 반영됩니다(별도 빌드 없음). 문구를 고칠 때 `app.js`·`index.html`의 `?v=` 값을 함께 올려 캐시를 비웁니다.

## 배포

GitHub Pages(`main` 브랜치 `/` 루트)로 배포됩니다. 별도 빌드 과정 없이 정적 파일 그대로 서비스돼요.

## 메모

이 페이지는 비식별 현황만 담습니다. 실명·연락처·주소·금액·거래처 이름은 넣지 않고, 시장 수치는 공개 시장 데이터만 사용합니다.
