/* 나비 오피스 — 꼭지별 공개 현황판 (status.json 연동) */
(function () {
  "use strict";

  var DATA_URL = "./status.json";
  var KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  var WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
  var state = { data: null, taskFilter: "all" };

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(n) { return n < 10 ? "0" + n : "" + n; }

  /* ── 날짜 (모두 KST 기준) ── */
  function kstNow() { return new Date(Date.now() + KST_OFFSET_MS); }

  function parseYmd(ymd) {
    var m = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null;
  }

  function daysUntil(ymd) {
    var target = parseYmd(ymd);
    if (target == null) return null;
    var now = kstNow();
    var today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return Math.round((target - today) / 86400000);
  }

  function ddayText(n) {
    if (n == null) return "—";
    if (n > 0) return "D-" + n;
    if (n === 0) return "D-DAY";
    return "D+" + Math.abs(n);
  }

  function md(ymd) {
    var m = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (+m[2]) + "/" + (+m[3]) : String(ymd || "");
  }

  function weekdayOf(ymd) {
    var t = parseYmd(ymd);
    return t == null ? "" : WEEKDAYS[new Date(t).getUTCDay()];
  }

  function kstParts(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return null;
    var k = new Date(d.getTime() + KST_OFFSET_MS);
    return {
      y: k.getUTCFullYear(), m: k.getUTCMonth() + 1, d: k.getUTCDate(),
      hh: k.getUTCHours(), mm: k.getUTCMinutes()
    };
  }

  function hhmm(p) { return pad2(p.hh) + ":" + pad2(p.mm); }

  /* ── 헤더 ── */
  function renderHeader(data) {
    var dd = data.dday || {};
    var date = dd.date || "2027-01-18";
    var n = daysUntil(date);
    $("ddayText").textContent = (dd.label || "출국") + " " + ddayText(n);
    $("ddayPill").title = [dd.route, date].filter(Boolean).join(" · ");

    var p = kstParts(data.updatedAt);
    $("syncPill").textContent = p ? "동기화 " + p.m + "/" + p.d + " " + hhmm(p) : "동기화 —";
    $("footUpdated").textContent = p
      ? "갱신 " + p.y + "." + pad2(p.m) + "." + pad2(p.d) + " " + hhmm(p)
      : "갱신 —";
  }

  /* ── 내 결정 ── */
  function renderDecisions(data) {
    var list = Array.isArray(data.decisions) ? data.decisions : [];
    $("decisionCount").textContent = list.length + "건";
    $("decisionList").innerHTML = list.map(function (d) {
      var tag;
      if (d.due) {
        var n = daysUntil(d.due);
        tag = '<span class="tag tag-warn">' + esc(md(d.due) + " 마감") + (n != null ? " · " + esc(ddayText(n)) : "") + "</span>";
      } else {
        tag = '<span class="tag">' + esc(d.tag || "선택") + "</span>";
      }
      return '<li class="decision' + (d.due ? " is-due" : "") + '">' +
        '<div class="decision-main">' +
          '<p class="decision-title">' + esc(d.title) + "</p>" +
          '<p class="decision-detail">' + esc(d.detail || "") + "</p>" +
        "</div>" + tag + "</li>";
    }).join("") || '<li class="empty">결정 대기 항목이 없어요.</li>';
  }

  /* ── 꼭지별 현황 ── */
  function normState(s) {
    if (s === "live" || s === "wait" || s === "done") return s;
    if (s === "hold") return "wait";
    return "wait";
  }

  /* status.json 에 tracks 가 없을 때 기존 필드에서 간단히 구성 */
  function fallbackTracks(data) {
    var parts = Array.isArray(data.parts) ? data.parts : [];
    var byId = {};
    parts.forEach(function (p) { byId[p.id] = p; });
    function pending(id) {
      var p = byId[id];
      if (!p || !Array.isArray(p.checklist)) return [];
      return p.checklist.filter(function (c) { return c && !c.done; }).map(function (c) { return c.text; });
    }
    var tasks = Array.isArray(data.tasks) ? data.tasks : [];
    function waitLike(re) {
      return tasks.filter(function (t) { return t.state === "wait" && re.test(t.text || ""); }).map(function (t) { return t.text; });
    }
    return [
      { id: "london", emoji: "✈️", title: "런던 출국", useDday: true, badgeTone: "accent",
        state: "비자 승인 완료", next: pending("london").slice(0, 4) },
      { id: "housing", emoji: "🏠", title: "보유 주택", badge: "검토 중", badgeTone: "slate",
        state: "실거래·자금 정리 완료", next: waitLike(/주택|대출|세무|근무처|협약/) },
      { id: "yearend", emoji: "📋", title: "연말·출국 전 준비", due: "2026-12-31", badgeTone: "warn",
        state: "고향사랑기부제 마감 전 선택 · 출국 전 준비 진행 중", next: waitLike(/고향|운전면허|MP3/) },
      { id: "routines", emoji: "🤖", title: "자동 루틴", badge: "손댈 것 없음", badgeTone: "ok",
        state: "평일 07:05 시장 브리핑·발표문·1분 영어 · 매일 출석체크 2건 · 월 10:00 출간 감시", next: [] }
    ];
  }

  function trackBadge(t, data) {
    if (t.useDday) return ddayText(daysUntil((data.dday && data.dday.date) || "2027-01-18"));
    if (t.due) {
      var n = daysUntil(t.due);
      return md(t.due) + " 마감" + (n != null ? " · " + ddayText(n) : "");
    }
    return t.badge || "";
  }

  function renderTracks(data) {
    var tracks = (Array.isArray(data.tracks) && data.tracks.length) ? data.tracks : fallbackTracks(data);
    $("trackGrid").innerHTML = tracks.map(function (t) {
      var tone = t.badgeTone || "slate";
      var badge = trackBadge(t, data);
      var next = Array.isArray(t.next) ? t.next.filter(Boolean) : [];
      var nextHtml = next.length
        ? '<div class="track-next-label">다음</div><ul class="track-next">' +
            next.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"
        : "";
      return '<article class="track tone-' + esc(tone) + '" data-track="' + esc(t.id || "") + '">' +
        '<div class="track-head">' +
          '<span class="track-emoji" aria-hidden="true">' + esc(t.emoji || "•") + "</span>" +
          '<h3 class="track-title">' + esc(t.title) + "</h3>" +
          (badge ? '<span class="track-badge">' + esc(badge) + "</span>" : "") +
        "</div>" +
        '<p class="track-state">' + esc(t.state || "") + "</p>" +
        nextHtml +
      "</article>";
    }).join("");
  }

  /* ── 시장 요약 ── */
  function dirClass(dir) {
    if (dir === "up") return "up";
    if (dir === "down") return "down";
    return "flat";
  }

  function shortLabel(label) {
    return String(label || "")
      .replace(/^국고\s*/, "")
      .replace(/^국채선물\s*/, "선물 ");
  }

  function statusClass(status) {
    return /정상/.test(String(status || "")) && !/부분/.test(String(status || "")) ? "is-ok" : "";
  }

  function metricChips(brief) {
    var rows = Array.isArray(brief && brief.rows) ? brief.rows : [];
    if (!rows.length) return "";
    var prefer = ["국고 3Y", "국고 10Y", "국고 30Y", "USD/KRW"];
    var picked = [];
    prefer.forEach(function (label) {
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].label === label) { picked.push(rows[i]); break; }
      }
    });
    rows.forEach(function (r) {
      if (picked.length < 4 && picked.indexOf(r) === -1) picked.push(r);
    });
    return picked.map(function (r) {
      return '<span class="mchip"><span class="mchip-label">' + esc(shortLabel(r.label)) + "</span>" +
        " <b>" + esc(r.value) + "</b> " +
        '<span class="' + dirClass(r.dir) + '">' + esc(r.chg || "") + "</span></span>";
    }).join("");
  }

  function briefBody(brief) {
    if (!brief) return "";
    var rows = Array.isArray(brief.rows) ? brief.rows : [];
    var warns = Array.isArray(brief.warnings) ? brief.warnings : [];
    var sums = Array.isArray(brief.summary) ? brief.summary : [];
    var html = "";
    if (warns.length) {
      html += '<ul class="mwarn">' + warns.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>";
    }
    if (rows.length) {
      html += '<table class="mtable"><thead><tr>' +
        '<th scope="col">지표</th><th scope="col" class="num">값</th><th scope="col" class="num">변동</th>' +
        "</tr></thead><tbody>" +
        rows.map(function (r) {
          return "<tr><th scope=\"row\">" + esc(r.label) + "</th>" +
            '<td class="num">' + esc(r.value) + "</td>" +
            '<td class="num ' + dirClass(r.dir) + '">' + esc(r.chg || "—") + "</td></tr>";
        }).join("") +
        "</tbody></table>";
    }
    if (sums.length) {
      html += '<ul class="msum">' + sums.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>";
    }
    return html;
  }

  function isHoliday(brief) {
    /* 세션 표시(session)만 본다 — asOf에는 전일 휴장 안내(예: '12/25 성탄절 휴장')가 섞여 개장일을 휴장으로 오판한다 */
    return /휴장/.test(String((brief && brief.session) || ""));
  }

  function renderMarket(data) {
    var brief = data.marketBrief || null;
    var archive = Array.isArray(data.marketArchive) ? data.marketArchive : [];

    /* 접힘 카드 (요약 탭) */
    var fold = $("marketFold");
    if (brief) {
      fold.hidden = false;
      $("marketFoldDate").textContent = md(brief.date) + " (" + weekdayOf(brief.date) + ")";
      var st = $("marketFoldStatus");
      st.hidden = false;
      var holiday = isHoliday(brief);
      st.textContent = holiday ? "휴장" : "개장";
      st.className = "fold-status" + (holiday ? "" : " is-open");
      $("marketFoldChips").innerHTML = metricChips(brief);
      $("marketFoldBody").innerHTML = briefBody(brief) +
        '<button class="btn-link" type="button" data-goto="market">시장·아카이브에서 전체 보기 →</button>';
    } else {
      fold.hidden = true;
    }

    /* 시장·아카이브 탭 */
    var current = $("marketCurrent");
    if (brief) {
      current.hidden = false;
      var bs = $("briefStatus");
      bs.hidden = false;
      bs.textContent = brief.status || "정상";
      bs.className = "mstatus " + statusClass(brief.status);
      $("briefMeta").textContent = [brief.session, brief.asOf].filter(Boolean).join(" · ");
      $("briefBody").innerHTML = briefBody(brief);
      $("briefFoot").textContent = [brief.source, brief.disclaimer].filter(Boolean).join(" · ");
    } else {
      current.hidden = true;
    }

    $("archiveCount").textContent = archive.length + "건";
    $("archiveList").innerHTML = archive.map(function (a, i) {
      var session = String(a.session || "").replace(/^\d{4}-\d{2}-\d{2}\s*(\([^)]*\))?\s*/, "");
      return '<li><details class="arch-item">' +
        "<summary>" +
          '<span class="arch-date">' + esc(md(a.date) + " (" + weekdayOf(a.date) + ")") + "</span>" +
          (i === 0 ? '<span class="arch-today">오늘</span>' : "") +
          '<span class="arch-session">' + esc(session || "07:05") + "</span>" +
          '<span class="mstatus ' + statusClass(a.status) + '">' + esc(a.status || "정상") + "</span>" +
          '<span class="fold-arrow" aria-hidden="true">▾</span>' +
        "</summary>" +
        '<div class="arch-body">' + briefBody(a) +
          (a.disclaimer ? '<p class="brief-foot">' + esc(a.disclaimer) + "</p>" : "") +
        "</div></details></li>";
    }).join("") || '<li class="empty">아카이브가 비어 있어요.</li>';
  }

  /* ── 전체 작업 ── */
  var STATE_META = {
    live: { label: "진행 중", cls: "live" },
    wait: { label: "대기", cls: "wait" },
    done: { label: "완료", cls: "done" }
  };

  function renderTasks(data) {
    var tasks = Array.isArray(data.tasks) ? data.tasks : [];
    var stats = data.stats || {};
    var counts = { live: 0, wait: 0, done: 0 };
    tasks.forEach(function (t) { counts[normState(t.state)]++; });

    $("cntAll").textContent = tasks.length;
    $("cntLive").textContent = counts.live;
    $("cntWait").textContent = counts.wait;
    $("cntDone").textContent = counts.done;
    $("tasksStats").textContent = "완료 " + (counts.done || stats.completed || 0) +
      " · 진행 " + (counts.live || stats.running || 0) +
      " · 대기 " + (counts.wait || stats.waiting || 0);

    var order = state.taskFilter === "all" ? ["live", "wait", "done"] : [state.taskFilter];
    var html = "";
    order.forEach(function (s) {
      var items = tasks.filter(function (t) { return normState(t.state) === s; }).reverse();
      if (!items.length) return;
      html += '<section class="task-group">' +
        '<h3 class="task-group-title"><span class="gdot ' + STATE_META[s].cls + '"></span>' +
        STATE_META[s].label + ' <span class="gcount">' + items.length + "</span></h3>" +
        '<ul class="task-list">' +
        items.map(function (t) {
          return '<li class="task task-' + s + '">' +
            '<span class="task-text">' + esc(t.text) + "</span>" +
            (t.label ? '<span class="task-label">' + esc(t.label) + "</span>" : "") +
            "</li>";
        }).join("") +
        "</ul></section>";
    });
    $("taskGroups").innerHTML = html || '<p class="empty">표시할 작업이 없어요.</p>';
  }

  /* ── 탭 ── */
  var TABS = ["summary", "market", "tasks"];

  function setTab(name, opts) {
    if (TABS.indexOf(name) === -1) name = "summary";
    var tabs = document.querySelectorAll(".tab");
    var panels = document.querySelectorAll(".panel");
    Array.prototype.forEach.call(tabs, function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    Array.prototype.forEach.call(panels, function (p) {
      var on = p.getAttribute("data-panel") === name;
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });
    if (!opts || !opts.silent) {
      try { history.replaceState(null, "", "#" + name); } catch (e) { /* noop */ }
      window.scrollTo(0, 0);
    }
  }

  /* ── 초기화 ── */
  function load() {
    fetch(DATA_URL + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        state.data = data;
        renderHeader(data);
        renderDecisions(data);
        renderTracks(data);
        renderMarket(data);
        renderTasks(data);
        $("loadError").hidden = true;
      })
      .catch(function (err) {
        var box = $("loadError");
        box.hidden = false;
        var detail = box.querySelector(".load-error-detail");
        if (detail) detail.textContent = "(" + String((err && err.message) || err) + ")";
      });
  }

  function init() {
    var tabs = document.querySelectorAll(".tab");
    Array.prototype.forEach.call(tabs, function (btn, i) {
      btn.addEventListener("click", function () { setTab(btn.getAttribute("data-tab")); });
      btn.addEventListener("keydown", function (ev) {
        if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
        ev.preventDefault();
        var next = (i + (ev.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        setTab(tabs[next].getAttribute("data-tab"), { silent: true });
        tabs[next].focus();
      });
    });

    $("taskFilters").addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("button[data-filter]") : null;
      if (!btn) return;
      state.taskFilter = btn.getAttribute("data-filter") || "all";
      var all = document.querySelectorAll("#taskFilters .filter");
      Array.prototype.forEach.call(all, function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (state.data) renderTasks(state.data);
    });

    document.addEventListener("click", function (ev) {
      var go = ev.target.closest ? ev.target.closest("[data-goto]") : null;
      if (!go) return;
      setTab(go.getAttribute("data-goto"));
    });

    window.addEventListener("hashchange", function () {
      setTab((location.hash || "").replace(/^#/, ""), { silent: true });
    });

    setTab((location.hash || "").replace(/^#/, "") || "summary", { silent: true });
    load();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
