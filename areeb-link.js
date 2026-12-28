/* areeb-link.js — محرك ربط ثنائي الطبقة (ES5 بالكامل) لتلفزيون Dansat / TV Bro */
(function (global) {
  'use strict';

  var DEFAULT_CONFIG = {
    appPrefix: 'areeb-jrn-v2',
    /* خادم الجسر الاحتياطي عبر HTTPS — يمكن استبداله لاحقاً بـ Cloudflare Worker خاص بك */
    relayBase: 'https://ntfy.sh',
    peerTimeoutMs: 6000,
    hostRelayDelayMs: 1200,
    sseOpenTimeoutMs: 5000,
    pollIntervalMs: 1800,
    idlePollIntervalMs: 3500,
    heartbeatPeerMs: 5000,
    heartbeatRelayMs: 10000,
    helloRetryMs: 2500,
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.cloudflare.com:3478' }
    ]
  };

  var state = {
    role: '',
    roomCode: '',
    sessionId: '',
    transport: 'none', /* 'peerjs' | 'relay-sse' | 'relay-poll' | 'none' */
    connected: false,
    stopped: true,
    seq: 0,
    lastMsgId: '',
    lastActivityAt: 0,
    seenIds: {},
    seenCount: 0,
    sseErrors: 0,
    peer: null,
    conn: null,
    es: null,
    activeXhr: null,
    timers: {},
    logs: [],
    callbacks: {},
    cfg: DEFAULT_CONFIG
  };

  function nowMs() {
    return new Date().getTime();
  }

  function makeId() {
    return String(nowMs()) + '-' + String(Math.floor(Math.random() * 1000000));
  }

  function sanitizeRoom(raw) {
    var s = String(raw || '').replace(/[^0-9]/g, '');
    return s.length > 4 ? s.slice(-4) : s;
  }

  function log(msg) {
    var d = new Date();
    var hh = ('0' + d.getHours()).slice(-2);
    var mm = ('0' + d.getMinutes()).slice(-2);
    var ss = ('0' + d.getSeconds()).slice(-2);
    var line = '[' + hh + ':' + mm + ':' + ss + '] ' + msg;
    state.logs.push(line);
    if (state.logs.length > 40) {
      state.logs.shift();
    }
    if (state.callbacks && typeof state.callbacks.onLog === 'function') {
      try { state.callbacks.onLog(line, state.logs.slice()); } catch (e) {}
    }
  }

  function emitStatus(status, transport, detail) {
    state.connected = (status === 'connected');
    if (transport) {
      state.transport = transport;
    }
    if (state.callbacks && typeof state.callbacks.onStatus === 'function') {
      try {
        state.callbacks.onStatus(status, state.transport, detail || '');
      } catch (e) {}
    }
  }

  function clearTimer(name) {
    if (state.timers[name]) {
      clearTimeout(state.timers[name]);
      clearInterval(state.timers[name]);
      state.timers[name] = null;
    }
  }

  function clearAllTimers() {
    var k;
    for (k in state.timers) {
      if (state.timers.hasOwnProperty(k)) {
        clearTimer(k);
      }
    }
  }

  function markSeen(id) {
    if (!id) return false;
    if (state.seenIds[id]) return false;
    if (state.seenCount > 200) {
      state.seenIds = {};
      state.seenCount = 0;
    }
    state.seenIds[id] = true;
    state.seenCount += 1;
    return true;
  }

  function mergeConfig(userCfg) {
    var out = {};
    var k;
    for (k in DEFAULT_CONFIG) {
      if (DEFAULT_CONFIG.hasOwnProperty(k)) {
        out[k] = DEFAULT_CONFIG[k];
      }
    }
    if (userCfg) {
      for (k in userCfg) {
        if (userCfg.hasOwnProperty(k) && userCfg[k] !== undefined) {
          out[k] = userCfg[k];
        }
      }
    }
    return out;
  }

  function hasWebRTC() {
    return !!(
      global.RTCPeerConnection ||
      global.webkitRTCPeerConnection ||
      global.mozRTCPeerConnection
    );
  }

  function hasPeerJS() {
    return (typeof global.Peer === 'function') && hasWebRTC();
  }

  function getPeerIds(roomCode) {
    var base = state.cfg.appPrefix + '-' + roomCode;
    return {
      hostId: base + '-tv',
      ctlId: base + '-ctl-' + String(Math.floor(Math.random() * 900000 + 100000))
    };
  }

  function getRelayTopics(roomCode) {
    var base = state.cfg.appPrefix + '-' + roomCode;
    return {
      toTv: base + '-to-tv',
      toCtl: base + '-to-ctl'
    };
  }

  function getRecvTopic() {
    var t = getRelayTopics(state.roomCode);
    return state.role === 'host' ? t.toTv : t.toCtl;
  }

  function getSendTopic() {
    var t = getRelayTopics(state.roomCode);
    return state.role === 'host' ? t.toCtl : t.toTv;
  }

  function xhrRequest(method, url, body, timeoutMs, cb) {
    var xhr;
    try {
      xhr = new XMLHttpRequest();
      xhr.open(method, url, true);
      xhr.timeout = timeoutMs || 8000;
      if (method === 'POST') {
        xhr.setRequestHeader('Content-Type', 'text/plain');
      }
      xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
          if (cb) {
            cb(xhr.status >= 200 && xhr.status < 300 ? null : ('HTTP ' + xhr.status), xhr.responseText || '', xhr.status);
          }
        }
      };
      xhr.ontimeout = function () {
        if (cb) cb('TIMEOUT', '', 0);
      };
      xhr.onerror = function () {
        if (cb) cb('NETWORK_ERROR', '', 0);
      };
      xhr.send(body || null);
    } catch (e) {
      if (cb) cb(e && e.message ? e.message : 'XHR_EXCEPTION', '', 0);
    }
    return xhr;
  }

  function parseNdjson(text) {
    var arr = [];
    if (!text) return arr;
    var lines = text.split('\n');
    var i, line, obj;
    for (i = 0; i < lines.length; i++) {
      line = lines[i].replace(/^\s+|\s+$/g, '');
      if (!line) continue;
      try {
        obj = JSON.parse(line);
        if (obj) arr.push(obj);
      } catch (e) {}
    }
    return arr;
  }

  function makeEnvelope(type, data) {
    state.seq += 1;
    return {
      sid: state.sessionId,
      seq: state.seq,
      t: type,
      d: data === undefined ? null : data
    };
  }

  function sendViaPeer(env) {
    if (state.conn && state.conn.open) {
      try {
        state.conn.send(env);
        return true;
      } catch (e) {
        log('PeerJS send error: ' + (e.message || e));
      }
    }
    return false;
  }

  function sendViaRelay(env, cb) {
    var url = state.cfg.relayBase.replace(/\/+$/, '') + '/' + getSendTopic();
    var payload;
    try {
      payload = JSON.stringify(env);
    } catch (e) {
      if (cb) cb('JSON_ERROR');
      return;
    }
    xhrRequest('POST', url, payload, 8000, function (err) {
      if (err) {
        log('Relay POST failed: ' + err);
      }
      if (cb) cb(err);
    });
  }

  function sendEnvelope(env, forceTransport) {
    var mode = forceTransport || state.transport;
    if (mode === 'peerjs') {
      if (!sendViaPeer(env) && state.role === 'controller') {
        log('PeerJS dropped — switching to relay');
        fallbackToRelay();
        sendViaRelay(env);
      }
      return;
    }
    if (mode === 'relay-sse' || mode === 'relay-poll' || mode === 'relay') {
      sendViaRelay(env);
    }
  }

  function handleIncoming(env, fromTransport) {
    if (!env || !env.t) return;
    if (env.sid && env.sid === state.sessionId) return;

    state.lastActivityAt = nowMs();

    if (env.t === 'hello') {
      if (state.role === 'host') {
        var changed = (state.transport !== fromTransport || !state.connected);
        state.transport = fromTransport;
        log('Controller connected via ' + fromTransport);
        sendEnvelope(makeEnvelope('welcome', { room: state.roomCode }), fromTransport);
        if (changed) {
          emitStatus('connected', fromTransport, 'تم الربط بنجاح');
        }
        startHeartbeat();
      }
      return;
    }

    if (env.t === 'welcome') {
      if (state.role === 'controller') {
        clearTimer('peerTimeout');
        clearTimer('helloRetry');
        state.transport = fromTransport;
        log('TV acknowledged via ' + fromTransport);
        emitStatus('connected', fromTransport, 'تم الربط بنجاح');
        startHeartbeat();
      }
      return;
    }

    if (env.t === 'ping') {
      sendEnvelope(makeEnvelope('pong', null), fromTransport);
      return;
    }

    if (env.t === 'pong') {
      return;
    }

    if (env.t === 'msg') {
      if (state.callbacks && typeof state.callbacks.onMessage === 'function') {
        try {
          state.callbacks.onMessage(env.d, fromTransport);
        } catch (e) {
          log('onMessage error: ' + (e.message || e));
        }
      }
    }
  }

  function startHeartbeat() {
    clearTimer('heartbeat');
    var interval = state.transport === 'peerjs'
      ? state.cfg.heartbeatPeerMs
      : state.cfg.heartbeatRelayMs;
    state.timers.heartbeat = setInterval(function () {
      if (state.stopped || !state.connected) return;
      sendEnvelope(makeEnvelope('ping', null));
    }, interval);
  }

  function startHelloLoop(transportMode) {
    clearTimer('helloRetry');
    var sendHello = function () {
      if (state.stopped || state.connected) {
        clearTimer('helloRetry');
        return;
      }
      sendEnvelope(makeEnvelope('hello', { room: state.roomCode }), transportMode);
    };
    sendHello();
    state.timers.helloRetry = setInterval(sendHello, state.cfg.helloRetryMs);
  }

  /* ================= طبقة الجسر الاحتياطي (SSE ثم XHR Polling) ================= */

  function handleOuterRelayMessage(outer, mode) {
    if (!outer || outer.event !== 'message' || !outer.message) return;
    if (outer.id) {
      if (!markSeen(outer.id)) return;
      state.lastMsgId = outer.id;
    }
    var env;
    try {
      env = JSON.parse(outer.message);
    } catch (e) {
      return;
    }
    handleIncoming(env, mode);
  }

  function closeEventSource() {
    clearTimer('sseOpen');
    if (state.es) {
      try { state.es.close(); } catch (e) {}
      state.es = null;
    }
  }

  function startPolling() {
    if (state.stopped) return;
    closeEventSource();
    clearTimer('poll');
    log('Starting HTTPS XHR polling relay');
    if (state.role === 'controller' && !state.connected) {
      state.transport = 'relay-poll';
      emitStatus('connecting', 'relay-poll', 'الاتصال عبر الجسر البديل...');
      startHelloLoop('relay-poll');
    }

    var pollOnce = function () {
      if (state.stopped) return;
      var base = state.cfg.relayBase.replace(/\/+$/, '') + '/' + getRecvTopic() + '/json?poll=1';
      var url = state.lastMsgId
        ? base + '&since=' + encodeURIComponent(state.lastMsgId)
        : base + '&since=1m';

      state.activeXhr = xhrRequest('GET', url, null, 7000, function (err, text) {
        state.activeXhr = null;
        if (state.stopped) return;
        if (!err && text) {
          var items = parseNdjson(text);
          var i;
          for (i = 0; i < items.length; i++) {
            handleOuterRelayMessage(items[i], 'relay-poll');
          }
        }
        var isIdle = (nowMs() - state.lastActivityAt) > 25000;
        var nextDelay = isIdle ? state.cfg.idlePollIntervalMs : state.cfg.pollIntervalMs;
        state.timers.poll = setTimeout(pollOnce, nextDelay);
      });
    };

    pollOnce();
  }

  function startSse() {
    if (state.stopped) return;
    if (typeof global.EventSource !== 'function') {
      log('EventSource not supported — using polling');
      startPolling();
      return;
    }
    closeEventSource();
    var base = state.cfg.relayBase.replace(/\/+$/, '') + '/' + getRecvTopic() + '/sse';
    var url = state.lastMsgId ? base + '?since=' + encodeURIComponent(state.lastMsgId) : base;
    log('Opening HTTPS SSE relay');

    try {
      state.es = new global.EventSource(url);
    } catch (e) {
      log('EventSource init error: ' + (e.message || e));
      startPolling();
      return;
    }

    state.timers.sseOpen = setTimeout(function () {
      if (state.stopped) return;
      if (!state.es || state.es.readyState !== 1) {
        log('SSE open timeout — switching to polling');
        startPolling();
      }
    }, state.cfg.sseOpenTimeoutMs);

    state.es.onopen = function () {
      if (state.stopped) return;
      clearTimer('sseOpen');
      state.sseErrors = 0;
      log('SSE relay connected');
      if (state.role === 'controller' && !state.connected) {
        state.transport = 'relay-sse';
        emitStatus('connecting', 'relay-sse', 'الاتصال عبر الجسر الاحتياطي...');
        startHelloLoop('relay-sse');
      }
    };

    state.es.onmessage = function (ev) {
      if (state.stopped || !ev || !ev.data) return;
      var outer;
      try {
        outer = JSON.parse(ev.data);
      } catch (e) {
        return;
      }
      handleOuterRelayMessage(outer, 'relay-sse');
    };

    state.es.onerror = function () {
      if (state.stopped) return;
      state.sseErrors += 1;
      if (state.sseErrors >= 2) {
        log('SSE unstable — switching to polling');
        startPolling();
      }
    };
  }

  function startRelayListener() {
    if (state.stopped || state.es || state.timers.poll) return;
    /* تفريغ الرسائل القديمة دون الاعتماد على ساعة التلفزيون */
    var flushUrl = state.cfg.relayBase.replace(/\/+$/, '') + '/' + getRecvTopic() + '/json?poll=1';
    log('Syncing relay cursor...');
    xhrRequest('GET', flushUrl, null, 5000, function (err, text) {
      if (state.stopped) return;
      if (!err && text) {
        var oldItems = parseNdjson(text);
        var i;
        for (i = 0; i < oldItems.length; i++) {
          if (oldItems[i].id) {
            markSeen(oldItems[i].id);
            state.lastMsgId = oldItems[i].id;
          }
        }
      }
      startSse();
    });
  }

  function fallbackToRelay() {
    if (state.stopped) return;
    clearTimer('peerTimeout');
    if (state.conn) {
      try { state.conn.close(); } catch (e) {}
      state.conn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (e) {}
      state.peer = null;
    }
    log('Switching to HTTPS relay fallback');
    emitStatus('connecting', 'relay-sse', 'التبديل إلى الجسر البديل...');
    startRelayListener();
  }

  /* ================= طبقة PeerJS / WebRTC الأساسية ================= */

  function bindPeerConnection(conn) {
    state.conn = conn;
    conn.on('open', function () {
      if (state.stopped) return;
      log('PeerJS DataChannel open');
      if (state.role === 'controller') {
        startHelloLoop('peerjs');
      }
    });
    conn.on('data', function (data) {
      if (state.stopped) return;
      var env = data;
      if (typeof data === 'string') {
        try { env = JSON.parse(data); } catch (e) { return; }
      }
      handleIncoming(env, 'peerjs');
    });
    conn.on('close', function () {
      if (state.stopped) return;
      log('PeerJS DataChannel closed');
      if (state.transport === 'peerjs') {
        state.connected = false;
        emitStatus('reconnecting', 'peerjs', 'انقطع الاتصال، جاري إعادة المحاولة...');
        if (state.role === 'controller') {
          fallbackToRelay();
        }
      }
    });
    conn.on('error', function (err) {
      if (state.stopped) return;
      log('PeerJS conn error: ' + (err && err.message ? err.message : err));
      if (state.role === 'controller' && !state.connected) {
        fallbackToRelay();
      }
    });
  }

  function initPeer() {
    var ids = getPeerIds(state.roomCode);
    var myId = state.role === 'host' ? ids.hostId : ids.ctlId;
    var peerOptions = {
      debug: 1,
      config: { iceServers: state.cfg.iceServers }
    };

    log('Initializing PeerJS (' + myId + ')');
    try {
      state.peer = new global.Peer(myId, peerOptions);
    } catch (e) {
      log('PeerJS constructor failed: ' + (e.message || e));
      return false;
    }

    state.peer.on('open', function (id) {
      if (state.stopped) return;
      log('PeerJS signaling open: ' + id);
      if (state.role === 'host') {
        emitStatus('waiting', 'peerjs', 'بانتظار اتصال الجوال...');
      } else {
        try {
          var conn = state.peer.connect(ids.hostId, {
            serialization: 'json',
            reliable: true
          });
          bindPeerConnection(conn);
        } catch (e) {
          log('PeerJS connect failed: ' + (e.message || e));
          fallbackToRelay();
        }
      }
    });

    state.peer.on('connection', function (conn) {
      if (state.stopped || state.role !== 'host') return;
      log('Incoming PeerJS connection');
      bindPeerConnection(conn);
    });

    state.peer.on('error', function (err) {
      if (state.stopped) return;
      var code = err && err.type ? err.type : String(err);
      log('PeerJS error: ' + code);
      if (state.role === 'controller' && !state.connected) {
        fallbackToRelay();
      } else if (state.role === 'host') {
        startRelayListener();
      }
    });

    state.peer.on('disconnected', function () {
      if (state.stopped) return;
      log('PeerJS signaling disconnected');
      try {
        if (state.peer && !state.peer.destroyed) {
          state.peer.reconnect();
        }
      } catch (e) {}
    });

    return true;
  }

  /* ================= الواجهة العامة ================= */

  function stop() {
    state.stopped = true;
    state.connected = false;
    state.transport = 'none';
    clearAllTimers();
    closeEventSource();
    if (state.activeXhr) {
      try { state.activeXhr.abort(); } catch (e) {}
      state.activeXhr = null;
    }
    if (state.conn) {
      try { state.conn.close(); } catch (e) {}
      state.conn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (e) {}
      state.peer = null;
    }
    state.seenIds = {};
    state.seenCount = 0;
    state.lastMsgId = '';
    state.sseErrors = 0;
  }

  function start(role, roomCode, callbacks, userCfg) {
    stop();
    var code = sanitizeRoom(roomCode);
    if (code.length !== 4) {
      log('Invalid room code: ' + roomCode);
      if (callbacks && typeof callbacks.onStatus === 'function') {
        callbacks.onStatus('error', 'none', 'رمز الغرفة يجب أن يكون 4 أرقام');
      }
      return false;
    }

    state.role = role;
    state.roomCode = code;
    state.sessionId = makeId();
    state.stopped = false;
    state.callbacks = callbacks || {};
    state.cfg = mergeConfig(userCfg);
    state.lastActivityAt = nowMs();

    emitStatus('connecting', 'none', role === 'host' ? 'جاري تجهيز الغرفة...' : 'جاري الاتصال بالتلفزيون...');

    if (role === 'host') {
      if (hasPeerJS()) {
        var okHost = initPeer();
        if (!okHost) {
          startRelayListener();
          emitStatus('waiting', 'relay-sse', 'بانتظار الجوال عبر الجسر الاحتياطي...');
        } else {
          /* التلفزيون يستمع على الجسر أيضاً بعد لحظة ليكون جاهزاً لأي جوال يتحوّل إليه */
          state.timers.hostRelayDelay = setTimeout(function () {
            startRelayListener();
          }, state.cfg.hostRelayDelayMs);
        }
      } else {
        log('WebRTC/PeerJS unavailable — host running on HTTPS relay only');
        startRelayListener();
        emitStatus('waiting', 'relay-sse', 'بانتظار الجوال عبر الجسر الاحتياطي...');
      }
      return true;
    }

    /* دور الجوال / الآيباد (Controller) */
    if (!hasPeerJS()) {
      log('WebRTC/PeerJS unavailable — controller using HTTPS relay');
      fallbackToRelay();
      return true;
    }

    if (!initPeer()) {
      fallbackToRelay();
      return true;
    }

    state.timers.peerTimeout = setTimeout(function () {
      if (!state.stopped && !state.connected) {
        log('PeerJS timeout (' + state.cfg.peerTimeoutMs + 'ms)');
        fallbackToRelay();
      }
    }, state.cfg.peerTimeoutMs);

    return true;
  }

  global.AreebLink = {
    startHost: function (roomCode, callbacks, cfg) {
      return start('host', roomCode, callbacks, cfg);
    },
    startController: function (roomCode, callbacks, cfg) {
      return start('controller', roomCode, callbacks, cfg);
    },
    send: function (payload) {
      if (state.stopped) return false;
      sendEnvelope(makeEnvelope('msg', payload));
      return true;
    },
    stop: stop,
    getRoomFromUrl: function () {
      var str = String(global.location.search || '') + '&' + String(global.location.hash || '');
      var m = str.match(/[?&#](?:room|code|r)=([0-9]{4})/i);
      return m ? m[1] : '';
    },
    getRoleFromUrl: function () {
      var str = String(global.location.search || '') + '&' + String(global.location.hash || '');
      var m = str.match(/[?&#]role=([a-z]+)/i);
      return m ? m[1].toLowerCase() : '';
    },
    buildJoinUrl: function (roomCode, baseUrl) {
      var code = sanitizeRoom(roomCode);
      var loc = global.location;
      var base = baseUrl || (loc.protocol + '//' + loc.host + loc.pathname);
      return base + '?role=controller&room=' + encodeURIComponent(code);
    },
    getDiagnostics: function () {
      return {
        role: state.role,
        roomCode: state.roomCode,
        connected: state.connected,
        transport: state.transport,
        hasWebRTC: hasWebRTC(),
        hasPeerJS: typeof global.Peer === 'function',
        hasEventSource: typeof global.EventSource === 'function',
        relayBase: state.cfg.relayBase,
        logs: state.logs.slice()
      };
    }
  };
})(window);
