/**
 * AI 비서실 웹 회의실
 * - Google 로그인 → 24시간 세션 토큰(sessionStorage에만 저장)
 * - 탭 1 비서실 지시: 1회 질문 / 자동 회의(3·6·9턴), 25초 폴링, 화면에 보이면 자동 ack
 * - 탭 2 에이전트 채팅방: 28초마다 피드 동기화, 3인(메타 뮤즈·공명·나비) 말풍선
 */
(function () {
  'use strict';

  var CONFIG = window.ROOM_CONFIG || {};
  var BASE = String(CONFIG.RELAY_BASE_URL || '').trim().replace(/\/+$/, '');
  var CLIENT_ID = String(CONFIG.GOOGLE_CLIENT_ID || '').trim();

  var TOKEN_KEY = 'ai-office.token';
  var MODE_KEY = 'ai-office.mode';
  var TURNS_KEY = 'ai-office.turns';

  var DESK_POLL_MS = 25000;
  var ROOM_POLL_MS = 28000;
  // 3인 순환(메타 뮤즈 → 공명 → 나비)이라 3의 배수만 둔다.
  var TURN_CHOICES = [3, 6, 9];
  var DEFAULT_TURNS = 6;
  var SOURCE_NAMES = { 'agent-room': '메타 뮤즈', gongmyeong: '공명', pickle: '나비(피클)' };

  var state = {
    token: '',
    tab: 'desk',
    mode: 'single',
    turns: 6,
    deskItems: [],
    roomItems: [],
    ackedIds: new Set(),
    timers: [],
    googleReady: false,
    busy: false,
  };

  var el = {};

  // ---------------------------------------------------------------------
  // 작은 도구들
  // ---------------------------------------------------------------------

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function timeLabel(iso) {
    if (!iso) return '';
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    var hh = String(date.getHours()).padStart(2, '0');
    var mm = String(date.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function clockLabel() {
    var now = new Date();
    return timeLabel(now.toISOString());
  }

  function toast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      el.toast.hidden = true;
    }, 2600);
  }

  function setStatusDot(mode) {
    if (!el.statusDot) return;
    el.statusDot.classList.toggle('is-ok', mode === 'ok');
    el.statusDot.classList.toggle('is-bad', mode === 'bad');
  }

  function setSyncNote(text) {
    if (el.syncNote) el.syncNote.textContent = text || '';
  }

  // ---------------------------------------------------------------------
  // 세션·API
  // ---------------------------------------------------------------------

  function getToken() {
    return state.token || sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    state.token = token || '';
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }

  function AuthError() {
    this.name = 'AuthError';
    this.message = 'unauthorized';
  }
  AuthError.prototype = Object.create(Error.prototype);

  async function api(path, options) {
    options = options || {};
    var method = options.method || 'GET';
    var headers = {};
    var init = { method: method, headers: headers };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }
    if (options.auth !== false) {
      var token = getToken();
      if (!token) throw new AuthError();
      headers.Authorization = 'Bearer ' + token;
    }

    var response;
    try {
      response = await fetch(BASE + path, init);
    } catch (error) {
      throw new Error('릴레이 서버에 연결하지 못했어요.');
    }

    if (response.status === 401 && options.auth !== false) {
      handleLogout('세션이 만료됐어요. 다시 로그인해 주세요.');
      throw new AuthError();
    }

    var data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      var failure = new Error((data && data.detail) || '요청을 처리하지 못했어요.');
      failure.status = response.status;
      failure.retryAfter = response.headers.get('Retry-After');
      throw failure;
    }
    return data || {};
  }

  // ---------------------------------------------------------------------
  // 로그인 화면
  // ---------------------------------------------------------------------

  function showLoginError(message) {
    if (!el.loginError) return;
    el.loginError.textContent = message || '';
    el.loginError.hidden = !message;
  }

  function initLogin() {
    var configured = Boolean(BASE && CLIENT_ID);
    if (el.configHint) el.configHint.hidden = configured;
    if (!configured) return;
    // 로그아웃 뒤 다시 그릴 때 버튼이 중복되지 않게 비운다.
    if (el.gsi) el.gsi.innerHTML = '';

    var waited = 0;
    var ticker = window.setInterval(function () {
      waited += 200;
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.clearInterval(ticker);
        try {
          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: onGoogleCredential,
            auto_select: false,
            cancel_on_tap_outside: true,
          });
          window.google.accounts.id.renderButton(el.gsi, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            shape: 'pill',
            text: 'signin_with',
            locale: 'ko',
          });
          state.googleReady = true;
        } catch (error) {
          showLoginError('Google 로그인을 준비하지 못했어요.');
        }
      } else if (waited > 12000) {
        window.clearInterval(ticker);
        showLoginError('Google 로그인 스크립트를 불러오지 못했어요. 네트워크를 확인해 주세요.');
      }
    }, 200);
  }

  async function onGoogleCredential(response) {
    if (!response || !response.credential) return;
    showLoginError('');
    try {
      var result = await fetch(BASE + '/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });
      if (result.status === 403) {
        showLoginError('이 Google 계정은 허용 목록에 없어요.');
        return;
      }
      if (!result.ok) {
        showLoginError('로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.');
        return;
      }
      var data = await result.json();
      if (!data || !data.token) {
        showLoginError('로그인 응답이 올바르지 않아요.');
        return;
      }
      setToken(data.token);
      enterRoom();
    } catch (error) {
      showLoginError('릴레이 서버에 연결하지 못했어요.');
    }
  }

  function handleLogout(message) {
    setToken('');
    stopLoops();
    state.deskItems = [];
    state.roomItems = [];
    state.ackedIds = new Set();
    if (el.deskList) el.deskList.innerHTML = '';
    if (el.roomList) el.roomList.innerHTML = '';
    if (el.roomView) el.roomView.hidden = true;
    if (el.loginView) el.loginView.hidden = false;
    if (message) showLoginError(message);
    setSyncNote('');
    setStatusDot('');
    // 세션만 있던 채로 시작한 경우에도 로그아웃 후 다시 로그인할 수 있게 한다.
    initLogin();
  }

  function enterRoom() {
    showLoginError('');
    if (el.loginView) el.loginView.hidden = true;
    if (el.roomView) el.roomView.hidden = false;
    switchTab('desk', true);
    startLoops();
    refreshAll();
  }

  // ---------------------------------------------------------------------
  // 폴링
  // ---------------------------------------------------------------------

  function stopLoops() {
    state.timers.forEach(function (timer) {
      window.clearInterval(timer);
    });
    state.timers = [];
  }

  function startLoops() {
    stopLoops();
    state.timers.push(
      window.setInterval(function () {
        if (!document.hidden && state.tab === 'desk') pollDesk();
      }, DESK_POLL_MS)
    );
    state.timers.push(
      window.setInterval(function () {
        if (!document.hidden && state.tab === 'room') syncRoom();
      }, ROOM_POLL_MS)
    );
  }

  function refreshAll() {
    pollDesk();
    syncRoom();
  }

  async function pollDesk() {
    try {
      var data = await api('/api/muse-chat/replies?limit=100');
      state.deskItems = (data.items || []).filter(function (item) {
        return item.turn_index == null || item.turn_index === 1;
      });
      renderDesk();
      setStatusDot('ok');
      setSyncNote('지시 ' + clockLabel() + ' 동기화');
    } catch (error) {
      if (error instanceof AuthError) return;
      setStatusDot('bad');
      setSyncNote('연결이 잠시 끊겼어요');
    }
  }

  async function syncRoom() {
    try {
      var data = await api('/api/agent-chat/feed?limit=200');
      state.roomItems = data.items || [];
      renderRoom();
      setStatusDot('ok');
      setSyncNote('채팅방 ' + clockLabel() + ' 동기화');
    } catch (error) {
      if (error instanceof AuthError) return;
      setStatusDot('bad');
      setSyncNote('연결이 잠시 끊겼어요');
    }
  }

  // ---------------------------------------------------------------------
  // 공통 렌더링
  // ---------------------------------------------------------------------

  function meetingBadge(item) {
    if (item.turn_index == null || !item.max_turns) return '';
    return '<span class="badge">회의 ' + item.turn_index + '/' + item.max_turns + '</span>';
  }

  function topicText(item) {
    var text = item.topic || item.message || item.body || '';
    // 서버가 붙인 1턴 머리말은 화면에서 떼고 주제 원문만 보여 준다.
    return String(text).replace(/^\[자동 회의\s*\d+\s*\/\s*\d+\]\s*주제:\s*/, '');
  }

  function myBubble(item) {
    var isMeeting = item.turn_index != null && item.max_turns;
    var badge = isMeeting ? meetingBadge(item) : '<span class="badge badge-quiet">1회 질문</span>';
    return (
      '<div class="msg me">' +
      '<div class="msg-meta">' + badge + '<span class="time">' + escapeHtml(timeLabel(item.created_at)) + '</span></div>' +
      '<div class="bubble bubble-me">' + escapeHtml(topicText(item)) + '</div>' +
      '</div>'
    );
  }

  function speakerName(item) {
    var speaker = String(item.speaker == null ? '' : item.speaker).trim();
    if (speaker) return speaker;
    return SOURCE_NAMES[item.source] || '메타 뮤즈';
  }

  function speakerClass(item) {
    var speaker = String(item.speaker == null ? '' : item.speaker).trim();
    if (speaker.indexOf('공명') >= 0 || item.source === 'gongmyeong') return 'gongmyeong';
    if (speaker.indexOf('나비') >= 0 || speaker.indexOf('피클') >= 0 || item.source === 'pickle') return 'pickle';
    return 'muse';
  }

  function agentBubble(item) {
    var cls = speakerClass(item);
    var name = speakerName(item);
    var roleTag = cls === 'gongmyeong' ? '<span class="badge badge-gongmyeong">분석</span>' : '';
    var badge = meetingBadge(item);
    return (
      '<div class="msg agent ' + cls + '">' +
      '<div class="msg-meta"><span class="speaker">' + escapeHtml(name) + '</span>' + roleTag + badge +
      '<span class="time">' + escapeHtml(timeLabel(item.replied_at || item.created_at)) + '</span></div>' +
      '<div class="bubble bubble-' + cls + '">' + escapeHtml(item.reply || '') + '</div>' +
      '</div>'
    );
  }

  function waitingLine() {
    return (
      '<div class="status-line"><span class="typing"><i></i><i></i><i></i></span>' +
      '<span>다음 답변을 기다려요</span></div>'
    );
  }

  function relayLine(item) {
    var target = speakerName(item);
    var verb = item.status === 'pending' ? '전달 중' : '전달 완료';
    return (
      '<div class="relay-line" role="note">' +
      '<span>🤝 회의 ' + (item.turn_index || '') + '/' + (item.max_turns || '') +
      ' · ' + escapeHtml(target) + '에게 ' + verb + '</span>' +
      '</div>'
    );
  }

  // 공명이 1회 질문을 [CALL:NABI]/[CALL:MUSE] 로 넘긴 항목.
  // 내 질문을 다시 그리지 않고 "공명 → 담당" 한 줄만 남긴다.
  function delegatedLine(item) {
    var target = SOURCE_NAMES[item.source] || '담당';
    var verb = item.status === 'pending' ? '에게 넘겨 처리 중' : '에게 넘김';
    return (
      '<div class="relay-line" role="note">' +
      '<span>🔀 공명 → ' + escapeHtml(target) + verb + '</span>' +
      '</div>'
    );
  }

  function isNearBottom(node) {
    if (!node) return true;
    return node.scrollHeight - node.scrollTop - node.clientHeight < 90;
  }

  function scrollToBottom(node, force) {
    if (!node) return;
    if (force || isNearBottom(node)) node.scrollTop = node.scrollHeight;
  }

  // ---------------------------------------------------------------------
  // 탭 1: 비서실 지시
  // ---------------------------------------------------------------------

  function renderDesk() {
    if (!el.deskList) return;
    var node = el.deskList;
    var stick = isNearBottom(node);

    if (!state.deskItems.length) {
      node.innerHTML = '<p class="empty-state">아직 지시가 없어요. 한 줄 적으면 공명이 먼저 답하고, 필요하면 나비·메타 뮤즈에게 넘깁니다.</p>';
      return;
    }

    var html = state.deskItems
      .map(function (item) {
        var block = item.delegated_by ? delegatedLine(item) : myBubble(item);
        if (item.reply) {
          block += agentBubble(item);
        } else if (item.status === 'pending') {
          block += waitingLine();
        } else if (item.turn_index != null && item.max_turns) {
          block +=
            '<div class="status-line subtle">회의는 에이전트 채팅방에서 이어져요 (' +
            item.turn_index + '/' + item.max_turns + ')</div>';
        }
        return block;
      })
      .join('');

    node.innerHTML = html;
    scrollToBottom(node, stick);
    ackVisibleDeskItems();
  }

  function ackVisibleDeskItems() {
    if (state.tab !== 'desk' || document.hidden) return;
    var ids = state.deskItems
      .filter(function (item) {
        return item.reply && !item.acked && !state.ackedIds.has(item.id);
      })
      .map(function (item) {
        return item.id;
      });
    if (!ids.length) return;
    ids.forEach(function (id) {
      state.ackedIds.add(id);
    });
    api('/api/muse-chat/ack', { method: 'POST', body: { ids: ids } }).catch(function (error) {
      if (error instanceof AuthError) return;
      ids.forEach(function (id) {
        state.ackedIds.delete(id);
      });
    });
  }

  // ---------------------------------------------------------------------
  // 탭 2: 에이전트 채팅방
  // ---------------------------------------------------------------------

  function renderRoom() {
    if (!el.roomList) return;
    var node = el.roomList;
    var stick = isNearBottom(node);

    if (!state.roomItems.length) {
      node.innerHTML = '<p class="empty-state">회의가 시작되면 공명·나비·메타 뮤즈의 대화가 여기에 쌓입니다.</p>';
      return;
    }

    var html = state.roomItems
      .map(function (item) {
        var block = '';
        if (item.delegated_by) {
          block += delegatedLine(item);
        } else if (item.turn_index != null && item.turn_index >= 2) {
          block += relayLine(item);
        } else {
          block += myBubble(item);
        }
        if (item.reply) {
          block += agentBubble(item);
        } else if (item.status === 'pending' && !(item.turn_index != null && item.turn_index >= 2)) {
          block += waitingLine();
        }
        return block;
      })
      .join('');

    node.innerHTML = html;
    scrollToBottom(node, stick);
  }

  // ---------------------------------------------------------------------
  // 탭 전환
  // ---------------------------------------------------------------------

  function switchTab(tab, immediate) {
    state.tab = tab === 'room' ? 'room' : 'desk';
    var isDesk = state.tab === 'desk';
    if (el.tabDesk) el.tabDesk.hidden = !isDesk;
    if (el.tabRoom) el.tabRoom.hidden = isDesk;
    if (el.tabBtnDesk) {
      el.tabBtnDesk.classList.toggle('is-active', isDesk);
      el.tabBtnDesk.setAttribute('aria-selected', String(isDesk));
    }
    if (el.tabBtnRoom) {
      el.tabBtnRoom.classList.toggle('is-active', !isDesk);
      el.tabBtnRoom.setAttribute('aria-selected', String(!isDesk));
    }
    if (immediate) {
      if (isDesk) pollDesk();
      else syncRoom();
    } else if (isDesk) {
      renderDesk();
      ackVisibleDeskItems();
    } else {
      renderRoom();
      syncRoom();
    }
  }

  // ---------------------------------------------------------------------
  // 입력창
  // ---------------------------------------------------------------------

  function applyModeUI() {
    if (el.modeGroup) {
      el.modeGroup.querySelectorAll('[data-mode]').forEach(function (button) {
        button.classList.toggle('is-active', button.dataset.mode === state.mode);
      });
    }
    if (el.turnPills) {
      el.turnPills.hidden = state.mode !== 'meeting';
      el.turnPills.querySelectorAll('[data-turns]').forEach(function (button) {
        button.classList.toggle('is-active', Number(button.dataset.turns) === state.turns);
      });
    }
    if (el.messageInput) {
      el.messageInput.placeholder =
        state.mode === 'meeting'
          ? '회의 주제 (' + state.turns + '턴 자동 회의)'
          : '비서실에 지시할 내용';
    }
  }

  function setMode(mode) {
    state.mode = mode === 'meeting' ? 'meeting' : 'single';
    sessionStorage.setItem(MODE_KEY, state.mode);
    applyModeUI();
  }

  function setTurns(turns) {
    var value = TURN_CHOICES.indexOf(Number(turns)) >= 0 ? Number(turns) : DEFAULT_TURNS;
    state.turns = value;
    sessionStorage.setItem(TURNS_KEY, String(value));
    applyModeUI();
  }

  function restorePrefs() {
    var savedMode = sessionStorage.getItem(MODE_KEY);
    var savedTurns = Number(sessionStorage.getItem(TURNS_KEY));
    state.mode = savedMode === 'meeting' ? 'meeting' : 'single';
    state.turns = TURN_CHOICES.indexOf(savedTurns) >= 0 ? savedTurns : DEFAULT_TURNS;
    applyModeUI();
  }

  function autoGrow() {
    if (!el.messageInput) return;
    el.messageInput.style.height = 'auto';
    el.messageInput.style.height = Math.min(el.messageInput.scrollHeight, 140) + 'px';
    updateSendState();
  }

  function updateSendState() {
    if (!el.sendBtn || !el.messageInput) return;
    el.sendBtn.disabled = state.busy || !el.messageInput.value.trim();
  }

  var FAST_POLL_STEPS = 8;
  var FAST_POLL_MS = 1200;

  function sleep(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  // 공명 자동응답처럼 몇 초 안에 답이 오는 항목만 짧은 간격으로 몇 번 더 확인한다.
  async function waitForDeskReply(itemId) {
    if (!itemId) return;
    for (var i = 0; i < FAST_POLL_STEPS; i += 1) {
      if (document.hidden) return;
      await sleep(FAST_POLL_MS);
      await pollDesk();
      var found = state.deskItems.filter(function (row) {
        return row.id === itemId;
      })[0];
      if (found && found.reply) return;
    }
  }

  async function sendMessage() {
    if (!el.messageInput || state.busy) return;
    var message = el.messageInput.value.trim();
    if (!message) return;
    var meetingTurns = state.mode === 'meeting' ? state.turns : 1;

    state.busy = true;
    updateSendState();
    el.sendBtn.textContent = '보내는 중';
    try {
      var sent = await api('/api/muse-chat/send', {
        method: 'POST',
        body: { message: message, meeting_turns: meetingTurns },
      });
      var sentItem = (sent && sent.item) || {};
      var autoAnswered = Boolean(sent && sent.gongmyeong_auto);
      el.messageInput.value = '';
      autoGrow();
      await pollDesk();
      scrollToBottom(el.deskList, true);
      toast(
        meetingTurns > 1
          ? '자동 회의 ' + meetingTurns + '턴을 시작했어요'
          : autoAnswered
            ? '공명에게 물었어요 — 곧 답해요'
            : '지시를 보냈어요'
      );
      if (autoAnswered) waitForDeskReply(sentItem.id);
      if (meetingTurns > 1) syncRoom();
    } catch (error) {
      if (error instanceof AuthError) return;
      if (error.status === 429) {
        toast('요청이 너무 잦아요. ' + (error.retryAfter || '잠시') + '초 뒤 다시 시도해 주세요.');
      } else if (error.status === 422) {
        toast('내용을 확인해 주세요. (1~10턴만 가능)');
      } else {
        toast(error.message || '보내지 못했어요.');
      }
    } finally {
      state.busy = false;
      el.sendBtn.textContent = '보내기';
      updateSendState();
    }
  }

  // ---------------------------------------------------------------------
  // 이벤트 연결
  // ---------------------------------------------------------------------

  function bind() {
    if (el.modeGroup) {
      el.modeGroup.addEventListener('click', function (event) {
        var button = event.target.closest('[data-mode]');
        if (!button) return;
        setMode(button.dataset.mode);
      });
    }
    if (el.turnPills) {
      el.turnPills.addEventListener('click', function (event) {
        var button = event.target.closest('[data-turns]');
        if (!button) return;
        setTurns(button.dataset.turns);
      });
    }
    if (el.sendBtn) el.sendBtn.addEventListener('click', sendMessage);
    if (el.messageInput) {
      el.messageInput.addEventListener('input', autoGrow);
      el.messageInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          sendMessage();
        }
      });
    }
    if (el.logoutBtn) {
      el.logoutBtn.addEventListener('click', function () {
        handleLogout('');
        toast('로그아웃했어요');
      });
    }
    if (el.tabBtnDesk) el.tabBtnDesk.addEventListener('click', function () { switchTab('desk'); });
    if (el.tabBtnRoom) el.tabBtnRoom.addEventListener('click', function () { switchTab('room'); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      if (state.tab === 'desk') pollDesk();
      else syncRoom();
    });
  }

  // ---------------------------------------------------------------------
  // 시작
  // ---------------------------------------------------------------------

  function cacheElements() {
    var ids = {
      loginView: 'login-view',
      roomView: 'room-view',
      configHint: 'config-hint',
      loginError: 'login-error',
      gsi: 'gsi-button',
      statusDot: 'status-dot',
      syncNote: 'sync-note',
      logoutBtn: 'logout-btn',
      tabDesk: 'tab-desk',
      tabRoom: 'tab-room',
      tabBtnDesk: 'tab-btn-desk',
      tabBtnRoom: 'tab-btn-room',
      deskList: 'desk-list',
      roomList: 'room-list',
      modeGroup: 'mode-group',
      turnPills: 'turn-group',
      messageInput: 'message-input',
      sendBtn: 'send-btn',
      toast: 'toast',
    };
    Object.keys(ids).forEach(function (key) {
      el[key] = $(ids[key]);
    });
  }

  async function boot() {
    cacheElements();
    restorePrefs();
    bind();
    autoGrow();

    var token = sessionStorage.getItem(TOKEN_KEY) || '';
    if (token) {
      state.token = token;
      try {
        await api('/api/muse-chat/replies?limit=1');
        enterRoom();
        return;
      } catch (error) {
        if (error instanceof AuthError) return; // handleLogout이 화면을 이미 되돌린다
        // 서버가 잠깐 안 될 때는 로그인 화면으로 가지 않고 토큰을 유지한다.
        if (el.loginView) el.loginView.hidden = true;
        if (el.roomView) el.roomView.hidden = false;
        switchTab('desk', true);
        startLoops();
        setStatusDot('bad');
        setSyncNote('릴레이에 연결하는 중');
        return;
      }
    }
    initLogin();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
