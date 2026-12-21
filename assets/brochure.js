/* Services brochure: page-turn book (StPageFlip, MIT licence) with a paper sound made in the browser */
(function(){
  var ctx=null,buf=null;
  function unlock(){try{if(!ctx){var A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();
      var n=Math.floor(ctx.sampleRate*.5);buf=ctx.createBuffer(1,n,ctx.sampleRate);var d=buf.getChannelData(0),l=0;
      for(var i=0;i<n;i++){var w=Math.random()*2-1;l=l*.86+w*.14;d[i]=(w*.35+l*.9)}}
    if(ctx.state==="suspended")ctx.resume()}catch(e){}}
  function sound(){try{if(!ctx||!buf)return;if(ctx.state!=="running"){ctx.resume().then(play).catch(function(){});return}play()}catch(e){}}
  function play(){try{var t=ctx.currentTime;
    var s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=.9+Math.random()*.25;
    var bp=ctx.createBiquadFilter();bp.type="bandpass";bp.Q.value=.7;bp.frequency.setValueAtTime(900,t);bp.frequency.exponentialRampToValueAtTime(3200,t+.18);bp.frequency.exponentialRampToValueAtTime(1500,t+.42);
    var hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=250;
    var g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.04);g.gain.linearRampToValueAtTime(.07,t+.16);g.gain.linearRampToValueAtTime(.12,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+.48);
    s.connect(hp);hp.connect(bp);bp.connect(g);g.connect(ctx.destination);s.start(t);s.stop(t+.5)}catch(e){}}
  ["pointerdown","touchstart","keydown","click"].forEach(function(ev){addEventListener(ev,unlock,{passive:true})});
  function init(el,o){
    o=o||{};if(!el||!window.St||!St.PageFlip)return null;
    var vw=Math.min(window.innerWidth,1100),vh=window.innerHeight,single=vw<760,room=o.room||230;
    var R=620/440,w=single?Math.min(vw-32,440):Math.min(Math.floor((vw-80)/2),460);if(w*R>vh-room)w=Math.max(240,Math.floor((vh-room)/R));var h=Math.round(w*R);
    el.style.setProperty("--s",(w/440).toFixed(4));
    var par=el.parentNode;par.style.width=(single?w:2*w)+"px";par.style.maxWidth="100%";par.style.marginLeft="auto";par.style.marginRight="auto";
    var pf=new St.PageFlip(el,{width:w,height:h,size:"fixed",showCover:true,usePortrait:true,maxShadowOpacity:.5,mobileScrollSupport:true,flippingTime:950,drawShadow:true});
    pf.loadFromHTML(el.querySelectorAll(".bp"));
    var n=pf.getPageCount();
    function upd(){if(o.count)o.count.textContent=(pf.getCurrentPageIndex()+1)+" / "+n}
    pf.on("flip",function(){upd()});
    var auto=false,last=Date.now();
    pf.on("changeState",function(e){if(e.data==="flipping"&&!auto)sound()});
    /* turn the pages by itself every 5 seconds; a visitor's touch pauses it for 10 seconds */
    function touched(){last=Date.now()}
    el.addEventListener("pointerdown",touched);el.addEventListener("touchstart",touched,{passive:true});
    var timer=setInterval(function(){
      if(!document.body.contains(el)){clearInterval(timer);return}
      if(document.hidden||Date.now()-last<10000)return;
      if(pf.getState&&pf.getState()!=="read")return;
      auto=true;
      if(pf.getCurrentPageIndex()>=n-1)pf.flip(0);else pf.flipNext();
      setTimeout(function(){auto=false},1100);
    },5000);
    function centre(){if(single)return;var i=pf.getCurrentPageIndex();el.style.transform=i===0?"translateX(-25%)":(i>=n-1?"translateX(25%)":"none")}
    pf.on("flip",centre);pf.on("changeState",function(e){if(e.data==="flipping"&&(pf.getCurrentPageIndex()===0||pf.getCurrentPageIndex()>=n-1))el.style.transform="none"});
    upd();centre();
    if(o.prev)o.prev.onclick=function(){unlock();last=Date.now();pf.flipPrev()};
    if(o.next)o.next.onclick=function(){unlock();last=Date.now();pf.flipNext()};
    return pf;
  }
  window.SAIBook={init:init,sound:sound,unlock:unlock};
  function page(){var el=document.getElementById("book");if(!el)return;var pf=init(el,{count:document.getElementById("brCount"),prev:document.getElementById("brPrev"),next:document.getElementById("brNext")});
    if(pf)document.addEventListener("keydown",function(e){if(e.key==="ArrowRight")pf.flipNext();if(e.key==="ArrowLeft")pf.flipPrev()})}
  if(document.getElementById("book")){if(document.readyState==="complete")page();else addEventListener("load",page)}
})();
