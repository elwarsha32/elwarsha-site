/* multi-page glue: header controls, per-page mounts, share, nav state */
(function(){
  const B=document.body.dataset.base||'';
  const P=document.body.dataset.page||'';
  const CAT=document.body.dataset.cat||'';
  const $i=id=>document.getElementById(id);

  function chrome(){
    const c=$i('ctl'); if(c&&typeof ctlHtml==='function') c.innerHTML=ctlHtml();
    const t=$i('top'); if(t){t.innerHTML=ic('up',20);t.onclick=()=>scrollTo({top:0});addEventListener('scroll',()=>{t.style.display=scrollY>700?'grid':'none'})}
    document.querySelectorAll('[data-share-page]').forEach(b=>b.addEventListener('click',e=>{
      e.preventDefault();
      const u=location.origin+location.pathname;
      if(navigator.share){navigator.share({title:document.title,url:u}).catch(()=>{})}
      else if(navigator.clipboard){navigator.clipboard.writeText(u).then(()=>{const s=b.querySelector('span');if(s)s.textContent=' تم نسخ اللينك'}).catch(()=>{})}
    }));
  }

  async function boot(){
    let C=null;
    try{C=await loadContent(B)}catch(e){}
    chrome();
    if(C&&P==='designs'){try{basketBar()}catch(e){}}
    try{
      if(P==='home'&&C){
        const g=$i('newgrid');
        if(g){g.innerHTML=newest().map(designCard).join('');
          g.addEventListener('click',e=>{const d=e.target.closest('[data-d]');if(d)openDesign(+d.dataset.d)});
          const h=location.hash.match(/^#d(\d+)$/); if(h)openDesign(+h[1]);}
      }
      if(P==='designs'){
        const el=$i('g'); if(el){ST.cat=CAT||'';ST.n=400;mountDesigns(el)}
        const h=location.hash.match(/^#d(\d+)$/); if(h)openDesign(+h[1]);
      }
      if(P==='files'){
        const el=$i('lg-mount'); if(el){LQ.cat=CAT||'';mountLibrary(el)}
      }
      if(P==='services'){const el=$i('sv');if(el)el.innerHTML=servicesHtml()}
      if(P==='machines'){const el=$i('mz');if(el)mountMachines(el)}
      if(P==='how'){const el=$i('steps');if(el)el.innerHTML=stepsHtml()}
      if(P==='tools'){const el=$i('tl');if(el)el.innerHTML=toolsHtml(B)}
      if(P==='contact'){const el=$i('ct');if(el)el.innerHTML=contactHtml()}
      if(P==='request'){const el=$i('rq');if(el){el.innerHTML=formHtml();bindForm()}}
    }catch(e){console.warn(e)}
    try{startI18n()}catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
