'use strict';
(() => {
const menu=document.querySelector('#menu'),burger=document.querySelector('#burger');
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
function nav(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open);burger.innerHTML=icon(open?'close':'menu')}
burger.onclick=()=>nav(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){nav(false);burger.focus()}});
// Filtr skorowidza. Pomija wielkość liter i znaki diakrytyczne.
const input=document.querySelector('#filtr');
if(!input)return;
const fold=s=>s.toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
// „Schuelke” i „Schülke” powinny dać ten sam wynik.
const forms=s=>[...new Set([fold(s),fold(s).replace(/([aou])e/g,'$1')])];
const items=[...document.querySelectorAll('[data-n]')],info=document.querySelector('#ile');
const plural=n=>n===1?'nazwisko':(n%10>1&&n%10<5&&(n%100<10||n%100>20))?'nazwiska':'nazwisk';
function filter(){
 const q=forms(input.value);let n=0;
 for(const el of items){const ok=q.some(v=>el.dataset.n.includes(v));el.hidden=!ok;if(ok)n++}
 for(const id of ['wspolne','pojedyncze'])document.getElementById(id).hidden=!document.querySelector('#'+id+' [data-n]:not([hidden])');
 info.textContent='';
 if(!q[0])return;
 info.textContent=n?n+' '+plural(n)+'. ':'W skorowidzu nie ma takiego nazwiska. ';
 const a=document.createElement('a');a.href='index.html#szukaj?q='+encodeURIComponent(input.value.trim());a.textContent='Szukaj w pełnych tekstach kronik';a.className='textlink';a.style.textDecoration='underline';info.append(a);
}
input.addEventListener('input',filter);
if(input.value)filter();
})();
