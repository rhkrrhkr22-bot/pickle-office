/* Nabi Office — 데모 프런트엔드 */
(function () {
  "use strict";

  /* ───────────────────────── 탭 전환 ───────────────────────── */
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
    if (history.replaceState) {
      history.replaceState(null, "", "#" + name);
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activateTab(tab.dataset.tab, false);
    });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        activateTab(next.dataset.tab, true);
      }
    });
  });

  /* ───────────────────────── 공간 데이터 ───────────────────────── */
  var spaces = [
    {
      id: "meeting",
      label: "대회의실",
      kind: "공간 · 회의",
      name: "대회의실",
      status: "사용 중",
      statusClass: "busy",
      owner: "유리 칸막이 · 원형 테이블 6석",
      desc: "파트 간 동기화와 주간 킥오프가 열리는 방이에요. 안건과 회의록은 회의실 탭에 모아 둡니다.",
      list: [
        ["최근", "주간 킥오프 안건 4건 정리 완료"],
        ["진행", "리서치 리뷰 준비 중"],
        ["다음", "금요일 파트 간 동기화"]
      ],
      jump: "meeting",
      jumpLabel: "회의실 탭 열기 →"
    },
    {
      id: "command",
      label: "지휘실",
      kind: "공간 · 총괄",
      name: "지휘실",
      status: "가동 중",
      statusClass: "",
      owner: "나비 · 본부 총괄",
      desc: "4개 파트에 일감을 나누고 마감 순서를 정하는 자리예요. 오렌지 마스코트가 하루 종일 노트북을 붙잡고 있어요.",
      list: [
        ["최근", "파트별 일감 배분표 갱신"],
        ["진행", "내일 마감 건 우선순위 조정"],
        ["다음", "일일 현황 정리 공유"]
      ],
      jump: "status",
      jumpLabel: "현황 탭 열기 →"
    },
    {
      id: "research",
      label: "리서치",
      kind: "파트 · 조사",
      name: "리서치",
      status: "가동 중",
      statusClass: "",
      owner: "토끼 담당 · 리서치 파트",
      desc: "자료를 모으고 요약하는 파트예요. 오늘은 조사 3건을 정리하고 있어요.",
      list: [
        ["최근", "자료 조사 2건 요약 완료"],
        ["진행", "3번째 조사 정리 중"],
        ["다음", "요약본 문서실로 전달"]
      ],
      jump: "work",
      jumpLabel: "작업실 탭 열기 →"
    },
    {
      id: "schedule",
      label: "일정·정리",
      kind: "파트 · 일정",
      name: "일정·정리",
      status: "가동 중",
      statusClass: "",
      owner: "곰 담당 · 일정 파트",
      desc: "일정표를 관리하고 겹치는 시간을 정리하는 파트예요. 급한 건은 마감 순서대로 다시 배치합니다.",
      list: [
        ["최근", "주간 일정표 갱신"],
        ["진행", "겹친 일정 2건 정리"],
        ["다음", "확정 일정 공유"]
      ],
      jump: "work",
      jumpLabel: "작업실 탭 열기 →"
    },
    {
      id: "docs",
      label: "문서실",
      kind: "파트 · 문서",
      name: "문서실",
      status: "가동 중",
      statusClass: "",
      owner: "고양이 담당 · 문서 파트",
      desc: "회의록과 공유용 요약본을 쓰는 파트예요. 문서는 초안까지 만들고 확인을 거쳐 배포합니다.",
      list: [
        ["최근", "회의록 초안 1건 작성"],
        ["진행", "공유용 요약본 2부 작성 중"],
        ["다음", "검토 후 배포"]
      ],
      jump: "work",
      jumpLabel: "작업실 탭 열기 →"
    },
    {
      id: "lounge",
      label: "라운지",
      kind: "공간 · 휴게",
      name: "라운지",
      status: "충전 중",
      statusClass: "idle",
      owner: "베이지 소파 · 화분 세 그루",
      desc: "잠깐 쉬어 가는 자리예요. 파트들이 돌아가며 충전하고, 급한 일이 생기면 바로 자리로 복귀합니다.",
      list: [
        ["최근", "휴게 시간 10분"],
        ["안내", "라운지에서는 알림을 잠시 꺼 둡니다"],
        ["메모", "남기고 싶은 말은 메모 탭에"]
      ],
      jump: "memo",
      jumpLabel: "메모 탭 열기 →"
    }
  ];

  /* ──────────────────────── 핀 ──────────────────────── */
  var pinsBox = document.getElementById("pins");
  var detailCard = document.getElementById("detailCard");
  var detailKind = document.getElementById("detailKind");
  var detailName = document.getElementById("detailName");
  var detailStatus = document.getElementById("detailStatus");
  var detailOwner = document.getElementById("detailOwner");
  var detailDesc = document.getElementById("detailDesc");
  var detailList = document.getElementById("detailList");
  var detailJump = document.getElementById("detailJump");
  var pinButtons = {};

  Array.prototype.forEach.call(pinsBox.querySelectorAll(".pin"), function (btn) {
    var id = btn.dataset.space;
    pinButtons[id] = btn;
    btn.addEventListener("click", function () {
      selectSpace(id, true);
    });
  });

  function selectSpace(id, scroll) {
    var space = spaces.filter(function (s) { return s.id === id; })[0];
    if (!space) return;

    Object.keys(pinButtons).forEach(function (key) {
      pinButtons[key].classList.toggle("is-active", key === id);
    });

    detailKind.textContent = space.kind;
    detailName.textContent = space.name;
    detailStatus.textContent = space.status;
    detailStatus.className = "status-dot" + (space.statusClass ? " " + space.statusClass : "");
    detailOwner.textContent = space.owner;
    detailDesc.textContent = space.desc;

    detailList.innerHTML = "";
    space.list.forEach(function (row) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.textContent = row[0];
      li.appendChild(label);
      li.appendChild(document.createTextNode(row[1]));
      detailList.appendChild(li);
    });

    detailJump.textContent = space.jumpLabel;
    detailJump.dataset.jump = space.jump;

    if (scroll && window.matchMedia("(max-width: 860px)").matches) {
      detailCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  detailJump.addEventListener("click", function () {
    activateTab(detailJump.dataset.jump || "status", false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ───────────────────────── 모션 토글 ───────────────────────── */
  var motionToggle = document.getElementById("motionToggle");
  var motionLabel = document.getElementById("motionLabel");

  motionToggle.addEventListener("click", function () {
    var on = motionToggle.getAttribute("aria-pressed") === "true";
    on = !on;
    motionToggle.setAttribute("aria-pressed", on ? "true" : "false");
    motionLabel.textContent = on ? "모션 ON" : "모션 OFF";
    pinsBox.classList.toggle("no-motion", !on);
  });

  /* ───────────────────────── 메모 (localStorage) ───────────────────────── */
  var KEY = "nabi-office-memos-v1";
  var memoForm = document.getElementById("memoForm");
  var memoInput = document.getElementById("memoInput");
  var memoList = document.getElementById("memoList");
  var memoEmpty = document.getElementById("memoEmpty");
  var memoCount = document.getElementById("memoCount");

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
    } catch (e) {
      /* 저장 공간이 막힌 브라우저에서는 조용히 넘어갑니다 */
    }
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

      var text = document.createElement("div");
      text.className = "memo-text";
      text.appendChild(document.createTextNode(memo.text));
      var time = document.createElement("span");
      time.className = "memo-time";
      time.textContent = formatTime(memo.at);
      text.appendChild(time);

      var del = document.createElement("button");
      del.type = "button";
      del.className = "del-btn";
      del.setAttribute("aria-label", "메모 삭제");
      del.textContent = "×";
      del.addEventListener("click", function () {
        var next = loadMemos().filter(function (m) { return m.id !== memo.id; });
        saveMemos(next);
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
    if (!value) {
      memoInput.focus();
      return;
    }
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

  /* ───────────────────────── 시작 ───────────────────────── */
  var fromHash = (location.hash || "").replace("#", "");
  if (["office", "meeting", "work", "status", "memo"].indexOf(fromHash) !== -1) {
    activateTab(fromHash, false);
  }
  selectSpace("command", false);
  renderMemos();
})();
