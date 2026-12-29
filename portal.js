'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const base='https://adamzorib.github.io/';
const esc=v=>String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const fold=s=>String(s).toLowerCase().replace(/ł/g,'l').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s\u00a0]+/g,' ').trim();
const german=s=>fold(s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue'));
const menu=$('#menu'),burger=$('#burger'),modal=$('#modal');
function nav(open=false){
 menu.classList.toggle('open',open);
 burger.setAttribute('aria-expanded',open);
 burger.innerHTML=icon(open?'close':'menu');
}
burger.onclick=()=>nav(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){nav();burger.focus()}});
// Szybki wybór miejscowości: polska i niemiecka nazwa z kafelka, także w zapisie ae, oe, ue. Nie potrzebuje indeksu.
const cards=$$('#villages .card:not(.last)').map(el=>{const a=el.querySelector('h3')?.textContent||'',b=el.querySelector('.cardlabel [lang="de"]')?.textContent||'';return {el,t:' '+[fold(a),fold(b),german(b)].join(' ')}});
const pickPlace=$('#wybor');
let oldNames=()=>false;
function filterCards(){
 const q=fold(pickPlace.value),on=!!q;let n=0;
 // Najpierw początek słowa, a dopiero gdy nic nie pasuje, środek nazwy.
 let ok=cards.filter(c=>c.t.includes(' '+q));if(!ok.length)ok=cards.filter(c=>c.t.includes(q));if(!ok.length)ok=cards.filter(c=>oldNames(c.el,q));
 const set=new Set(ok);for(const c of cards){c.el.hidden=on&&!set.has(c);if(!c.el.hidden)n++}
 $$('#villages > :not(.card),#villages > .last').forEach(el=>{el.hidden=on});
 $('#wyborIle').textContent=!on?'':n?(n===1?'1 miejscowość':n+' miejscowości'):'Nie ma tu takiej miejscowości. Sprawdź pisownię albo użyj wyszukiwarki na górze strony.';
}
pickPlace.addEventListener('input',filterCards);
$('#wyborForm').onsubmit=e=>{e.preventDefault();cards.find(c=>!c.el.hidden)?.el.querySelector('a').focus()};
if(pickPlace.value)filterCards();
// Ostatnio czytane opowieści. Zapisują je strony opowieści w tej samej przeglądarce.
const readKey='ziemia-czarne.lektura.1';
function lastRead(){
 const box=$('#lektura');let all={};
 try{all=JSON.parse(localStorage.getItem(readKey)||'{}')||{}}catch{}
 const list=Object.entries(all).filter(([k,v])=>/^[a-z-]+$/.test(k)&&v&&typeof v.id==='string').sort((a,b)=>(b[1].d||0)-(a[1].d||0)).slice(0,4);
 box.hidden=!list.length;
 $('#lekturaLista').innerHTML=list.map(([k,v])=>'<li><a href="'+esc((k==='czarne'?'miasto/':base+k+'/')+'opowiesc.html#'+encodeURIComponent(v.id))+'"><b>'+esc(v.n||k)+'</b><span>'+esc(v.t||'')+'</span></a></li>').join('');
}
$('#lekturaCzysc').onclick=()=>{
 try{for(const k of Object.keys(localStorage))if(k===readKey||/^(lektor-.+|(czarne|gwiezdzin)-rozdzial-v1)$/.test(k))localStorage.removeItem(k)}catch{}
 lastRead();$('#wybor').focus({preventScroll:true});
};
lastRead();window.addEventListener('pageshow',e=>{if(e.persisted)lastRead()});
// Bez indeksu startowego zostają zwykłe odnośniki, menu i filtr kafelków. Resztę uruchamia udane ponowienie.
function noIndex(){
 document.body.classList.add('bezindeksu');
 const box=$('#awaria');box.hidden=false;
 $('#ponow').onclick=()=>{
  const btn=$('#ponow'),old=document.querySelector('script[src^="indeks-start.js"]'),tag=document.createElement('script');
  btn.disabled=true;$('#awariaStan').textContent='Wczytuję…';
  tag.src=old.getAttribute('src');
  tag.onload=()=>{if(!window.KRONIKI)return tag.onerror();old.remove();document.body.classList.remove('bezindeksu');box.hidden=true;start();$('#query').focus({preventScroll:true})};
  tag.onerror=()=>{tag.remove();btn.disabled=false;$('#awariaStan').textContent='Nadal się nie udało. Sprawdź połączenie i spróbuj za chwilę.'};
  document.head.append(tag);
 };
}
function start(){
const {places,rows,dates,updated}=window.KRONIKI;
const nameOf=i=>places[i].name;
const url=(i,id='',story=false)=> (places[i].id==='czarne'?'miasto/'+(story?'opowiesc.html':'index.html'):base+places[i].id+'/'+(story?'opowiesc.html':''))+(id?'#'+encodeURIComponent(id):'');
const types={'':'Wszystkie zbiory',w:'Miejscowości',p:'Indeks osób',k:'Kroniki',o:'Opowieści',d:'Dokumenty i zdjęcia',z:'Bibliografia',t:'Kalendarium',b:'Postacie',s:'Zestawienia'};
const oneType={w:'Miejscowość',p:'Indeks osób',k:'Kronika',o:'Opowieść',d:'Czytelnia',z:'Bibliografia',t:'Kalendarium',b:'Postacie',s:'Zestawienie'};
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();search();$('#term').select();
 }
});
const options=places.map((v,i)=>'<option value="'+i+'">'+esc(v.name)+'</option>').join('');
$('#mapSelect').innerHTML=options;
$('#findPlace').innerHTML=$('#timePlace').innerHTML='<option value="">Wszystkie miejscowości</option>'+options;
$('#findType').innerHTML=Object.entries(types).map(([v,s])=>'<option value="'+v+'">'+s+'</option>').join('');
// Zapisane elementy są powiązane z kotwicami dokumentów.
const storageKey='ziemia-czarne.zapisane.1';
let saved=new Set(),persistent=true,toastTimer,mode='',returnFocus;
try{saved=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'))}catch{persistent=false}
const variants=new Map(places.map(p=>[german(p.de),fold(p.de)]));
function locate(s,term,at=0){
 let j=s.indexOf(term,at);
 // Łoża bez polskich znaków nie powinna pasować do „położona” ani „założona”.
 if(term==='loza')while(j>=0&&(/[a-z]/.test(s.charAt(j-1))||/[a-z]/.test(s.charAt(j+4))))j=s.indexOf(term,j+1);
 return j;
}
// Odmiana słów: „szkole” ma trafić także na „szkoła”, a „w Sokolu” na „Sokole”.
const small=new Set('w we z ze i a o u na do od po za nad pod przy dla oraz the der die das in im'.split(' '));
const placeForms={/*nowe*/'adamshof':'pietrzykowo','adl.':'szlacheckie','adlig':'szlacheckie','adolfshof':'bukowo','alyshof':'mysligoszcz','augusthof':'gledowo','augustowo':'gledowo','babusch':'debrzno','bal':'bor','balde':'bor','baldenborg':'bor','baldenburg':'bor','barkenfeld':'barkowo','barkow':'barkowo','belskie':'bielsko','bergelau':'czarnoszyce','bergelow':'czarnoszyce','bergow':'czarnoszyce','bialborg':'bor','bialbork':'bor','bialego':'bor','bialembork':'bor','bialy':'bor','bialybor':'bor','bialym':'bor','bielsk':'bielsko','bielska':'bielsko','bielskiem':'bielsko','bielsku':'bielsko','birkenstein':'pietrzykowo','bischofswald':'biskupnica','biskupnic':'biskupnica','boboszewo':'debrzno','boelsk':'bielsko','boelzig':'bielsko','bolsk':'bielsko','bolzig':'bielsko','bor':'bor','borowego':'mlyn','borowi':'mlyn','borowy':'mlyn','borowym':'mlyn','boru':'bor','borze':'bor','brensk':'brensk','brenzig':'brensk','bresin':'brzezno','briesen':'szlacheckie','brieskakus':'brzezie','brill':'bielsko','broesin':'szlacheckie','bruchmuhle':'wierzchowo','bryle':'bielsko','bryse':'szlacheckie','brzecz':'brensk','brzezi':'brzezie','brzezna':'szlacheckie','brzeznem':'brzezno','brzeznie':'szlacheckie','brzezno':'szlacheckie','brzieszno':'szlacheckie','buchholz':'bukowo','bucholc':'bukowo','bucholcz':'bukowo','bucholt':'bukowo','bucholz':'bukowo','bukowa':'bukowo','bukowem':'bukowo','bukowie':'bukowo','bukowo':'bukowo','buschwinkel':'sieroczyn','buschwinkl':'sieroczyn','buszewa':'sieroczyn','buszewie':'sieroczyn','buszewo':'sieroczyn','bòrowi':'mlyn','christfeld':'chrzastowo','chrzastow':'chrzastowo','cierzni':'cierznie','coczala':'koczala','colpin':'kielpin','conorsien':'konarzyny','crampczk':'krepsk','cristfeld':'chrzastowo','culpin':'kielpin','cunerzin':'konarzyny','czarnic':'czarnoszyce','czarnoszicz':'czarnoszyce','czarnoszyc':'czarnoszyce','cziten':'szczytno','czitno':'szczytno','czluchow':'czluchow','czluchowo':'czluchow','czytenisch':'szczytno','dachsdamerau':'czluchowska','dachsdamerow':'czluchowska','damenitz':'debnica','damerow':'czluchowska','damnitz':'debnica','dampnitz':'debnica','debnica':'debnica','debnice':'debnica','debnicy':'debnica','debno':'debrzno','debrzna':'debrzno','debrznie':'debrzno','debrzno':'debrzno','dembnica':'debnica','dembniczky':'debnica','diemensee':'koczala','dobrin':'debrzno','drzonow':'drzonowo','dusterbruch':'mysligoszcz','dymno':'koczala','dzialek':'koczala','dziewiatka':'mosiny','eichberge':'koldowo','eichenfelde':'wies','eickfier':'brzezie','eisenhamer':'rudniki','eisenhammer':'rudniki','ekfir':'brzezie','elbing':'sieroczyn','elsenhof':'kielpin','endesee':'starzno','engsee':'starzno','espberg':'koczala','firchau':'wierzchowo','firchow':'wierzchowo','flemmingsort':'koczala','fliessenstein':'koczala','flissenstein':'koczala','floetenstein':'koczala','flotenstein':'koczala','fredeland':'debrzno','fridland':'debrzno','friedelandt':'debrzno','friedland':'debrzno','frydlad':'debrzno','frydlądu':'debrzno','gambarzew':'biskupnica','garsk':'grodzisko','gentznick':'jeczniki','gertzberg':'grodzisko','gerzberg':'grodzisko','glandov':'gledowo','gledowa':'gledowo','gledowem':'gledowo','gledowie':'gledowo','gledowo':'gledowo','gochy':'szlacheckie','gockow':'gockowo','gockowy':'gockowo','gora':'rudniki','gorzberg':'grodzisko','gotzkau':'gockowo','gotzkow':'gockowo','gozdnica':'sieroczyn','grenzort':'koczala','grodzisk':'grodzisko','gronowa':'gronowo','gronowie':'gronowo','gronowo':'gronowo','gross':'pietrzykowo','grunau':'gronowo','grunow':'gronowo','grunowo':'gronowo','grymowo':'gronowo','gwde':'gwda','gwdy':'gwda','gwdz':'gwda','gynczknik':'jeczniki','hamernia':'rudniki','hasseln':'kielpin','heidemuehl':'mlyn','heidemuhl':'mlyn','heidtmuele':'mlyn','heinrichswald':'uniechow','henryxfald':'uniechow','heydemuhl':'mlyn','hohenwalde':'pietrzykowo','izerhammer':'rudniki','izerhammerski':'rudniki','jaczniki':'jeczniki','jarzebnik':'wies','jecznik':'jeczniki','jecznikach':'jeczniki','jecznikami':'jeczniki','jeczniki':'jeczniki','jeczonki':'jeczniki','jensnick':'jeczniki','jensnik':'jeczniki','jentznick':'jeczniki','jenznick':'jeczniki','johannisthal':'kielpin','jonczonka':'jeczniki','josefshof':'wies','josephshof':'wies','kaldau':'czluchow','kaldenhof':'koldowo','kaldowa':'koldowo','kaldowie':'koldowo','kaldowo':'koldowo','kalthof':'koldowo','karolinenthal':'pietrzykowo','kielpin':'kielpin','kielpina':'kielpin','kielpinek':'kielpin','kielpinem':'kielpin','kielpinie':'kielpin','kielpino':'kielpin','klein':'pietrzykowo','koczala':'koczala','koczale':'koczala','koczaly':'koczala','koldowa':'koldowo','koldowem':'koldowo','koldowie':'koldowo','koldowo':'koldowo','konarczyn':'konarzyny','konarszin':'konarzyny','konarzyn':'konarzyny','kornlage':'konarzyny','krampsk':'krepsk','kramsk':'krepsk','kramske':'krepsk','krasenfier':'wies','krasne':'wies','krepsk':'krepsk','krepska':'krepsk','krepsku':'krepsk','krery':'rychnowy','krzyzanki':'rychnowy','kudde':'gwda','kuedde':'gwda','kujawy':'czluchow','kuznica':'rudniki','laki':'lekinia','lakiego':'lakie','lakiem':'lakie','lancke':'lakie','lancken':'lekinia','landeck':'ledyczek','landek':'ledyczek','lanken':'lekinia','lankener':'lekinia','lankner':'lekinia','lankyn':'lekinia','lantecke':'ledyczek','ledycz':'ledyczek','lekinda':'lekinia','lekini':'lekinia','lekinie':'lekinia','lesna':'rudniki','lezek':'wierzchowo','lichtenhagen':'gledowo','lichtenhayn':'gledowo','lindenberg':'sieroczyn','lonke':'lakie','lonken':'lakie','ludwikow':'miedzyborz','luisenhain':'czluchow','mahlsmuhle':'debnica','male':'jeczniki','malzmuhle':'debnica','marienfeld':'mysligoszcz','marienfelde':'mysligoszcz','marienfeldt':'mysligoszcz','marvelt':'mysligoszcz','massin':'mosiny','massyn':'mosiny','mergenfeld':'mysligoszcz','mergenow':'rzeczenica','miedzyborz':'miedzyborz','migi':'mosiny','mirogniew':'bukowo','mlin':'mlyn','mlot':'rudniki','mlyn':'mlyn','mlyna':'mlyn','mlynie':'mlyn','mosin':'mosiny','mosina':'mosiny','mosinach':'mosiny','mosinami':'mosiny','mossin':'mosiny','mossyn':'mosiny','most':'rudniki','moszin':'mosiny','moszyna':'mosiny','moszyny':'mosiny','muggenburg':'koldowo','mysligoszcz':'mysligoszcz','mysligoszcza':'mysligoszcz','mysligoszczy':'mysligoszcz','młin':'mlyn','neu':'gronowo','neudank':'pawlowko','neugrunau':'gronowo','neugut':'wies','neuguth':'wies','neuland':'koldowo','neumuhl':'bukowo','neuschlochau':'koldowo','nezewancz':'niezywiec','nezewantz':'niezywiec','niedanek':'pawlowko','niedzwiec':'niezywiec','niesewantz':'niezywiec','niesewantzu':'niezywiec','niesewanz':'niezywiec','nieswanz':'niezywiec','niesziewancz':'niezywiec','niezywiec':'niezywiec','niezywiecia':'niezywiec','niezywieciem':'niezywiec','niezywieciu':'niezywiec','nowa':'wies','nowawies':'wies','nowe':'szlacheckie','nowego':'gronowo','nowej':'wies','nowiesz':'wies','nowosiolki':'koldowo','ostrowek':'starzno','ostrowka':'starzno','ottoshof':'brzezno','packdantzke':'pakotulsko','packdanzig':'pakotulsko','packetilcz':'pakotulsko','pagdanzig':'pakotulsko','pagelkau':'pawlowko','pagelkaw':'pawlowko','pakodulsk':'pakotulsko','pakotelsk':'pakotulsko','pakotolsk':'pakotulsko','pakotulsk':'pakotulsko','pawlowk':'pawlowko','penkuhl':'pienieznica','pennikul':'pienieznica','peterkau':'pietrzykowo','peterkow':'pietrzykowo','peterscow':'pietrzykowo','peterswald':'cierznie','petirswald':'cierznie','petterkaw':'pietrzykowo','piaskowo':'koldowo','pienieznic':'pienieznica','pietrzykow':'pietrzykowo','pietrzykowka':'pietrzykowo','pietrzykowko':'pietrzykowo','pietrzykowku':'pietrzykowo','platendensk':'plonica','platendienst':'plonica','platendinst':'plonica','platendyenst':'plonica','platendynk':'plonica','plattendienst':'plonica','plonica':'plonica','plonice':'plonica','plonicy':'plonica','plyty':'plonica','pogdanzig':'pakotulsko','polenica':'polnica','pollenica':'polnica','pollnitz':'polnica','polnica':'polnica','polnice':'polnica','polnicy':'polnica','polniczka':'polnica','polniczki':'polnica','polnisch':'szlacheckie','polnitz':'polnica','polskie':'szlacheckie','pothaken':'bielsko','potoki':'bielsko','prechlau':'przechlewo','prechlauermuhle':'przechlewo','prechlaw':'przechlewo','prechlow':'przechlewo','presina':'brzezno','pricenwaldt':'prusinowo','prusenwalde':'prusinowo','prusinowa':'prusinowo','prusinowie':'prusinowo','prusinowo':'prusinowo','prutzenwalde':'prusinowo','prycenwald':'prusinowo','przechilewo':'przechlewo','przechlew':'przechlewo','przechlewa':'przechlewo','przechlewem':'przechlewo','przechlewie':'przechlewo','przechlewko':'przechlewo','przechlewo':'przechlewo','przycenwald':'prusinowo','przytok':'debnica','reczenic':'rzeczenica','redniki':'rudniki','rehwinkel':'debrzno','richanaw':'rychnowy','richenow':'rychnowy','richnau':'rychnowy','richnow':'rychnowy','rittersberg':'grodzisko','rosenfeld':'rozwory','rosenfelde':'rozwory','rosenwalde':'rozwory','rosinfelt':'rozwory','rozwor':'rozwory','rozworach':'rozwory','rozworow':'rozwory','rozwory':'rozwory','rudnik':'rudniki','rudnikach':'rudniki','rudnikami':'rudniki','rychenow':'rychnowy','rychnow':'rychnowy','rychnowach':'rychnowy','rychnowami':'rychnowy','rychnowo':'rychnowy','rychnowom':'rychnowy','rychnowy':'rychnowy','rychny':'rychnowy','rzeczenic':'rzeczenica','sampohl':'sapolno','sampol':'sapolno','sampoln':'sapolno','sandung':'koldowo','sapoln':'sapolno','sapolsk':'sapolno','schlochau':'czluchow','schlochaw':'czluchow','schoenau':'drzonowo','schoenwerder':'skowarnki','schonau':'drzonowo','schonbruch':'szczytno','schonnewarnke':'skowarnki','schonwerder':'skowarnki','schwassdorf':'mysligoszcz','scicen':'szczytno','seehof':'szczytno','sichts':'zychce','sichtz':'zychce','sieroczyn':'sieroczyn','sieroczyna':'sieroczyn','sieroczynem':'sieroczyn','sieroczynie':'sieroczyn','skorzewo':'sieroczyn','skowarnek':'skowarnki','skowarnk':'skowarnki','slochaw':'czluchow','slochow':'czluchow','sluchow':'czluchow','slupi':'slupia','slupia':'slupia','slupie':'slupia','sniaty':'sieroczyn','sorge':'szczytno','starsen':'starzno','starssen':'starzno','starzna':'starzno','starznie':'starzno','starzno':'starzno','stegers':'rzeczenica','steinborn':'slupia','steynborn':'slupia','stolczenfelde':'stolczno','stolczna':'stolczno','stolcznie':'stolczno','stolczno':'stolczno','stolzenfelde':'stolczno','stotfeldt':'stolczno','streczin':'strzeczona','stretzin':'strzeczona','strzeczon':'strzeczona','sychts':'zychce','sychty':'zychce','szampolin':'sapolno','szczyciensk':'szczytno','szczytna':'szczytno','szczytnem':'szczytno','szczytnie':'szczytno','szczytno':'szczytno','szemborno':'slupia','szlachecczé':'szlacheckie','szlacheckiego':'szlacheckie','szlacheckim':'szlacheckie','szlochow':'czluchow','szonwart':'skowarnki','sztarzno':'starzno','sztemborna':'slupia','sztotfeld':'stolczno','sztymborno':'slupia','sztynborn':'slupia','theerofen':'miedzyborz','uniechow':'uniechow','virchaw':'wierzchowo','virchow':'wierzchowo','vlisenstein':'koczala','vossberg':'rudniki','waldau':'pawlowko','waltersdorf':'kielpin','wandzin':'pawlowko','wedelshof':'gronowo','wehnershof':'miedzyborz','wernershoff':'miedzyborz','wielkie':'jeczniki','wierzchowa':'wierzchowo','wierzchowie':'wierzchowo','wierzchowo':'wierzchowo','wies':'wies','wittenhof':'mosiny','woltersdorf':'kielpin','wsi':'wies','zagorki':'rychnowy','zalece':'koczala','zaleze':'wierzchowo','zechce':'zychce','zelazny':'rudniki','zielony':'rudniki','zielonymost':'rudniki','ziethen':'szczytno','ziethener':'szczytno','zychc':'zychce','zychcach':'zychce','zychce':'zychce','zychcza':'zychce',/**/gwiezdzin:'gwiezdzin',forstenau:'gwiezdzin',foerstenau:'gwiezdzin',lesniewo:'gwiezdzin',vurstenow:'gwiezdzin',fersztnowo:'gwiezdzin',olszanow:'olszanowo',elzanow:'olszanowo',elsenau:'olszanowo',biernatk:'biernatka',bincz:'bincze',lozy:'loza',loze:'loza',wyczech:'wyczechy',raciniew:'raciniewo',domislaw:'domislaw',nadziejew:'nadziejewo',sokol:'sokole',krzemieniew:'krzemieniewo',sierpow:'sierpowo',kijn:'kijno',czarnem:'czarne',czarneg:'czarne'};
function stem(t){
 if(t.length<5||/[^a-z]/.test(t))return '';
 if(/^kosci[eo]l/.test(t))return 'kosci(?:o|e)l';
 const m=t.match(/^(.{3,}r)ze$|^(.{4,}?)(?:owie|ami|ach|ego|emu|ych|ich|om|ow|em|ie|iu|ej|ym|im|ia|y|i|a|e|u|o)$/);
 return m?(m[1]||m[2]):t;
}
const stemRules=new Map();
function stemRule(t){
 if(!stemRules.has(t)){const s=stem(t);stemRules.set(t,s?new RegExp('(^|[^a-z])('+s+'[a-z]*)'):null)}
 return stemRules.get(t);
}
// 2: słowo dokładnie, 1: to samo słowo w innej formie, 0: brak
function hit(s,t){return locate(s,t)>=0?2:stemRule(t)?.test(s)?1:0}
function inPlace(r,t){
 if(r.aliases.includes(t))return true;
 for(const k in placeForms)if(t.startsWith(k)&&t.length-k.length<4&&r.aliases.includes(placeForms[k]))return true;
 return false;
}
oldNames=(el,q)=>{const i=+(el.querySelector('[data-fav]')?.dataset.fav.slice(2)??-1);return q.length>3&&i>=0&&inPlace(lookup.get('w-'+i),q)};
if($('#wybor').value)setTimeout(filterCards);
const data=rows.concat(dates.map(([,i,t,desc,a])=>[i,'t',a,t,desc])).map(([i,type,anchor,title,s=''],seq)=>{
 const key=type==='w'?'w-'+i:[type,places[i].id,anchor,(type==='p'||type==='t')?title:'',type==='t'?s.slice(0,40):''].join('|');
 return {i,type,title,s,seq,key,link:url(i,anchor,type==='o'||(type==='p'&&['czarne','gwiezdzin'].includes(places[i].id))),ft:fold(title),fc:fold(s),aliases:fold(places[i].name+' '+places[i].de+' '+german(places[i].de))};
});
// Biogramy mają własne strony i nie są przypisane do pojedynczej wsi.
const bioTitle='Paul Panske (1863–1936)';
const bioDescription='Ksiądz, historyk i archiwista z Granowa. Wydawca przywilejów komturstwa człuchowskiego. O nazwisku sołtysa Nadziejewa, zagubionym dokumencie Bińcza i księdze, której dziś nie ma.';
data.push({i:null,type:'b',title:bioTitle,s:bioDescription,seq:data.length,key:'b-paul-panske',link:'paul-panske.html',ft:fold(bioTitle+' Paweł Piotr Panske Paul Pansky'),fc:fold(bioDescription+' Pelplin Kosznajderia Handfesten der Komturei Schlochau 1921 Documenta Capitaneatus Slochoviensis 1935'),aliases:''});
// Strony przekrojowe: adres, tytuł, opis i dodatkowe słowa, których ktoś mógłby szukać.
const crossPages=[
 ['nazwiska.html','Skorowidz nazwisk','Wspólna lista nazwisk z siedemdziesięciu sześciu kronik z odnośnikami do miejsc, w których się pojawiają.','rodzina rody'],
 ['ludzie.html','Ludzie stąd','Krótkie portrety: sołtys, powroźnik, biskup, zecer, strażak, serowar i inni.','postacie osoby biografie zubernak harbart benedikt kamyczkowna zegenhagen baetke pelet konarska sauer liebherz gehrke krause prondzynski rehsener jeschke falck zawadzki levy kraft sabatowska neska baranowski wojtkiewicz jaskiewicz orynicz jakub betner mehling blucher zitzewitz mackensen bernsten gause priebe senkpiel kuntz doring beer pich weck nitz lisitzki gamp dogs albrecht hellmuth'],
 ['wspomnienia.html','Masz zdjęcie albo wspomnienie?','Czego nie wiemy o latach 1945–1989, pytania do rozmowy z mieszkańcami i karta wspomnienia.','osadnicy pgr album fotografie dziadkowie rozmowa wywiad ankieta powojenne spoldzielnia'],
 ['slownik.html','Słownik kronik','Włóka, morga, obszar dworski, lustracja, dym. Krótkie wyjaśnienia i przelicznik na hektary.','wloka morga hektar przelicznik miary talar marka cetnar patron amtsbezirk gutsbezirk landgemeinde rittergut lokacja soltys zasadzca'],
 ['rysopisy.html','Rysopisy','Kilkanaście osób z naszych wsi opisanych w listach gończych i ogłoszeniach z lat 1805–1879.','list gonczy rysopis steckbrief signalement zbieg wiezienie uciekinier wyglad ubranie wzrost blizny lutcke krause bieber schroder mappes steindorf viereck muller dickmann redmann kanthak'],
 ['mieszkancy.html','Ilu nas było','Mieszkańcy pięćdziesięciu sześciu wsi w 1871, 1939 i 2021 roku oraz mieszkania w spisie z 2002 roku.','ludnosc mieszkancy spis powszechny liczba ludzi demografia einwohner wodociag lazienka ogrzewanie'],
 ['gazety.html','W gazetach','Listy czytelników, nagrody, niespodzianki i życie po pracy. Wiadomości prasowe z Czarnego i okolicznych wsi z lat 1965–2010.','gazeta prasa glos koszalinski slupski pomorza dziennik czluchowski list skarga pgr autobus klub konkurs zawody'],
 ['porownania.html','Wsie obok siebie','Nadania, szkoły, mieszkańcy, kościoły, mleczarnie, prąd i telefony. Dwadzieścia trzy zestawienia.','porownania porownanie tabela ludnosc wykres liczby'],
 ['cztery-mapy.html','Cztery mapy','Ta sama wieś na mapach z 1800, 1874 i lat trzydziestych oraz na zdjęciu z góry.','mapa wiatrak cegielnia huta schroetter messtischblatt'],
 ['okolica-1800.html','Okolica w 1800 roku','Mapa Schroettera na dzisiejszym zdjęciu: młyny, smolarnie, wiatraki i folwarki.','mapa schroetter mlyn smolarnia wapiennik folwark'],
 ['wtedy-i-dzis.html','Wtedy i dziś','Mapa z lat trzydziestych, zdjęcie lotnicze i rzeźba terenu w jednym kadrze.','mapa zdjecie lotnicze satelita teren messtischblatt'],
 ['rok-1986.html','Rok 1986','Mapa z końca PRL na zdjęciu lotniczym: PGR-y, gorzelnie, basen i studnie.','mapa prl pgr wojskowa gorzelnia'],
 ['kasztelania.html','Zanim przyszli Krzyżacy','Cztery grodziska nad jeziorami Szczytno i Krępsko i kasztelanowie sprzed 1309 roku.','grod grodzisko kasztelan szczytno pomorze sredniowiecze'],
 ['pierwsze-lata.html','Pierwsze lata, 1945–1950','Osadnicy, wysiedleni i ci, którzy czekali na wyjazd. Puste domy, pierwsze szkoły i jeden koń na całą wieś.','osadnicy osadnictwo repatrianci wysiedlenie wysiedleni akcja wisla ukraincy kresy wilno wolyn szkola 1945 1946 1947 nazwy szaber niemcy wyjazd'],
 ['granica.html','Granica, 1920–1939','Wieś w Polsce, a jej dwór w Niemczech. Przepustki, pociąg, z którego nie wolno było wysiąść, i strażacy, którzy gasili za granicą.','granica przemyt przemytnicy celnicy straz graniczna korytarz przepustka konarzyny borowy mlyn brzezno szlacheckie gochy wersal 1920'],
 ['podania.html','Podania i bajki','Diabeł na świni, dzwony spod ziemi, dwa ostatnie węże i jedenaście bajek opowiedzianych po kaszubsku.','legenda legendy podanie bajka bajki diabel duch strachy zapadly zamek krolewna kaszuby kaszubski skarb'],
 ['szkoly.html','W szkole','Kto uczył w Twojej wsi w 1887 roku, co robił po lekcjach i jak zaczynano w 1945 roku od trzydziestu taboretów.','szkola nauczyciel nauczyciele uczniowie klasa lekcja strajk szkolny seminarium gimnazjum progimnazjum preparanda'],
 ['kolej.html','Kolej, 1871–dziś','Linie, stacje, budowa, wypadki i ostatnie pociągi, z tabelą stacji dla miejscowości.','kolej pociag pociagi stacja dworzec przystanek tory szyny rozklad jazdy bilet droznik maszynista lokomotywa parowoz wagon most drezyna zawiadowca linia czluchow czarne przechlewo slosinko szczecinek chojnice koczala wierzchowo'],
 ['pegeery.html','PGR-y, 1946–1994 i potem','Kto pracował w państwowych gospodarstwach rolnych, jak mieszkał i co było po ich likwidacji. Zestawienie dla 41 miejscowości.','pgr pegeer panstwowe gospodarstwo rolne kombajn zniwa obora gorzelnia bloki przedszkole swietlica strajk spoldzielnia produkcyjna bezrobocie poldanor agencja przetarg palac wyczechy kombinat'],
 ['zdrowie.html','Do lekarza','Zarazy, lekarze, apteki, położne i zaklęcia w okolicach Człuchowa i Czarnego, 1378–2010.','lekarz lekarze doktor choroba choroby epidemia zaraza dzuma cholera tyfus ospa szczepienie czerwonka hiszpanka grypa odra apteka aptekarz polozna akuszerka szpital lazaret przychodnia osrodek zdrowia felczer dentysta karetka znachor zaklecia glusi gluchoniemi pryszczyca nosacizna wscieklizna weterynarz'],
 ['zydzi.html','Żydowscy sąsiedzi, 1748–1945','Z czego żyli Żydzi w miasteczkach i wsiach, ilu ich było, gdzie stały synagogi i co się z nimi stało.','zydzi zydowski synagoga cmentarz zydowski kirkut macewa rabin kantor gmina zydowska winter 1900 pogrom zaglada holokaust getto czluchow debrzno bialy bor czarne ledyczek przechlewo beer gronemann todtenkopf baum weile freundlich caminer'],
 ['dwory.html','Dwory i pałace','Spis 55 dworów i pałaców: kto w nich mieszkał, co się z nimi stało po 1945 roku i co stoi dziś.','dwor dwory palac palace dworek majatek dziedzic wlasciciel baron general ogrodnik guwernantka nauczycielka gorzelany rzadca inspektor pokojowka kucharka park drzewa pgr ruina zychce gockowo stare gronowo bincze wyczechy szczytno pakotulsko'],
 ['las.html','Las, 1365–2026','Smolarze, huty szkła, wilki, kłusownicy, pożary, zniknięte leśniczówki i stare dęby. Wiadomość o lesie z każdej z 76 miejscowości.','las puszcza bor drzewa sosna dab deby cisy glaz glazy lesniczowka lesniczy nadlesnictwo smola smolarz huta szkla wilk wilki jelen klusownik klusownicy polowanie pozar kornik sciolka tartak drewno wichura nawalnica rezerwat pomnik przyrody'],
 ['w-swiat.html','W świat','Kto wyjeżdżał z naszych wsi na saksy, do Ameryki, nad Ren i do Afryki. Z tabelą dla każdej miejscowości.','emigracja emigranci ameryka chicago kanada brazylia australia hawaje afryka chiny saksy saksonia ruhra berlin wyjazdy kaszubi gochy przodkowie genealogia ancestors emigration auswanderung auswanderer vorfahren hamburg brema'],
 ['pozary.html','Ogień, 1410–2025','Wielkie pożary miast i wsi, skąd brał się ogień, czym go gaszono i kiedy powstały straże. Tabela dla 76 miejscowości.','pozar pozary ogien straz pozarna strazacy strazak osp remiza sikawka wiadro motopompa woz strazacki pogorzelcy podpalenie podpalacz piorun iskry parowoz zapalki sloma strzecha gonty ubezpieczenie odszkodowanie zbiorka spalony kosciol dzwon na trwoge strazaczki zawody'],
 ['kobiety.html','Kobiety z kronik, 1434–2007','Starościny, wdowy z młynów i karczem, służące, nauczycielki, położne, strażaczki i sołtyski, z tabelą dla 75 miejscowości.','kobiety kobieta wdowa zona corka staroscina mlynarka karczmarka sluzaca nauczycielka polozna akuszerka diakonisa soltyska strazaczka gospodynie kolo gospodyn posag majatek rozwod czary czarownica prawo glosu placa zarobek'],
 ['przed-sadem.html','Przed sądem','O co ludzie z okolicy się sądzili, kto ich sądził, ile to trwało i ile kosztowało.','sad sady sedzia wyrok proces procesy kara kary wiezienie areszt grzywna czary czarownice prawo soltys lawnik przysiegli rozjemca adwokat komornik swiadek przysiega oszust kradziez ucieczka uniewinniony trybunal'],
 ['po-pracy.html','Po pracy','Karczmy, tańce, królowie strzelców, chóry, teatr, kino, sport, kąpieliska i świetlice w 76 miejscowościach.','po pracy zabawa rozrywka karczma krol strzelcow bractwo strzeleckie chor orkiestra teatr kino cyrk radio telewizor swietlica klub pilka nozna boisko rower golebie kapielisko letnicy kajak jarmark turniej wsi biblioteka taniec'],
 ['pogoda.html','Burze, mrozy i wielka woda','Burze, grad, wichury, zaspy, powodzie i susze z kronik, kalendarz pogody i tabela miejscowości.','pogoda burza piorun grad wichura traba powietrzna snieg zaspy mroz zima lod powodz ulewa susza glod mgla meteor zacmienie jezioro rajd monte carlo'],
 ['ceny.html','Ile to kosztowało','Ceny, płace, kary i nagrody z 76 kronik, od grzywien do złotych.','ceny place zarobki dniowka pensja koszt pieniadze grzywna skojec floren talar marka fenig zloty inflacja kara nagroda posag spadek podatek maslo krowa dom morga bilet telewizor schab'],
 ['family.html','Did your family come from here?','Strona po angielsku i niemiecku dla rodzin z zagranicy: dawne i dzisiejsze nazwy, gdzie szukać przodków, jak czytać kroniki.','english deutsch angielski niemiecki family familie ancestors vorfahren genealogy ahnenforschung schlochau hammerstein baldenburg friedland landeck kreis przodkowie zagranica ameryka nazwy niemieckie'],
 ['trzecia-rzesza.html','Gdy rządzili naziści','Jak naziści doszli do władzy w okolicy, kto cierpiał i jak wyglądała okupacja po polskiej stronie granicy.','nazisci hitler nsdap sa ss trzecia rzesza 1933 oboz koncentracyjny hammerstein okupacja robotnicy przymusowi gestapo stutthof dachau gryf pomorski landrat hitlerjugend egzekucje wybory'],
 ['fabryki.html','Cegielnie, gorzelnie, mleczarnie','Co wyrabiano w okolicy: cegły, piece, spirytus, piwo, sery i deski, z tabelą zakładów w miejscowościach.','fabryka fabryki zaklad zaklady przemysl cegielnia cegla kafle piece gorzelnia spirytus wodka browar piwo mleczarnia ser maslo tartak deski krochmalnia betoniarnia zwirownia torf kreda wegiel kopalnia rzeznia gazownia demet elmor radpol wiklina strajk bankructwo'],
 ['rzemieslnicy.html','Kowal, szewc, kupiec','Cechy, uczniowie, sklepy, jarmarki i długi oraz tabela rzemieślników i kupców sprzed 1945 roku.','rzemieslnik rzemioslo cech kowal kuznia szewc krawiec sukiennik tkacz piekarz rzeznik stolarz kolodziej stelmach zegarmistrz fryzjer garncarz kupiec sklep handel jarmark targ patent wynalazek upadlosc czeladnik uczen gs'],
 ['poczta-i-prad.html','Poczta, szosa i prąd','Kiedy do wsi dotarły poczta, szosa, telefon, prąd, wodociąg i autobus, z tabelą dla 76 miejscowości.','poczta listonosz pocztylion dylizans kariolka listy telegraf telegram telefon centrala korbka szosa droga bruk asfalt myto most prad elektrycznosc elektrownia swiatlo lampa gaz transformator woda wodociag kanalizacja studnia autobus pks przystanek samochod auto internet'],
 ['ukraincy.html','Ukraińcy i Łemkowie','Akcja „Wisła” w 1947 roku, ukraińska szkoła, cerkwie, zespoły i spis rodzin we wsiach.','ukraincy lemkowie akcja wisla 1947 przesiedlenie wysiedlenie cerkiew grekokatolicy prawoslawni bialy bor nowosielski szewczenko szkola ukrainska malanka kutia'],
 ['wielka-wojna.html','Wielka wojna, 1914–1918','Listy strat, żołnierze, życie w domu i pomniki poległych, z tabelą 76 miejscowości.','pierwsza wojna swiatowa i wojna 1914 1918 listy strat verlustlisten polegli ranni zaginieni jency zolnierze front pomnik poleglych krzyz zelazny mobilizacja hiszpanka rada zolnierska przodek pradziadek'],
 ['na-roli.html','Na roli','Czynsze, pańszczyzna, podział ziemi, konie, krowy i owce, robotnicy, maszyny i osadnicy od 1347 roku do dziś.','rolnictwo rolnik gospodarstwo panszczyzna uwlaszczenie parcelacja zyto ziemniaki kartofle konie krowy owce swinie gesi pryszczyca parobek traktor mlocarnia plug zniwa osadnicy truskawki'],
 ['jeziora.html','Jeziora i rzeki','Rzeki i jeziora okolicy: dawne nazwy, wyspy i grody, spory o ryby, osuszanie, spław, plaże i kajaki, z zestawieniem 76 miejscowości.','jezioro jeziora rzeka rzeki woda gwda brda czernica szczyra debrzynka kamionka lipczynka chocina szczytno krepsko wielimie bielsko dolgie wyspa grod kajak kajaki splyw plaza kapielisko pomost rezerwat bobry zurawie kormorany lobelia splaw tama'],
 ['polacy-i-kaszubi.html','Polacy i Kaszubi','Kto w dawnym powiecie człuchowskim mówił po polsku i po kaszubsku: spisy, szlachta, szkoła, wybory, granica, wojna i zestawienie miejscowości.','polacy kaszubi jezyk polski kaszubski gochy spis 1905 1910 ramult lorentz sychta strajk szkolny lakie szlachta brzezno szlacheckie borowy mlyn konarzyny zychce zwiazek polakow komisja kolonizacyjna'],
 ['wojska.html','Wojska w okolicy','Kto przechodził przez okolicę od Krzyżaków do 1914 roku: Szwedzi, Rosjanie, Napoleon, manewry, pobór i poligon.','wojsko wojska wojna krzyzacy husyci szwedzi potop rosjanie kozacy huzarzy napoleon landwehra pobor dezerter manewry kwatery poligon strzelanie zolnierz 1410 1454 1655 1759 1807 1813 1866 1870 1912'],
 ['koscioly.html','Kościoły i parafie','Skąd wzięły się parafie, kto komu odbierał kościoły, kto za nie płacił i co się z nimi stało.','koscioly parafie parafia kaplica zbor ksiadz pastor proboszcz reformacja luteranie ewangelicy katolicy oltarz organy ambona wieza'],
 ['nazwy.html','Skąd ta nazwa','Słownik dawnych nazw 76 miejscowości z rokiem i źródłem, z wyszukiwarką starych zapisów.','nazwa nazwy pochodzenie etymologia dawna niemiecka polska kaszubska slownik zapis pisownia dokument imiennik damerau briesen rosenfelde buchholz komisja nazw'],
 ['urzednicy.html','Kto tu rządził','Spisy komturów, starostów, landratów i burmistrzów od 1323 roku do dziś.','komtur komturowie starosta starostowie landrat landraci burmistrz burmistrzowie krzyzacy urzednicy wladza zamek czluchow czarne hammerstein debrzno bialy bor ledyczek latalski weiher weyher radziwill konarski unruh wallenrod hake kersten mach klatt heller'],
 ['sprostowania.html','Pomyłki, które krążą','Błędne zdania z książek, gazet i internetu, a obok to, co mówi źródło.','pomylki bledy sprostowania mity nieprawda zrodla slownik geograficzny wikipedia daty friedland mackensen'],
 ['zagadki.html','Zagadki do rozwiązania','Pytania z dziejów okolicy, na które kroniki nie znają odpowiedzi, i wskazówki, gdzie szukać.','zagadki pytania tajemnice nie wiemy badania temat pracy magisterska licencjat student archiwum skarb zamek dokument zaginiony wspomnienia'],
 ['wlasciciele.html','Do kogo należała wieś','Właściciele i dzierżawcy 76 miejscowości od średniowiecza do 1945 roku, spis rodów i pięć opowieści o sprzedażach i długach.','wlasciciele dziedzic dzierzawca starosta soltys rod szlachta majatek dwor kupno sprzedaz licytacja parcelacja weiher manteuffel born kleist konarski tucholka livonius'],
 ['przywileje.html','Przywileje komturii człuchowskiej','Spis 191 dokumentów z lat 1323–1454: kto, komu i ile ziemi nadał.','przywilej przywileje krzyzacy komtur komturia czluchow handfeste handfesten panske schlochau lokacja soltys lany wlok mlyn dokument sredniowiecze wielki mistrz kniprode'],
 ['przywileje-w-calosci.html','Przywileje w całości','Średniowieczne dokumenty miast i wsi: oryginał i polski przekład obok siebie.','przywilej przywileje przeklad tlumaczenie lacina niemiecki krzyzacy dokument handfeste lokacja akt nadanie barkowo bialy biskupice biskupnica bor brzezno bukowo chrzastowo cierznie czarne czarnoszyce czluchow czluchowska dabrowa debnica debrzno domislaw drzonowo dzwierzno gledowo gockowo gronowo gwiezdzin hohenwalde jaromierz jeczniki kamien kielpin koczala kolo konarzyny krepsk krzemieniewo lakie ledyczek lekinia loza makowo mosiny mysligoszcz nadziejewo neufeld niezywiec olszanowo ostrowite pawlowko plonica polnica polnicy prusinowo przechlewo raciniewo rogenitz rozwory rychnowy rzeczenica sapolno sierpowo skowarnki slupia sokole stare stolczno strzeczona szczytno szlacheckie uniechow wierzchowo wyczechy'],
 ['regesty.html','Regesty do 1772 roku','Ponad tysiąc wiadomości z dokumentów ze wszystkich kronik, ułożonych według dat, ze źródłami.','regest regesty dokument przywilej nadanie sredniowiecze krzyzacy zakon komtur starosta lustracja metryka zrodla historyk archiwum panske badacz'],
 ['czytelnia.html','Czytelnia','Skany dokumentów, wycinki z gazet, mapy i zdjęcia ze wszystkich kronik, z wyszukiwarką.','czytelnia skan skany dokument mapa mapy zdjecie zdjecia fotografia pocztowka gazeta wycinek przywilej faksymile obraz ilustracja badacz'],
 ['bibliografia.html','Bibliografia','Wszystkie źródła 76 kronik z wyszukiwarką i plikami do pobrania.','bibliografia zrodla przypisy ksiazki literatura gazety archiwum archiwalia csv ris zotero dane pobierz tabela badacz historyk praca naukowa'],
 ['research.html','Sources and data','Guide to the sources in English and German. Quellen und Daten auf Englisch und Deutsch.','sources data english german deutsch research historian quellen daten forschung urkunden regesten download schlochau kreis angielski niemiecki'],
 ['ludnosc.html','Ile nas było','Liczba mieszkańców 76 miejscowości od 1772 roku do dziś na wykresie, z porównaniem wsi.','ludnosc mieszkancy ilu liczba spis powszechny spisy demografia wykres statystyka 1871 1910 1939 2021 porownanie wies'],
 ['ludzie-z-przywilejow.html','Ludzie z przywilejów','Sołtysi, młynarze, bracia zakonni i świadkowie z krzyżackich dokumentów z lat 1323–1447.','ludzie osoby imiona nazwiska soltys mlynarz pleban komtur swiadek przywilej krzyzacy sredniowiecze przodkowie spis kaszub'],
 ['listy-z-zamku.html','Listy z zamku','Polski spis 403 krzyżackich pism o Człuchowie z archiwum w Berlinie.','listy list poczta komtur wielki mistrz krzyzacy zamek czluchow ordensbriefarchiv oba berlin archiwum wojna trzynastoletnia grunwald husyci czarne debrzno bialy bor ledyczek'],
 ['archiwa.html','Gdzie leżą akta','Sygnatury teczek o okolicy w archiwach w Polsce, Niemczech i na Białorusi.','archiwum archiwa akta sygnatura teczka berlin gdansk koszalin szczecinek poczdam poznan minsk bayreuth kataster badacz kwerenda gdzie szukac'],
 ['nazwy-terenowe.html','Nazwy terenowe','Dawne nazwy jezior, strug, bagien, lasów i znaków granicznych z krzyżackich dokumentów z lat 1323–1447.','nazwy terenowe jezioro struga bagno bloto las gora granica kopiec mokradlo toponimia mikrotoponimia krzyzacy przywilej sredniowiecze niedzwiedzie bloto osowa gora trzej bracia'],
 ['rocznice.html','Okrągłe rocznice w 2027 roku','400 lat od walk pod Czarnem, 150 lat kolei i inne daty dla szkół i sołectw.','rocznica jubileusz obchody 2027 2028 szkola lekcja kalendarz'],
 ['zwyczaje.html','Święta i zwyczaje','Boże Narodzenie, Wielkanoc, odpusty, dożynki i dziecięce zabawy w Czarnem i okolicznych wsiach.','zwyczaj swieta boze narodzenie wigilia koleda quempas wielkanoc pisanki palma odpust dozynki wieniec kutia prosfora cis wyliczanka chrzest slub pogrzeb obyczaj tradycja'],
 ['przy-stole.html','Przy stole','Co jedzono w Czarnem, Człuchowie, Debrznie i okolicznych wsiach od 1347 roku. Chleb, kapusta, gęsi, ser, piwo i uczty.','jedzenie kuchnia stol potrawy chleb kapusta kasza ziemniaki kartofle mieso gesi slonina maslo ser mleczarnia piwo wodka gorzalka kawa glod uczta raki kutia wianek ciasto grochowka kiszka brot kase butter bier przepis'],
 ['przejezdni.html','Przejezdni','Kto tylko tędy przejeżdżał od 1392 roku: król, wielki mistrz, poeta Żukowski, żołnierze Napoleona, kanclerz, Kozak z Syberii.','podroz podroznicy droga szosa poczta dylizans powoz gospoda nocleg poeta zukowski elektor derby kozacy napoleon kanclerz gierek kozak rower reise post strasse berlin krolewiec'],
 ['dzwony.html','Dzwony','Napisy, zwyczaje i losy dzwonów z Czarnego i okolicznych wsi, od gotyckiego dzwonu z Gwieździna do dziś.','dzwon kosciol dzwonnica napis inskrypcja mertinat frydrychowicz wittwerck meyer karstede bochum ludwisarz glocke glocken'],
 ['co-zobaczyc.html','Co zobaczyć na miejscu','Miejsca w czterech miastach i w Lędyczku, czternaście wiejskich kościołów, dwory i cztery pętle na jeden dzień.','wycieczka zwiedzanie turystyka zabytki atrakcje trasa petla rower samochod kosciol zamek wieza baszta cerkiew muzeum palac park czluchow debrzno bialy bor ledyczek przechlewo'],
 ['jency.html','Jeńcy na naszych polach','Gdzie pracowali jeńcy Stalagu II B, ilu ich było i co pisali do domu.','jeniec stalag niewola oboz francuzi belgowie amerykanie jugoslowianie polacy komando arbeitskommando kriegsgefangene prisonniers masse baert loillier czerwony krzyz roboty przymusowe wojna 1940 1942 1944'],
 ['trasa.html','Trasa z Gwieździna do Bińcza','Czternaście kilometrów rowerem albo pieszo przez Grodzisko i Olszanowo, z mapą i przystankami.','wycieczka rower rowerowa pieszo szlak mapa turystyka wieza turmberg najwyzsza gora petla olszanowo grodzisko biernatka loza'],
 ['kasztelania.html#szubieniczna','Góra Szubieniczna','Wzgórze przy wyspie kasztelanów na jeziorze Szczytno.','galgenberg galgen szubienica schlosswerder szczytno'],
 ['porownania.html#ziemia1939','Kto miał ziemię przed wojną','Obszar, mieszkańcy i wielkość gospodarstw w dwunastu wsiach około 1939 roku.','gospodarstwa hektary dwor majatek rolnicy 1939 bauern hofe'],
 ['dzieje.html','Dzieje okolicy w kwadrans','Krótka historia Człuchowa, Debrzna, Białego Boru, Czarnego i okolicznych wsi: dwanaście rozdziałów od pierwszych grodów do dziś.','historia skrot streszczenie poczatek zakon krzyzacy zamek czluchow debrzno bialy bor ledyczek potop prusy granica wisla pgr lekcja szkola przeglad daty'],
 ['zadania.html','Sześć zadań z dokumentami','Zadania dla szkół: podatek z 1570 roku, druk gotycki, rozkład jazdy, książka telefoniczna, lista strat i spór o datę.','szkola lekcja uczniowie nauczyciel cwiczenie gotyk zrodlo quiz'],
 ['przodkowie.html','Gdzie szukać przodków','Dawne nazwy, urzędy stanu cywilnego, parafie i zachowane księgi dla siedemdziesięciu sześciu miejscowości.','genealogia rodzina metryki metryka ksiegi parafialne koscielne archiwum akta usc standesamt kirchenbuch ahnenforschung'],
 ['przodkowie.html#drukowane','Dawne spisy i księgi adresowe','Dziewięć drukowanych książek z lat 1570–1927 z odnośnikami do właściwych stron.','ksiega adresowa ksiazka telefoniczna spis nauczyciele wlasciciele skan gemeindelexikon goldbeck'],
 ['przodkowie.html#imiennicy','Wsie o tej samej nazwie','Dziesięć miejscowości miało imienników w innych powiatach. Jak nie pomylić przodków.','pomylka powiat kreis hansfelde falkenwalde breitenfelde loosen krummensee marienhof ruthenberg barenwalde domslau hammerstein neuwied'],
 ['miasto/index.html#lista-starostow','Kto trzymał Czarne 1478–1772','Dzierżawcy i starostowie miasta: Tworkowski, Knutowie, Konarscy, Sapieha, Radziwiłł, Unruh.','starosta starostowie starostwo tenuta wlasciciel miasta konarski knut sapieha radziwill lanckoronski koscielecki lapinski unruh wejher'],
 ['przodkowie.html#osady1947','Nazwy z 1947 roku','Czternaście folwarków, młynów i leśniczówek w wykazie nazw z kwietnia 1947 roku. Krzemieniewo było wtedy Kromżą, a Łoża Łojżą.','dawna nazwa zmiana nazw kromza lojza jarzygniew skrzeszewo sierpowko domysl trzcinne trzciniec sarniak przygorze wierzbnik grabowiec amalienruh franzenhof idashof neubergen eggebrechtsmuhle hasselberg'],
 ['przodkowie.html#cmentarze','Dawne cmentarze','Dziewiętnaście miejsc pochówku we wsiach i lasach: gdzie leżą i co z nich zostało.','cmentarz groby grob mogila nagrobek pochowany friedhof wronkowo domysl lomczewko prady ledyczek krypta'],
 ['przodkowie.html#powojnie','Gminy i gromady po 1945 roku','Do którego urzędu należała wieś i gdzie są jego akta.','gromada gmina osadnicy osadnictwo repatriacja pur przesiedleni akta archiwum cierznie barkowo biskupnica'],
['przodkowie.html#metryki1960','Metryki od 1960 roku','Urząd w Czarnem zapisywał urodzenia, śluby i zgony dla dziesięciu wsi.','usc urzad stanu cywilnego urodzenia sluby zgony ksiegi'],
 ['przodkowie.html#listy','Listy dawnych mieszkańców','Powojenne spisy mieszkańców i plany wsi ze zbioru Ost-Dok 3.','ostdok bundesarchiv wysiedleni gemeindeseelenlisten'],
 ['bitwa.html','Osiem dni pod Czarnem','Kwiecień 1627 roku dzień po dniu: oblężenie, kapitulacja, trzynaście chorągwi i cztery relacje z epoki.','bitwa pod czarnem hammerstein koniecpolski szwedzi najemnicy streiff teuffel wojna'],
 ['po-potopie.html','Kto został po potopie','Ilu gospodarzy zostało w każdej wsi po wojnie ze Szwedami. Spis z 1664 roku, wieś po wsi.','1664 lustracja potop szwedzki szwedzi wojna gbur gburzy gospodarze karczma mlyn starostwo czluchowskie zwiazkowi ogrodnik komornik'],
 ['ryby-i-miod.html','Ryby i miód','Kto łowił w jeziorach starostwa człuchowskiego, kto ciągnął zamkową sieć i ile miodu oddawali bartnicy.','ryby rybak rybacy rybitwa jezioro siec niewod wedka raki krab polow tarlo miod pszczoly pszczelarz bartnik bartnicy barc ul pasieka herb bractwo 1541 1664 derpsko lubonia fisch honig beutner imker'],
 ['ostatnia-podroz.html','Ostatnia podróż profesora','Latem 1887 roku botanik Robert Caspary zbadał około 120 jezior koło Człuchowa. Dziennik dzień po dniu.','botanik botanika caspary przyroda rosliny jezioro jeziora staw lobelia grzybienie lilie wodne ramienice rosiczka paprotka krolewiec praetorius abromeit wilckens illowo ilowo zolna eisenbruck 1887 lodz'],
 ['mlyny.html','Młyny','Młyny wokół Człuchowa i Czarnego od 1344 do 1947 roku: kto je dostał, kto musiał w nich mleć i co opisano w 1664 roku.','mlyn mlynarz wiatrak wodny kolo tama grobla staw tartak folusz papiernia maka zboze mielenie mliwo wieprz czynsz golnik zubernak bonin hinc egbert kaszuba kulebabi muhle muller mole przywilej elektrownia'],
 ['luty-1945.html#sasiedzi','Luty 1945 w sąsiednich wsiach','Kiedy zajęto wsie od Lędyczka po Przechlewo i co wiadomo o tych dniach.','front armia czerwona zajecie barkowo mosiny bukowo rzeczenica gwda przechlewo ucieczka'],
 ['luty-1945.html','Cztery dni lutego','Przejście frontu przez Czarne i okoliczne wsie od 24 do 27 lutego 1945 roku.','wojna armia czerwona wyzwolenie zajecie charlemagne'],
 ['porownania.html#nadania','Sołtys albo rycerska służba','Porównanie krzyżackich nadań dla wsi.','przywilej lokacja wloki zakon krzyzacki'],
 ['porownania.html#pobor1570','Dziewięć wsi w 1570 roku','Rejestr poborowy: łany, młyny, karczmy i szlachta, która płaciła podatek.','podatek pobor rejestr konarski borna bornowie kleist manteuffel walde winter doregowski mrowski szlachta starosta lan'],
 ['porownania.html#szkoly','Szkoły w 1887 roku','Ilu uczniów miał jeden nauczyciel w siedmiu wsiach.','szkola nauczyciele'],
 ['porownania.html#jezyk1910','Kto mówił po polsku w 1910 roku','Język ojczysty i wyznanie mieszkańców według spisu z 1 grudnia 1910 roku.','spis polacy niemcy zydzi katolicy kaszubi narodowosc'],
 ['porownania.html#ksiega1903','Majątki w księdze z 1903 roku','Właściciele, hektary, konie, bydło i owce w jedenastu miejscowościach.','dwor folwark wlasciciel owce krowy gospodarstwo'],
 ['porownania.html#prad','Kiedy przyszedł prąd','Transformatory w Czarnem i sześciu wsiach na planie z 1906 roku.','elektrownia elektryczność lottin transformator elektryfikacja'],
 ['porownania.html#szkoly1927','Szkoły 1 maja 1927 roku','Uczniowie, klasy i nauczyciele w dziewięciu wsiach.','szkola uczniowie klasy katolicy ewangelicy'],
 ['porownania.html#majatki','Ile kosztował majątek?','Ceny i nabywcy majątków z lat 1884–1912.','sprzedaz licytacja dobra'],
 ['porownania.html#palace','Co stało się z pałacami','Losy dziesięciu siedzib właścicieli majątków.','palac dwor pozar rozbiorka'],
 ['porownania.html#ludnosc','Mieszkańcy w 1885, 1939 i 2025 roku','Najmniejsza wieś stała się największą.','ludnosc spis liczba'],
 ['porownania.html#lista1774','Gdzie mieszkał właściciel wsi','Pruska lista właścicieli z lat 1774–1776: wiek, dawna służba i miejsce zamieszkania.','wlasciciel szlachta wasale bar 1774 1775 1776 somnitz unruh dorpowski kleist manteuffel grudowski przywidzka mehling grabowski'],
 ['porownania.html#wlasciciele','Kto miał wieś przez cztery stulecia','Znani właściciele wsi i majątku zamkowego od XVI wieku do 1942 roku, z odnośnikami do kronik.','wlasciciel wlasciciele majatek dobra dziedzic szlachta manteuffel unruh rieck livonius zitzewitz'],
 ['porownania.html#xix','Mieszkańcy w XIX wieku','Ilu ludzi podają cztery książki z lat 1821–1868 dla dwunastu miejscowości.','ludnosc liczba mieszkancow 1821 1845 1848 1858 1868 huhn mutzell krug jacobson leksykon'],
 ['porownania.html#dymy1789','Dymy w 1789 roku','Domy z paleniskiem i właściciele dziesięciu miejscowości u Goldbecka, domy i mieszkańcy z 1868 roku.','dym palenisko feuerstellen goldbeck unruh brunn manteuffel mehling dorpowski kleist'],
 ['pradzieje.html#woz','Wóz i dwa konie na urnie','Rysunek z popielnicy z Garska koło Olszanowa oraz kurhany koło Łoży.','urna popielnica garsk olszanowo elsenau kasiski kurhany grodzisko loza sierpowo'],
 ['pradzieje.html','Zanim powstały wsie','Groby, urny i 117 stanowisk archeologicznych w gminie.','archeologia urna popielnica kurhan pradzieje neolit cmentarzysko kultura pomorska luzycka wielbarska znalezisko wykrywacz'],
 ['luty-1945.html#droga','Uchodźcy w Wyczechach i Czarnem, luty 1945','Dziennik kobiety uciekającej przez Debrzno, 14–20 lutego.','ucieczka uchodzca anita dziennik furmanka barkowo'],
 ['porownania.html#spisy','Spisy z 1988, 2002 i 2021 roku','Ilu mieszkańców miały Czarne i jedenaście wsi przed końcem PGR-ów i później.','ludnosc liczba mieszkancow gus spis powszechny 1998 nsp'],
 ['porownania.html#spoldzielnie','Spółdzielnie produkcyjne','Siedem wsi, nazwy spółdzielni i daty ogłoszeń o ich rozwiązaniu w latach 1957–1958.','rzs kolektywizacja zjednoczenie zwyciestwo pokoj wola ludu nowy rolnik mloda gwardia wolnosc'],
 ['porownania.html#rodziny1947','Rodziny w 1947 roku','Ile rodzin polskich i ukraińskich mieszkało w Czarnem i siedmiu wsiach dwa lata po wojnie.','akcja wisla ukraincy osadnicy przesiedlenia wysiedlenie powojenne'],
 ['porownania.html#telefony1954','Kto miał telefon w 1954 roku','PGR-y, spółdzielnie, sołtysi i dworce w spisie telefonów.','telefony pgr spoldzielnia powojenne'],
 ['porownania.html#koscioly','Kościoły','Pięć ocalałych, trzy utracone: wiek, losy i daty przejęcia.','kosciol swiatynia zbor kaplica ryglowy parafia ewangelicki katolicki'],
 ['porownania.html#listy-strat','Listy strat 1914–1919','Ranni, zaginieni i polegli urodzeni w Czarnem i dziesięciu wsiach.','pierwsza wojna swiatowa zolnierze polegli verlustlisten front jency'],
 ['porownania.html#mleczarnie','Mleczarnie','Sześć zakładów z lat 1894–1942: kto je prowadził i co wyrabiał.','mleczarnia mleko ser masło serowarnia molkerei'],
 ['porownania.html#telefony','Kto miał telefon w 1914 i 1942 roku','Abonenci z jedenastu wsi w dwóch książkach telefonicznych.','telefony centrala'],
 ['porownania.html#gwiezdzin','Gwieździn i Olszanowo','Dwie sąsiednie wsie w spisach od 1570 do 1910 roku.','gwiezdzin forstenau elsenau porownanie'],
 ['porownania.html#olszanowo','Olszanowo obok sąsiadów','Podatki, domy, uczniowie, telefony i rodziny Olszanowa zestawione ze wsiami gminy Czarne.','elsenau rzeczenica porownanie sasiad'],
 ['przodkowie.html#kataster','Spis gospodarzy z lat 1772–1773','Jak szukać nazwisk w indeksie pruskiego katastru. Pisownia każdej wsi i liczba wierszy.','kataster kontributionskataster drefs odessa genealogia nazwiska 1772 1773 spis'],
 ['porownania.html#kolej','Kolej przez gminę','Od pierwszych pociągów w 1877 roku do przystanku w Domisławiu.','stacja dworzec linia chojnice szczecinek'],
 ['porownania.html#mlyny','Młyny i tartaki','Woda, para i prąd: jedenaście zakładów od 1395 do 1942 roku.','mlyn mlynarz tartak folusz wiatrak muhle maka elektrownia'],
 ['porownania.html#ogien','Co zabrał ogień','Pożary we wsiach i w mieście od średniowiecza do 2007 roku.','pożar pozary spłonął spalony straż pożarna']
];
for(const [link,title,s,extra] of crossPages)data.push({i:null,type:'s',title,s,seq:data.length,key:'s-'+link,link,ft:fold(title),fc:fold(s+' '+extra),aliases:''});
const lookup=new Map(data.map(r=>[r.key,r]));
// Zapis w drugiej karcie zmienia wspólny zbiór, dlatego przed każdą zmianą czytamy go od nowa.
function readSaved(){
 if(!persistent)return;
 try{saved=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'))}catch{persistent=false}
 saved=new Set([...saved].filter(k=>lookup.has(k)));
}
readSaved();
function notify(msg){
 const tag=$('#toast');tag.textContent=msg;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{tag.textContent=''},2400);
}
function paintSaved(){
 $('#badge').hidden=!saved.size;$('#badge').textContent=saved.size;
 $('#savedButton').setAttribute('aria-label','Zapisane elementy, liczba '+saved.size);
 for(const btn of $$('[data-fav]')){
   const key=btn.dataset.fav, item=lookup.get(key);
   const phrase=(saved.has(key)?'Usuń z zapisanych. ':'Zapisz. ')+(item?.title||'');
   btn.setAttribute('aria-pressed',saved.has(key));btn.title=phrase;btn.setAttribute('aria-label',phrase);
 }
}
function toggleSaved(btn){
 const k=btn.dataset.fav,remove=btn.getAttribute('aria-pressed')==='true';
 readSaved();
 if(remove)saved.delete(k);else saved.add(k);
 try{localStorage.setItem(storageKey,JSON.stringify([...saved]));persistent=true}catch{persistent=false}
 paintSaved();
 const msg=saved.has(k)?(persistent?'Dodano do zapisanych':'Zapisano na czas tej sesji'):'Usunięto z zapisanych';
 if(!modal.open)notify(msg);
 else if(mode==='saved'){
   const n=$$('#results .heart').indexOf(btn);
   savedList();
   const target=$$('#results .heart')[n]||$$('#results .heart').at(-1)||$('#close');
   target.focus({preventScroll:true});
 }else status(msg);
}
paintSaved();
function syncSaved(){
 const old=[...saved].join('\n');readSaved();
 if([...saved].join('\n')===old)return;
 paintSaved();
 if(!modal.open||mode!=='saved')return;
 const hearts=$$('#results .heart'),n=hearts.indexOf(document.activeElement),key=hearts[n]?.dataset.fav,inside=$('#results').contains(document.activeElement);
 savedList();
 if(!inside)return;
 const now=$$('#results .heart');
 (now.find(b=>b.dataset.fav===key)||now[n]||now.at(-1)||$('#close')).focus({preventScroll:true});
}
addEventListener('storage',e=>{if(e.key===storageKey||e.key===null)syncSaved()});
addEventListener('pageshow',e=>{if(e.persisted)syncSaved()});
function openModal(label,what){
 mode=what;$('#dialogTitle').textContent=label;if(what!=='info')loadTexts();
 $('#searchBox').hidden=what!=='search';
 $('#moreHits').hidden=true;
 $('#results').innerHTML='';
 if(!modal.open){
  if(!isSearch(location.hash))before=location.hash;
  returnFocus=menu.contains(document.activeElement)&&burger.offsetWidth?burger:document.activeElement;
  modal.showModal();
 }
 $('#scroll').scrollTop=0;
 if(what==='search')$('#term').focus({preventScroll:true});else $('#close').focus({preventScroll:true});
}
// Wyszukiwarka zapisuje w adresie zapytanie. Po zamknięciu wraca fragment, który był tam wcześniej, na przykład #mapa.
const isSearch=h=>/^#szukaj(?:[?]|$)/.test(h);
let before='';
function clearLink(){
 if(isSearch(location.hash))history.replaceState(null,'',location.href.split('#')[0]+before);
}
function dismiss(){clearLink();modal.close()}
$('#close').onclick=dismiss;
modal.addEventListener('cancel',clearLink);
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const b=modal.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 clearLink();
 mode='';returnFocus?.focus?.({preventScroll:true})});
