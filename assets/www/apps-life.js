/* BuckMe, Fitness, News, Weather */
(function(){
'use strict'; var VP=window.VP||(window.VP={});

VP.depositCash=function(n){
  n=Math.min(n,VP.state.player.cash);
  if(n<=0){VP.toast('No cash to deposit',false);return;}
  VP.state.player.cash-=n; VP.state.player.checking+=n;
  VP.addTxn('ATM deposit · cash',n); VP.save(); VP.vibe(16);
  VP.toast('Deposited '+VP.money(n)+' to checking'); VP.render();
};
VP.withdraw=function(n){
  if(VP.state.player.checking<n){VP.toast('Insufficient checking balance',false);return;}
  VP.state.player.checking-=n; VP.state.player.cash+=n;
  VP.addTxn('ATM withdrawal',-n); VP.save(); VP.vibe(16);
  VP.toast('Withdrew '+VP.money(n)); VP.render();
};
VP.buckmeView=function(){
  var p=VP.state.player;
  var tx=VP.state.transactions.map(function(t){
    var pos=t.amt>=0;
    return '<div class="listrow"><div class="grow"><div class="bold small">'+VP.esc(t.label)+'</div><div class="tiny dim">'+VP.esc(t.when)+'</div></div>'
     +'<div class="bold" style="color:'+(pos?'#38d47a':'#fff')+'">'+(pos?'+':'−')+VP.money(Math.abs(t.amt))+'</div></div>';
  }).join('')||'<div class="empty">No activity yet.</div>';
  return '<div class="app">'+VP.appbar({app:'buckme'},'buckme','Checking · Family Savings · ATM Finder')
   +'<div class="content">'
   +'<div class="card buckme-card">'
   +'<div class="row between"><div><div style="display:flex;align-items:center;gap:10px"><span style="display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;border:2px solid rgba(255,255,255,.9);overflow:hidden;background:#5e17c9">'+VP.appImg('buckme','mark-img')+'</span><span style="font-size:21px;font-weight:800;letter-spacing:-.01em">buckme</span></div><div class="tiny" style="font-weight:900;letter-spacing:.14em;margin-top:14px;opacity:.85">CHECKING ACCOUNT</div><div style="font-size:34px;font-weight:900;letter-spacing:-.02em;margin:4px 0">'+VP.money(p.checking)+'</div><div class="small" style="opacity:.8">Lucia ···· 4021</div></div></div></div>'
   +'<div class="stat-grid" style="margin-top:10px"><div class="mini"><div class="k">Cash in hand</div><div class="v" style="color:#b6ff3d">'+VP.money0(p.cash)+'</div></div>'
   +'<div class="mini"><div class="k">Family Savings</div><div class="v">'+VP.money0(p.savings)+'</div><div class="tiny dim">story-locked</div></div>'
   +'<div class="mini"><div class="k">Net worth</div><div class="v">'+VP.money0(p.cash+p.checking)+'</div></div></div>'
   +'<div class="section-label">ATM</div><div class="card">'
   +'<div class="small muted">Deposit cash to checking or withdraw spending money. Family Savings cannot be withdrawn — it is tied to mission progress.</div>'
   +'<div class="btn-row"><button class="btn lime" onclick="VP.depositCash(500)">Deposit $500</button><button class="btn" onclick="VP.depositCash(999999)">Deposit all</button></div>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.withdraw(200)">Withdraw $200</button><button class="btn ghost" onclick="VP.withdraw(1000)">$1,000</button></div>'
   +'</div><div class="section-label">Recent activity</div><div class="card" style="padding-top:6px;padding-bottom:6px">'+tx+'</div>'
   +'</div></div>';
};

VP.workout=function(kind){
  var p=VP.state.player;
  if(kind==='strength'){p.strength=Math.min(100,p.strength+VP.rand(3,7));p.health=Math.min(100,p.health+2);}
  if(kind==='cardio'){p.cardio=Math.min(100,p.cardio+VP.rand(3,7));p.stamina=Math.min(100,p.stamina+3);}
  if(kind==='focus'){p.mind=Math.min(100,p.mind+VP.rand(3,7));p.focus=Math.min(100,p.focus+3);}
  p.xp=Math.min(100,p.xp+4);
  if(p.xp>=100){p.level++;p.xp=20;VP.toast('Level up! Now level '+p.level);}
  else VP.toast(kind.charAt(0).toUpperCase()+kind.slice(1)+' +session complete');
  VP.bumpMinutes(35); VP.save(); VP.vibe(20); VP.render();
};
VP.fitnessView=function(){
  var p=VP.state.player;
  var ring=function(v,label,color){return '<div style="text-align:center"><div class="ring" style="--v:'+v+';--c:'+color+'"><div class="rv">'+Math.round(v)+'<b>'+label+'</b></div></div></div>';};
  var bar=function(label,v,color){return '<div style="margin-bottom:12px"><div class="row between"><span class="small">'+label+'</span><span class="bold small">'+Math.round(v)+'</span></div><div class="progress" style="margin-top:6px"><i style="width:'+v+'%;background:'+color+'"></i></div></div>';};
  return '<div class="app">'+VP.appbar({app:'fitness'},p.name,'Healthy · Fitness')
   +'<div class="content">'
   +'<div class="card" style="display:flex;justify-content:space-around;padding:18px 10px">'
   +ring(p.strength,'STRENGTH','linear-gradient(135deg,#ff2d95,#7b2ff7)')
   +ring(p.cardio,'CARDIO','#00e5ff')+ring(p.mind,'FOCUS','#b6ff3d')
   +'</div>'
   +'<div class="card" style="margin-top:10px">'
   +bar('Health',p.health,'linear-gradient(90deg,#38d47a,#b6ff3d)')
   +bar('Stamina',p.stamina,'linear-gradient(90deg,#00e5ff,#2b7cff)')
   +bar('Focus',p.focus,'linear-gradient(90deg,#ff9a3d,#ff4560)')
   +'<div class="row between" style="margin-top:4px"><span class="small muted">Lucia · Level '+p.level+'</span><span class="chip">XP '+Math.round(p.xp)+'%</span></div>'
   +'</div>'
   +'<div class="section-label">Body & Nutrition</div><div class="card">'
   +'<div class="row between small"><span class="muted">Physique</span><b>Ripped</b></div>'
   +'<div class="row between small" style="margin-top:9px"><span class="muted">Calorie balance</span><b style="color:#38d47a">+'+Math.round(p.cardio*4)+' kcal</b></div>'
   +'<div class="row between small" style="margin-top:9px"><span class="muted">Workout window</span><b style="color:#ff9dcd">Today '+VP.nowShort()+'</b></div>'
   +'</div>'
   +'<div class="section-label">Work out</div>'
   +'<div class="btn-row"><button class="btn" onclick="VP.workout(\'strength\')">💪 Strength</button><button class="btn cyan" onclick="VP.workout(\'cardio\')">🏃 Cardio</button></div>'
   +'<button class="btn ghost" style="margin-top:10px" onclick="VP.workout(\'focus\')">🧘 Focus session</button>'
   +'<div class="tiny dim" style="margin-top:10px;text-align:center">Sessions advance the clock 35 min and raise linked stats.</div>'
   +'</div></div>';
};

VP.articleView=function(id){
  var n=VP.getNews(id); if(!n)return VP.newsView();
  var paras=(n.body||[]).map(function(x){return '<p>'+VP.esc(x)+'</p>';}).join('');
  return '<div class="app light">'+VP.appbar({app:'news'},VP.esc(n.cat),'Leonida Journal network')
   +'<div class="content article">'
   +'<div class="chip pink">'+VP.esc(n.cat)+'</div>'
   +'<h1 style="font-size:26px;line-height:1.15;margin:12px 0 8px">'+VP.esc(n.title)+'</h1>'
   +'<div class="tiny dim" style="margin-bottom:14px">'+VP.esc(n.src)+' · '+VP.esc(n.ts)+' · Vice City</div>'
   +'<div style="height:170px;border-radius:18px;background:'+VP.grad(VP.state.news.indexOf(n))+';margin-bottom:16px;display:grid;place-items:center;font-size:48px">📰</div>'
   +paras
   +'<button class="btn ghost" style="margin-top:8px" onclick="VP.shareText(\''+VP.esc(n.title)+'\')">Share article</button>'
   +'</div></div>';
};
VP.newsView=function(){
  var items=VP.state.news.map(function(n,i){
    return '<div class="news-card" onclick="VP.openArticle(\''+n.id+'\')"><div class="grow"><div class="chip" style="font-size:9px;padding:3px 7px">'+VP.esc(n.cat)+'</div>'
     +'<h3 style="margin-top:6px">'+VP.esc(n.title)+'</h3><div class="meta">'+VP.esc(n.src)+' · '+VP.esc(n.ts)+'</div></div><div class="news-thumb" style="background:'+VP.grad(i)+';margin-left:12px"></div></div>';
  }).join('')||'<div class="empty">No headlines. Tap sync on the home widget.</div>';
  return '<div class="app light">'+VP.appbar({app:'news'},'News','Leonida Journal · Vice City Horn · Liberty Tree')
   +'<div class="content">'
   +items+'</div></div>';
};

VP.weatherView=function(){
  var wx=VP.state.weather||{};
  var icon=(wx.summary==='Light rain')?'🌦️':(wx.summary==='Overcast')?'☁️':(wx.summary==='Humid')?'🌤️':'☀️';
  var hours=(wx.hours||[]).map(function(h){return '<div class="fc"><div class="d">'+VP.esc(h.h)+'</div><div class="e">'+h.e+'</div><div class="t">'+h.t+'°</div></div>';}).join('');
  var two=(wx.days||[]).slice(0,2).map(function(d,i){
    return '<div class="listrow"><div class="grow bold">'+(i===0?'Today':(i===1?'Tomorrow':VP.esc(d.d)))+'</div><span style="font-size:22px">'+d.e+'</span><div class="bold">'+d.hi+'°</div></div>';}).join('');
  return '<div class="app wxapp">'+VP.appbar({app:'weather'},'📍 Vice-Dale County','Now · Leonida')
   +'<div class="content">'
   +'<div class="weather-hero" style="text-align:left;padding-top:8px"><div class="tiny" style="font-weight:700;opacity:.85">Now</div>'
   +'<div class="row between" style="align-items:flex-start"><div><div class="temp" style="font-size:76px">'+VP.state.world.temp+'°</div><div class="cond" style="color:#fff;margin-top:2px">'+VP.esc(wx.summary||VP.state.world.weather)+'</div></div><div style="font-size:64px;line-height:1">'+icon+'</div></div></div>'
   +'<div class="forecast" style="margin-top:8px">'+hours+'</div>'
   +'<div class="card" style="margin-top:10px"><div style="text-align:center;font-weight:800;font-size:13px;margin-bottom:6px">2 Day Forecast</div>'+two+'</div>'
   +'<div class="card" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center"><span class="bold small">Sunset</span><span class="bold">6:15 PM</span></div>'
   +'<div class="stat-grid" style="margin-top:10px"><div class="mini"><div class="k">Humidity</div><div class="v">'+(wx.humidity||64)+'%</div></div>'
   +'<div class="mini"><div class="k">Wind</div><div class="v">'+(wx.wind||12)+' <small style="font-size:11px">mph</small></div></div>'
   +'<div class="mini"><div class="k">UV Index</div><div class="v">'+(wx.uv||8)+'</div></div></div>'
   +'<div class="tiny" style="margin-top:10px;text-align:center;color:rgba(255,255,255,.8)">Check before a fishing trip — avoid storms.</div>'
   +'</div></div>';
};
})();
