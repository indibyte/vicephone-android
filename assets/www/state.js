/* State, persistence, clock and the simulated "Leonida Link" capture feed. */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  VP.KEY = 'vicephone.state.v1';
  VP.state = null;
  VP.stack = [];
  VP.scooter = { vehicle: 0, dist: 3, damaged: false };
  VP.callStart = 0;
  VP.ac = null;
  VP.dataSource = 'Simulated feed (offline)';

  VP.save = function () {
    var json;
    try { json = JSON.stringify(VP.state); } catch (e) { return; }
    try { localStorage.setItem(VP.KEY, json); } catch (e) {}
    try { if (window.AndroidBridge && AndroidBridge.saveState) AndroidBridge.saveState(json); } catch (e) {}
  };

  VP.load = function () {
    var raw = null;
    try { raw = localStorage.getItem(VP.KEY); } catch (e) {}
    if (!raw) {
      try { raw = window.AndroidBridge && AndroidBridge.loadState ? AndroidBridge.loadState() : null; } catch (e) { raw = null; }
    }
    if (raw) {
      try { VP.state = VP.normalize(JSON.parse(raw)); return; } catch (e) {}
    }
    VP.state = VP.seed();
  };

  VP.reset = function () {
    VP.state = VP.seed();
    VP.stack = [];
    VP.save();
    VP.render();
  };

  VP.getChat = function (id) {
    return (VP.state.chats || []).filter(function (c) { return c.id === id; })[0] || null;
  };
  VP.getContact = function (id) {
    return (VP.state.contacts || []).filter(function (c) { return c.id === id; })[0] || null;
  };
  VP.getPhoto = function (id) {
    return (VP.state.photos || []).filter(function (p) { return p.id === id; })[0] || null;
  };
  VP.getNews = function (id) {
    return (VP.state.news || []).filter(function (n) { return n.id === id; })[0] || null;
  };

  VP.nowMin = function () { return VP.state.world.minutes; };
  VP.nowShort = function () { return VP.shortClock(VP.state.world.minutes); };

  VP.unreadTotal = function () {
    return (VP.state.chats || []).reduce(function (n, c) { return n + (c.unread || 0); }, 0);
  };

  VP.addTxn = function (label, amt) {
    VP.state.transactions.unshift({
      id: VP.uid('t'), label: label, amt: amt,
      when: 'Just now'
    });
    VP.state.transactions = VP.state.transactions.slice(0, 30);
  };

  VP.bumpMinutes = function (n) {
    var w = VP.state.world;
    w.minutes = ((w.minutes + n) % 1440 + 1440) % 1440;
  };

  /* ---- The "captures data from the game" stand-in -------------------------
   * A real feed would replace this with a fetch() of a save-parser output that
   * matches the exported JSON shape. Everything below just simulates a pull.
   */
  VP.sync = function (silent) {
    var s = VP.state;
    var w = s.world;
    VP.bumpMinutes(VP.rand(15, 90));
    var conditions = ['Sunny', 'Partly cloudy', 'Humid', 'Light rain', 'Clear'];
    if (Math.random() < 0.4) {
      w.weather = VP.pick(conditions);
      w.temp = VP.rand(24, 33);
      s.weather.summary = w.weather;
      s.weather.high = Math.max(s.weather.high, w.temp);
    }
    // small "living world" drift
    s.player.cash = Math.max(0, s.player.cash + (Math.random() < 0.5 ? VP.rand(0, 90) : 0));
    if (Math.random() < 0.35) {
      s.player.stamina = Math.min(100, s.player.stamina + 1);
      s.player.focus = Math.min(100, s.player.focus + 1);
    }
    // occasional fresh headline
    var pool = [
      { cat: 'City', title: 'Neon District Night Market Returns This Weekend', src: 'Liberty Tree' },
      { cat: 'Crime', title: 'Police Increase Patrols Along Ocean Drive', src: 'The Leonida Journal' },
      { cat: 'Weather', title: 'Afternoon Showers Expected Across the Coast', src: 'Vice City Horn' },
      { cat: 'Money', title: 'Used Car Prices Climb as Supply Tightens', src: 'Liberty Tree' }
    ];
    if (Math.random() < 0.5) {
      var p = VP.pick(pool);
      s.news.unshift({
        id: VP.uid('n'), cat: p.cat, title: p.title, src: p.src, ts: 'Just now',
        body: [
          'This story was pulled into your phone by the Leonida Link feed during the latest sync.',
          'In a real deployment this item would come from the game or a companion service. For now it demonstrates that the capture pipeline keeps the app feeling live.'
        ]
      });
      s.news = s.news.slice(0, 25);
    }
    s.syncedAt = Date.now();
    VP.save();
    if (!silent) {
      VP.vibe(18);
      VP.toast('Leonida Link · synced ' + VP.rand(4, 12) + ' signals');
    }
  };

  VP.ago = function (ts) {
    if (!ts) return 'never';
    var d = Math.floor((Date.now() - ts) / 1000);
    if (d < 10) return 'just now';
    if (d < 60) return d + 's ago';
    if (d < 3600) return Math.floor(d / 60) + 'm ago';
    if (d < 86400) return Math.floor(d / 3600) + 'h ago';
    return Math.floor(d / 86400) + 'd ago';
  };
})();