// Jedna wyszukiwarka dla obu formatów kronik, kalendarza i katalogu.
let found=[],shown=0,terms=[];
// Na start wystarczą tytuły. Pełne teksty kronik pobieramy dopiero wtedy, gdy ktoś szuka.
let texts='',noTexts=false;
function status(msg=''){
 $('#hitcount').textContent=(msg?msg+' · ':'')+countText()+(texts==='wait'?' · wczytuję teksty kronik…':noTexts&&texts!=='ok'?' · szukam tylko w tytułach, bo nie udało się pobrać tekstów kronik':'');
 $('#retry').hidden=!noTexts||texts!=='';
}
$('#retry').onclick=()=>{loadTexts();status();$('#term').focus({preventScroll:true})};
function loadTexts(){
 if(texts)return;
 texts='wait';
 const tag=document.createElement('script');
 tag.src='indeks.js'+(document.querySelector('script[src^="indeks-start.js"]')?.getAttribute('src').match(/\?.*/)?.[0]||'');
 tag.onload=()=>{
  const full=window.KRONIKI.rows;
  if(full.length!==rows.length||full.some((r,n)=>r[2]!==rows[n][2])){tag.onerror();return}
  full.forEach((r,n)=>{data[n].s=r[4];data[n].fc=fold(r[4])});
  texts='ok';noTexts=false;
  if(modal.open&&mode==='search')refresh();
  if(modal.open&&mode==='saved')savedList();
 };
 tag.onerror=()=>{texts='';noTexts=true;tag.remove();if(modal.open&&mode==='search')status();if(modal.open&&mode==='saved')savedList()};
 document.head.append(tag);
}
$('#query').addEventListener('focus',loadTexts,{once:true});
function fragment(s,limit){
 const x=fold(s);const starts=terms.map(t=>{const j=locate(x,t);const m=j<0&&stemRule(t)?.exec(x);return m?m.index+m[1].length:j}).filter(n=>n>=0);
 const start=Math.max(0,(starts.length?Math.min(...starts):0)-70);
 const from=start?Math.max(0,s.lastIndexOf(' ',start)+1):0;
 let str=s.slice(from,from+limit);
 if(s.length>from+limit && str.lastIndexOf(' ')>limit*.63)str=str.slice(0,str.lastIndexOf(' '));
 return (from?'… ':'')+str+(s.length>from+str.length?'…':'');
}
function mark(s){
 if(!terms.length)return esc(s);
 const plain=fold(s);
 if(plain.length!==s.length)return esc(s);
 let ranges=[];
 for(const t of terms){
  let j=0,exact=false;
  while((j=locate(plain,t,j))!==-1){ranges.push([j,j+t.length]);j+=t.length;exact=true}
  if(!exact&&stemRule(t))for(const m of plain.matchAll(new RegExp(stemRule(t).source,'g'))){const at=m.index+m[1].length;ranges.push([at,at+m[2].length])}
 }
 ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
 let r='',p=0;
 for(const [a,b] of ranges){
  if(a<p)continue;
  r+=esc(s.slice(p,a))+'<mark>'+esc(s.slice(a,b))+'</mark>';p=b;
 }
 return r+esc(s.slice(p));
}
function result(r){
 const h=r.type==='t'?r.title+' · '+places[r.i].name:r.title;
 const label=r.i===null?oneType[r.type]+' · Ziemia Czarne':r.type==='w'?oneType.w:places[r.i].name+' · '+oneType[r.type];
 return '<article class="hit"><a href="'+esc(r.link)+'"><span class="eyebrow">'+esc(label)+'</span><h3>'+mark(h)+' '+icon('ext')+'</h3><p>'+mark(fragment(r.s,215))+'</p></a><button type="button" class="heart" data-fav="'+esc(r.key)+'">'+icon('save')+'</button></article>'
}
function countText(){
 const n=new Set(found.map(r=>r.i).filter(i=>i!==null)).size;
 if(n===0)return 'Wyniki '+found.length;
 return 'Wyniki '+found.length+' · '+n+(n===1?' miejscowość':' miejscowości');
}
function showMore(){
 const n=shown;
 shown+=20;
 $('#results').insertAdjacentHTML('beforeend',found.slice(n,shown).map(result).join(''));
 $('#moreHits').hidden=shown>=found.length;
 paintSaved();
 if(n)$('#results').children[n]?.querySelector('a').focus({preventScroll:true});
}
$('#moreHits').onclick=showMore;
function savedList(){
 terms=[];found=[...saved].reverse().map(k=>lookup.get(k)).filter(Boolean);shown=0;
 $('#dialogTitle').textContent='Zapisane ('+found.length+')';
 $('#results').innerHTML=found.length?'<div class="status">'+(persistent?'Zakładki w tej przeglądarce':'Zakładki na czas tej sesji')+(noTexts&&texts!=='ok'?'. Opisy pojawią się po odzyskaniu połączenia':'')+(found.some(r=>r.type==='z')?'<a class="textlink" href="bibliografia.html?zapisane=1#szukaj">Pobierz zapisane źródła i cytowania</a>':'')+'</div>':'<div class="empty"><h3>Tu trafią Twoje zakładki</h3><p>Przy miejscowości lub wyniku wyszukiwania wybierz ikonę zakładki. Wrócisz tu do dokumentu, nazwiska lub rozdziału.</p><button class="outline" data-archive="d">Przejrzyj dokumenty</button></div>';
 showMore();
}
$('#savedButton').onclick=()=>{openModal('Zapisane','saved');savedList()};
function refresh(){
 const q=fold($('#term').value),place=$('#findPlace').value,kind=$('#findType').value;
 const words=q.split(/[\s,;.?!„”"()]+/).filter(Boolean),main=words.filter(t=>!small.has(t));
 terms=[...new Set((main.length?main:words).map(t=>variants.get(t)||t))].slice(0,16);
 const scored=[];
 // W obrębie jednego zapytania każdy wpis danej miejscowości ma takie same aliasy.
 const matchesByTerm=new Map(terms.map(t=>[t,new Map()]));
 function matchesPlace(r,t){
  const cache=matchesByTerm.get(t);
  if(!cache.has(r.aliases))cache.set(r.aliases,inPlace(r,t));
  return cache.get(r.aliases);
 }
 for(const r of data){
  if(place!==''&&r.i!==+place || kind&&r.type!==kind)continue;
  let points=0,ok=true,own=false,other=false;
  for(const t of terms){
   const a=hit(r.ft,t);
   if(r.i!==null&&r.type!=='w'&&matchesPlace(r,t))own=true;else other=true;
   if(a===2)points+=10;
   else if(a===1)points+=8;
   else if(locate(r.fc,t)>=0)points+=4;
   else if(hit(r.fc,t))points+=3;
   else if(matchesPlace(r,t))points+=1;
   else {ok=false;break}
  }
  if(!ok)continue;
  // „szkoła w Sokolu”: najpierw kronika Sokola, potem sąsiedzi.
  if(own&&other)points+=16;
  if(q){
   if(locate(r.ft,terms.join(' '))>=0)points+=13;
   if(r.type==='b'&&terms.some(t=>t.length>=4&&r.ft.includes(t)))points+=54;
   if(r.type==='s')points+=terms.some(t=>t.length>=4&&hit(r.ft,t))?30:12;
   if(r.type==='p'&&terms.some(t=>hit(r.ft,t)))points+=12;
   if(r.type==='w'&&terms.every(t=>inPlace(r,t)))points+=42;
   if(locate(r.fc,terms.join(' '))>=0)points+=3;
   points+=({b:2,s:2,w:3,p:4,k:3,o:1,d:2,t:2,z:0})[r.type];
  }else if(!kind && r.type==='w')points=2;else if(!kind&&r.type==='b')points=1;
  scored.push({r,points});
 }
 scored.sort((a,b)=>b.points-a.points||a.r.seq-b.r.seq);
 found=scored.map(a=>a.r);shown=0;
 status();
 if(canShare){
   const h=searchHash();
   if(location.hash!==h)history.replaceState(null,'',h);
 }
 $('#results').innerHTML=found.length?'':'<div class="empty"><h3>Brak wyników</h3><p>Spróbuj krótszej nazwy, innej pisowni albo zmień zakres wyszukiwania. Polskie znaki są opcjonalne.</p><button class="outline" data-archive="">Wyczyść filtry i zapytanie</button></div>';
 $('#scroll').scrollTop=0;
 showMore();
}
function search(q='',kind='',place=''){
 openModal(kind==='d'?'Archiwum kronik':'Szukaj w kronikach','search');
 $('#term').value=q;$('#findType').value=kind;$('#findPlace').value=place;refresh();
}
$('#term').oninput=refresh;
$('#term').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#results a')?.focus()}};
$('#findType').onchange=()=>{$('#dialogTitle').textContent='Szukaj w kronikach';refresh()};
$('#findPlace').onchange=refresh;
$('#heroSearch').onsubmit=e=>{e.preventDefault();search($('#query').value)};
$$('[data-q]').forEach(b=>b.onclick=()=>{search(b.dataset.q)});
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-fav]');
 if(item)toggleSaved(item);
 const btn=e.target.closest('[data-archive]');
 if(btn)search('',btn.dataset.archive);
});
// Podzielenie się wynikami nie wymaga konta. Zapytanie jest we fragmencie URL.
const share=$('#share');
const canShare=/^https?:$/.test(location.protocol);
share.hidden=!canShare;
function searchHash(){
 const args=new URLSearchParams(), query=$('#term').value.trim(),kind=$('#findType').value,i=$('#findPlace').value;
 if(query)args.set('q',query);
 if(kind)args.set('typ',kind);
 if(i!=='')args.set('wies',places[+i].id);
 return '#szukaj'+(args.size?'?'+args.toString():'');
}
function openLink(){
 if(!isSearch(location.hash))return;
 const args=new URLSearchParams(location.hash.split('?')[1]||'');
 const i=places.findIndex(x=>x.id===args.get('wies')),kind=args.get('typ');
 search((args.get('q')||'').slice(0,160),Object.keys(types).includes(kind)?kind:'',i<0?'':String(i));
}
share.onclick=async()=>{
 const link=location.href.split('#')[0]+searchHash();
 try{await navigator.clipboard.writeText(link);share.textContent='Skopiowano';setTimeout(()=>{share.textContent='Kopiuj link'},2000)}
 catch{window.prompt('Skopiuj odnośnik do wyników',link)}
};
const mobile=matchMedia('(max-width:580px)');
function hint(){ $('#findType').querySelector('[value=d]').textContent=mobile.matches?'Czytelnia':types.d; $('#query').placeholder=innerWidth<360?'Szukaj w kronikach':mobile.matches?'Nazwisko lub temat…':'Nazwisko, miejscowość lub temat…' }
hint();window.addEventListener('resize',hint);
// Wspólne kalendarium
const periods=[['Cała historia',-9999,3000],['Do 1771',-9999,1771],['1772–1918',1772,1918],['1919–1944',1919,1944],['1945–1989',1945,1989],['Od 1990',1990,3000]];
$('#epochs').innerHTML=periods.map(([s],i)=>'<button data-epoch="'+i+'">'+s+'</button>').join('');
let epoch=0,page=0,filtered=[];
function eventRow([,i,when,what,target]){
 return '<a class="event" href="'+url(i,target)+'"><h3>'+esc(when)+'</h3><b>'+nameOf(i)+'</b><p>'+esc(what)+'</p>'+icon('arrow')+'</a>';
}
function nextEvents(){
 const start=page*7;
 $('#events').insertAdjacentHTML('beforeend',filtered.slice(start,start+7).map(eventRow).join(''));
 $('#moreTime').hidden=++page*7>=filtered.length;
 $('#timeCount').textContent='Wyświetlono '+Math.min(filtered.length,page*7)+' z '+filtered.length+' wpisów';
 if(start)$('#events').children[start]?.focus({preventScroll:true});
}
function timeline(){
 page=0;
 const [,min,max]=periods[epoch],v=$('#timePlace').value;
 filtered=dates.filter(([year,i])=>year>=min&&year<=max&&(v===''||i===+v));
 if($('#sort').value==='-1')filtered.reverse();
 $('#events').innerHTML=filtered.length?'':'<p class="empty">Dla tej miejscowości brak wpisów w wybranym okresie. Wybierz inny zakres lat.</p>';
 $$('[data-epoch]').forEach((el,i)=>el.setAttribute('aria-pressed',epoch===i));
 nextEvents();
}
$$('[data-epoch]').forEach((el,i)=>el.onclick=()=>{epoch=i;timeline()});
$('#sort').onchange=$('#timePlace').onchange=timeline;
$('#moreTime').onclick=nextEvents;timeline();
const queue=dates.filter(([year,,,desc])=>year<2025&&desc.length>52&&desc.length<202);
const dateInPoland=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Warsaw'}).format(new Date());
let daily=Math.floor(Date.parse(dateInPoland)/86400000)%queue.length;
function fact(){
 const [,i,when,desc,dest]=queue[daily];
 $('#fact').innerHTML='<b>'+places[i].name+' · '+esc(when)+'</b><p>'+esc(desc)+'</p><a class="textlink" href="'+url(i,dest)+'">Zobacz w kronice '+icon('ext')+'</a>';
}
// Gdy w kalendariach jest wydarzenie z dzisiejszą datą dzienną, pokazujemy je zamiast ciekawostki
const monthNames=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const monthNumerals=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const [thisMonth,thisDay]=dateInPoland.split('-').slice(1).map(Number);
const anniversaries=dates.filter(([year,,when])=>{
 const part=when.match(/^(\d{1,2})\s+(\S+)\s+\d{4}$/);
 return part&&year<2025&&+part[1]===thisDay&&(monthNames.indexOf(part[2])+1||monthNumerals.indexOf(part[2])+1)===thisMonth;
});
const dayTitle=$('#dzis h2');
if(anniversaries.length){
 const todays=anniversaries[Number(dateInPoland.slice(0,4))%anniversaries.length];
 queue.unshift(todays);daily=0;dayTitle.textContent='Tego dnia';
}
$('#shuffle').onclick=()=>{dayTitle.textContent='Ciekawostka dnia';let start=queue[daily][1],max=queue.length;do{daily=(daily+1)%queue.length}while(queue[daily][1]===start && --max);fact()};
fact();

