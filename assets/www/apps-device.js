/* Camera, Gallery, Snapmatic */
(function(){
'use strict'; var VP=window.VP||(window.VP={});

VP.cameraMode='photo';
VP.cameraSet=function(m){VP.cameraMode=m;VP.render();};
VP.shutter=function(){
  VP.vibe(25);
  var f=document.querySelector('.flash');
  if(f){f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
  var labels=['Vice Beach','Ocean Drive','The Marina','Port Gellhorn','Grassrivers','Starfish Island','Downtown rooftops','Boardwalk palms'];
  var caps=['','Golden hour never misses.','On the run again.','Caught this between jobs.','Lucia, back in the 305.','Do not ask where.'];
  var p={id:VP.uid('p'),label:VP.pick(labels),caption:VP.pick(caps),grad:VP.grad(VP.rand(0,9)),ts:'Today '+VP.nowShort(),mine:true};
  VP.state.photos.unshift(p); VP.state.photos=VP.state.photos.slice(0,60);
  VP.save();
  VP.toast('Saved to Gallery · '+p.label);
  VP.tone([[880,.08,'square']]);
  setTimeout(function(){VP.render();},420);
};
VP.sendSelfie=function(){
  var jason=VP.getChat('jason');
  if(jason){jason.messages.push({me:true,t:'📸 [Selfie sent]',ts:VP.nowShort()});}
  VP.save(); VP.toast('Selfie sent to Jason');
  VP.stack.push({app:'whatup',param:'jason'}); VP.render();
};

VP.cameraView=function(){
  var mode=VP.cameraMode;
  var chip=function(id,label){return '<button class="chip '+(mode===id?'pink':'')+'" style="padding:8px 14px" onclick="VP.cameraSet(\''+id+'\')">'+label+'</button>';};
  return '<div class="app">'+VP.appbar({app:'camera'},'Camera','Snapmatic-ready · Leonida '+(VP.state.world.location||'Vice Beach'))
   +'<div class="content">'
   +'<div class="cam-view"><div class="sun"></div><div class="horizon"></div><div class="grid-l"></div>'
   +'<div class="bracket tl"></div><div class="bracket tr"></div><div class="bracket bl"></div><div class="bracket br"></div>'
   +'<div class="rec">'+(mode==='video'?'● REC ':'')+VP.esc(mode.toUpperCase())+' · '+VP.esc(VP.state.world.weather)+' '+VP.state.world.temp+'°</div>'
   +'<div style="position:absolute;left:12px;bottom:12px" class="chip">📍 '+VP.esc(VP.state.world.location)+'</div>'
   +'<div style="position:absolute;right:12px;bottom:12px" class="chip pink">WANTED ★'+(VP.state.world.wanted||0)+'</div>'
   +'</div>'
   +'<div style="display:flex;gap:8px;justify-content:center;margin:14px 0 2px">'+chip('photo','Photo')+chip('selfie','Selfie')+chip('video','Video')+'</div>'
   +'<div class="shutter" onclick="VP.shutter()"><i></i></div>'
   +'<div class="tiny dim" style="text-align:center">Tap to capture · saves to Gallery'+(mode==='selfie'?' · can send to Jason':'')+'</div>'
   +(mode==='selfie'?'<button class="btn" style="margin-top:14px" onclick="VP.sendSelfie()">Send selfie to Jason</button>':'')
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.open(\'gallery\')">Open Gallery</button><button class="btn cyan" onclick="VP.shutter()">Capture</button></div>'
   +'</div></div>';
};

/* Gallery */
VP.photoView=function(id){
  var p=VP.getPhoto(id); if(!p)return VP.galleryView();
  return '<div class="app">'+VP.appbar({app:'gallery'},VP.esc(p.label),VP.esc(p.ts||''))
   +'<div class="content">'
   +'<div style="border-radius:22px;aspect-ratio:4/5;background:'+p.grad+';position:relative;overflow:hidden;display:flex;align-items:flex-end;padding:18px">'
   +'<div style="position:absolute;left:0;right:0;top:34%;text-align:center;font-size:56px">📸</div>'
   +'<div><div class="ttl" style="font-size:20px;text-shadow:0 2px 10px rgba(0,0,0,.6)">'+VP.esc(p.label)+'</div>'
   +(p.caption?'<div class="small" style="margin-top:4px;opacity:.92">'+VP.esc(p.caption)+'</div>':'')
   +'<div class="tiny" style="margin-top:6px;opacity:.75">'+VP.esc(p.ts||'')+' · '+VP.esc(VP.state.world.location)+'</div></div></div>'
   +'<div class="btn-row"><button class="btn ghost" onclick="VP.shareText(\''+VP.esc(p.label)+' — '+VP.esc(p.caption||'')+'\')">Share</button>'
   +'<button class="btn danger" onclick="VP.deletePhoto(\''+p.id+'\')">Delete</button></div>'
   +'<button class="btn lime" style="margin-top:10px" onclick="VP.postFromPhoto(\''+p.id+'\')">Post to Snapmatic</button>'
   +'</div></div>';
};
VP.deletePhoto=function(id){
  VP.state.photos=VP.state.photos.filter(function(p){return p.id!==id;});
  VP.save(); VP.toast('Photo deleted'); VP.back();
};
VP.postFromPhoto=function(id){
  var p=VP.getPhoto(id); if(!p)return;
  VP.state.posts.unshift({id:VP.uid('s'),user:'Lucia',handle:'@lucia.vc',grad:'linear-gradient(135deg,#ff2d95,#7b2ff7)',img:p.grad,caption:p.caption||p.label,likes:0,liked:false,ts:'now',mine:true});
  VP.save(); VP.toast('Posted to Snapmatic'); VP.stack=[{app:'snapmatic'}]; VP.render();
};
VP.galleryView=function(){
  var cells=VP.state.photos.map(function(p){
    return '<div class="gal-cell" style="background:'+p.grad+'" onclick="VP.openPhoto(\''+p.id+'\')"><span>'+VP.esc(p.label)+'</span></div>';
  }).join('')||'<div class="empty">No photos yet.<br>Open Camera and tap the shutter.</div>';
  return '<div class="app">'+VP.appbar({app:'gallery'},'Gallery',VP.state.photos.length+' photos · Leonida captures')
   +'<div class="content"><div class="gal-grid">'+cells+'</div>'
   +'<button class="btn" style="margin-top:16px" onclick="VP.open(\'camera\')">Take a photo</button>'
   +'</div></div>';
};

/* Snapmatic */
VP.toggleLike=function(id){
  var post=VP.state.posts.filter(function(x){return x.id===id;})[0]; if(!post)return;
  post.liked=!post.liked; post.likes+=post.liked?1:-1; if(post.likes<0)post.likes=0;
  VP.vibe(10); VP.save(); VP.render();
};
VP.snapmaticView=function(){
  var posts=VP.state.posts.map(function(p,i){
    var likes = p.likes>=1000 ? (Math.round(p.likes/100)/10)+'K' : p.likes;
    return '<article class="post lightpost"><div class="ph">'+VP.avatar(p.user,p.grad)
     +'<div class="grow"><div class="bold small">'+VP.esc(p.handle)+' <span style="color:#3897f0;font-size:13px">☑</span></div>'
     +'<div class="tiny dim">'+VP.esc(p.ts||'')+' · Vice Beach, Leonida</div></div>'
     +(p.mine?'<span class="chip pink">You</span>':'')+'</div>'
     +'<div class="img" style="background:'+p.img+'"><div style="font-size:52px;text-shadow:0 8px 30px rgba(0,0,0,.4)">'+(i%3===0?'🌴':i%3===1?'🌆':'🚗')+'</div><div class="cap">'+VP.esc(p.caption)+'</div></div>'
     +'<div class="fb"><button class="ic-btn '+(p.liked?'liked':'')+'" onclick="VP.toggleLike(\''+p.id+'\')">'+VP.svg('heart',19)+' '+likes+'</button>'
     +'<button class="ic-btn" onclick="VP.toast(\'Comments are simulated\',false)">'+VP.svg('comment',19)+' '+VP.rand(3,140)+'</button>'
     +'<span style="flex:1"></span><button class="ic-btn" onclick="VP.shareText(\''+VP.esc(p.caption||p.user)+' @snapmatic\')">'+VP.svg('share',18)+'</button></div>'
     +'<div class="body">'+VP.esc(p.caption)+'</div></article>';
  }).join('');
  return '<div class="app light">'+VP.appbar({app:'snapmatic'},'Snapmatic','Leonida social feed · browse & like')
   +'<div class="content" style="padding-top:2px">'
   +'<div style="display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px">'
   +VP.state.posts.slice(0,6).map(function(p){return '<div style="text-align:center;flex:0 0 auto">'+VP.avatar(p.user,p.grad)+'<div class="tiny muted" style="margin-top:4px;width:52px" ><span class="ellipsis" style="display:block;color:#55555f">'+VP.esc(p.handle)+'</span></div></div>';}).join('')
   +'</div>'+posts+'</div>'
   +'<div class="tabbar"><button onclick="VP.toast(\'Already home\',false)">'+VP.svg('realestate',22)+'</button>'
   +'<button onclick="VP.open(\'camera\')">'+VP.svg('camera',22)+'</button>'
   +'<button onclick="VP.toast(\'Posts you liked appear here\',false)">'+VP.svg('heart',22)+'</button></div>'
   +'</div>';
};

VP.shareText=function(text){
  text=String(text||'Vice Phone');
  try{if(window.AndroidBridge&&AndroidBridge.share){AndroidBridge.share(text);return;}}catch(e){}
  try{if(navigator.share){navigator.share({text:text});return;}}catch(e){}
  VP.toast('Copied: '+text.slice(0,60));
};
})();
