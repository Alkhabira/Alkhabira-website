/* Services brochure: page-turn book (StPageFlip, MIT licence) */
(function(){
  function start(){
    var el=document.getElementById("book");if(!el||!window.St||!St.PageFlip)return;
    var vw=Math.min(window.innerWidth,1100),single=vw<760;
    var w=single?Math.min(vw-40,420):Math.min(Math.floor((vw-80)/2),440),h=single?Math.round(Math.max(w*1.42,Math.min(w*1.7,window.innerHeight-230))):Math.round(w*1.42);
    var pf=new St.PageFlip(el,{width:w,height:h,size:"fixed",showCover:true,usePortrait:true,maxShadowOpacity:.45,mobileScrollSupport:true,flippingTime:900,drawShadow:true});
    pf.loadFromHTML(el.querySelectorAll(".bp"));
    var c=document.getElementById("brCount"),n=pf.getPageCount();
    function upd(){c.textContent=(pf.getCurrentPageIndex()+1)+" / "+n}
    pf.on("flip",upd);upd();
    document.getElementById("brPrev").onclick=function(){pf.flipPrev()};
    document.getElementById("brNext").onclick=function(){pf.flipNext()};
    document.addEventListener("keydown",function(e){if(e.key==="ArrowRight")pf.flipNext();if(e.key==="ArrowLeft")pf.flipPrev()});
  }
  if(document.readyState==="complete")start();else addEventListener("load",start);
})();
