/* 데모 전용: 릴레이 서버 대신 고정 응답을 돌려주는 fetch 대역.
   app.js는 수정하지 않고 그대로 실행해 렌더링을 점검한다. */
(function () {
  'use strict';

  var now = Date.now();
  function iso(minutesAgo) {
    return new Date(now - minutesAgo * 60000).toISOString();
  }

  var MEETING = 'demo-meeting';
  var items = [
    {
      id: 's1', source: 'web', status: 'done',
      body: '이번 주 후보 중 조건에 맞는 곳은 몇 개야?', message: '이번 주 후보 중 조건에 맞는 곳은 몇 개야?',
      topic: null, meeting_id: null, turn_index: null, max_turns: null, turns_left: 0,
      created_at: iso(9), replied_at: iso(8), reply: '조건에 맞는 곳은 3곳입니다. 후보 5곳 중 2곳은 면적 기준에서 벗어났어요.',
      acked: false, acked_at: null,
    },
    {
      id: 'm1', source: 'agent-room', status: 'done',
      body: '[자동 회의 1/4] 주제: 노후도와 방 크기를 우선할까, 공용시설을 우선할까?',
      message: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?', topic: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?',
      meeting_id: MEETING, turn_index: 1, max_turns: 4, turns_left: 3,
      created_at: iso(6), replied_at: iso(5),
      reply: '노후도와 방 크기를 먼저 보는 쪽이 좋습니다. 관리비와 냉난방 효율이 실제 생활비를 좌우하기 때문입니다.',
      acked: false, acked_at: null,
    },
    {
      id: 'm2', source: 'pickle', status: 'done',
      body: '[자동 회의 2/4] 주제: 노후도와 방 크기를 우선할까, 공용시설을 우선할까?\n\n[직전 의견]\n…',
      message: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?', topic: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?',
      meeting_id: MEETING, turn_index: 2, max_turns: 4, turns_left: 2,
      created_at: iso(4), replied_at: iso(3),
      reply: '동의합니다. 다만 후보 5곳 중 2곳은 면적 기준을 이미 넘습니다. 그 둘은 공용시설을 비교 기준으로 삼아도 좋겠습니다.',
      acked: false, acked_at: null,
    },
    {
      id: 'm3', source: 'agent-room', status: 'pending',
      body: '[자동 회의 3/4] 주제: 노후도와 방 크기를 우선할까, 공용시설을 우선할까?\n\n[직전 의견]\n…',
      message: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?', topic: '노후도와 방 크기를 우선할까, 공용시설을 우선할까?',
      meeting_id: MEETING, turn_index: 3, max_turns: 4, turns_left: 1,
      created_at: iso(2), replied_at: null, reply: null, acked: false, acked_at: null,
    },
  ];

  var counter = 0;

  function json(data, status) {
    return Promise.resolve(
      new Response(JSON.stringify(data), {
        status: status || 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  }

  window.fetch = function (url, init) {
    var path = String(url).replace('https://mock.relay.local', '');
    var method = (init && init.method) || 'GET';
    var body = init && init.body ? JSON.parse(init.body) : null;

    if (path.indexOf('/api/muse-chat/replies') === 0) {
      return json({ items: items.slice(), server_time: new Date().toISOString() });
    }
    if (path.indexOf('/api/agent-chat/feed') === 0) {
      return json({ items: items.slice(), server_time: new Date().toISOString() });
    }
    if (path.indexOf('/api/muse-chat/ack') === 0 && method === 'POST') {
      (body.ids || []).forEach(function (id) {
        items.forEach(function (item) {
          if (item.id === id) { item.acked = true; item.acked_at = new Date().toISOString(); }
        });
      });
      return json({ ok: true, acked: body.ids || [], missing: [] });
    }
    if (path.indexOf('/api/muse-chat/send') === 0 && method === 'POST') {
      counter += 1;
      var turns = body.meeting_turns || 1;
      var item = {
        id: 'new-' + counter, source: turns > 1 ? 'agent-room' : 'web', status: 'pending',
        body: turns > 1 ? '[자동 회의 1/' + turns + '] 주제: ' + body.message : body.message,
        message: body.message, topic: turns > 1 ? body.message : null,
        meeting_id: turns > 1 ? 'demo-new-' + counter : null,
        turn_index: turns > 1 ? 1 : null, max_turns: turns > 1 ? turns : null,
        turns_left: turns > 1 ? turns - 1 : 0,
        created_at: new Date().toISOString(), replied_at: null, reply: null, acked: false, acked_at: null,
      };
      items.push(item);
      return json({ ok: true, item: item, server_time: item.created_at });
    }
    return json({ detail: 'not found' }, 404);
  };

  sessionStorage.setItem('ai-office.token', 'demo-session-token');
})();
