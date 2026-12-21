'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const papers = [...document.querySelectorAll('.case')];
  const menu = $('#choices');
  const buttons = papers.map((article,i)=>{
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = article.dataset.title;
    b.setAttribute('aria-controls',article.id);
    b.addEventListener('click',()=>{
      choose(i);
      if(/^https?:$/.test(location.protocol))history.replaceState(null,'','#'+article.id);
    });
    menu.append(b);
    return b;
  });
  function choose(i){
    papers.forEach((s,j)=>{
      s.hidden = j!==i;
      buttons[j].setAttribute('aria-pressed',j===i);
    });
  }
  function showLinked(){
    const n=papers.findIndex(s=>location.hash==='#'+s.id);
    if(n>=0){
      choose(n);
      requestAnimationFrame(()=>menu.scrollIntoView({block:'start',behavior:'instant'}));
    }
  }
  menu.hidden=false;
  choose(0);
  showLinked();
  addEventListener('hashchange',showLinked);
  addEventListener('load',showLinked);
  $('#print').hidden=false;
  $('#print').onclick=()=>window.print();
  const bar=$('#progress');
  function progress(){
    const max=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(max||1)))+')';
  }
  addEventListener('scroll',progress,{passive:true});
  addEventListener('load',progress);
  addEventListener('resize',progress);
  progress();

  const dlg=$('#viewer'), photo=$('#image'), pane=$('.pane'), raw=$('#raw');
  if(typeof dlg.showModal!=='function')return;
  let scale=1, ref=null, blob=null;
  function fit(value=1,initial=false){
    if(!photo.naturalWidth||!dlg.open)return;
    const w=photo.naturalWidth, h=photo.naturalHeight, x=pane.clientWidth/2, y=pane.clientHeight/2;
    const ratio=Math.min(1.65,(2*x-18)/w,(2*y-18)/h);
    const cx=(pane.scrollLeft+x)/Math.max(pane.scrollWidth,1);
    const cy=(pane.scrollTop+y)/Math.max(pane.scrollHeight,1);
    scale=Math.min(6,Math.max(1,value));
    photo.style.width=Math.round(w*ratio*scale)+'px';
    photo.style.height='auto';
    photo.classList.toggle('big',scale>1);
    pane.scrollLeft=pane.scrollWidth*cx-x;
    pane.scrollTop=initial?0:pane.scrollHeight*cy-y;
    $('#minus').disabled=scale<=1;
    $('#pluszoom').disabled=scale>=6;
  }
  $('#minus').onclick=()=>fit(scale/1.5);
  $('#pluszoom').onclick=()=>fit(scale*1.5);
  $('#fit').onclick=()=>fit();
  photo.onclick=()=>fit(scale===1?2.4:1);
  $('#exit').onclick=()=>dlg.close();
  dlg.addEventListener('click',ev=>{
    if(ev.target!==dlg)return;
    const box=dlg.getBoundingClientRect();
    if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)dlg.close();
  });
  dlg.addEventListener('keydown',e=>{
    if(['+','=','-','0'].includes(e.key)){
      e.preventDefault();
      fit(e.key==='0'?1:e.key==='-'?scale/1.5:scale*1.5);
    }
  });
  dlg.addEventListener('close',()=>{
    if(blob)URL.revokeObjectURL(blob);
    blob=null;
    photo.removeAttribute('src');
    ref?.focus({preventScroll:true});
  });
  addEventListener('resize',()=>{if(dlg.open)fit()});
  for(const a of document.querySelectorAll('a[data-scan]')){
    a.addEventListener('click',ev=>{
      if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
      ev.preventDefault();
      ref=a;
      const title=a.dataset.scan, url=a.href;
      $('#caption').textContent=title;
      photo.alt=title;
      photo.style.width='auto';
      if(url.startsWith('data:image/')){
        const [type,str]=url.split(',');
        const ar=Uint8Array.from(atob(str),ch=>ch.charCodeAt(0));
        blob=URL.createObjectURL(new Blob([ar],{type:type.slice(5).split(';')[0]}));
      }
      raw.href=blob||url;
      photo.onload=()=>fit(1,true);
      dlg.showModal();
      $('#exit').focus();
      photo.src=raw.href;
      if(photo.complete)fit(1,true);
    });
  }
})();
