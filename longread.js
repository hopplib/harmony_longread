/* ЛОНГРИД · interactions: spine scroll-spy, progress, tweaks */
(function(){
  'use strict';

  /* ---------- defaults (persisted via host EDITMODE block) ---------- */
  const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
    "theme": "dark",
    "accent": "green"
  }/*EDITMODE-END*/;

  const state = Object.assign({}, TWEAK_DEFAULTS);

  const ACCENTS = {
    green:   { ink:"#bce646", deep:"#5f8f12", base:"#aedb2e" },
    lime:    { ink:"#c8f24a", deep:"#5a8a08", base:"#bdf226" },
    olive:   { ink:"#cfd98a", deep:"#7d8636", base:"#c2cf6a" }
  };

  function applyTheme(){
    document.documentElement.setAttribute('data-theme', state.theme);
    const a = ACCENTS[state.accent] || ACCENTS.green;
    const r = document.documentElement.style;
    r.setProperty('--green', a.base);
    r.setProperty('--green-ink', a.ink);
    r.setProperty('--green-deep', a.deep);
    document.documentElement.setAttribute('data-accent', state.accent);
  }

  /* ---------- progress bar ---------- */
  const bar = document.querySelector('.progress');
  function onScroll(){
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const p = max>0 ? (h.scrollTop || window.scrollY)/max : 0;
    if(bar) bar.style.width = (p*100)+'%';
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  /* ---------- spine scroll-spy ---------- */
  const sections = Array.from(document.querySelectorAll('[data-chapter]'));
  const spines = Array.from(document.querySelectorAll('.spine'));
  const mbarT = document.querySelector('.mbar__t span');
  const mbarN = document.querySelector('.mbar__t b');
  const spineMap = {};
  spines.forEach(s=>{ spineMap[s.dataset.target] = s; });

  function setActive(id){
    spines.forEach(s=>s.classList.toggle('is-active', s.dataset.target===id));
    const sec = sections.find(x=>x.id===id);
    if(sec){
      if(mbarT) mbarT.textContent = sec.dataset.short || '';
      if(mbarN) mbarN.textContent = sec.dataset.no || '';
    }
  }

  if('IntersectionObserver' in window && sections.length){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting) setActive(e.target.id);
      });
    },{rootMargin:'-45% 0px -50% 0px',threshold:0});
    sections.forEach(s=>io.observe(s));
  }

  /* smooth scroll for spine clicks */
  spines.forEach(s=>{
    s.addEventListener('click',(ev)=>{
      ev.preventDefault();
      const t = document.getElementById(s.dataset.target);
      if(t) t.scrollIntoView({behavior:'smooth',block:'start'});
    });
  });



  /* ============================================================
     TWEAKS PANEL  (host protocol)
     ============================================================ */
  const panel = document.querySelector('.twk');

  function persist(edits){
    Object.assign(state, edits);
    try{ window.parent.postMessage({type:'__edit_mode_set_keys', edits}, '*'); }catch(e){}
  }

  // segmented controls
  function bindSeg(name, onPick){
    document.querySelectorAll('.seg[data-name="'+name+'"] button').forEach(b=>{
      b.addEventListener('click',()=>{
        const v = b.dataset.val;
        document.querySelectorAll('.seg[data-name="'+name+'"] button').forEach(x=>x.classList.toggle('on', x===b));
        onPick(v);
      });
    });
  }
  function syncSeg(name, val){
    document.querySelectorAll('.seg[data-name="'+name+'"] button').forEach(b=>{
      b.classList.toggle('on', b.dataset.val===String(val));
    });
  }

  bindSeg('theme',(v)=>{ persist({theme:v}); applyTheme(); });


  document.querySelectorAll('.sw').forEach(sw=>{
    sw.addEventListener('click',()=>{
      document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on', x===sw));
      persist({accent:sw.dataset.val}); applyTheme();
    });
  });

  function syncControls(){
    syncSeg('theme', state.theme);
    document.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on', x.dataset.val===state.accent));
  }

  // host protocol
  window.addEventListener('message',(e)=>{
    const t = e && e.data && e.data.type;
    if(t==='__activate_edit_mode'){ panel && panel.classList.add('is-open'); }
    else if(t==='__deactivate_edit_mode'){ panel && panel.classList.remove('is-open'); }
  });
  try{ window.parent.postMessage({type:'__edit_mode_available'}, '*'); }catch(e){}

  const xBtn = document.querySelector('.twk__x');
  if(xBtn) xBtn.addEventListener('click',()=>{
    panel.classList.remove('is-open');
    try{ window.parent.postMessage({type:'__edit_mode_dismissed'}, '*'); }catch(e){}
  });

  // draggable panel
  (function(){
    const hd = document.querySelector('.twk__hd'); if(!hd||!panel) return;
    let sx,sy,ox,oy,drag=false;
    hd.addEventListener('mousedown',(e)=>{
      if(e.target.closest('.twk__x')) return;
      drag=true; sx=e.clientX; sy=e.clientY;
      const r=panel.getBoundingClientRect(); ox=r.left; oy=r.top;
      panel.style.right='auto'; panel.style.bottom='auto'; panel.style.left=ox+'px'; panel.style.top=oy+'px';
      e.preventDefault();
    });
    window.addEventListener('mousemove',(e)=>{
      if(!drag) return;
      panel.style.left=(ox+e.clientX-sx)+'px';
      panel.style.top=(oy+e.clientY-sy)+'px';
    });
    window.addEventListener('mouseup',()=>{ drag=false; });
  })();

  /* ---------- init ---------- */
  applyTheme();
  syncControls();
  if(sections.length) setActive(sections[0].id);
})();
