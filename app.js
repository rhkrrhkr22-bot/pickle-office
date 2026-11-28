/* Nabi Office — status.json 연동 프런트엔드 */
(function () {
  "use strict";

  /* ───────────────── 내장 fallback (status.json 을 못 불러올 때) ───────────────── */
  var FALLBACK = {
    schema: 2,
    updatedAt: null,
    timezone: "Asia/Seoul",
    overall: {
      state: "정상 가동",
      activeParts: 4,
      totalParts: 4,
      headline: "4개 파트가 함께 움직이고 있어요",
      summary: "지휘실이 일감을 나누고, 세 파트가 각자 자리에서 오늘 몫을 처리하고 있어요."
    },
    stats: { completed: 12, running: 5, waiting: 3, note: "오늘 누적" },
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
        progress: 82,
        list: [["최근", "일일 브리핑 정리 완료"], ["진행", "이번 주 작업 우선순위 조정 중"], ["다음", "파트별 진행률 취합"]],
        jump: "status", jumpLabel: "현황 탭 열기 →"
      },
      {
        id: "london", kind: "파트 · 이주 준비", name: "런던 준비실", status: "가동 중", statusClass: "",
        owner: "런던 준비 담당", icon: "🐰", tone: "",
        desc: "해외 이주와 항공권 사전 조율을 맡은 자리예요.",
        progress: 48,
        list: [["최근", "이주 체크리스트 갱신 완료"], ["진행", "주거 후보 조건 비교 중"], ["다음", "항공편 일정 조율"]],
        jump: "work", jumpLabel: "작업실 탭 열기 →"
      },
      {
        id: "schedule", kind: "파트 · 일정", name: "일정·메일실", status: "정상 가동", statusClass: "",
        owner: "일정·메일 담당", icon: "🐻", tone: "",
        desc: "매일 아침 브리핑과 일정, 메일함을 살피는 자리예요.",
        progress: 91,
        list: [["최근", "08:25 아침 브리핑 발송"], ["진행", "주간 일정표 갱신 중"], ["다음", "내일 브리핑 초안 준비"]],
        jump: "work", jumpLabel: "작업실 탭 열기 →"
      },
      {
        id: "docs", kind: "파트 · 문서", name: "문서·자료실", status: "가동 중", statusClass: "",
        owner: "문서 담당", icon: "🐱", tone: "",
        desc: "자료를 모으고 요약해 문서로 남기는 자리예요.",
        progress: 63,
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
    $("officeSub").textContent = overall.summary || "";
    $("officeChip").textContent = state.live ? "Live status" : "Snapshot";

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

      if (typeof part.progress === "number") {
        var bar = el("div", "bar");
        var fill = document.createElement("i");
        fill.style.width = Math.max(0, Math.min(100, part.progress)) + "%";
        bar.appendChild(fill);
        body.appendChild(bar);
        body.appendChild(el("p", "bar-label", "오늘 진행률 " + part.progress + "%"));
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
    var grid = $("statsGrid");
    grid.innerHTML = "";
    [
      [d.overall && d.overall.activeParts, "가동 파트"],
      [stats.completed, "완료 작업"],
      [stats.running, "진행 중"],
      [stats.waiting, "대기"]
    ].forEach(function (row) {
      var card = el("div", "card stat");
      card.appendChild(el("b", null, row[0] === undefined || row[0] === null ? "—" : row[0]));
      card.appendChild(el("span", null, row[1]));
      grid.appendChild(card);
    });

    var rows = $("progressRows");
    rows.innerHTML = "";
    (d.parts || []).forEach(function (part) {
      if (typeof part.progress !== "number") return;
      var row = el("div", "progress-row");
      row.appendChild(el("span", null, part.name));
      var bar = el("div", "bar");
      var fill = document.createElement("i");
      fill.style.width = Math.max(0, Math.min(100, part.progress)) + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el("em", null, part.progress + "%"));
      rows.appendChild(row);
    });
    $("progressNote").textContent = stats.note || "오늘 기준";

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
    renderShell();
    renderPins();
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
})();
