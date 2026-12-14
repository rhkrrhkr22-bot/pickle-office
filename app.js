/* Nabi Office — status.json 연동 프런트엔드 */
(function () {
  "use strict";

  /* ───────────────── 내장 fallback (status.json 을 못 불러올 때) ───────────────── */
  var FALLBACK = {
    schema: 3,
    updatedAt: null,
    timezone: "Asia/Seoul",
    dday: { label: "런던 출국", date: "2027-01-18", route: "인천 → 런던" },
    overall: {
      state: "정상 가동",
      activeParts: 4,
      totalParts: 4,
      headline: "4개 파트가 함께 움직이고 있어요",
      summary: "지휘실이 일감을 나누고, 세 파트가 각자 자리에서 오늘 몫을 처리하고 있어요."
    },
    stats: { completed: 4, running: 3, waiting: 2, note: "" },
    marketBrief: null,
    decisions: [],
    timeline: [],
    pins: [
      { id: "meeting", label: "대회의실", x: 19, y: 49, delay: 0 },
      { id: "command", label: "지휘실", x: 57, y: 33, delay: 0.55 },
      { id: "london", label: "런던 준비", x: 34, y: 59, delay: 1.1 },
      { id: "schedule", label: "일정·메일", x: 50, y: 63, delay: 1.65 },
      { id: "docs", label: "문서실", x: 68, y: 68, delay: 2.2 },
      { id: "lounge", label: "라운지", x: 87, y: 77, delay: 2.75 }
    ],
    parts: [
      {
        id: "command", kind: "파트 · 총괄", name: "지휘실", status: "지휘 중", statusClass: "",
        owner: "나비 · 본부 총괄", icon: "🦊", tone: "orange",
        desc: "전체 작업과 리서치를 총괄하는 자리예요.",
        checklist: [
          { text: "제1차 설립회의 안건 정리", done: true },
          { text: "P01 1단계 구현·검증", done: true },
          { text: "일일 브리핑 루틴", done: true },
          { text: "이번 주 우선순위 조정", done: false }
        ],
        list: [["최근", "일일 브리핑 정리 완료"], ["진행", "이번 주 작업 우선순위 조정 중"], ["다음", "파트별 진행률 취합"]],
        jump: "status", jumpLabel: "현황 탭 열기 →"
      },
      {
        id: "london", kind: "파트 · 이주 준비", name: "런던 준비실", status: "가동 중", statusClass: "",
        owner: "런던 준비 담당", icon: "🐰", tone: "",
        desc: "해외 이주와 항공권 사전 조율을 맡은 자리예요.",
        checklist: [
          { text: "이주 체크리스트 골격", done: true },
          { text: "주거 후보 조건 비교", done: true },
          { text: "항공편 일정 조율", done: false },
          { text: "플레이리스트·MP3 정비", done: false }
        ],
        list: [["최근", "이주 체크리스트 갱신 완료"], ["진행", "주거 후보 조건 비교 중"], ["다음", "항공편 일정 조율"]],
        jump: "work", jumpLabel: "작업실 탭 열기 →"
      },
      {
        id: "schedule", kind: "파트 · 일정", name: "일정·메일실", status: "정상 가동", statusClass: "",
        owner: "일정·메일 담당", icon: "🐻", tone: "",
        desc: "매일 아침 브리핑과 일정, 메일함을 살피는 자리예요.",
        checklist: [
          { text: "아침 브리핑 발송", done: true },
          { text: "주간 일정표 정리", done: true },
          { text: "오늘 일정 확인", done: true },
          { text: "내일 브리핑 초안", done: false }
        ],
        list: [["최근", "08:25 아침 브리핑 발송"], ["진행", "주간 일정표 갱신 중"], ["다음", "내일 브리핑 초안 준비"]],
        jump: "work", jumpLabel: "작업실 탭 열기 →"
      },
      {
        id: "docs", kind: "파트 · 문서", name: "문서·자료실", status: "가동 중", statusClass: "",
        owner: "문서 담당", icon: "🐱", tone: "",
        desc: "자료를 모으고 요약해 문서로 남기는 자리예요.",
        checklist: [
          { text: "자료 요약 1건 마감", done: true },
          { text: "문서 초안 2건 작성", done: false },
          { text: "보관 자료 분류", done: false }
        ],
        list: [["최근", "자료 요약 1건 마감"], ["진행", "문서 초안 2건 작성 중"], ["다음", "검토 후 보관 분류"]],
        jump: "work", jumpLabel: "작업실 탭 열기 →"
      }
    ],
    spaces: [
      {
        id: "meeting", kind: "공간 · 회의", name: "대회의실", status: "사용 중", statusClass: "busy",
        owner: "유리 칸막이 · 원형 테이블 6석",
        desc: "파트 간 동기화와 주간 점검이 열리는 방이에요.",
        list: [["최근", "주간 안건 4건 정리 완료"], ["진행", "파트 리뷰 준비 중"], ["다음", "주간 동기화 회의"]],
        jump: "meeting", jumpLabel: "회의실 탭 열기 →"
      },
      {
        id: "lounge", kind: "공간 · 휴게", name: "라운지", status: "충전 중", statusClass: "idle",
        owner: "소파 · 화분 세 그루",
        desc: "잠깐 쉬어 가는 자리예요.",
        list: [["최근", "휴게 시간 10분"], ["안내", "라운지에서는 알림을 잠시 꺼 둡니다"], ["메모", "남기고 싶은 말은 메모 탭에"]],
        jump: "memo", jumpLabel: "메모 탭 열기 →"
      }
    ],
    meeting: {
      rooms: [
        { kind: "대회의실", status: "사용 중", statusClass: "busy", title: "주간 점검", sub: "4개 파트 담당 전원 · 6석 원형 테이블", list: [["진행", "지난주 안건 복기"], ["다음", "파트별 일감 배분 확인"]] },
        { kind: "소회의실", status: "비어 있음", statusClass: "idle", title: "자료 리뷰", sub: "런던 준비실 + 문서·자료실 · 2인", list: [["진행", "자료 조사 3건 초안 검토"], ["다음", "요약본 정리 후 공유"]] }
      ],
      agenda: [
        { title: "파트 간 동기화", sub: "금요일 오후 · 대회의실", tag: "done", tagLabel: "정리 완료" },
        { title: "자료 조사 결과 공유", sub: "문서·자료실 정리", tag: "live", tagLabel: "진행 중" },
        { title: "주간 일정표 확정", sub: "일정·메일실", tag: "wait", tagLabel: "대기" },
        { title: "회의록 배포", sub: "문서·자료실 작성", tag: "wait", tagLabel: "대기" }
      ]
    },
    tasks: [
      { text: "아침 브리핑 발송", state: "done", label: "완료" },
      { text: "이주 체크리스트 갱신", state: "done", label: "완료" },
      { text: "주간 일정표 확정", state: "live", label: "진행 중" },
      { text: "문서 초안 2건 작성", state: "live", label: "진행 중" },
      { text: "주거 후보 조건 비교", state: "live", label: "진행 중" },
      { text: "보관 자료 분류 정리", state: "wait", label: "대기" }
    ],
    feed: [
      { source: "일정·메일실", text: "아침 브리핑을 보내고 오늘 일정을 확인했어요", at: "12:58" },
      { source: "문서·자료실", text: "자료 요약 1건을 마무리했어요", at: "12:41" },
      { source: "지휘실", text: "이번 주 작업 우선순위를 다시 정리했어요", at: "12:20" },
      { source: "런던 준비실", text: "주거 후보 조건을 표로 비교하는 중이에요", at: "11:55" }
    ],
    notice: "이 페이지는 나비 본부의 가동 현황만 요약합니다. 개인 정보, 구체적인 일정 내용, 금액은 담지 않아요."
  };

  var state = { data: FALLBACK, live: false, selected: "command" };

  /* ───────────────── 유틸 ───────────────── */
  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  var TZ = "Asia/Seoul";

  function fmtStamp(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    try {
      var parts = new Intl.DateTimeFormat("ko-KR", {
        timeZone: TZ, month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(d);
      var get = function (t) {
        for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value;
        return "";
      };
      return get("month") + "." + get("day") + " " + get("hour") + ":" + get("minute");
    } catch (e) {
      return "—";
    }
  }

  function fillList(ul, rows) {
    ul.innerHTML = "";
    (rows || []).forEach(function (row) {
      var li = document.createElement("li");
      var label = el("span", null, row[0]);
      li.appendChild(label);
      li.appendChild(document.createTextNode(row[1]));
      ul.appendChild(li);
    });
  }

  /* 굵게(**)만 허용하는 아주 좁은 서식. 나머지는 전부 텍스트로 넣는다. */
  function richText(text) {
    var frag = document.createDocumentFragment();
    String(text === undefined || text === null ? "" : text)
      .split(/(\*\*[^*]+\*\*)/g)
      .forEach(function (part) {
        if (!part) return;
        var m = part.match(/^\*\*([^*]+)\*\*$/);
        if (m) frag.appendChild(el("strong", null, m[1]));
        else frag.appendChild(document.createTextNode(part));
      });
    return frag;
  }

  /* ───────────────── 날짜 · 진행률 계산 ───────────────── */
  var DAY_MS = 86400000;

  // "2027-01-18" 을 KST 자정으로 읽고 남은 일수를 센다 (D-48 / D-DAY / D+n)
  function daysUntil(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr + "T00:00:00+09:00");
    if (isNaN(d.getTime())) return null;
    return Math.ceil((d.getTime() - Date.now()) / DAY_MS);
  }

  function ddayText(diff) {
    if (diff === null) return "—";
    if (diff > 0) return "D-" + diff;
    if (diff === 0) return "D-DAY";
    return "D+" + (-diff);
  }

  function fmtMD(iso) {
    if (!iso) return "";
    var m = String(iso).match(/^\d{4}-(\d{2})-(\d{2})$/);
    if (!m) return String(iso);
    return Number(m[1]) + "/" + Number(m[2]);
  }

  function partStat(part) {
    var list = part && part.checklist;
    if (Array.isArray(list) && list.length) {
      var done = 0;
      list.forEach(function (item) { if (item && item.done) done++; });
      return { done: done, total: list.length, pct: Math.round((done / list.length) * 100) };
    }
    if (part && typeof part.progress === "number") {
      // 예전 스키마(임의 진행률) 호환: 체크리스트가 없을 때만 사용
      return { done: null, total: null, pct: Math.max(0, Math.min(100, part.progress)) };
    }
    return null;
  }

  function statLabel(st) {
    if (!st) return "";
    if (st.total) return st.done + "/" + st.total + " 완료 · " + st.pct + "%";
    return "진행률 " + st.pct + "%";
  }

  /* ───────────────── D-Day ───────────────── */
  function renderDday() {
    var d = state.data.dday || { label: "런던 출국", date: "2027-01-18" };
    var info = d.date ? { diff: daysUntil(d.date), date: d.date, label: d.label || "출국", route: d.route || "" } : null;
    var num = $("ddayNum");
    var label = $("ddayLabel");
    var badge = $("ddayBadge");
    var line = $("ddayLine");
    var diff = info ? info.diff : null;

    num.textContent = ddayText(diff);
    label.textContent = info ? info.label : "출국";
    if (badge) {
      badge.classList.toggle("is-today", diff === 0);
      badge.classList.toggle("is-past", diff !== null && diff < 0);
      if (info) badge.setAttribute("title", info.label + " " + info.date + " · " + ddayText(diff));
    }
    if (line) {
      if (!info) {
        line.textContent = "";
      } else {
        var tail = info.route ? " · " + info.route : "";
        line.textContent = diff > 0
          ? info.label + "까지 " + diff + "일 · " + info.date + tail
          : info.label + " " + info.date + tail;
      }
    }
    var note = $("timelineNote");
    if (note) {
      note.textContent = info ? "출국 " + ddayText(diff) + " · " + info.date + " 기준" : "—";
    }
  }

  /* ───────────────── 상단 KPI 요약 바 ───────────────── */
  var STATE_WORD = { live: "가동 중", wait: "대기 중", hold: "보류", done: "완료" };

  function renderKpi() {
    var d = state.data || {};
    var dday = d.dday || {};

    // ① 출국까지 남은 날
    var diff = daysUntil(dday.date);
    $("kpiDday").textContent = ddayText(diff);
    $("kpiDdaySub").textContent = dday.date
      ? fmtMD(dday.date) + " " + (dday.label || "출국")
      : "—";

    // ② 결재 대기
    var decisions = Array.isArray(d.decisions) ? d.decisions : [];
    $("kpiDecision").textContent = decisions.length + "건";
    $("kpiDecisionSub").textContent = decisions.length
      ? (decisions[0].title ? "최우선 · " + decisions[0].title : "결정만 남은 안건")
      : "결정 대기 없음";

    // ③ 오늘 마감
    var due = d.todayDeadline || null;
    $("kpiDeadline").textContent = due && due.time ? due.time : "없음";
    $("kpiDeadlineSub").textContent = due && due.label ? due.label : "오늘 마감 없음";

    // ④ 오늘 결과물
    var outs = Array.isArray(d.dailyOutputs) ? d.dailyOutputs : [];
    var done = outs.filter(function (o) { return !o.state || o.state === "done"; }).length;
    $("kpiOutput").textContent = outs.length ? done + "건" : "—";
    $("kpiOutputSub").textContent = outs.length
      ? "전체 " + outs.length + "건 중 완료 " + done + "건"
      : "완료 건";
  }

  /* ───────────────── 합동 비서실 3인 보드 ───────────────── */
  var TONES = { orange: "tone-orange", blue: "tone-blue", violet: "tone-violet", green: "tone-green", gray: "tone-gray" };

  function renderTeam() {
    var card = $("teamCard");
    var box = $("teamGrid");
    var team = state.data.team;
    box.innerHTML = "";
    if (!Array.isArray(team) || !team.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    team.forEach(function (m) {
      var art = el("article", "member " + (TONES[m.tone] || "tone-navy"));

      var head = el("div", "member-head");
      var av = el("span", "member-avatar", m.icon || "·");
      av.setAttribute("aria-hidden", "true");
      head.appendChild(av);

      var id = el("div", "member-id");
      id.appendChild(el("h4", null, m.name || ""));
      id.appendChild(el("p", "member-platform", m.platform || ""));
      head.appendChild(id);

      var stState = m.statusState || "wait";
      head.appendChild(el("span", "member-state is-" + stState, m.status || STATE_WORD[stState] || ""));
      art.appendChild(head);

      if (m.role) art.appendChild(el("p", "member-role", m.role));

      if (m.statusNote) art.appendChild(el("p", "member-note", m.statusNote));

      var tags = el("div", "member-tags");
      (m.duties || []).forEach(function (t) { tags.appendChild(el("span", null, t)); });
      if (!(m.duties || []).length) tags.hidden = true;
      art.appendChild(tags);

      var rows = el("dl", "member-rows");
      [["최근 결과", m.recent], ["다음 할 일", m.next]].forEach(function (pair) {
        if (!pair[1]) return;
        var row = el("div", null);
        row.appendChild(el("dt", null, pair[0]));
        row.appendChild(el("dd", null, pair[1]));
        rows.appendChild(row);
      });
      art.appendChild(rows);

      if (Array.isArray(m.log) && m.log.length) {
        var more = el("button", "member-more", "오늘 진행 기록 보기");
        more.type = "button";
        more.setAttribute("aria-haspopup", "dialog");
        more.addEventListener("click", function () {
          openSheet({
            kind: m.name + " · 오늘",
            title: m.name + " 오늘 진행 기록",
            meta: [m.platform, m.role, m.status].filter(Boolean).join(" · "),
            summary: m.logSummary || "",
            process: m.log,
            footnote: "공개해도 되는 진행 기록만 싣습니다. 작업 원문은 공개 저장소에 두지 않습니다."
          });
        });
        art.appendChild(more);
      }

      box.appendChild(art);
    });

    $("teamNote").textContent = team.map(function (m) { return m.name; }).filter(Boolean).join(" · ");
  }

  /* ───────────────── 오늘의 결과물 · 수행 중인 업무 ───────────────── */
  // 상세 블록(요약·핵심·수치·과정·각주)이 하나라도 있으면 항목을 누를 수 있게 한다.
  function detailParts(item) {
    item = item || {};
    return {
      summary: typeof item.summary === "string" ? item.summary : "",
      highlights: Array.isArray(item.highlights) ? item.highlights : [],
      facts: Array.isArray(item.facts) ? item.facts : [],
      process: Array.isArray(item.process) ? item.process : [],
      footnote: typeof item.footnote === "string" ? item.footnote : ""
    };
  }

  function hasDetail(item) {
    var p = detailParts(item);
    return !!(p.summary || p.highlights.length || p.facts.length || p.process.length || p.footnote);
  }

  function openItemSheet(item, kind, stateLabel) {
    openSheet({
      kind: kind,
      title: item.title || "상세 보기",
      meta: [item.time ? item.time + " 기준" : "", stateLabel || ""].filter(Boolean).join(" · "),
      summary: item.summary || "",
      highlights: item.highlights,
      highlightsTitle: item.highlightsTitle,
      facts: item.facts,
      factsTitle: item.factsTitle,
      process: item.process,
      processTitle: item.processTitle,
      footnote: item.footnote || ""
    });
  }

  function renderOutputs() {
    var card = $("outputsCard");
    var list = $("outputsList");
    var arr = state.data.dailyOutputs;
    list.innerHTML = "";
    if (!Array.isArray(arr) || !arr.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    arr.forEach(function (o) {
      var li = el("li", "out-item");
      var st = o.state || "done";
      var stateLabel = o.stateLabel || STATE_WORD[st] || "완료";
      var openable = hasDetail(o);

      var node;
      if (openable) {
        node = document.createElement("button");
        node.type = "button";
        node.className = "out-hit";
        node.setAttribute("aria-haspopup", "dialog");
        node.setAttribute("aria-label", (o.title || "결과물") + " 상세 보기 — " + (o.detail || stateLabel));
        node.addEventListener("click", function () { openItemSheet(o, "결과물", stateLabel); });
      } else {
        node = el("span", "out-hit is-static");
      }

      node.appendChild(el("span", "out-time", o.time || "—"));

      var body = el("span", "out-body");
      var titleRow = el("span", "out-title");
      titleRow.appendChild(el("strong", null, o.title || ""));
      titleRow.appendChild(el("em", "out-state is-" + st, stateLabel));
      body.appendChild(titleRow);
      if (o.detail) body.appendChild(el("span", "out-detail", o.detail));
      if (openable) {
        var more = el("span", "out-more");
        more.appendChild(document.createTextNode("자세히 보기"));
        more.appendChild(el("span", "out-caret", "›"));
        body.appendChild(more);
      }
      node.appendChild(body);
      li.appendChild(node);
      list.appendChild(li);
    });

    $("outputsCount").textContent = arr.length + "건";
  }

  function renderActive() {
    var card = $("activeCard");
    var list = $("activeList");
    var arr = state.data.activeTasks;
    list.innerHTML = "";
    if (!Array.isArray(arr) || !arr.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    arr.forEach(function (t) {
      var li = el("li", "act-item");
      var st = t.state || "wait";
      var stateLabel = t.stateLabel || STATE_WORD[st] || "대기";
      li.appendChild(el("em", "act-state is-" + st, stateLabel));

      var body = el("div", "act-body");
      body.appendChild(el("strong", null, t.title || ""));
      if (t.detail) body.appendChild(el("span", "act-detail", t.detail));

      if (hasDetail(t)) {
        var more = el("button", "member-more", "자세히 보기");
        more.type = "button";
        more.setAttribute("aria-haspopup", "dialog");
        more.setAttribute("aria-label", (t.title || "업무") + " 상세 보기");
        more.addEventListener("click", function () { openItemSheet(t, "수행 중", stateLabel); });
        body.appendChild(more);
      }
      li.appendChild(body);
      list.appendChild(li);
    });

    $("activeCount").textContent = arr.length + "건";
  }

  /* ───────────────── 상세 시트 ───────────────── */
  var sheetWrap = $("detailSheet");
  var sheetPanel = $("sheetPanel");
  var sheetBody = $("sheetBody");
  var sheetReturnFocus = null;

  function factDir(note) {
    var s = String(note || "").replace(/\s/g, "");
    if (/^[-−]/.test(s)) return "is-down";
    if (/^\+/.test(s)) return "is-up";
    return "";
  }

  function sheetBlock(title) {
    var box = el("section", "sheet-block");
    if (title) box.appendChild(el("h4", "sheet-block-head", title));
    return box;
  }

  function openSheet(cfg) {
    cfg = cfg || {};
    $("sheetKind").textContent = cfg.kind || "상세";
    $("sheetTitle").textContent = cfg.title || "상세 보기";
    $("sheetMeta").textContent = cfg.meta || "";
    $("sheetMeta").hidden = !cfg.meta;

    sheetBody.innerHTML = "";

    var sum = el("p", "sheet-summary");
    sum.id = "sheetSummary";
    if (cfg.summary) sum.appendChild(richText(cfg.summary));
    else sum.hidden = true;
    sheetBody.appendChild(sum);

    var facts = Array.isArray(cfg.facts) ? cfg.facts : [];
    if (facts.length) {
      var factBox = sheetBlock(cfg.factsTitle || "숫자");
      var grid = el("div", "sheet-facts");
      facts.forEach(function (f) {
        var row = el("div", "fact");
        row.appendChild(el("span", "fact-label", f.label || ""));
        row.appendChild(el("span", "fact-value", f.value || "—"));
        var note = el("i", "fact-note " + factDir(f.note), f.note || "");
        row.appendChild(note);
        grid.appendChild(row);
      });
      factBox.appendChild(grid);
      sheetBody.appendChild(factBox);
    }

    var highlights = Array.isArray(cfg.highlights) ? cfg.highlights : [];
    if (highlights.length) {
      var hlBox = sheetBlock(cfg.highlightsTitle || "핵심");
      var ul = el("ul", "sheet-list");
      highlights.forEach(function (text) {
        var li = el("li");
        li.appendChild(richText(text));
        ul.appendChild(li);
      });
      hlBox.appendChild(ul);
      sheetBody.appendChild(hlBox);
    }

    var process = Array.isArray(cfg.process) ? cfg.process : [];
    if (process.length) {
      var prBox = sheetBlock(cfg.processTitle || "진행 과정");
      var ol = el("ol", "sheet-steps");
      process.forEach(function (p) {
        var li = el("li");
        li.appendChild(el("span", "step-at", p.at || ""));
        var body = el("div", "step-body");
        if (p.who) body.appendChild(el("span", "step-who", p.who));
        var what = el("p", "step-what");
        what.appendChild(richText(p.what || ""));
        body.appendChild(what);
        li.appendChild(body);
        ol.appendChild(li);
      });
      prBox.appendChild(ol);
      sheetBody.appendChild(prBox);
    }

    if (cfg.footnote) {
      var note = el("p", "sheet-note");
      note.appendChild(richText(cfg.footnote));
      sheetBody.appendChild(note);
    }

    sheetReturnFocus = document.activeElement;
    sheetWrap.hidden = false;
    document.body.classList.add("is-sheet-open");
    sheetPanel.scrollTop = 0;
    $("sheetClose").focus({ preventScroll: true });
  }

  function closeSheet() {
    if (sheetWrap.hidden) return;
    sheetWrap.hidden = true;
    document.body.classList.remove("is-sheet-open");
    sheetBody.innerHTML = "";
    if (sheetReturnFocus && sheetReturnFocus.focus) {
      try { sheetReturnFocus.focus({ preventScroll: true }); } catch (e) { /* 무시 */ }
    }
    sheetReturnFocus = null;
  }

  $("sheetClose").addEventListener("click", closeSheet);
  $("sheetVeil").addEventListener("click", closeSheet);

  document.addEventListener("keydown", function (e) {
    if (sheetWrap.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeSheet(); return; }
    if (e.key !== "Tab") return;
    // 시트 밖으로 포커스가 새지 않게 한다.
    var focusable = sheetPanel.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
    if (!focusable.length) { e.preventDefault(); sheetPanel.focus(); return; }
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ───────────────── 내 결재함 ───────────────── */
  function renderDecisions() {
    var card = $("decisionsCard");
    var list = $("decisionList");
    var arr = state.data.decisions;
    list.innerHTML = "";
    if (!Array.isArray(arr) || !arr.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    arr.forEach(function (item, i) {
      var li = document.createElement("li");
      li.appendChild(el("span", "dec-num", (i + 1 < 10 ? "0" : "") + (i + 1)));

      var body = el("div", "dec-body");
      body.appendChild(el("strong", null, item.title || ""));
      if (item.detail) body.appendChild(el("span", null, item.detail));
      li.appendChild(body);

      if (item.due) {
        var diff = daysUntil(item.due);
        var chip = el("span", "dec-due", ddayText(diff));
        chip.setAttribute("title", fmtMD(item.due) + " 마감");
        if (diff !== null && diff <= 7) chip.className += " is-soon";
        li.appendChild(chip);
      } else if (item.tag) {
        li.appendChild(el("span", "dec-due is-soft", item.tag));
      }
      list.appendChild(li);
    });
    $("decisionCount").textContent = arr.length + "건 대기";
  }

  /* ───────────────── 오늘의 시장 요약 (일자별 전환) ───────────────── */
  var WEEK_KR = ["일", "월", "화", "수", "목", "금", "토"];
  var marketPick = null;      // 사용자가 고른 날짜(YYYY-MM-DD). 없으면 최신 날짜.

  function dirClass(row) {
    var dir = row.dir ? String(row.dir) : "";
    if (dir === "up" || dir === "down" || dir === "flat") return dir;
    var chg = String(row.chg || "").replace(/\s/g, "");
    if (/^[-−]/.test(chg)) return "down";
    if (/^\+/.test(chg)) return "up";
    return "flat";
  }

  function entryDate(e) {
    if (!e) return "";
    if (e.date) return String(e.date);
    var m = String(e.session || "").match(/^\d{4}-\d{2}-\d{2}/);   // 예전 status.json 호환
    return m ? m[0] : "";
  }

  function dayLabel(iso) {
    var m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return iso || "—";
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return Number(m[2]) + "/" + Number(m[3]) + "(" + WEEK_KR[d.getDay()] + ")";
  }

  function marketEntries() {
    var out = [], seen = {};
    function push(e) {
      if (!e || !Array.isArray(e.rows) || !e.rows.length) return;
      var key = entryDate(e) || ("_" + out.length);
      if (seen[key]) return;
      seen[key] = true;
      out.push(e);
    }
    push(state.data.marketBrief);
    (state.data.marketArchive || []).forEach(push);
    out.sort(function (a, b) {
      var da = entryDate(a), db = entryDate(b);
      if (da === db) return 0;
      return da < db ? 1 : -1;      // 최신 날짜가 앞
    });
    return out;
  }

  function isNormal(entry) {
    var st = entry && entry.status ? String(entry.status) : "";
    return !st || st === "정상";
  }

  function renderMarket() {
    var card = $("marketCard");
    var entries = marketEntries();
    if (!entries.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    var current = null;
    entries.forEach(function (e) { if (entryDate(e) === marketPick) current = e; });
    if (!current) current = entries[0];
    var today = entryDate(entries[0]);

    // 제목·상태 배지
    $("marketChip").textContent = entryDate(current) && entryDate(current) !== today
      ? "📈 " + dayLabel(entryDate(current)) + " 시장 요약"
      : "📈 오늘의 시장 요약";
    var badge = $("marketStatus");
    if (current.status) {
      badge.hidden = false;
      badge.textContent = current.status;
      badge.className = "market-badge " + (isNormal(current) ? "is-ok" : "is-partial");
    } else {
      badge.hidden = true;
    }
    $("marketAsOf").textContent = current.asOf || "—";

    // 날짜 선택 칩 (2일 이상일 때만)
    var days = $("marketDays");
    days.innerHTML = "";
    if (entries.length > 1) {
      days.hidden = false;
      entries.forEach(function (e) {
        var iso = entryDate(e);
        var b = document.createElement("button");
        b.type = "button";
        b.className = "market-day"
          + (e === current ? " is-active" : "")
          + (isNormal(e) ? "" : " is-warn");
        b.textContent = dayLabel(iso) + (iso === today ? " · 오늘" : "");
        b.setAttribute("aria-pressed", e === current ? "true" : "false");
        b.setAttribute("title", iso + " 브리핑" + (e.status ? " · " + e.status : ""));
        b.addEventListener("click", function () {
          marketPick = iso;
          renderMarket();
        });
        days.appendChild(b);
      });
    } else {
      days.hidden = true;
    }

    // 경고(지연·결측) — 상태가 부분 정상일 때만
    var warn = $("marketWarn");
    var warnings = Array.isArray(current.warnings) ? current.warnings : [];
    if (warnings.length) {
      warn.hidden = false;
      warn.textContent = "주의 — " + warnings.join(" · ");
    } else {
      warn.hidden = true;
      warn.textContent = "";
    }

    var box = $("marketRows");
    box.innerHTML = "";
    (current.rows || []).forEach(function (row) {
      var item = el("div", "market-item");
      item.appendChild(el("span", null, row.label || ""));
      item.appendChild(el("b", null, row.value || "—"));
      var chg = el("i", "market-chg " + dirClass(row), row.chg || "");
      item.appendChild(chg);
      box.appendChild(item);
    });

    var sum = $("marketSummary");
    sum.innerHTML = "";
    (current.summary || []).forEach(function (text) {
      sum.appendChild(el("li", null, text));
    });
    sum.hidden = !(current.summary && current.summary.length);

    var meta = [];
    if (current.session) meta.push("기준 세션 " + current.session);
    if (current.source) meta.push(current.source);
    if (current.disclaimer) meta.push(current.disclaimer);
    $("marketNote").textContent = meta.join(" · ");
  }

  /* ───────────────── 타임라인 ───────────────── */
  function renderTimeline() {
    var card = $("timelineCard");
    var wrap = $("timelineWrap");
    var groups = state.data.timeline;
    wrap.innerHTML = "";
    if (!Array.isArray(groups) || !groups.length) {
      card.hidden = true;
      return;
    }
    card.hidden = false;

    groups.forEach(function (group) {
      var box = el("div", "tl-group");
      var head = el("div", "tl-head");
      head.appendChild(el("strong", null, group.label || ""));
      if (group.range) head.appendChild(el("span", null, group.range));
      box.appendChild(head);

      var ul = el("ul", "tl-items");
      (group.items || []).forEach(function (item) {
        var li = el("li", "is-" + (item.state || "wait"));
        if (item.date) li.appendChild(el("time", null, fmtMD(item.date)));
        li.appendChild(el("span", null, item.text || ""));
        if (item.flag) li.appendChild(el("em", "tl-flag", item.flag));
        ul.appendChild(li);
      });
      box.appendChild(ul);
      wrap.appendChild(box);
    });
  }

  /* ───────────────── 탭 ───────────────── */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));

  function activateTab(name, focusTab) {
    tabs.forEach(function (tab) {
      var on = tab.dataset.tab === name;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    panels.forEach(function (panel) {
      var on = panel.dataset.panel === name;
      panel.classList.toggle("is-active", on);
      panel.hidden = !on;
    });
    if (history.replaceState) history.replaceState(null, "", "#" + name);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { activateTab(tab.dataset.tab, false); });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        activateTab(next.dataset.tab, true);
      }
    });
  });

  /* ───────────────── 핀 ───────────────── */
  var pinsBox = $("pins");
  var detailCard = $("detailCard");
  var detailJump = $("detailJump");
  var pinButtons = {};

  function allPlaces() {
    return (state.data.parts || []).concat(state.data.spaces || []);
  }

  function placeById(id) {
    var found = null;
    allPlaces().forEach(function (p) { if (p.id === id) found = p; });
    return found;
  }

  function renderPins() {
    pinsBox.innerHTML = "";
    pinButtons = {};
    (state.data.pins || []).forEach(function (pin) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pin";
      btn.dataset.space = pin.id;
      btn.style.left = pin.x + "%";
      btn.style.top = pin.y + "%";
      btn.style.animationDelay = (pin.delay || 0) + "s";
      btn.setAttribute("aria-label", pin.label + " 상세 보기");
      var dot = el("span", "pin-dot");
      dot.setAttribute("aria-hidden", "true");
      btn.appendChild(dot);
      btn.appendChild(document.createTextNode(pin.label));
      btn.addEventListener("click", function () { selectSpace(pin.id, true); });
      pinsBox.appendChild(btn);
      pinButtons[pin.id] = btn;
    });

    var motionOn = $("motionToggle").getAttribute("aria-pressed") === "true";
    pinsBox.classList.toggle("no-motion", !motionOn);
  }

  function selectSpace(id, scroll) {
    var place = placeById(id);
    if (!place) return;
    state.selected = id;

    Object.keys(pinButtons).forEach(function (key) {
      pinButtons[key].classList.toggle("is-active", key === id);
    });

    $("detailKind").textContent = place.kind || "";
    $("detailName").textContent = place.name || "";
    var status = $("detailStatus");
    status.textContent = place.status || "";
    status.className = "status-dot" + (place.statusClass ? " " + place.statusClass : "");
    $("detailOwner").textContent = place.owner || "";
    $("detailDesc").textContent = place.desc || "";
    fillList($("detailList"), place.list);
    detailJump.textContent = place.jumpLabel || "현황 탭 열기 →";
    detailJump.dataset.jump = place.jump || "status";

    if (scroll && window.matchMedia("(max-width: 860px)").matches) {
      detailCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  detailJump.addEventListener("click", function () {
    activateTab(detailJump.dataset.jump || "status", false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ───────────────── 상단 · 오피스 인트로 ───────────────── */
  function renderShell() {
    var d = state.data;
    var overall = d.overall || {};
    var stamp = fmtStamp(d.updatedAt);

    $("brandSub").textContent = "나비 본부 · " + (overall.activeParts || 0) + "개 파트 " + (overall.state || "가동 중");
    $("liveText").textContent = state.live ? "LIVE" : "SNAPSHOT";
    $("liveBadge").classList.toggle("is-snapshot", !state.live);
    $("syncNote").textContent = "마지막 동기화 " + stamp;
    $("pillParts").textContent = "가동 " + (overall.activeParts || 0) + "파트";
    $("pillUpdated").textContent = "동기화 " + stamp;

    $("officeTitle").textContent = overall.headline || "오피스 현황";
    $("officeSub").textContent = overall.summaryShort || overall.summary || "";
    $("officeChip").textContent = state.live ? "Live status" : "Snapshot";

    // 긴 통문단은 접어 두고, 짧은 요약만 첫 화면에 보이게 한다.
    var more = $("officeMore");
    var full = overall.summary || "";
    if (more) {
      var hasMore = !!overall.summaryShort && !!full && full !== overall.summaryShort;
      more.hidden = !hasMore;
      $("officeMoreText").textContent = hasMore ? full : "";
      if (!hasMore) more.open = false;
    }

    $("footUpdated").textContent = "status.json · " + stamp;
  }

  /* ───────────────── 회의실 ───────────────── */
  function renderMeeting() {
    var box = $("meetingRooms");
    var data = state.data.meeting || {};
    box.innerHTML = "";

    (data.rooms || []).forEach(function (room) {
      var card = el("div", "card room");
      var top = el("div", "card-top");
      top.appendChild(el("span", "chip", room.kind));
      var st = el("span", "status-dot", room.status);
      if (room.statusClass) st.className += " " + room.statusClass;
      top.appendChild(st);
      card.appendChild(top);
      card.appendChild(el("h3", null, room.title));
      card.appendChild(el("p", "detail-sub", room.sub));
      var ul = el("ul", "detail-list");
      fillList(ul, room.list);
      card.appendChild(ul);
      box.appendChild(card);
    });

    var agenda = data.agenda || [];
    var list = $("agendaList");
    list.innerHTML = "";
    agenda.forEach(function (item, i) {
      var li = document.createElement("li");
      li.appendChild(el("b", null, (i + 1 < 10 ? "0" : "") + (i + 1)));
      var wrap = document.createElement("div");
      wrap.appendChild(el("strong", null, item.title));
      wrap.appendChild(el("span", null, item.sub));
      li.appendChild(wrap);
      li.appendChild(el("em", "tag-" + (item.tag || "wait"), item.tagLabel));
      list.appendChild(li);
    });
    $("agendaCount").textContent = agenda.length + "건";
  }

  /* ───────────────── 작업실 ───────────────── */
  function renderWork() {
    var box = $("partCards");
    box.innerHTML = "";

    (state.data.parts || []).forEach(function (part) {
      var card = el("div", "card part");
      var icon = el("div", "part-icon" + (part.tone ? " " + part.tone : ""), part.icon || "·");
      icon.setAttribute("aria-hidden", "true");
      card.appendChild(icon);

      var body = el("div", "part-body");
      var top = el("div", "card-top");
      top.appendChild(el("span", "chip", part.name));
      var st = el("span", "status-dot", part.status);
      if (part.statusClass) st.className += " " + part.statusClass;
      top.appendChild(st);
      body.appendChild(top);
      body.appendChild(el("h3", null, part.owner));
      body.appendChild(el("p", "detail-sub", part.desc));

      if (typeof part.progress === "number" || Array.isArray(part.checklist)) {
        var st = partStat(part);
        if (st) {
          var bar = el("div", "bar");
          var fill = document.createElement("i");
          fill.style.width = st.pct + "%";
          bar.appendChild(fill);
          body.appendChild(bar);
          body.appendChild(el("p", "bar-label", "체크리스트 " + statLabel(st)));
        }
      }
      card.appendChild(body);
      box.appendChild(card);
    });

    var tasks = state.data.tasks || [];
    var list = $("taskList");
    list.innerHTML = "";
    tasks.forEach(function (task) {
      var li = document.createElement("li");
      var label = el("label", "check");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.disabled = true;
      if (task.state === "done") input.checked = true;
      label.appendChild(input);
      label.appendChild(el("span", null, task.text));
      li.appendChild(label);
      li.appendChild(el("em", "tag-" + (task.state || "wait"), task.label));
      list.appendChild(li);
    });
    $("taskCount").textContent = tasks.length + "건";
  }

  /* ───────────────── 현황 ───────────────── */
  function renderStatus() {
    var d = state.data;
    var stats = d.stats || {};
    var tasks = Array.isArray(d.tasks) ? d.tasks : [];

    // 작업 보드 배열에서 실제로 세어 본다 (표시용 숫자를 쓰지 않음)
    var counts = { done: 0, live: 0, wait: 0 };
    tasks.forEach(function (t) {
      if (t.state === "done") counts.done++;
      else if (t.state === "live") counts.live++;
      else counts.wait++;
    });
    var value = function (key, fallback) {
      if (tasks.length) return counts[key];
      return typeof fallback === "number" ? fallback : "—";
    };

    var grid = $("statsGrid");
    grid.innerHTML = "";
    [
      [d.overall && d.overall.activeParts, "가동 파트"],
      [value("done", stats.completed), "완료 작업"],
      [value("live", stats.running), "진행 중"],
      [value("wait", stats.waiting), "대기"]
    ].forEach(function (row) {
      var card = el("div", "card stat");
      card.appendChild(el("b", null, row[0] === undefined || row[0] === null ? "—" : row[0]));
      card.appendChild(el("span", null, row[1]));
      grid.appendChild(card);
    });

    var rows = $("progressRows");
    rows.innerHTML = "";
    var totalDone = 0, totalAll = 0;
    (d.parts || []).forEach(function (part) {
      var st = partStat(part);
      if (!st) return;
      if (st.total) { totalDone += st.done; totalAll += st.total; }
      var row = el("div", "progress-row");
      row.appendChild(el("span", null, part.name));
      var bar = el("div", "bar");
      var fill = document.createElement("i");
      fill.style.width = st.pct + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el("em", null, st.total ? st.done + "/" + st.total : st.pct + "%"));
      rows.appendChild(row);
    });
    $("progressNote").textContent = totalAll
      ? "체크리스트 " + totalDone + "/" + totalAll + " 완료"
      : "오늘 기준";

    renderTimeline();

    var feed = d.feed || [];
    var list = $("feedList");
    list.innerHTML = "";
    feed.forEach(function (item) {
      var li = document.createElement("li");
      var dot = el("span", "feed-dot");
      dot.setAttribute("aria-hidden", "true");
      li.appendChild(dot);
      var wrap = document.createElement("div");
      wrap.appendChild(el("strong", null, item.source));
      wrap.appendChild(document.createTextNode(" " + item.text));
      wrap.appendChild(el("time", null, item.at));
      li.appendChild(wrap);
      list.appendChild(li);
    });
    $("feedNote").textContent = feed.length ? fmtStamp(d.updatedAt) + " 기준" : "—";
    $("statusNotice").textContent = d.notice || "";
  }

  /* ───────────────── 모션 토글 ───────────────── */
  var motionToggle = $("motionToggle");
  motionToggle.addEventListener("click", function () {
    var on = motionToggle.getAttribute("aria-pressed") === "true";
    on = !on;
    motionToggle.setAttribute("aria-pressed", on ? "true" : "false");
    $("motionLabel").textContent = on ? "모션 ON" : "모션 OFF";
    pinsBox.classList.toggle("no-motion", !on);
  });

  /* ───────────────── 메모 (localStorage) ───────────────── */
  var KEY = "nabi-office-memos-v1";
  var memoForm = $("memoForm");
  var memoInput = $("memoInput");
  var memoList = $("memoList");
  var memoEmpty = $("memoEmpty");
  var memoCount = $("memoCount");

  function loadMemos() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveMemos(arr) {
    try {
      localStorage.setItem(KEY, JSON.stringify(arr));
    } catch (e) { /* 저장이 막힌 브라우저는 조용히 넘어갑니다 */ }
  }

  function formatTime(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return "";
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    return d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate()) +
      " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function renderMemos() {
    var memos = loadMemos();
    memoList.innerHTML = "";
    memoCount.textContent = memos.length + "개";
    memoEmpty.hidden = memos.length > 0;

    memos.forEach(function (memo) {
      var li = document.createElement("li");
      var text = el("div", "memo-text");
      text.appendChild(document.createTextNode(memo.text));
      text.appendChild(el("span", "memo-time", formatTime(memo.at)));

      var del = document.createElement("button");
      del.type = "button";
      del.className = "del-btn";
      del.setAttribute("aria-label", "메모 삭제");
      del.textContent = "×";
      del.addEventListener("click", function () {
        saveMemos(loadMemos().filter(function (m) { return m.id !== memo.id; }));
        renderMemos();
      });

      li.appendChild(text);
      li.appendChild(del);
      memoList.appendChild(li);
    });
  }

  memoForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = memoInput.value.trim().replace(/\s+/g, " ");
    if (!value) { memoInput.focus(); return; }
    var memos = loadMemos();
    memos.unshift({
      id: "m" + Date.now() + Math.random().toString(36).slice(2, 7),
      text: value,
      at: Date.now()
    });
    saveMemos(memos.slice(0, 100));
    memoInput.value = "";
    memoInput.focus();
    renderMemos();
  });

  /* ───────────────── 렌더 / 로드 ───────────────── */
  function renderAll() {
    renderDday();
    renderKpi();
    renderShell();
    renderTeam();
    renderOutputs();
    renderActive();
    renderPins();
    renderDecisions();
    renderMarket();
    renderMeeting();
    renderWork();
    renderStatus();
    selectSpace(placeById(state.selected) ? state.selected : (state.data.parts && state.data.parts[0] ? state.data.parts[0].id : "command"), false);
  }

  function loadStatus() {
    if (!window.fetch) {
      renderAll();
      return;
    }
    var url = "./status.json?v=" + Date.now();
    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.parts) || !data.parts.length) throw new Error("bad payload");
        state.data = data;
        state.live = true;
        renderAll();
      })
      .catch(function () {
        state.data = FALLBACK;
        state.live = false;
        renderAll();
        var note = $("syncNote");
        note.textContent = "status.json 연결 실패 · 내장 스냅샷 표시 중";
        $("statusNotice").textContent = "status.json 을 불러오지 못해 내장 스냅샷을 보여 주고 있어요.";
      });
  }

  /* 메모 및 탭 복원 */
  var fromHash = (location.hash || "").replace("#", "");
  if (["office", "meeting", "work", "status", "memo"].indexOf(fromHash) !== -1) {
    activateTab(fromHash, false);
  }
  renderMemos();
  loadStatus();

  // D-Day 는 자정이 지나면 바뀌므로 1분마다 다시 계산한다
  setInterval(function () { renderDday(); renderKpi(); }, 60000);
})();
