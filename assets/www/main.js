/* Boot */
(function(){
'use strict'; var VP=window.VP||(window.VP={});
VP.load();
VP.render();
setInterval(function(){VP.timerTick();},1000);
setInterval(function(){
  VP.bumpMinutes(1);
  if(Math.random()<0.12){VP.state.world.battery=Math.max(5,VP.state.world.battery-1);}
  VP.save(); VP.updateChrome();
},60000);
setTimeout(function(){
  var b=document.getElementById('boot');
  if(b){b.classList.add('gone'); setTimeout(function(){if(b.parentNode)b.parentNode.removeChild(b);},600);}
},1100);
})();