// Mapa z dwóch historycznych arkuszy
const frame=$('#mapframe'),surface=$('#surface'),choose=$('#mapSelect');
let current=0,lang='name',scale=1,tx=0,ty=0;
$('#pins').innerHTML=places.map((v,i)=>'<button data-id="'+v.id+'" data-index="'+i+'" class="pin" style="left:'+(100*v.x/1260)+'%;top:'+(100*v.y/859)+'%"><span>'+v.name+'</span></button>').join('');
const pinNodes=$$('.pin');
function applyMap(){
 tx=Math.min(0,Math.max(frame.clientWidth*(1-scale),tx));
 ty=Math.min(0,Math.max(frame.clientHeight*(1-scale),ty));
 surface.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
 surface.style.setProperty('--scale',1/scale);
 frame.classList.toggle('magnified',scale>1);
 $('[data-zoom="in"]').disabled=scale>=5;
 $('[data-zoom="out"]').disabled=scale<=1;
 if(scale>1&&$('#paper').getAttribute('src').endsWith('-male.webp'))$('#paper').src=$('#paper').getAttribute('src').replace('-male','');
}
function zoom(value,x=frame.clientWidth/2,y=frame.clientHeight/2){
 const n=Math.max(1,Math.min(value,5));
 tx=x-(x-tx)*n/scale;ty=y-(y-ty)*n/scale;scale=n;applyMap();
}
function centerPlace(){
 const p=places[current];
 tx=frame.clientWidth*(.5-scale*p.x/1260);
 ty=frame.clientHeight*(.5-scale*p.y/859);applyMap();
}
const paper=$('#paper');
// Pięć arkuszy: okolice Czarnego, osobny Gwieździn, dalsze sąsiedztwo, okolice Debrzna i okolice Człuchowa.
const lastOld=places.findIndex(p=>p.id==='gwiezdzin');
const poludnie=["barkowo", "chrzastowo", "uniechow", "strzeczona", "ledyczek", "cierznie", "prusinowo", "rozwory", "skowarnki", "debrzno"];
const wschod=["biskupnica", "krepsk", "stolczno", "slupia", "wierzchowo", "debnica", "stare-gronowo", "mosiny", "mysligoszcz", "bukowo", "rychnowy", "niezywiec", "jeczniki", "gledowo", "kielpin", "brzezno", "koldowo", "nowe-gronowo", "sieroczyn", "czluchow", "plonica"];
const sheetOf=i=>i<lastOld?'main':i===lastOld?'extra':poludnie.includes(places[i].id)?'debrzno':wschod.includes(places[i].id)?'czluchow':'dalej';
const sheets={
 main:{small:'assets/arkusze-male.webp',large:'assets/arkusze.webp',title:'Arkusze z lat 1934–1935',alt:paper.alt},
 extra:{small:'assets/gwiezdzin-2269.webp',large:'assets/gwiezdzin-2269.webp',title:'Förstenau · 1935',alt:'Gwieździn na zachód od przesmyku między dwoma jeziorami, 1935'},
 dalej:{small:'assets/sasiedzi-male.webp',large:'assets/sasiedzi.webp',title:'Arkusze z lat 1928–1944',alt:'Mapa okolic od jeziora Wielimie po Człuchów, złożona z przedwojennych arkuszy'},
 debrzno:{small:'assets/mapa-debrzno-male.webp',large:'assets/mapa-debrzno.webp',title:'Arkusze z lat 1933–1938',alt:'Mapa okolic Debrzna i Lędyczka, złożona z przedwojennych arkuszy'},
 czluchow:{small:'assets/mapa-czluchow-male.webp',large:'assets/mapa-czluchow.webp',title:'Arkusze z lat 1935–1938',alt:'Mapa okolic na południe od Człuchowa, złożona z przedwojennych arkuszy. Na wschód od granicy mapa jest pusta'}
};
const lastOn={main:0,extra:lastOld,dalej:places.findIndex((p,i)=>sheetOf(i)==="dalej"),debrzno:places.findIndex(p=>p.id===poludnie[0]),czluchow:places.findIndex(p=>p.id===wschod[0])};
let sheet='main';
function selectSheet(i){
 const next=sheetOf(i);
 lastOn[next]=i;
 if(next!==sheet){
  sheet=next;tx=0;ty=0;scale=1;
  paper.src=sheets[sheet].small;paper.alt=sheets[sheet].alt;
  $('#sheetLarge').href=sheets[sheet].large;
  $('#sheetTitle').textContent=sheets[sheet].title;
  applyMap();
 }
 pinNodes.forEach((b,k)=>b.hidden=sheetOf(k)!==sheet);
 $$('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===sheet)));
}
$$('[data-sheet]').forEach(b=>b.onclick=()=>pick(lastOn[b.dataset.sheet],true));
function pick(i,center=false){
 selectSheet(i);
 current=i;choose.value=String(i);
 pinNodes.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 const p=places[i];
 $('#place').innerHTML='<img src="assets/'+p.id+(p.id==='czarne'?'.png':'.webp')+'" alt=""><h3>'+esc(p[lang])+'</h3><em>'+esc(lang==='name'?p.de:p.name)+'</em><p>'+esc(p.intro)+'</p><a class="solid" href="'+url(i)+'">Otwórz kronikę '+icon('arrow')+'</a><a class="textlink" href="'+url(i,'',true)+'">'+icon('book')+' Czytaj opowieść</a>';
 if(center)centerPlace();
}
function setLang(key){
 lang=key;
 pinNodes.forEach((b,j)=>{b.firstChild.textContent=places[j][lang];b.setAttribute('aria-label',places[j].name+' · '+places[j].de)});
 choose.innerHTML=places.map((p,i)=>'<option value="'+i+'">'+esc(p[lang])+'</option>').join('');
 $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 pick(current);
}
choose.onchange=()=>pick(+choose.value,true);
$$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
setLang('name');
function changeZoom(sign){
 if(sign===0){zoom(1);return}
 const p=places[current];
 if(sign>0 && scale===1){
  scale=1.6;centerPlace();
 }else{
  const x=tx+p.x/1260*frame.clientWidth*scale, y=ty+p.y/859*frame.clientHeight*scale;
  const visible=x>0&&x<frame.clientWidth&&y>0&&y<frame.clientHeight;
  zoom(scale*(sign===1?1.6:1/1.6),visible?x:undefined,visible?y:undefined);
 }
}
$$('[data-zoom]').forEach(b=>b.onclick=()=>changeZoom({in:1,out:-1,reset:0}[b.dataset.zoom]));
let down,afterDrag=0;
frame.addEventListener('pointerdown',e=>{
 if(scale<=1||!e.isPrimary||e.button!==0)return;
 down={id:e.pointerId,x:e.clientX,y:e.clientY,a:tx,b:ty,drag:false};
});
frame.addEventListener('pointermove',e=>{
 if(!down||e.pointerId!==down.id||!e.buttons)return;
 const x=e.clientX-down.x,y=e.clientY-down.y;
 if(!down.drag&&Math.hypot(x,y)<5)return;
 if(!down.drag){frame.setPointerCapture(e.pointerId);frame.classList.add('dragging');down.drag=true}
 tx=down.a+x;ty=down.b+y;applyMap();
});
function endDrag(e){
 if(!down||e.pointerId!==down.id)return;
 if(down.drag)afterDrag=performance.now()+120;
 frame.classList.remove('dragging');down=null;
}
['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(ev=>frame.addEventListener(ev,endDrag));
pinNodes.forEach((btn,i)=>{
 btn.onclick=()=>{if(performance.now()>afterDrag)pick(i)};
 btn.onfocus=()=>{if(scale>1&&btn.matches(':focus-visible')){
   const r=btn.getBoundingClientRect(),b=frame.getBoundingClientRect();
   if(r.left<b.left||r.right>b.right||r.top<b.top||r.bottom>b.bottom){frame.scrollLeft=0;frame.scrollTop=0;pick(i,true)}
 }};
});
frame.ondblclick=e=>{
 if(e.target.closest('button'))return;
 const b=frame.getBoundingClientRect();zoom(scale>=5?1:scale*1.65,e.clientX-b.left,e.clientY-b.top)
};
frame.onkeydown=e=>{
 if(e.key==='+'||e.key==='=')changeZoom(1);
 else if(e.key==='-')changeZoom(-1);
 else if(e.key==='0')changeZoom(0);
 else if(e.key.startsWith('Arrow')&&scale>1){
   tx+=({ArrowLeft:55,ArrowRight:-55})[e.key]||0;
   ty+=({ArrowUp:55,ArrowDown:-55})[e.key]||0;applyMap()
 }else return;
 e.preventDefault();
};
window.addEventListener('resize',()=>{if(!$('#mapa').hidden)centerPlace()});
function displayView(which,scroll=true){
 const map=which==='map';
 $('#mapa').hidden=!map;$('#villages').hidden=map;
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===which));
 if(map)applyMap();
 if(scroll)$('#kroniki').scrollIntoView({block:'start'});
}
function hashChanged(e){
 const h=location.hash;
 if(!isSearch(h)){
  // Wstecz przy otwartej wyszukiwarce zamyka ją i zostawia adres, do którego wrócono.
  if(modal.open&&mode==='search')modal.close();
  if(h===''&&!$('#mapa').hidden)displayView('cards',false);
 }else if(e?.oldURL){const old=new URL(e.oldURL).hash;if(!isSearch(old))before=old}
 if(h==='#mapa'||h==='#kroniki')displayView(h==='#mapa'?'map':'cards');
}
function route(which){
 const hash=which==='map'?'#mapa':'#kroniki';
 if(location.hash!==hash)history.pushState(null,'',hash);
 displayView(which);
}
$$('[data-view]').forEach(b=>b.onclick=()=>route(b.dataset.view));
$$('a[href="#mapa"],a[href="#kroniki"]').forEach(a=>a.onclick=e=>{
 e.preventDefault();route(a.hash==='#mapa'?'map':'cards');
 if(a.matches('.skip'))$('#villages a')?.focus({preventScroll:true});
});
window.addEventListener('hashchange',hashChanged);hashChanged();
window.addEventListener('hashchange',openLink);openLink();
window.addEventListener('load',()=>{if(location.hash==='#mapa')hashChanged()});
const date=updated.split('-').reverse().join('.');
function info(heading,inside){
 openModal(heading,'info');
 $('#results').innerHTML='<div class="explain">'+inside+'</div>';
}
const countType=k=>rows.filter(r=>r[1]===k).length;
$$('[data-about]').forEach(b=>b.onclick=()=>info('O projekcie',
 '<p><b>Ziemia Czarne</b> to wspólny przewodnik po siedemdziesięciu sześciu kronikach Adama Birosza. Łączy historie miasta, wsi i osad gminy Czarne w powiecie człuchowskim z dziejami sześćdziesięciu czterech wsi z gmin Człuchów, Rzeczenica, Biały Bór, Szczecinek, Debrzno, Okonek, Przechlewo, Koczała, Konarzyny, miasto Człuchów, miasto Debrzno, miasto Biały Bór i Lipnica. To niezależny projekt lokalny opracowany z pomocą AI. Na stronie głównej działa anonimowy licznik odwiedzin GoatCounter. Na stronie opowieści miejskiej przeglądarka zapamiętuje ostatni rozdział i rozmiar liter.</p>'+
 '<p>W <a href="https://czarne.pl/solectwa.html">wykazie gminy</a> jest dziesięć sołectw. Wyczechy i Łoża tworzą jedno sołectwo, a każda z tych miejscowości ma własną kronikę. Miasto Czarne leży na mapie pod nazwą Hammerstein. Historię miasta znajdziesz w <a href="miasto/index.html">osobnej kronice</a>.</p>'+
 '<h3>Jak szukać?</h3><p>Wpisz nazwisko, dawną nazwę lub rok. Możesz pominąć polskie znaki i użyć pisowni „Baerenhuette”. Skrót Ctrl + K lub ⌘ + K otwiera wyszukiwarkę. Wybierz rodzaj wyniku i miejscowość, żeby zawęzić poszukiwania. Na stronie internetowej przyciskiem „Kopiuj link” udostępnisz cały wynik wraz z filtrami. Zakładki pozostają w tej przeglądarce.</p>'+
 '<p>Indeks z '+date+' obejmuje '+dates.length+' dat w kalendarium, '+countType('p')+' wpisów w indeksach osób, '+countType('d')+' materiałów w czytelniach oraz '+countType('z')+' pozycji bibliograficznych. Źródła i nazwiska mogą się powtarzać. Wyszukiwarka obejmuje treść rozdziałów, opisy skanów i bibliografię. Nie odczytuje liter z obrazów.</p>'+
 '<h3>Skąd pochodzą informacje?</h3><p>Wyniki prowadzą do odpowiednich części kronik, gdzie znajdziesz numerowane przypisy. Przy poszukiwaniach genealogicznych sprawdź nazwę powiatu i datę dokumentu. Zbieżność nazwisk sama w sobie nie dowodzi pokrewieństwa.</p>'+
 '<p><a href="nazwiska.html">Skorowidz nazwisk</a> zbiera osoby z dokumentów sprzed 1950 roku. <a href="porownania.html">Porównania</a> zestawiają nadania, szkoły, ceny majątków, liczbę mieszkańców i dzieje kolei. <a href="przodkowie.html">Gdzie szukać przodków</a> to przewodnik po urzędach, parafiach i zachowanych księgach. Osobna strona opisuje <a href="bitwa.html">bitwę pod Czarnem z 1627 roku</a>. Każda pozycja prowadzi do rozdziału z przypisami.</p>'+
 '<p>Oś czasu łączy kalendaria miejscowości. Daty mogą oznaczać wydanie źródła lub datę znaną z późniejszego przekazu. „Ciekawostka dnia” pochodzi z tych kalendariów i zmienia się o północy czasu polskiego. „Ostatnie odkrycia” to wybór redakcyjny z bieżącego wydania.</p>'+
 '<h3>Kontakt</h3><p>Masz zdjęcie, wspomnienie albo poprawkę? Napisz: <a href="mailto:tzc41w@gmail.com">tzc41w@gmail.com</a>.</p>'+
 '<div><button class="outline" data-archive="z">Przeglądaj bibliografię</button></div>'));

