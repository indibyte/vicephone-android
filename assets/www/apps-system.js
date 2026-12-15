/* Real Estate, WAiNK, Settings (incl. import/export + reset) */
(function(){
'use strict'; var VP=window.VP||(window.VP={});

VP.buyGarage=function(id){
  var g=VP.state.garages.filter(function(x){return x.id===id;})[0]; if(!g||g.owned)return;
  if(VP.state.player.checking<g.price){VP.toast('Not enough in checking — need '+VP.money0(g.price),false);return;}
  VP.state.player.checking-=g.price; g.owned=true;
  VP.addTxn('Garage · '+g.name,-g.price); VP.save(); VP.vibe(24);
  VP.toast('Garage purchased: '+g.name); VP.render();
};
VP.realestateView=function(){
  var owned=VP.state.garages.filter(function(g){return g.owned;}).length;
  var totalCap=VP.state.garages.filter(function(g){return g.owned;}).reduce(function(n,g){return n+g.capacity;},0);
  var rows=VP.state.garages.map(function(g){
    return '<div class="card"><div class="row between"><div><div class="ttl">'+VP.esc(g.name)+'</div><div class="sub">'+VP.esc(g.area)+' · holds '+g.capacity+' vehicles</div></div>'
     +(g.owned?'<span class="chip on">Owned</span>':'<span class="bold">'+VP.money0(g.price)+'</span>')+'</div>'
     +(g.owned?'<div class="tiny dim" style="margin-top:8px">Vehicles can be delivered here with Scooter Bros.</div>'
       :'<button class="btn" style="margin-top:12px" onclick="VP.buyGarage(\''+g.id+'\')">Buy garage</button>')
     +'</div>';
  }).join('');
  return '<div class="app">'+VP.appbar({app:'realestate'},'Vice City Real Estate','Garages across Leonida')
   +'<div class="content">'
   +'<div class="stat-grid"><div class="mini"><div class="k">Garages</div><div class="v">'+owned+'</div></div>'
   +'<div class="mini"><div class="k">Capacity</div><div class="v">'+totalCap+'</div></div>'
   +'<div class="mini"><div class="k">Checking</div><div class="v" style="font-size:16px;padding-top:4px">'+VP.money0(VP.state.player.checking)+'</div></div></div>'
   +'<div class="section-label">Listings</div>'+rows
   +'<div class="tiny dim" style="margin-top:10px">Homes cannot be purchased — garages only. Unlock: steal the ’82 Crawler for Moses.</div>'
   +'</div></div>';
};

VP.wainkScan=function(){
  VP.vibe(18);
  var stage=document.getElementById('scanStage');
  if(stage) stage.innerHTML='<div class="scan-car">🚗</div><div class="scan-line"></div><div class="chip cyan" style="position:absolute;bottom:14px">SCANNING…</div>';
  setTimeout(function(){
    var c=VP.pick(VP.SCAN_CARS);
    VP.state.scans.unshift({id:VP.uid('sc'),model:c.model,type:c.type,value:c.value,alarm:c.alarm,tracker:c.tracker,plate:c.plate,when:'Just now'});
    VP.state.scans=VP.state.scans.slice(0,20); VP.save(); VP.render();
    VP.toast(c.model+' scanned');
  },1200);
};
VP.wainkView=function(){
  var last=VP.state.scans[0];
  var verdict='';
  if(last){
    var risk=last.alarm||last.tracker;
    verdict='<div class="card" style="margin-top:12px;border-color:'+(risk?'rgba(255,200,87,.45)':'rgba(56,212,122,.45)')+'">'
     +'<div class="row between"><div><div class="ttl">'+VP.esc(last.model)+'</div><div class="sub">'+VP.esc(last.type)+' · '+VP.esc(last.plate)+' · worth '+VP.money0(last.value)+'</div></div>'
     +'<span class="chip '+(risk?'pink':'on')+'">'+(risk?'RISK':'CLEAN')+'</span></div>'
     +'<div class="hr"></div>'
     +'<div class="row between small"><span>🚨 Alarm</span><b style="color:'+(last.alarm?'#ff4560':'#38d47a')+'">'+(last.alarm?'YES':'None')+'</b></div>'
     +'<div class="row between small" style="margin-top:8px"><span>📡 GPS tracker</span><b style="color:'+(last.tracker?'#ff4560':'#38d47a')+'">'+(last.tracker?'YES':'None')+'</b></div>'
     +(risk?'<div class="tiny muted" style="margin-top:10px">Run the plates / kill the tracker before you keep it.</div>':'<div class="tiny muted" style="margin-top:10px">Looks clean to keep. WAiNK says go.</div>')
     +'</div>';
  }
  var hist=VP.state.scans.slice(0,6).map(function(s){
    return '<div class="listrow"><div class="grow"><div class="bold small">'+VP.esc(s.model)+'</div><div class="tiny dim">'+VP.esc(s.plate)+' · '+VP.esc(s.when)+'</div></div><span class="chip '+(s.alarm||s.tracker?'pink':'on')+'">'+(s.alarm||s.tracker?'RISK':'CLEAN')+'</span></div>';
  }).join('');
  return '<div class="app">'+VP.appbar({app:'waink'},'WAiNK','Vehicle scanner · hold D-pad shortcut')
   +'<div class="content">'
   +'<div class="scan-stage" id="scanStage"><div class="scan-car">🚗</div><div class="scan-line"></div><div class="chip cyan" style="position:absolute;top:14px">READY · point at a vehicle</div></div>'
   +'<button class="btn cyan" style="margin-top:14px" onclick="VP.wainkScan()">Scan vehicle</button>'
   +verdict
   +(hist?'<div class="section-label">Recent scans</div><div class="card" style="padding-top:6px;padding-bottom:6px">'+hist+'</div>':'')
   +'</div></div>';
};

/* Settings */
VP.setWallpaper=function(i){VP.state.settings.wallpaper=i;VP.save();VP.render();};
VP.setRingtone=function(r){VP.state.settings.ringtone=r;VP.save();VP.render();VP.ring();};
VP.toggleSet=function(k){VP.state.settings[k]=!VP.state.settings[k];VP.save();VP.render();};
VP.exportData=function(){
  VP.modal('<h2>Export game data</h2><p class="sub">This JSON is the exact shape a real Leonida Link feed would use. Copy or share it to plug in a save parser later.</p>'
   +'<textarea id="expBox" readonly>'+VP.esc(JSON.stringify(VP.state,null,2))+'</textarea>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.closeModal()">Close</button>'
   +'<button class="btn" onclick="VP.shareText(document.getElementById(\'expBox\').value)">Share JSON</button></div>');
};
VP.importData=function(){
  VP.modal('<h2>Import game data</h2><p class="sub">Pick a vicephone-import.json from your PC save export, or paste a Vice Phone JSON export. Missing fields fall back to defaults; invalid JSON is rejected.</p>'
   +'<textarea id="impBox" placeholder=\'{"player":{"cash":5000}, ...}\'></textarea>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.closeModal()">Cancel</button>'
   +'<button class="btn cyan" onclick="VP.pickImportFile()">Pick JSON file…</button>'
   +'<button class="btn lime" onclick="VP.applyImport()">Apply import</button></div>');
};
VP.pickImportFile=function(){
  if(window.AndroidBridge&&AndroidBridge.pickImportFile){AndroidBridge.pickImportFile();}
  else{VP.toast('File picker is available in the Android app',false);}
};
VP.onImportFile=function(text){VP.applyImportText(text,'Imported save file');};
VP.applyImport=function(){
  var box=document.getElementById('impBox'); if(!box)return;
  VP.applyImportText(box.value,'Imported JSON feed');
};
VP.applyImportText=function(text,source){
  var parsed;
  try{parsed=JSON.parse(text);}catch(e){VP.toast('Invalid JSON — nothing changed',false);return;}
  if(parsed&&parsed.saveInfo){VP.pendingImport={parsed:parsed,source:source||'Imported JSON feed'};VP.confirmImport(parsed);return;}
  VP.applyParsedImport(parsed,source);
};
VP.applyParsedImport=function(parsed,source){
  VP.state=VP.normalize(parsed); VP.dataSource=source||'Imported JSON feed';
  VP.pendingImport=null;
  VP.save(); VP.closeModal(); VP.goHome();
  VP.toast('Game data imported');
};
VP.applyPendingImport=function(){
  if(VP.pendingImport){VP.applyParsedImport(VP.pendingImport.parsed,VP.pendingImport.source);}
};
VP.confirmImport=function(parsed){
  var si=parsed.saveInfo||{}, m=si.money||{};
  var moneyLine='';
  if(m.cash!=null||m.checking!=null||m.savings!=null){
    var f=function(v){return (v==null)?'—':VP.money0(v);};
    moneyLine='<div class="row between small" style="margin-top:10px"><span class="muted">Cash / Checking / Savings</span><b>'+f(m.cash)+' · '+f(m.checking)+' · '+f(m.savings)+'</b></div>';
  }
  var older=(parsed.syncedAt&&VP.state.syncedAt&&parsed.syncedAt<VP.state.syncedAt);
  VP.modal('<h2>Import this save?</h2>'
   +'<div class="row between small"><span class="muted">Mission</span><b>'+VP.esc(si.title||'Unknown save')+'</b></div>'
   +(si.savedAtUtc?'<div class="row between small" style="margin-top:10px"><span class="muted">Saved</span><b>'+VP.esc(si.savedAtUtc)+'</b></div>':'')
   +(si.completionPercent!=null?'<div class="row between small" style="margin-top:10px"><span class="muted">Completion</span><b>'+si.completionPercent+'%</b></div>':'')
   +moneyLine
   +(older?'<p class="sub">This save is older than the data currently in Vice Phone.</p>':'')
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.closeModal()">Cancel</button>'
   +'<button class="btn lime" onclick="VP.applyPendingImport()">Import save</button></div>');
};
VP.confirmReset=function(){
  VP.modal('<h2>Reset phone?</h2><p class="sub">Restores the simulated Leonida snapshot and clears chats, garages, scans and transactions.</p>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.closeModal()">Cancel</button>'
   +'<button class="btn danger" onclick="VP.closeModal();VP.reset()">Reset everything</button></div>');
};
VP.settingsView=function(){
  var s=VP.state.settings;
  var walls=VP.WALLS.map(function(w,i){return '<button class="'+(s.wallpaper===i?'sel':'')+'" style="background:'+w+'" onclick="VP.setWallpaper('+i+')" aria-label="Wallpaper '+(i+1)+'"></button>';}).join('');
  var rings=VP.RINGTONES.map(function(r){return '<div class="listrow" onclick="VP.setRingtone(\''+r+'\')"><div class="grow"><div class="bold small">'+VP.esc(r)+'</div></div>'+(s.ringtone===r?'<span class="chip on">Active</span>':'<span class="tiny dim">tap to preview</span>')+'</div>';}).join('');
  var row=function(label,desc,key){return '<div class="setrow"><div><div class="bold small">'+label+'</div><div class="tiny dim">'+desc+'</div></div><button class="switch '+(s[key]?'on':'')+'" onclick="VP.toggleSet(\''+key+'\')"></button></div>';};
  return '<div class="app">'+VP.appbar({app:'settings'},'Settings','Vice Phone · Leonida Link')
   +'<div class="content">'
   +'<div class="card" style="display:flex;align-items:center;gap:14px">'+VP.avatar(VP.state.player.name,'linear-gradient(135deg,#ff2d95,#7b2ff7)','lg','player_lucia')
   +'<div class="grow"><div class="ttl">'+VP.esc(VP.state.player.name)+'</div><div class="sub">'+VP.esc(VP.state.player.handle)+' · Level '+VP.state.player.level+'</div></div><span class="chip on">Linked</span></div>'
   +'<div class="section-label">Wallpaper</div><div class="card"><div class="swatch" style="flex-wrap:wrap">'+walls+'</div><div class="tiny dim" style="margin-top:10px">'+(VP.WALL_NAMES||[]).join(' · ')+'</div></div>'
   +'<div class="section-label">Ringtone</div><div class="card" style="padding-top:4px;padding-bottom:4px">'+rings+'</div>'
   +'<div class="section-label">Phone</div><div class="card">'
   +row('Wi-Fi','Leonida Mobile 5G', 'wifi')+row('Bluetooth','WAiNK scanner link','bt')+row('Silent mode','No rings, still buzzes','silent')+row('Haptics','Vibration feedback','haptics')
   +'</div>'
   +'<div class="section-label">Leonida Link · game data</div><div class="card">'
   +'<div class="row between"><span class="small">Source</span><span class="chip cyan">'+VP.esc(VP.dataSource)+'</span></div>'
   +'<div class="row between small" style="margin-top:10px"><span class="muted">Last sync</span><b>'+VP.ago(VP.state.syncedAt)+'</b></div>'
   +(VP.state.saveInfo?'<div class="row between small" style="margin-top:10px"><span class="muted">Save</span><b>'+VP.esc(VP.state.saveInfo.title||'')+(VP.state.saveInfo.completionPercent!=null?' · '+VP.state.saveInfo.completionPercent+'%':'')+'</b></div>':'')
   +'<div class="btn-row"><button class="btn cyan" onclick="VP.sync();VP.render()">Sync now</button></div>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.exportData()">Export JSON</button><button class="btn ghost" onclick="VP.importData()">Import JSON</button></div>'
   +'</div>'
   +'<div class="section-label">Danger zone</div><button class="btn danger" onclick="VP.confirmReset()">Reset phone…</button>'
   +'<div class="tiny dim" style="margin-top:14px;text-align:center;line-height:1.5">Vice Phone 1.0 · fan-made concept inspired by Polygon’s GTA 6 phone guide.<br>Offline only — no network, no device data.</div>'
   +'</div></div>';
};
})();
