/* Vice Phone — icons, constants and tiny shared helpers.
 * Everything hangs off window.VP so the other modules can share it.
 */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  /* ---------------- inline SVG glyphs (stroke = currentColor) ---------------- */
  var ICONS = {
    phone: '<path d="M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 6.1 6.1l1.4-2 4 1.5v3A2 2 0 0 1 18.5 19 15 15 0 0 1 5 5.5a2 2 0 0 1 1.5-2z"/>',
    whatup: '<path d="M4 5.5h16a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1H9l-4.2 3.2V16H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1z"/><circle cx="8.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="10.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10.5" r=".9" fill="currentColor" stroke="none"/>',
    scooter: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4.5-7H14l2.5 7"/><path d="M9 10h5"/>',
    rydeme: '<path d="M4 13.5 5.4 9a2 2 0 0 1 1.9-1.4h9.4A2 2 0 0 1 18.6 9L20 13.5V18h-2.2v-1.6H6.2V18H4z"/><circle cx="7.5" cy="15" r="1.1"/><circle cx="16.5" cy="15" r="1.1"/>',
    contacts: '<circle cx="12" cy="8" r="3.4"/><path d="M5 20c0-3.5 3-5.6 7-5.6s7 2.1 7 5.6"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.2" r="3.6"/><path d="M8.2 7 9.6 4.5h4.8L15.8 7"/>',
    buckme: '<rect x="3" y="6.5" width="18" height="11" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    fitness: '<path d="M3 12.5h4l2-5.5 4 11 2-5.5h6"/>',
    gallery: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="9.5" r="1.7"/><path d="M4.5 17.5 9.5 12l4 4 3-3 3.5 4.5"/>',
    snapmatic: '<rect x="4" y="4.5" width="16" height="15" rx="4"/><circle cx="12" cy="12" r="3.8"/><circle cx="17" cy="7.4" r="1.2" fill="currentColor" stroke="none"/>',
    news: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M7.5 8h9M7.5 11.5h9M7.5 15h5.5"/>',
    weather: '<path d="M7 17.5a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.4A3.6 3.6 0 0 1 17 17.5z"/>',
    realestate: '<path d="M4 11l8-7 8 7"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
    waink: '<path d="M4 7.5a13 13 0 0 1 16 0M7 11a8.5 8.5 0 0 1 10 0M10 14.5a4 4 0 0 1 4 0"/><circle cx="12" cy="18.5" r="1.3" fill="currentColor" stroke="none"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    send: '<path d="M4 12 20 4l-6 16-3.2-6.8z"/><path d="M10.8 13.2 20 4"/>',
    chevron: '<path d="M15 5l-7 7 7 7"/>',
    star: '<path d="M12 3.5l2.6 5.6 6.1.8-4.5 4.2 1.2 6.1L12 17.2 6.6 20.2l1.2-6.1L3.3 9.9l6.1-.8z"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7.5 3.4C19.5 15.4 12 20 12 20z"/>',
    comment: '<path d="M4 5.5h16a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1H9l-4.2 3.2V16H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1z"/>',
    share: '<path d="M12 15V3.8M12 3.8 8.2 7.6M12 3.8l3.8 3.8"/><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    camera2: '<circle cx="12" cy="12" r="4"/><path d="M4 7h3l1.4-2h7.2L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/>'
  };

  VP.svg = function (name, size) {
    var s = size || 24;
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || ICONS.phone) + '</svg>';
  };

  /* ---------------- app registry ----------------
   * Icons are the actual circular in-game tiles (appicons/*.webp, cropped
   * from game screenshots): WhatUp blue bubble, Scooter Bros teal car-face,
   * RydeMe navy swoosh, Contacts green handset, Camera black, BuckMe purple
   * "b", Fitness stripes, Gallery pinwheel, Snapmatic heart, News red,
   * Weather cloud, Real Estate pink house, WAiNK flower, Settings gear.
   */
  VP.APPS = {
    whatup:    { name: 'WhatUp',    icon: 'whatup',    img: 'appicons/whatup.webp',    grad: 'linear-gradient(135deg,#37b6ff,#0077e6)', accent: '#0a84ff' },
    scooter:   { name: 'Scooter Bros', icon: 'scooter', img: 'appicons/scooter.webp', grad: 'linear-gradient(135deg,#3fe0c0,#0aa58a)', accent: '#00bfa6' },
    rydeme:    { name: 'RydeMe',    icon: 'rydeme',    img: 'appicons/rydeme.webp',    grad: 'linear-gradient(135deg,#23233d,#0c0c1e)', accent: '#ff5e8a' },
    contacts:  { name: 'Contacts',  icon: 'contacts',  img: 'appicons/contacts.webp',  grad: 'linear-gradient(135deg,#37c96a,#12994a)', accent: '#1db954' },
    camera:    { name: 'Camera',    icon: 'camera',    img: 'appicons/camera.webp',    grad: 'linear-gradient(135deg,#2b2b33,#060608)', accent: '#222228' },
    buckme:    { name: 'BuckMe',    icon: 'buckme',    img: 'appicons/buckme.webp',    grad: 'linear-gradient(135deg,#9b4dff,#6d1fd6)', accent: '#7b2ff7' },
    fitness:   { name: 'Fitness',   icon: 'fitness',   img: 'appicons/fitness.webp',   grad: 'linear-gradient(135deg,#3b3bd6,#12124a)', accent: '#2b6cff' },
    gallery:   { name: 'Gallery',   icon: 'gallery',   img: 'appicons/gallery.webp',   grad: 'linear-gradient(135deg,#ffffff,#d9d9e2)', accent: '#6b6b8a' },
    snapmatic: { name: 'Snapmatic', icon: 'snapmatic', img: 'appicons/snapmatic.webp', grad: 'linear-gradient(135deg,#ffd23d,#ff7a18)', accent: '#ff8a00' },
    news:      { name: 'News',      icon: 'news',      img: 'appicons/news.webp',      grad: 'linear-gradient(135deg,#ff4d55,#c1111b)', accent: '#e01e26' },
    weather:   { name: 'Weather',   icon: 'weather',   img: 'appicons/weather.webp',   grad: 'linear-gradient(135deg,#4db3ff,#0a86e6)', accent: '#2b9cff' },
    realestate:{ name: 'Vice City Real Estate', icon: 'realestate', img: 'appicons/realestate.webp', grad: 'linear-gradient(135deg,#2a1030,#12061c)', accent: '#ff5e8a' },
    waink:     { name: 'WAiNK',     icon: 'waink',     img: 'appicons/waink.webp',     grad: 'linear-gradient(135deg,#37e0d4,#ff5ec4)', accent: '#00c2d4' },
    settings:  { name: 'Settings',  icon: 'settings',  img: 'appicons/settings.webp',  grad: 'linear-gradient(135deg,#8a8a94,#4a4a52)', accent: '#6b6b76' },
    reminders: { name: 'Reminders', icon: 'waink',     img: 'appicons/reminders.webp', grad: 'linear-gradient(135deg,#37e0d4,#ff5ec4)', accent: '#00c2d4' }
  };
  /* In-game home-screen order (row-major, as on Jason's/Lucia's phone). */
  VP.APP_ORDER = ['whatup','scooter','rydeme','contacts','camera','buckme','fitness','gallery','snapmatic','news','weather','realestate','waink','settings'];
  VP.DOCK = [];
  VP.GRID = VP.APP_ORDER.slice();

  VP.appImg = function (id, cls) {
    var a = VP.APPS[id];
    if (!a || !a.img) return '';
    return '<img class="appicon ' + (cls || '') + '" src="' + a.img + '" alt="' + VP.esc(a.name) + '" draggable="false">';
  };

  VP.GRADS = [
    'linear-gradient(135deg,#ff2d95,#7b2ff7)',
    'linear-gradient(135deg,#00e5ff,#2b7cff)',
    'linear-gradient(180deg,#2b1055,#7b1e5b 45%,#ff5f6d 76%,#ffc371)',
    'linear-gradient(135deg,#b6ff3d,#38d47a)',
    'linear-gradient(135deg,#ffc857,#ff4560)',
    'linear-gradient(160deg,#241046,#00e5ff)',
    'linear-gradient(135deg,#ff9dcd,#7b2ff7)',
    'linear-gradient(180deg,#0a0612,#ff2d95)',
    'linear-gradient(135deg,#feda75,#fa7e1e 40%,#d62976)',
    'linear-gradient(135deg,#38d47a,#00e5ff)'
  ];
  VP.WALLS = [
    // default: pastel arcs (matches in-game default wallpaper)
    'radial-gradient(120% 90% at 88% -12%,#ffb03d 0%,rgba(255,176,61,0) 42%),radial-gradient(130% 100% at 105% 12%,#ff5e7a 0%,rgba(255,94,122,0) 48%),radial-gradient(140% 110% at 118% 38%,#37d67a 0%,rgba(55,214,122,0) 52%),radial-gradient(150% 120% at -15% 108%,#37b6ff 0%,rgba(55,182,255,0) 55%),linear-gradient(165deg,#274b9f 0%,#1d3a86 45%,#162c68 100%)',
    // starry night with dead tree horizon (Polygon screenshot wallpaper)
    'radial-gradient(2px 2px at 18% 22%,#ffffff 50%,transparent 51%),radial-gradient(1.6px 1.6px at 42% 12%,#ffffff 50%,transparent 51%),radial-gradient(2px 2px at 67% 28%,#dfe9ff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 82% 16%,#ffffff 50%,transparent 51%),radial-gradient(1.8px 1.8px at 30% 38%,#cfe0ff 50%,transparent 51%),radial-gradient(1.4px 1.4px at 55% 34%,#ffffff 50%,transparent 51%),linear-gradient(180deg,#0b1026 0%,#111a38 42%,#2a2f4a 68%,#4a4238 86%,#191410 100%)',
    'radial-gradient(130% 90% at 85% -10%,#ff2d95 0%,rgba(255,45,149,0) 52%),radial-gradient(120% 90% at -10% 108%,#00e5ff 0%,rgba(0,229,255,0) 50%),linear-gradient(160deg,#241046 0%,#0a0612 62%)',
    'linear-gradient(180deg,#140833 0%,#4a1668 38%,#b31e6b 70%,#ff9a52 100%)',
    'radial-gradient(120% 80% at 50% 0%,#003b4a 0%,#06202b 55%,#05080c 100%),radial-gradient(80% 60% at 82% 92%,rgba(0,229,255,.55),transparent 62%)'
  ];
  VP.WALL_NAMES = ['Pastel Arcs (default)', 'Starry Night', 'Neon Vice', 'Boulevard Sunset', 'Deep Sea'];

  VP.SCOOTERS = [
    { n: 'Buffalo', sub: 'Muscle · your garage', fee: 120 },
    { n: 'Bati 801', sub: 'Bike · your garage', fee: 90 },
    { n: 'Sanchez', sub: 'Dirt bike · your garage', fee: 140 },
    { n: 'Sultan', sub: 'Sedan · your garage', fee: 160 }
  ];
  VP.RYDE = [
    { n: 'Vice Beach Boardwalk', d: 1.2, area: 'Vice Beach' },
    { n: 'Ocean Drive', d: 2.0, area: 'South Beach' },
    { n: 'Starfish Island', d: 3.1, area: 'Starfish Island' },
    { n: 'Downtown Vice City', d: 4.6, area: 'Downtown' },
    { n: 'Port Gellhorn', d: 9.8, area: 'Port Gellhorn' },
    { n: 'Grassrivers', d: 12.4, area: 'Grassrivers' }
  ];
  VP.SCAN_CARS = [
    { model: 'Vapid Dominator', type: 'Muscle', value: 42000, alarm: true, tracker: false, plate: 'VC 4K-221' },
    { model: 'Grotti Turismo', type: 'Super', value: 168000, alarm: true, tracker: true, plate: 'LEO 88-07' },
    { model: 'Karin Sultan', type: 'Sedan', value: 18000, alarm: false, tracker: false, plate: 'VC 7R-993' },
    { model: 'Declasse Sabre', type: 'Muscle', value: 26000, alarm: false, tracker: true, plate: 'GEL 12-54' },
    { model: 'Pegassi Bati', type: 'Motorcycle', value: 21500, alarm: true, tracker: false, plate: 'VC 2B-118' },
    { model: 'Brute Boxville', type: 'Commercial', value: 34000, alarm: false, tracker: true, plate: 'POR 9X-02' }
  ];
  VP.RINGTONES = ['Vice Nights', 'Neon Rain', 'Ocean Drive', 'Default'];

  /* ---------------- tiny helpers ---------------- */
  VP.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  VP.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  VP.money = function (n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  VP.money0 = function (n) {
    return '$' + Math.round(Number(n || 0)).toLocaleString('en-US');
  };
  VP.shortClock = function (min) {
    min = ((min % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60), m = min % 60;
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + VP.pad(m);
  };
  VP.clock = function (min) {
    min = ((min % 1440) + 1440) % 1440;
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + VP.pad(m) + ' ' + ap;
  };
  VP.rand = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  VP.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  VP.grad = function (i) { return VP.GRADS[((i % VP.GRADS.length) + VP.GRADS.length) % VP.GRADS.length]; };
  VP.uid = function (p) { return (p || 'x') + '_' + Math.random().toString(36).slice(2, 8); };

  VP.vibe = function (ms) {
    try {
      if (window.AndroidBridge && AndroidBridge.vibrate) AndroidBridge.vibrate(ms || 12);
      else if (navigator.vibrate) navigator.vibrate(ms || 12);
    } catch (e) {}
  };

  VP.toast = function (msg, icon) {
    var host = document.getElementById('toasts');
    if (!host) return;
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span class="ti">' + (icon === false ? '' : '✓') + '</span><span>' + VP.esc(msg) + '</span>';
    host.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3000);
  };

  /* ---------------- audio (ringtones / feedback) ---------------- */
  VP.tone = function (seq) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      VP.ac = VP.ac || new AC();
      var ac = VP.ac, t = ac.currentTime;
      seq.forEach(function (note) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = note[2] || 'sine';
        o.frequency.value = note[0];
        var dur = note[1];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + dur + 0.03);
        t += dur * 0.9;
      });
    } catch (e) {}
  };
  VP.ring = function () {
    var r = VP.state && VP.state.settings.ringtone;
    if (r === 'Neon Rain') VP.tone([[523, .18], [659, .18], [784, .22], [659, .18], [523, .3]]);
    else if (r === 'Ocean Drive') VP.tone([[392, .22], [494, .22], [587, .3], [494, .22], [659, .34]]);
    else if (r === 'Default') VP.tone([[880, .25], [0.0001, .01], [880, .25]]);
    else VP.tone([[440, .16], [554, .16], [659, .2], [880, .3]]);
  };
})();