const credits=[[1, "Dawid Ożan", "https://commons.wikimedia.org/wiki/File:Church_in_Bi%C5%84cze_(view_from_north_-_west).jpg", ""], [4, "MOs810", "https://commons.wikimedia.org/wiki/File:MOs810,_WG_2015_54_Okonecczyzna_(Krzemieniewo,_gm._Czarne)_(Christ_the_King_church_in_Krzemieniewo)_(7).JPG", "4.0"], [8, "MOs810", "https://commons.wikimedia.org/wiki/File:MOs810,_WG_2015_54_Okonecczyzna_(Sierpowo,_pomorskie)_(Saints_Jude_Thaddeus_church_in_Sierpowo)_(2).JPG", "4.0"], [6, "Andrzej Remus", "https://commons.wikimedia.org/wiki/File:Ko%C5%9Bci%C3%B3%C5%82_w_Nadziejewie.JPG", "3.0/pl"], [7, "Andrzej Remus", "https://commons.wikimedia.org/wiki/File:Ko%C5%9Bci%C3%B3%C5%82_w_Raciniewie.JPG", "3.0/pl"], [10, "JakubEdit", "https://commons.wikimedia.org/wiki/File:Obrazzwyczechff.jpg", "4.0"]];
const mapSource='http://maps.mapywig.org/m/German_maps/series/025K_TK25/';
$$('[data-cover]').forEach(b=>b.onclick=()=>info('Ilustracje i licencje',
 '<img src="assets/panorama.webp" alt="Panorama, ilustracja AI"><p>Panorama to współczesna ilustracja AI inspirowana krajobrazem Pomorza. Postać, kościół, rzeka i układ zabudowy są wyobrażone. Ilustracja nie odtwarza konkretnego widoku Czarnego. Okładki Olszanowa i Gwieździna to współczesne ilustracje AI inspirowane miejscowymi kościołami.</p>'+
 '<h3>Zdjęcia kościołów</h3><p>Fotografie na stronie <a href="co-zobaczyc.html">Co zobaczyć na miejscu</a> pochodzą z Wikimedia Commons. Autorów, licencje i odnośniki do plików podajemy pod każdym zdjęciem. Fotografie zmniejszono, a część przycięto. Obrazy na kafelkach strony głównej pochodzą ze stron, do których prowadzą, i tam są podpisane. Kościół w Krzemieniewie sfotografował MOs810, CC BY-SA 4.0.</p><h3>Okładki miejscowości</h3><p>Miniatury pochodzą z dwunastu kronik Adama Birosza. Ich autor wykorzystał AI. Okładka Czarnego jest interpretacją malarską, z wyobrażoną zabudową. W miniaturach dopasowano kadry. Przy części okładek za wzór posłużyły fotografie albo widokówka. Źródła i licencje przedstawiamy za opisami kronik.</p><ul>'+
 credits.map(([i,by,link,lic])=>'<li>'+nameOf(i)+' · '+by+' · <a href="'+esc(link)+'">materiał źródłowy</a> · '+(lic?'<a href="https://creativecommons.org/licenses/by-sa/'+lic+'/">CC BY-SA '+lic.replace('/pl',' PL')+'</a> (także ilustracja)':'fotografia w domenie publicznej')+'</li>').join('')+
 '</ul><!--ok:start--><h3>Okładki dalszego sąsiedztwa</h3><p>Zdjęcia z Wikimedia Commons, przycięte: <a href="https://commons.wikimedia.org/wiki/File:Holy_Cross_church_in_Biskupnica,_Poland.jpg">Biskupnica</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Holy_Trinity_church_in_Barkowo,_Poland.jpg">Barkowo</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Zajazd_Fenix_w_Rzeczenicy_-_panoramio.jpg">Rzeczenica</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Drzonowo_2.jpg">Drzonowo</a> (Torrosbak, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Rzeka_Gwda_w_miejscowosci_Gwda_Wielka_-_panoramio.jpg">Gwda Wielka</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:MOs810,_WG_2015_54_Okonecczyzna_(Gwda_River_in_Gwda_Mala)_(98).JPG">Gwda Mała</a> (MOs810, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Uniechow_church.jpg">Uniechów</a> (Przemysław Jahr, domena publiczna), <a href="https://commons.wikimedia.org/wiki/File:Nad_Gwd%C4%85_w_L%C4%99dyczku_-_panoramio.jpg">Lędyczek</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:MOs810,_WG_2015_54_Okonecczyzna_(Saints_Peter_and_Paul_church_in_Cierznie)_(11).JPG">Cierznie</a> (MOs810, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Pieni%C4%99%C5%BCnica_ko%C5%9Bci%C3%B3%C5%82_%C5%9Bw._Marcina_Biskupa.jpg">Pieniężnica</a> (Maciej Orłowski, <a href="https://creativecommons.org/licenses/by-sa/3.0/pl/">CC BY-SA 3.0 PL</a>), <a href="https://commons.wikimedia.org/wiki/File:Bre%C5%84sk2.jpg">Breńsk</a> (Majonez truskawkowy, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Ko%C5%9Bci%C3%B3%C5%82_%C5%9Aw._Wawrzy%C5%84ca_M%C4%99czennika_-_panoramio.jpg">Brzezie</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Saint_James_church_in_Kr%C4%99psk,_Poland.jpg">Krępsk</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Polnica,_ko%C5%9Bci%C3%B3%C5%82_parafialny_pw._%C5%9Awi%C4%99tej_Tr%C3%B3jcy_1427.jpg">Polnica</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Wierzchowo.jpg">Wierzchowo</a> (GCZ94CA, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Wie%C5%9B_My%C5%9Bligoszcz_-_panoramio.jpg">Myśligoszcz</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Przechlewo_-_Saint_Anne_church.jpg">Przechlewo</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:BukowoCz%C5%82uchowskieTrainStop.jpg">Bukowo</a> (Jaqbpl, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Church_january_2021_(1).jpg">Rychnowy</a> (PiotrPiotrPl, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:BrzeznoCzluchowskieTrainStop.jpg">Brzeźno</a> (Jaqbpl, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Most_kolejowy_w_S%C4%85p%C3%B3lnie.jpg">Sąpolno</a> (YazJazz, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Czarnoszyce_1429.jpg">Czarnoszyce</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Starzno,_ko%C5%9Bci%C3%B3%C5%82_fil._p.w._%C5%9Bw._Miko%C5%82aja_Biskupa,_po%C5%82._XVII,_XVIII.jpg">Starzno</a> (Agata.Jung, <a href="https://creativecommons.org/licenses/by-sa/3.0/pl/">CC BY-SA 3.0 PL</a>), <a href="https://commons.wikimedia.org/wiki/File:%C5%81%C4%99kinia_-_jezioro_%C5%81%C4%99ki%C5%84skie.JPG">Łękinia</a> (Adam-dalekie-pole, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:BukowoCz%C5%82uchowskieTrainStop.jpg">Nowe Gronowo</a> (Jaqbpl, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Na_ulicy_Parkowej_w_Konarzynach_-_panoramio.jpg">Konarzyny</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Szczytno_Wielkie_2022_aerial.jpg">Szczytno</a> (Emptywords, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Skowarnki_Jezioro.jpg">Skowarnki</a> (Saszka89, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Jezioro_Szczytno_-_panoramio.jpg">Pakotulsko</a> (nocnalunatyczka, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Kapliczka_Nowa_Wies_Czluchowska.JPG">Nowa Wieś</a> (S. Czachorowski, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Pietrzykowo,_ko%C5%9Bci%C3%B3%C5%82_1426.jpg">Pietrzykowo</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Zamek_w_Cz%C5%82uchowie_-_widok_od_strony_jeziora.jpg">Człuchów</a> (YazJazz, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Debrzno,_mury_miejskie_2025_08_24_018.jpg">Debrzno</a> (Pko, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Bia%C5%82y_B%C3%B3r,_cerkiew_2025_08_31_005.jpg">Biały Bór</a> (Pko, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Borowy_M%C5%82yn,_ko%C5%9Bci%C3%B3%C5%82_1374.jpg">Borowy Młyn</a> (Gdaniec, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Jezioro_Glina_-_panoramio.jpg">Dąbrowa Człuchowska</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Ma%C5%82y_zbiornik_wodny_w_pobli%C5%BCu_wsi_Brze%C5%BAno_Szlacheckie_-_panoramio.jpg">Łąkie</a> (geo573, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Rozlewisko_Brdy_-_panoramio.jpg">Rudniki</a> (nocnalunatyczka, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>), <a href="https://commons.wikimedia.org/wiki/File:Brze%C5%BAno_Szlacheckie_-_Aleja_Lipowa.jpg">Brzeźno Szlacheckie</a> (YazJazz, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>). Na okładkach pozostałych miejscowości są wycinki map 1∶25 000 z lat 1935–1938: Gockowo, Chrząstowo, Grodzisko, Strzeczona, Międzybórz, Prusinowo, Rozwory, Stołczno, Słupia, Dębnica, Stare Gronowo, Mosiny, Nieżywięć, Jęczniki, Ględowo, Kiełpin, Koczała, Kołdowo, Pawłówko, Sieroczyn, Bielsko, Żychce, Płonica.</p><!--ok:end--><h3>Mapa</h3><p>Archiwum Map WIG, seria Meßtischblatt 1∶25 000. Po lewej <a href="'+mapSource+'2367_Hammerstein_1935_300dpi_AMPG.jpg">2367 Hammerstein</a>, AMPG, z poprawkami z 1935 roku. Po prawej <a href="'+mapSource+'2368_(976)_Ruthenberg_1934_IfL.jpg">2368 Ruthenberg</a>, wydanie 1934 z uzupełnieniami z 1935 r., Leibniz-Institut für Länderkunde w Lipsku. Zestawiono i dopasowano wycinki dwóch skanów. Kolor papieru i czytelność obu arkuszy różnią się. Dla Gwieździna osobno pokazano fragment arkusza Förstenau 2269 z 1935 r. ze zbiorów w Berkeley (MapyWIG).<!--mp:start--> Arkusz „Dalsze sąsiedztwo” to złożone wycinki kilkunastu map 1∶25 000 z lat 1928–1944, od Neustettin po Preußisch Friedland i Rummelsburg, z tego samego archiwum. Tak samo powstały arkusze „Okolice Debrzna” i „Okolice Człuchowa”. Skany różnią się kolorem, dlatego odcienie wyrównano.<!--mp:end--> Współczesne etykiety są orientacyjne.</p>'+
 '<h3>Dokumenty</h3><p>Fragmenty w dziale odkryć prowadzą do reprodukcji w kronikach. Obok wycinków prasowych są wśród nich strona z wydania przywilejów Paula Panskego z 1921 roku, mapa okolic Sokola i popielnica z leksykonu Maxa Eberta. Oryginały są opisane przy skanach.</p>'));
}
if(window.KRONIKI)start();else noIndex();
})();
