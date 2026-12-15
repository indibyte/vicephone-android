/* WhatUp, Contacts, and the call screen. */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  VP.initials = function (name) {
    return String(name || '?').split(/\s+/).map(function (w) { return w.charAt(0); })
      .join('').slice(0, 2).toUpperCase();
  };
  /* Memoji-style character faces, generated deterministically per contact id
     (the game renders these from character data that is not in the save, so
     Vice Phone synthesizes a consistent stylized face per contact instead of
     pulling bitmaps). */
  VP._seedHash = function (s) {
    var h = 2166136261;
    s = String(s || '?');
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  VP.memoji = function (seed) {
    var h = VP._seedHash(seed);
    var rnd = function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h; };
    var pick = function (arr) { return arr[rnd() % arr.length]; };
    var skin = pick(['#ffe0bd', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#ffd7ba']);
    var hair = pick(['#26201d', '#4a2f1d', '#7a4a21', '#a9713a', '#c9a227', '#8e8e93', '#b5533c', '#1f4e79', '#7b2ff7', '#ff2d95']);
    var style = rnd() % 6, eyes = rnd() % 3, mouth = rnd() % 3;
    var glasses = (rnd() % 5 === 0), freckles = (rnd() % 3 === 0);
    var s = '<svg width="100%" height="100%" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<circle cx="17" cy="59" r="7.5" fill="' + skin + '"/><circle cx="83" cy="59" r="7.5" fill="' + skin + '"/>';
    if (style === 1) s += '<rect x="13" y="16" width="74" height="76" rx="36" fill="' + hair + '"/>';
    s += '<ellipse cx="50" cy="57" rx="32" ry="36" fill="' + skin + '"/>';
    if (style === 1) {
      s += '<path d="M18 58 A32 37 0 0 1 82 58 L82 49 A32 37 0 0 0 18 49 Z" fill="' + hair + '"/>';
    } else if (style === 2) {
      s += '<path d="M18 56 A32 37 0 0 1 82 56 L82 48 A32 37 0 0 0 18 48 Z" fill="' + hair + '"/><circle cx="50" cy="15" r="10" fill="' + hair + '"/>';
    } else if (style === 3) {
      s += '<circle cx="24" cy="36" r="10" fill="' + hair + '"/><circle cx="37" cy="25" r="11" fill="' + hair + '"/><circle cx="51" cy="21" r="11" fill="' + hair + '"/><circle cx="65" cy="25" r="11" fill="' + hair + '"/><circle cx="77" cy="36" r="10" fill="' + hair + '"/><path d="M18 56 A32 37 0 0 1 82 56 L82 50 A32 37 0 0 0 18 50 Z" fill="' + hair + '"/>';
    } else if (style === 4) {
      s += '<rect x="42" y="6" width="16" height="40" rx="8" fill="' + hair + '"/>';
    } else if (style === 5) {
      s += '<ellipse cx="38" cy="33" rx="12" ry="6" fill="#ffffff" opacity="0.35" transform="rotate(-20 38 33)"/>';
    } else {
      s += '<path d="M18 58 A32 37 0 0 1 82 58 L82 47 A32 37 0 0 0 18 47 Z" fill="' + hair + '"/>';
    }
    s += '<path d="M32 50 Q38 46 44 50" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    s += '<path d="M56 50 Q62 46 68 50" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    if (eyes === 0) {
      s += '<circle cx="38" cy="59" r="3" fill="#263238"/><circle cx="62" cy="59" r="3" fill="#263238"/>';
    } else if (eyes === 1) {
      s += '<path d="M33 60 Q38 54 43 60" stroke="#263238" stroke-width="3" fill="none" stroke-linecap="round"/>';
      s += '<path d="M57 60 Q62 54 67 60" stroke="#263238" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else {
      s += '<path d="M34 59 L42 59" stroke="#263238" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M58 59 L66 59" stroke="#263238" stroke-width="3" stroke-linecap="round"/>';
    }
    if (glasses) {
      s += '<circle cx="38" cy="59" r="10" fill="none" stroke="#263238" stroke-width="2.5"/>';
      s += '<circle cx="62" cy="59" r="10" fill="none" stroke="#263238" stroke-width="2.5"/>';
      s += '<path d="M48 59 L52 59" stroke="#263238" stroke-width="2.5"/>';
    }
    s += '<path d="M50 61 L47 69 Q50 72 54 69" stroke="rgba(0,0,0,.30)" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    s += '<ellipse cx="29" cy="70" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.5"/><ellipse cx="71" cy="70" rx="6" ry="3.5" fill="#ff8f8f" opacity="0.5"/>';
    if (freckles) s += '<g fill="rgba(120,72,40,.55)"><circle cx="35" cy="66" r="1.2"/><circle cx="41" cy="68" r="1.2"/><circle cx="59" cy="68" r="1.2"/><circle cx="65" cy="66" r="1.2"/></g>';
    if (mouth === 0) {
      s += '<path d="M41 75 Q50 82 59 75" stroke="#9c5540" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (mouth === 1) {
      s += '<path d="M40 73 Q50 85 60 73 Q50 78 40 73 Z" fill="#7c3f31"/><path d="M43 74.5 Q50 80 57 74.5 Q50 77 43 74.5 Z" fill="#ffffff"/>';
    } else {
      s += '<path d="M43 77 L57 77" stroke="#9c5540" stroke-width="3" stroke-linecap="round"/>';
    }
    return s + '</svg>';
  };

  /* Real iFruit avatar images (assets/www/appicons/memoji/) by player seed;
     contacts/chats may also carry an `avatar` image path from the save parser. */
  VP.MEMOJI_SEEDS = {
    'player_lucia': 'appicons/memoji/lucia-caminos.webp',
    'player_jason': 'appicons/memoji/jason-duval.webp'
  };

  VP.avatar = function (name, grad, cls, seed) {
    var img = null;
    if (seed && seed.indexOf('appicons/') === 0) img = seed;
    else if (seed && VP.MEMOJI_SEEDS[seed]) img = VP.MEMOJI_SEEDS[seed];
    var inner = img ? '<img src="' + img + '" alt="">'
      : (seed ? VP.memoji(seed) : VP.esc(VP.initials(name)));
    return '<div class="avatar ' + (cls || '') + '" style="background:' + grad + '">' +
      inner + '</div>';
  };

  /* ---------------- WhatUp (light theme, as in-game) ---------------- */
  function chatRow(c, suggested) {
    var last = c.messages[c.messages.length - 1] || { t: '', ts: '' };
    var preview = (last.me ? 'You: ' : '') + last.t;
    var badge = c.unread ? '<span class="chip pink" style="margin-left:auto">' + c.unread + '</span>' : '';
    var arrow = suggested ? '<span style="color:#0a84ff;display:grid;place-items:center;margin-left:8px">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="#0a84ff"><circle cx="12" cy="12" r="10" fill="#0a84ff"/><path d="M10 8.5 15 12l-5 3.5z" fill="#fff"/></svg></span>' : '';
    return '<div class="listrow" onclick="VP.openChat(\'' + c.id + '\')">' +
      VP.avatar(c.name, c.grad, '', c.avatar || c.id) +
      '<div class="grow"><div class="row between"><div class="ttl ellipsis">' + VP.esc(c.name) + '</div>' +
      '<div class="tiny dim">' + VP.esc(last.ts || '') + '</div></div>' +
      '<div class="sub ellipsis">' + VP.esc(preview) + '</div></div>' + badge + arrow + '</div>';
  }

  VP.whatupView = function () {
    var chats = VP.state.chats || [];
    var suggested = chats.filter(function (c) { return c.unread > 0; });
    var rest = chats.filter(function (c) { return !(c.unread > 0); });
    var sugRows = suggested.map(function (c) { return chatRow(c, true); }).join('');
    var msgRows = rest.map(function (c) { return chatRow(c, false); }).join('');

    return '<div class="app light">' +
      VP.appbar({ app: 'whatup' }, 'WhatUp', 'Messages & suggested · ' + VP.unreadTotal() + ' unread') +
      '<div class="content">' +
        '<div class="card searchpill" style="display:flex;align-items:center;gap:10px;padding:11px 14px">' +
          '<span class="dim">' + VP.svg('whatup', 18) + '</span>' +
          '<span class="small muted grow">Search messages…</span>' +
        '</div>' +
        (sugRows ? '<div class="section-label">Suggested</div><div style="margin-top:2px">' + sugRows + '</div>' : '') +
        '<div class="section-label">Messages</div>' +
        '<div style="margin-top:2px">' + msgRows + '</div>' +
      '</div></div>';
  };

  function bubbleHTML(m) {
    return '<div class="bubble ' + (m.me ? 'me' : 'them') + '">' + VP.esc(m.t) +
      '<span class="t">' + VP.esc(m.ts || '') + '</span></div>';
  }

  VP.chatView = function (id) {
    var c = VP.getChat(id);
    if (!c) return '<div class="app light">' + VP.appbar({ app: 'whatup' }, 'WhatUp') +
      '<div class="content"><div class="empty">Conversation not found.</div></div></div>';
    c.unread = 0;
    var bubbles = c.messages.map(bubbleHTML).join('');
    return '<div class="app light">' +
      VP.appbar({ app: 'whatup' }, c.name, c.sub) +
      '<div class="content" id="chatBody" style="padding-top:4px">' +
        '<div class="chat-body" id="chatBodyInner">' + bubbles + '</div>' +
      '</div>' +
      '<div class="composer">' +
        '<input id="chatInput" placeholder="Message ' + VP.esc(c.name) + '" autocomplete="off" ' +
          'onkeydown="if(event.key===\'Enter\'){event.preventDefault();VP.sendMsg(\'' + c.id + '\');}">' +
        '<button onclick="VP.sendMsg(\'' + c.id + '\')" aria-label="Send">' + VP.svg('send', 20) + '</button>' +
      '</div></div>';
  };

  VP.scrollChat = function () {
    var b = document.getElementById('chatBody');
    if (b) b.scrollTop = b.scrollHeight;
  };

  VP.sendMsg = function (id) {
    var inp = document.getElementById('chatInput');
    var inner = document.getElementById('chatBodyInner');
    var c = VP.getChat(id);
    if (!inp || !inner || !c) return;
    var text = inp.value.trim();
    if (!text) return;
    var m = { me: true, t: text, ts: VP.nowShort() };
    inp.value = '';
    c.messages.push(m);
    inner.insertAdjacentHTML('beforeend', bubbleHTML(m));
    VP.scrollChat();
    VP.vibe(8);
    VP.save();

    var typing = document.createElement('div');
    typing.className = 'typing'; typing.id = 'typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    inner.appendChild(typing);
    VP.scrollChat();

    setTimeout(function () {
      var t = document.getElementById('typing');
      if (t && t.parentNode) t.parentNode.removeChild(t);
      if (!document.getElementById('chatBodyInner')) return;
      var reply = VP.pick(c.replies && c.replies.length ? c.replies : ['Got it.']);
      var rm = { me: false, t: reply, ts: VP.nowShort() };
      c.messages.push(rm);
      var box = document.getElementById('chatBodyInner');
      if (box) { box.insertAdjacentHTML('beforeend', bubbleHTML(rm)); VP.scrollChat(); }
      VP.vibe(16);
      VP.save();
    }, 900 + Math.random() * 1300);
  };

  /* ---------------- Contacts ---------------- */
  VP.contactsView = function () {
    var p = VP.state.player;
    var rows = VP.state.contacts.map(function (ct) {
      return '<div class="listrow" onclick="VP.callContact(\'' + ct.id + '\')">' +
        VP.avatar(ct.name, ct.grad, '', ct.avatar || ct.id) +
        '<div class="grow"><div class="ttl">' + VP.esc(ct.name) + '</div>' +
        (ct.num ? '<div class="sub">' + VP.esc(ct.num) + '</div>' : '') + '</div>' +
        '<span class="act" style="color:#38d47a">' + VP.svg('phone', 19) + '</span></div>';
    }).join('');

    return '<div class="app">' +
      VP.appbar({ app: 'contacts' }, 'Contacts', 'Your number ' + VP.esc(p.handle)) +
      '<div class="content">' +
        '<div class="card" style="display:flex;align-items:center;gap:14px">' +
          VP.avatar(p.name, 'linear-gradient(135deg,#ff2d95,#7b2ff7)', 'lg', 'player_lucia') +
          '<div class="grow"><div class="ttl">' + VP.esc(p.name) + '</div>' +
          '<div class="sub">' + VP.esc(p.handle) + ' · Leonida Mobile</div></div>' +
          '<span class="chip on">Active</span>' +
        '</div>' +
        '<div class="section-label">All contacts</div>' +
        '<div>' + rows + '</div>' +
      '</div></div>';
  };

  /* ---------------- Call screen ---------------- */
  VP.callView = function (id) {
    var ct = VP.getContact(id);
    var c = VP.getChat(id);
    var name = ct ? ct.name : (c ? c.name : 'Unknown');
    var grad = ct ? ct.grad : (c ? c.grad : 'linear-gradient(135deg,#444,#222)');
    if (!VP.callStart) VP.callStart = Date.now();
    return '<div class="app">' +
      '<div class="call-screen">' +
        '<div style="text-align:center;margin-top:10px">' +
          '<div class="ca" style="background:' + grad + ';margin:0 auto">' + (((ct && ct.avatar) || (c && c.avatar)) ? '<img src="' + ((ct && ct.avatar) || (c && c.avatar)) + '" alt="">' : VP.memoji(id || name)) + '</div>' +
          '<div class="cname">' + VP.esc(name) + '</div>' +
          '<div class="cstate">Connected · <span id="callTimer">00:00</span></div>' +
        '</div>' +
        '<div class="call-actions">' +
          '<button class="call-btn" style="background:rgba(255,255,255,.1)" onclick="VP.toast(\'Muted\',false)">' +
            '<span style="transform:rotate(135deg);display:inline-flex">' + VP.svg('phone', 26) + '</span></button>' +
          '<button class="call-btn hang" onclick="VP.hangUp()">' +
            '<span style="transform:rotate(135deg);display:inline-flex">' + VP.svg('phone', 30) + '</span></button>' +
          '<button class="call-btn" style="background:rgba(255,255,255,.1)" onclick="VP.toast(\'Speaker on\',false)">' +
            VP.svg('whatup', 26) + '</button>' +
        '</div>' +
      '</div></div>';
  };
})();
