/* Shell: router, home screen, status bar, app bar, modals, timers. */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  function tile(id) {
    var a = VP.APPS[id];
    var unread = id === 'whatup' ? VP.unreadTotal() : (id === 'snapmatic' ? 1 : 0);
    var dot = unread > 0 ? '<span class="reddot"></span>' : '';
    return '<button class="tile" aria-label="' + VP.esc(a.name) + '" ' +
      'onpointerdown="VP.showSel(\'' + VP.esc(a.name) + '\')" onclick="VP.open(\'' + id + '\')">' +
      '<span class="icwrap">' + VP.appImg(id, 'tile-img') + dot + '</span></button>';
  }

  /* Bottom-centre pill naming the highlighted app (as in-game). */
  VP.showSel = function (name) {
    var p = document.getElementById('selpill');
    if (!p) return;
    p.textContent = name;
    p.classList.add('show');
    clearTimeout(VP._selT);
    VP._selT = setTimeout(function () { p.classList.remove('show'); }, 900);
  };

  VP.notifCount = function () {
    return VP.unreadTotal() + 4 + (VP.state.posts.filter(function (x) { return !x.mine; }).length ? 1 : 0);
  };

  VP.remindersView = function () {
    var rows = '';
    (VP.state.chats || []).filter(function (c) { return c.unread > 0; }).forEach(function (c) {
      var last = c.messages[c.messages.length - 1] || {};
      rows += '<div class="listrow" onclick="VP.openChat(\'' + c.id + '\')">' + VP.avatar(c.name, c.grad, '', c.avatar || c.id) +
        '<div class="grow"><div class="ttl">' + VP.esc(c.name) + '</div><div class="sub ellipsis">' + VP.esc(last.t || '') + '</div></div>' +
        '<span class="chip pink">' + c.unread + ' new</span></div>';
    });
    var n0 = VP.state.news[0];
    if (n0) rows += '<div class="listrow" onclick="VP.openArticle(\'' + n0.id + '\')">' +
      '<div class="avatar sq" style="background:linear-gradient(135deg,#ff4d55,#c1111b)">📰</div>' +
      '<div class="grow"><div class="ttl">News</div><div class="sub ellipsis">' + VP.esc(n0.title) + '</div></div>' +
      '<span class="chip">' + VP.esc(n0.src) + '</span></div>';
    var p0 = VP.state.posts.filter(function (x) { return !x.mine; })[0];
    if (p0) rows += '<div class="listrow" onclick="VP.open(\'snapmatic\')">' + VP.avatar(p0.user, p0.grad) +
      '<div class="grow"><div class="ttl">Snapmatic</div><div class="sub ellipsis">' + VP.esc(p0.handle) + ' · ' + VP.esc(p0.caption || '') + '</div></div>' +
      '<span class="chip cyan">New post</span></div>';
    rows += '<div class="listrow" onclick="VP.callContact(\'jason\')">' +
      '<div class="avatar sq" style="background:linear-gradient(135deg,#37c96a,#12994a)">📞</div>' +
      '<div class="grow"><div class="ttl">Missed call</div><div class="sub">Jason · tap to call back</div></div>' +
      '<span class="chip pink">Missed</span></div>';
    return '<div class="app">' +
      VP.appbar({ app: 'reminders' }, 'Reminders', VP.notifCount() + ' notifications · check daily') +
      '<div class="content"><div class="card" style="padding-top:6px;padding-bottom:6px">' + rows + '</div>' +
      '<div class="tiny dim" style="margin-top:10px;text-align:center">Hints on outstanding messages, news, Snapmatic posts and missed calls.</div>' +
      '</div></div>';
  };

  function stars() {
    var w = VP.state.world.wanted | 0, out = '';
    for (var i = 0; i < 5; i++) {
      out += '<span class="wstar' + (i < w ? ' on' : '') + '">' + VP.svg('star', 12) + '</span>';
    }
    return out;
  }

  VP.homeHTML = function () {
    var s = VP.state, w = s.world, p = s.player;
    var grid = VP.GRID.map(tile).join('');

    return '<div class="home-inner">' +
      '<div style="display:flex;justify-content:flex-end;margin-top:2px"><div class="locchip"><div class="wanted">' + stars() + '</div></div></div>' +
      '<button class="reminders-card" onclick="VP.open(\'reminders\')">' +
        VP.appImg('reminders', 'rem-img') +
        '<span class="rem-txt"><span class="rem-title">Reminders</span>' +
        '<span class="rem-sub">' + VP.notifCount() + ' Notifications</span></span>' +
      '</button>' +
      '<div class="grid ingame">' + grid + '</div>' +
      '<div id="selpill" class="selpill">WhatUp</div>' +
      '<div class="link-widget" style="margin-top:26px">' +
        '<div class="lw-top"><div class="lw-title"><span class="dot"></span> Leonida Link</div>' +
        '<button class="lw-sync" onclick="VP.sync()">↻ ' + VP.ago(s.syncedAt) + '</button></div>' +
        '<div class="lw-stats">' +
          '<div class="lw-stat"><div class="k">Cash</div><div class="v green">' + VP.money0(p.cash) + '</div></div>' +
          '<div class="lw-stat"><div class="k">Checking</div><div class="v">' + VP.money0(p.checking) + '</div></div>' +
          '<div class="lw-stat"><div class="k">Level</div><div class="v">' + p.level + ' <small>/ 50</small></div></div>' +
        '</div>' +
      '</div>' +
      '</div>';
  };

  VP.appbar = function (r, title, sub) {
    var a = VP.APPS[r.app] || { name: '', icon: 'phone', grad: '#333' };
    return '<div class="appbar">' +
      '<button class="back" onclick="VP.back()" aria-label="Back">' + VP.svg('chevron', 22) + '</button>' +
      '<div class="titles"><h1>' + VP.esc(title || a.name) + '</h1>' +
      (sub ? '<p>' + VP.esc(sub) + '</p>' : '') + '</div>' +
      '<div class="mark markimg">' + (a.img ? VP.appImg(r.app, 'mark-img') : VP.svg(a.icon, 19)) + '</div>' +
      '</div>';
  };

  /* ---------------- router ---------------- */
  VP.open = function (id) {
    if (!VP.APPS[id]) return;
    VP.vibe(8);
    VP.stack.push({ app: id });
    VP.render();
  };
  VP.openChat = function (id) {
    var c = VP.getChat(id); if (c) c.unread = 0;
    VP.vibe(8); VP.stack.push({ app: 'whatup', param: id }); VP.save(); VP.render();
  };
  VP.openArticle = function (id) { VP.vibe(8); VP.stack.push({ app: 'news', param: id }); VP.render(); };
  VP.openPhoto = function (id) { VP.vibe(8); VP.stack.push({ app: 'gallery', param: id }); VP.render(); };
  VP.callContact = function (id) {
    VP.callStart = Date.now();
    VP.vibe(14); VP.ring();
    VP.stack.push({ app: 'call', param: id });
    VP.render();
  };
  VP.hangUp = function () { VP.callStart = 0; VP.back(); };

  VP.back = function () {
    if (!VP.stack.length) return;
    var el = document.querySelector('#layer .app');
    if (el) el.classList.add('leaving');
    VP.stack.pop();
    setTimeout(VP.render, 150);
  };
  VP.goHome = function () { VP.stack = []; VP.render(); };

  window.handleBack = function () {
    if (document.getElementById('modal')) { VP.closeModal(); return true; }
    if (VP.stack.length) { VP.back(); return true; }
    return false;
  };

  VP.routeHTML = function (r) {
    switch (r.app) {
      case 'whatup':     return r.param ? VP.chatView(r.param) : VP.whatupView();
      case 'scooter':    return VP.scooterView();
      case 'rydeme':     return VP.rydemeView();
      case 'contacts':   return VP.contactsView();
      case 'call':       return VP.callView(r.param);
      case 'camera':     return VP.cameraView();
      case 'buckme':     return VP.buckmeView();
      case 'fitness':    return VP.fitnessView();
      case 'gallery':    return r.param ? VP.photoView(r.param) : VP.galleryView();
      case 'snapmatic':  return VP.snapmaticView();
      case 'news':       return r.param ? VP.articleView(r.param) : VP.newsView();
      case 'weather':    return VP.weatherView();
      case 'realestate': return VP.realestateView();
      case 'waink':      return VP.wainkView();
      case 'settings':   return VP.settingsView();
      case 'reminders':  return VP.remindersView();
      default:           return '';
    }
  };

  VP.render = function () {
    var home = document.getElementById('home');
    var layer = document.getElementById('layer');
    if (!home || !layer) return;
    home.style.background = VP.WALLS[VP.state.settings.wallpaper] || VP.WALLS[0];
    home.style.backgroundSize = 'cover';
    home.innerHTML = VP.homeHTML();
    var top = VP.stack[VP.stack.length - 1];
    if (top) layer.innerHTML = VP.routeHTML(top);
    else layer.innerHTML = '';
    document.body.classList.toggle('inapp', !!top);
    VP.updateChrome();
    VP.afterRender(top);
  };

  VP.afterRender = function (r) {
    if (r && r.app === 'whatup' && r.param) VP.scrollChat();
  };

  /* ---------------- chrome / clock ---------------- */
  VP.updateChrome = function () {
    var s = VP.state;
    var t = document.getElementById('sbTime');
    if (t) t.textContent = VP.shortClock(s.world.minutes);
    var loc = document.getElementById('sbLoc');
    if (loc) loc.textContent = (s.world.location || 'VICE BEACH').toUpperCase();
    var bf = document.getElementById('sbBattFill');
    if (bf) bf.style.width = Math.max(4, Math.min(100, s.world.battery)) + '%';
    var hc = document.getElementById('homeClock');
    if (hc) {
      var h = Math.floor(s.world.minutes / 60) % 12; if (h === 0) h = 12;
      hc.innerHTML = h + '<b>:' + VP.pad(s.world.minutes % 60) + '</b>';
    }
  };

  /* ---------------- modal ---------------- */
  VP.modal = function (html) {
    VP.closeModal();
    var m = document.createElement('div');
    m.className = 'modal'; m.id = 'modal';
    m.innerHTML = '<div class="sheet">' + html + '</div>';
    m.addEventListener('click', function (e) { if (e.target === m) VP.closeModal(); });
    document.body.appendChild(m);
  };
  VP.closeModal = function () {
    var m = document.getElementById('modal');
    if (m && m.parentNode) m.parentNode.removeChild(m);
  };

  /* ---------------- ticking timers (calls / rides / delivery) ---------------- */
  VP.timerTick = function () {
    var s = VP.state, rerender = false;

    if (VP.callStart) {
      var el = document.getElementById('callTimer');
      if (el) {
        var sec = Math.floor((Date.now() - VP.callStart) / 1000);
        el.textContent = VP.pad(Math.floor(sec / 60)) + ':' + VP.pad(sec % 60);
      }
    }

    if (s.ride && s.ride.status === 'enroute') {
      var left = Math.max(0, Math.ceil((s.ride.arriveAt - Date.now()) / 1000));
      var re = document.getElementById('rideEta');
      if (re) re.textContent = left > 0 ? left + 's' : 'Arriving now';
      if (left === 0) { s.ride.status = 'arrived'; rerender = true; VP.vibe(30); }
    }
    if (s.delivery && s.delivery.status === 'enroute') {
      var dleft = Math.max(0, Math.ceil((s.delivery.arriveAt - Date.now()) / 1000));
      var de = document.getElementById('delEta');
      if (de) de.textContent = dleft > 0 ? dleft + 's' : 'Delivered';
      if (dleft === 0) { s.delivery.status = 'delivered'; rerender = true; VP.vibe(30); }
    }

    VP.updateChrome();
    if (rerender) {
      VP.save();
      var top = VP.stack[VP.stack.length - 1];
      if (top && (top.app === 'rydeme' || top.app === 'scooter')) VP.render();
    }
  };
})();
