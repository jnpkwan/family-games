// Shade's scene, on its opening screen (shade/, put in by build-home.mjs) and on its landing page in the shared room (gameshow/opening.js). m = where it's drawn, line = what's odd, in words. A hill of tiles with one odd one. Same three kinds of odd as in the game.
export function shadeScene(m,line,free){
 var L=[],T=[],hue=8,n=0,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,KIND=['shade','shape','move'],SAY={shade:'Different shade',shape:'Different shape',move:'One is moving'},h='';
 for(var r=0;r<7;r++)for(var c=-6;c<=6;c++){var x=(c+(r%2?.5:0))*168;L.push([x,r*166+x*x/2600])}
 m.innerHTML=L.map(function(p,i){return '<div class="tl" style="--x:'+(p[0]-75)+';--y:'+p[1].toFixed(1)+';--w:'+(Math.abs(p[0])/2600).toFixed(2)+'s;--t:'+(1.3+i%4*.22)+'s;--d:-'+(i*.77%4.6).toFixed(2)+'s"><i><svg viewBox="-50 -50 100 100"><g class="ey" fill="#fff"><circle cx="-15" cy="-4" r="11"/><circle cx="15" cy="-4" r="11"/><g class="pu" fill="#12181F"><circle cx="-15" cy="-4" r="5.6"/><circle cx="15" cy="-4" r="5.6"/></g></g><path class="sm" d="M-8 17q8 7 16 0" fill="none" stroke="#12181F" stroke-width="4" stroke-linecap="round"/><ellipse class="oh" cy="20" rx="6" ry="8" fill="#12181F"/></svg></i></div>'}).join('');
 var tl=[].slice.call(m.children),pu=tl.map(function(e){return e.querySelector('.pu')});
 function later(ms,f){T.push(setTimeout(function(){if(m.isConnected)f()},ms))}
 function look(i,x,y){pu[i].style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'}
 // Only a tile that can be seen whole may be the odd one. free(b) = whether the box b is.
 function pick(){var ok=[];tl.forEach(function(e,i){if(free(e.getBoundingClientRect()))ok.push(i)});return ok.length?ok[Math.floor(Math.random()*ok.length)]:6}
 function round(){T=[];var kind=KIND[n++%3];if(calm)kind='shade';m.classList.remove('seen');tl.forEach(function(e){e.classList.remove('odd','shade','shape','move')});
  m.style.setProperty('--c','hsl('+hue+',72%,50%)');m.style.setProperty('--o','hsl('+hue+',85%,70%)');line.innerHTML='<span>'+SAY[kind]+'</span>';
  var o=pick();tl[o].classList.add('odd',kind);if(calm)return;
  [300,1300].forEach(function(ms){later(ms,function(){tl.forEach(function(e,i){if(Math.random()<.6)look(i,Math.random()*10-5,Math.random()*8-4)})})});
  later(2500,function(){tl.forEach(function(e,i){var x=L[o][0]-L[i][0],y=L[o][1]-L[i][1],d=Math.hypot(x,y)||1;if(i===o)look(i,0,0);else look(i,x/d*5.4,y/d*5.4)})});
  later(3000,function(){m.classList.add('seen');line.innerHTML='<span>Found it!</span>'});
  later(5000,function(){hue=(hue+70+Math.random()*90)%360;round()})}
 function halt(){T.forEach(clearTimeout);T=[]}
 return{start:function(){halt();n=0;hue=8;requestAnimationFrame(function(){round()})},stop:halt}
}
