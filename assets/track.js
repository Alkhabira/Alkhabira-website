/* Google Ads / Analytics events: WhatsApp clicks and "request a consultation" clicks. */
(function(){
  function send(name,params){if(typeof window.gtag==="function")window.gtag("event",name,Object.assign({page:document.body.dataset.page||"",transport_type:"beacon"},params))}
  window.addEventListener("click",function(e){
    var t=e.target;if(!t||!t.closest)return;
    var a=t.closest("a[href]"),href=a?a.href:"";
    if(/^https:\/\/wa\.me\//.test(href))send("whatsapp_click",{});
    else if(t.closest('[data-open="consultation"]'))send("consultation_click",{});
    /* Links prefilled with the visitor's own details: Google's automatic link tracking must not read them. The link still opens normally. */
    if(document.getElementById("pci")&&a&&a.closest("#pci")&&/^(https:\/\/wa\.me\/|mailto:)/.test(href))e.stopImmediatePropagation();
  },true);
})();
