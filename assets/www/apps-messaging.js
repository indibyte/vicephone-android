/* WhatUp, Contacts, and the call screen. */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  VP.initials = function (name) {
    return String(name || '?').split(/\s+/).map(function (w) { return w.charAt(0); })
      .join('').slice(0, 2).toUpperCase();
  };
  VP.avatar = function (name, grad, cls) {
    return '<div class="avatar ' + (cls || '') + '" style="background:' + grad + '">' +
      VP.esc(VP.initials(name)) + '</div>';
  };

  /* ---------------- WhatUp (light theme, as in-game) ---------------- */
  function chatRow(c, suggested) {
    var last = c.messages[c.messages.length - 1] || { t: '', ts: '' };
    var preview = (last.me ? 'You: ' : '') + last.t;
    var badge = c.unread ? '<span class="chip pink" style="margin-left:auto">' + c.unread + '</span>' : '';
    var arrow = suggested ? '<span style="color:#0a84ff;display:grid;place-items:center;margin-left:8px">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="#0a84ff"><circle cx="12" cy="12" r="10" fill="#0a84ff"/><path d="M10 8.5 15 12l-5 3.5z" fill="#fff"/></svg></span>' : '';
    return '<div class="listrow" onclick="VP.openChat(\'' + c.id + '\')">' +
      VP.avatar(c.name, c.grad) +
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
        VP.avatar(ct.name, ct.grad) +
        '<div class="grow"><div class="ttl">' + VP.esc(ct.name) + '</div>' +
        '<div class="sub">' + VP.esc(ct.num) + '</div></div>' +
        '<span class="act" style="color:#38d47a">' + VP.svg('phone', 19) + '</span></div>';
    }).join('');

    return '<div class="app">' +
      VP.appbar({ app: 'contacts' }, 'Contacts', 'Your number ' + VP.esc(p.handle)) +
      '<div class="content">' +
        '<div class="card" style="display:flex;align-items:center;gap:14px">' +
          VP.avatar(p.name, 'linear-gradient(135deg,#ff2d95,#7b2ff7)', 'lg') +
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
          '<div class="ca" style="background:' + grad + ';margin:0 auto">' + VP.esc(VP.initials(name)) + '</div>' +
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
