/* Scooter Bros (vehicle delivery) and RydeMe (ride hailing). */
(function () {
  'use strict';
  var VP = window.VP || (window.VP = {});

  /* ---------------- Scooter Bros ---------------- */
  /* Owned vehicles from the save (state.vehicles) when present; the seeded
     catalogue is the fallback. Base fee is app-side (delivery pricing is not
     stored in the save). */
  VP.scooterVehicles = function () {
    var owned = VP.state && VP.state.vehicles;
    if (owned && owned.length) {
      return owned.map(function (v) {
        return { n: v.model, sub: v.plate ? ('Plate ' + v.plate) : 'Owned vehicle', fee: 120 };
      });
    }
    return VP.SCOOTERS;
  };

  VP.scooterPrice = function () {
    var list = VP.scooterVehicles();
    var v = list[VP.scooter.vehicle] || list[0];
    return v.fee + VP.scooter.dist * 35 + (VP.scooter.damaged ? 250 : 0);
  };

  VP.scooterSetVehicle = function (i) { VP.scooter.vehicle = i; VP.render(); };
  VP.scooterDamage = function () { VP.scooter.damaged = !VP.scooter.damaged; VP.render(); };
  VP.scooterDist = function (v) {
    VP.scooter.dist = Number(v);
    var p = document.getElementById('priceOut');
    if (p) p.textContent = VP.money0(VP.scooterPrice());
    var d = document.getElementById('distOut');
    if (d) d.textContent = VP.scooter.dist + ' mi';
  };

  VP.scooterOrder = function () {
    var s = VP.state;
    if (s.delivery && s.delivery.status === 'enroute') { VP.toast('A delivery is already on the way', false); return; }
    var price = VP.scooterPrice();
    if (s.player.checking < price) { VP.toast('Not enough in checking', false); return; }
    s.player.checking -= price;
    VP.addTxn('Scooter Bros delivery', -price);
    var list = VP.scooterVehicles();
    var v = list[VP.scooter.vehicle] || list[0];
    s.delivery = {
      car: v.n, price: price, status: 'enroute',
      arriveAt: Date.now() + (8 + VP.scooter.dist * 3) * 1000
    };
    VP.save(); VP.vibe(20);
    VP.toast('Order placed · ' + VP.money0(price));
    VP.render();
  };

  VP.scooterView = function () {
    var s = VP.state, sc = VP.scooter;
    var vehicles = VP.scooterVehicles().map(function (v, i) {
      return '<div class="listrow" onclick="VP.scooterSetVehicle(' + i + ')" style="border-radius:14px;padding:12px">' +
        '<div class="avatar sq" style="background:' + (i === sc.vehicle ? 'linear-gradient(135deg,#ff9a3d,#ff5e00)' : 'rgba(255,255,255,.08)') + '">' +
          VP.svg('scooter', 22) + '</div>' +
        '<div class="grow"><div class="ttl">' + VP.esc(v.n) + '</div><div class="sub">' + VP.esc(v.sub) + '</div></div>' +
        (i === sc.vehicle ? '<span class="chip on">' + VP.svg('check', 12) + '</span>' : '<span class="tiny dim">base ' + VP.money0(v.fee) + '</span>') +
        '</div>';
    }).join('');

    var status = '';
    if (s.delivery) {
      var delivered = s.delivery.status === 'delivered';
      status = '<div class="card" style="margin-top:12px;border-color:rgba(255,154,61,.4)">' +
        '<div class="row between"><div class="ttl">' + (delivered ? 'Delivered' : 'On the way') + '</div>' +
        '<span class="chip ' + (delivered ? 'on' : 'pink') + '">' + (delivered ? 'ARRIVED' : 'EN ROUTE') + '</span></div>' +
        '<div class="sub">' + VP.esc(s.delivery.car) + ' · ' + VP.money0(s.delivery.price) + '</div>' +
        (delivered ? '<div class="small muted" style="margin-top:8px">Your ride is parked out front. Keys are in the usual place.</div>'
          : '<div class="row between" style="margin-top:10px"><span class="small muted">Arrives in</span><span class="bold" id="delEta">—</span></div>') +
        '</div>';
    }

    return '<div class="app">' +
      VP.appbar({ app: 'scooter' }, 'Scooter Bros', 'Vehicle delivery') +
      '<div class="content">' +
        '<div class="card" style="border-color:rgba(255,154,61,.35);background:linear-gradient(135deg,rgba(255,154,61,.14),rgba(26,17,40,1))">' +
          '<div class="row between"><div><div class="k tiny muted bold" style="letter-spacing:.12em">DROP-OFF</div>' +
          '<div class="ttl" style="margin-top:3px">' + VP.esc(s.world.location) + '</div></div>' +
          '<span class="chip">GPS LOCK</span></div>' +
        '</div>' +
        '<div class="section-label">Pick a vehicle</div>' +
        vehicles +
        '<div class="section-label">Distance</div>' +
        '<div class="card">' +
          '<div class="row between"><span class="small muted">Delivery distance</span><span class="bold" id="distOut">' + sc.dist + ' mi</span></div>' +
          '<input type="range" min="1" max="10" step="1" value="' + sc.dist + '" oninput="VP.scooterDist(this.value)" ' +
            'style="width:100%;margin-top:12px;accent-color:#ff7a18">' +
          '<div class="row between" style="margin-top:12px">' +
            '<span class="small">Vehicle already damaged?</span>' +
            '<button class="switch ' + (sc.damaged ? 'on' : '') + '" onclick="VP.scooterDamage()" aria-label="Damaged"></button>' +
          '</div>' +
        '</div>' +
        '<div class="card" style="margin-top:12px">' +
          '<div class="row between"><div><div class="k tiny muted bold" style="letter-spacing:.12em">TOTAL</div>' +
          '<div style="font-size:26px;font-weight:900;margin-top:2px" id="priceOut">' + VP.money0(VP.scooterPrice()) + '</div></div>' +
          '<button class="btn" style="width:auto" onclick="VP.scooterOrder()">Order</button></div>' +
          '<div class="tiny dim" style="margin-top:8px">Charged to BuckMe checking · ' + VP.money(s.player.checking) + ' available</div>' +
        '</div>' +
        status +
      '</div></div>';
  };

  /* ---------------- RydeMe ---------------- */
  VP.rydeSel = 0;
  var DRIVERS = [
    { name: 'Marco', car: 'Karin Sultan · silver', plate: 'VC 44-921' },
    { name: 'Tisha', car: 'Vapid Taxi · yellow', plate: 'VC 10-338' },
    { name: 'Otis', car: 'Declasse Premier · black', plate: 'LEO 55-102' },
    { name: 'Rae', car: 'Grotti Brioso · red', plate: 'VC 77-640' }
  ];
  VP.rydeFare = function (i) {
    var d = (VP.RYDE[i] || VP.RYDE[0]).d;
    return 3.5 + d * 2.75;
  };
  VP.rydeDest = function (i) { VP.rydeSel = i; VP.render(); };
  VP.rydeCancel = function () { VP.state.ride = null; VP.save(); VP.render(); };
  VP.rydeDone = function () { VP.state.ride = null; VP.save(); VP.toast('Ride complete'); VP.render(); };

  VP.rydeRequest = function () {
    var s = VP.state, i = VP.rydeSel;
    var dest = VP.RYDE[i], fare = VP.rydeFare(i);
    if (s.player.checking < fare) { VP.toast('Not enough in checking', false); return; }
    s.player.checking -= fare;
    VP.addTxn('RydeMe · ' + dest.n, -fare);
    var dv = VP.pick(DRIVERS);
    s.ride = {
      dest: dest.n, area: dest.area, fare: fare, status: 'enroute',
      driver: dv.name, car: dv.car, plate: dv.plate,
      arriveAt: Date.now() + (18 + dest.d * 5) * 1000
    };
    VP.save(); VP.vibe(20);
    VP.toast(dv.name + ' is on the way');
    VP.render();
  };

  VP.rydemeView = function () {
    var s = VP.state;
    if (s.ride) {
      var arrived = s.ride.status === 'arrived';
      return '<div class="app">' +
        VP.appbar({ app: 'rydeme' }, 'RydeMe', arrived ? 'Driver is here' : 'Driver on the way') +
        '<div class="content">' +
          '<div class="card" style="text-align:center;padding:24px 16px;border-color:rgba(0,229,255,.35);background:linear-gradient(180deg,rgba(0,229,255,.12),rgba(26,17,40,1))">' +
            '<div class="avatar lg" style="margin:0 auto;background:linear-gradient(135deg,#3a3a48,#0a0a10);border:2px solid rgba(255,255,255,.15)">' +
              VP.esc(VP.initials(s.ride.driver)) + '</div>' +
            '<div class="ttl" style="margin-top:12px;font-size:20px">' + VP.esc(s.ride.driver) + '</div>' +
            '<div class="sub">' + VP.esc(s.ride.car) + '</div>' +
            '<div class="chip" style="margin-top:10px">' + VP.esc(s.ride.plate) + '</div>' +
            (arrived
              ? '<div class="ttl" style="margin-top:16px;color:#38d47a">Arrived at ' + VP.esc(s.ride.area) + '</div>'
              : '<div style="margin-top:16px;font-size:30px;font-weight:200"><span id="rideEta">—</span></div>' +
                '<div class="tiny dim">estimated arrival</div>') +
          '</div>' +
          '<div class="card" style="margin-top:12px"><div class="row between">' +
            '<span class="small muted">Destination</span><span class="bold">' + VP.esc(s.ride.dest) + '</span></div>' +
            '<div class="hr"></div><div class="row between">' +
            '<span class="small muted">Fare paid</span><span class="bold">' + VP.money(s.ride.fare) + '</span></div></div>' +
          '<div class="btn-row">' +
            '<button class="btn ghost" onclick="VP.rydeCancel()">Cancel</button>' +
            (arrived ? '<button class="btn lime" onclick="VP.rydeDone()">Complete ride</button>' : '') +
          '</div>' +
        '</div></div>';
    }

    var opts = VP.RYDE.map(function (d, i) {
      var sel = i === VP.rydeSel;
      return '<div class="listrow" onclick="VP.rydeDest(' + i + ')" style="border-radius:14px;padding:12px">' +
        '<div class="grow"><div class="ttl">' + VP.esc(d.n) + '</div><div class="sub">' + VP.esc(d.area) + ' · ' + d.d + ' mi</div></div>' +
        '<div style="text-align:right"><div class="bold">' + VP.money(VP.rydeFare(i)) + '</div>' +
        (sel ? '<span class="chip on" style="margin-top:4px">Selected</span>' : '<span class="tiny dim">tap</span>') + '</div></div>';
    }).join('');

    return '<div class="app">' +
      VP.appbar({ app: 'rydeme' }, 'RydeMe', 'Fast travel · no surge') +
      '<div class="content">' +
        '<div class="card" style="display:flex;align-items:center;gap:12px">' +
          '<div class="avatar sq" style="background:linear-gradient(135deg,#00e5ff,#2b7cff)">' + VP.svg('rydeme', 24) + '</div>' +
          '<div class="grow"><div class="ttl">Where to?</div><div class="sub">' + VP.esc(s.world.location) + ' · pickup in ~2 min</div></div>' +
        '</div>' +
        '<div class="section-label">Destinations</div>' + opts +
        '<div class="card" style="margin-top:12px">' +
          '<div class="row between"><span class="small muted">Selected fare</span>' +
          '<span class="bold" style="font-size:22px">' + VP.money(VP.rydeFare(VP.rydeSel)) + '</span></div>' +
          '<button class="btn cyan" style="margin-top:12px" onclick="VP.rydeRequest()">Request Ryde</button>' +
          '<div class="tiny dim" style="margin-top:8px;text-align:center">Charged to BuckMe · ' + VP.money(s.player.checking) + ' available</div>' +
        '</div>' +
      '</div></div>';
  };
})();
