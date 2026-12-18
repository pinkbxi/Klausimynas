/* ===================== KLAUSYMAS ===================== */
const LOPT = Object.assign({mode:'exam',kind:'all',topics:TOPICS.map((_,i)=>i),count:20,start:'begin',typeStyle:false}, Store.get('listen_opts',{}));
LOPT.topics=(LOPT.topics||[]).filter(i=>i>=0&&i<TOPICS.length);
const LSTAT = Store.get('listen_stats',{});
const saveL=()=>{Store.set('listen_opts',LOPT);Store.set('listen_stats',LSTAT);};

const PL={player:null,ready:null,cover:true,pendingRandom:false,timer:null,state:-1,cur:null,seeking:false};
PL.local=false;
/* Savi garso failai: laikomi tik šios naršyklės IndexedDB, niekur neįkeliami. */
const Loc={
  has:new Set(),
  open(){ return this.dbp||(this.dbp=new Promise(res=>{ try{ const r=indexedDB.open('modus_audio',1); r.onupgradeneeded=()=>r.result.createObjectStore('a'); r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); }catch(e){ res(null); } })); },
  async tx(mode,fn){ const db=await this.open(); if(!db) return null; return new Promise(res=>{ try{ const t=db.transaction('a',mode); const rq=fn(t.objectStore('a')); t.oncomplete=()=>res(rq&&rq.result!==undefined?rq.result:true); t.onerror=t.onabort=()=>res(null); }catch(e){ res(null); } }); },
  async init(){ const k=await this.tx('readonly',s=>s.getAllKeys()); if(Array.isArray(k)) k.forEach(x=>this.has.add(x)); },
  async get(id){ if(!this.has.has(id)) return null; const b=await this.tx('readonly',s=>s.get(id)); return (b&&b!==true)?b:null; },
  async put(id,blob){ const r=await this.tx('readwrite',s=>s.put(blob,id)); if(r){ this.has.add(id); return true; } return false; },
  async del(id){ await this.tx('readwrite',s=>s.delete(id)); this.has.delete(id); }
};
Loc.init();
const LP={
  a:null, url:null,
  el(){ if(!this.a){ const a=new Audio(); a.preload='auto';
    a.addEventListener('play',()=>{ if(PL.local) onPState({data:1}); }); a.addEventListener('pause',()=>{ if(PL.local) onPState({data:2}); }); a.addEventListener('ended',()=>{ if(PL.local) onPState({data:0}); });
    a.addEventListener('error',()=>{ if(PL.local&&a.src) perr('Nepavyko paleisti šio failo. Pabandykite .mp3, .wav arba .m4a.'); });
    this.a=a; } return this.a; },
  playVideo(){ this.el().play().catch(()=>{}); }, pauseVideo(){ if(this.a) this.a.pause(); },
  seekTo(t){ this.el().currentTime=Math.max(0,t); }, getCurrentTime(){ return this.a?this.a.currentTime:0; },
  getDuration(){ const d=this.a?this.a.duration:0; return isFinite(d)?d:0; },
  load(blob,random){ const a=this.el(); a.pause(); if(this.url) URL.revokeObjectURL(this.url); this.url=URL.createObjectURL(blob);
    a.onloadedmetadata=()=>{ a.onloadedmetadata=null; const d=this.getDuration(); if(random&&d>90) a.currentTime=d*(0.08+Math.random()*0.6); };
    a.src=this.url; a.load(); a.play().catch(()=>{}); }
};
const AP=()=>PL.local?LP:PL.player;
const ICON_PLAY='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5h4v13H3zM9 1.5h4v13H9z"/></svg>';
function loadApi(){
  return new Promise((res,rej)=>{
    if(window.YT&&window.YT.Player) return res();
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{ if(prev) try{prev();}catch(e){} res(); };
    const s=document.createElement('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>rej(new Error('api'));
    document.head.appendChild(s);
    setTimeout(()=>rej(new Error('timeout')),12000);
  });
}
function perr(msg){const e=$('#perr'); if(msg){e.textContent=msg;e.hidden=false;}else e.hidden=true;}

/* ---------- įrašo keitimas (neveikiantiems arba su reklama) ---------- */
function ytParse(v){
  v=(v||'').trim(); if(!v) return null;
  let id=null, start=0, m;
  if(/^[\w-]{11}$/.test(v)) id=v;
  else if((m=v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/))) id=m[1];
  if(!id) return null;
  if((m=v.match(/[?&#](?:t|start)=(\d+)/))) start=+m[1];
  return {id,s:start};
}
const vidOf=w=>{ const o=Store.get('yt',{})[w.id]; return o?o.id:w.id; };
const startOf=w=>{ const o=Store.get('yt',{})[w.id]; return o?o.s||0:0; };
const markBad=(w,code)=>{ const b=Store.get('ytbad',{}); b[w.id]=code; Store.set('ytbad',b); };
function openFix(w,msg){
  if(!w) return; const B=$('#fixbox'), inTest=!!(LS_.phase==='ask'&&Views.klausymas===curView&&LS_.queue&&LS_.queue[LS_.i]&&LS_.queue[LS_.i].w===w);
  const hasOv=!!Store.get('yt',{})[w.id];
  B.hidden=false;
  B.innerHTML=(msg?'<div class="perr" style="margin-bottom:6px">'+esc(msg)+'</div>':'')+
    '<div class="muted" style="font-size:13px;margin-bottom:6px">Geriausias sprendimas: pasirinkite savo turimą šio kūrinio garso failą (.mp3, .wav, .m4a). Jis lieka tik šioje naršyklėje ir niekur neįkeliamas. Arba įklijuokite kitą „YouTube“ nuorodą (reklamų pašalinti negaliu, padeda „YouTube Premium“):</div>'+
    '<div class="row" style="margin-bottom:8px"><label class="btn sm" style="cursor:pointer">Pasirinkti savo garso failą<input type="file" id="fixfile" accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg" hidden></label>'+(Loc.has.has(w.id)?'<button class="btn alt sm" id="fixdelfile" type="button">Pašalinti mano failą</button>':'')+'</div>'+
    '<div class="row"><input type="text" id="fixin" placeholder="https://www.youtube.com/watch?v=..." autocomplete="off" style="flex:1 1 240px;min-width:0"><button class="btn sm" id="fixgo" type="button">Išbandyti</button>'+
    (hasOv?'<button class="btn alt sm" id="fixreset" type="button">Grąžinti originalą</button>':'')+
    (inTest?'<button class="btn alt sm" id="fixskip" type="button">Praleisti šį kūrinį</button>':'')+
    '<button class="btn alt sm" id="fixclose" type="button">Uždaryti</button></div><div id="fixmsg" class="perr" style="margin-top:6px" hidden></div>';
  $('#fixgo').onclick=()=>{ const p=ytParse($('#fixin').value); const m=$('#fixmsg'); if(!p){ m.textContent='Nepavyko atpažinti nuorodos.'; m.hidden=false; return; }
    const o=Store.get('yt',{}); o[w.id]=p; Store.set('yt',o); const b=Store.get('ytbad',{}); delete b[w.id]; Store.set('ytbad',b); B.hidden=true; playWork(w,{cover:PL.cover,random:false}); if(!inTest) nowPlaying(w); };
  $('#fixfile').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const m=$('#fixmsg');
    if(f.size>150*1024*1024){ m.textContent='Failas per didelis (daugiau nei 150 MB).'; m.hidden=false; return; }
    const ok=await Loc.put(w.id,f); if(!ok){ m.textContent='Naršyklė neleido išsaugoti failo (gali būti privatus langas).'; m.hidden=false; return; }
    B.hidden=true; playWork(w,{cover:PL.cover,random:false}); if(!inTest) nowPlaying(w); };
  if(Loc.has.has(w.id)) $('#fixdelfile').onclick=async()=>{ await Loc.del(w.id); B.hidden=true; playWork(w,{cover:PL.cover}); if(!inTest) nowPlaying(w); };
  if(hasOv) $('#fixreset').onclick=()=>{ const o=Store.get('yt',{}); delete o[w.id]; Store.set('yt',o); B.hidden=true; playWork(w,{cover:PL.cover}); };
  if(inTest) $('#fixskip').onclick=()=>{ B.hidden=true; Listen.skipBroken(); };
  $('#fixclose').onclick=()=>{ B.hidden=true; };
  setTimeout(()=>{ try{$('#fixin').focus();}catch(e){} },30);
}
function ensurePlayer(){
  if(PL.ready) return PL.ready;
  PL.ready=loadApi().then(()=>new Promise(res=>{
    const vars={controls:0,disablekb:1,fs:0,modestbranding:1,rel:0,playsinline:1,iv_load_policy:3};
    if(location.protocol.startsWith('http')) vars.origin=location.origin;
    PL.player=new YT.Player('yt',{width:'100%',height:'100%',playerVars:vars,events:{
      onReady:()=>{startPoll();res();},
      onStateChange:e=>{ if(!PL.local) onPState(e); },
      onError:e=>{
        const m={2:'Neteisingas vaizdo identifikatorius.',5:'Grotuvo klaida.',100:'Vaizdo įrašas nerastas arba pašalintas.',101:'Autorius neleidžia įterpti šio įrašo.',150:'Autorius neleidžia įterpti šio įrašo.',153:'„YouTube“ nepriėmė puslapio šaltinio (klaida 153). Paleiskite per vietinį serverį arba GitHub Pages.'};
        perr('');
        if(PL.cur){ markBad(PL.cur,e.data); openFix(PL.cur,(m[e.data]||('Klaida '+e.data))); }
        else perr(m[e.data]||('Klaida '+e.data));
      }}});
  })).catch(err=>{ PL.ready=null; perr('Nepavyko pasiekti „YouTube“ grotuvo. Patikrinkite interneto ryšį, blokatorių ir perkraukite puslapį.'); throw err; });
  return PL.ready;
}
function onPState(e){
  PL.state=e.data; const playing=e.data===1;
  ['#stage','#playerCard'].forEach(s=>$(s).classList.toggle('playing',playing));
  $('#bPlay').innerHTML=(playing?ICON_PAUSE+'Pauzė':ICON_PLAY+'Groti');
  if(playing) perr('');
  if(playing&&PL.pendingRandom&&!PL.local){ const d=PL.player.getDuration(); if(d>90){ PL.pendingRandom=false; PL.player.seekTo(d*(0.08+Math.random()*0.6),true); } }
}
function startPoll(){
  clearInterval(PL.timer);
  PL.timer=setInterval(()=>{
    const P=AP(); if(!P||!P.getCurrentTime) return;
    const t=P.getCurrentTime(), d=P.getDuration();
    if(!PL.seeking) $('#seek').value=d?Math.round(t/d*1000):0;
    $('#time').textContent=fmt(t)+' / '+fmt(d);
  },300);
}
function setCover(on){PL.cover=on;$('#cover').hidden=!on;$('#stage').classList.toggle('hid',!!on);}
function showPlayer(v){$('#playerCard').hidden=!v;}
async function playWork(w,o){
  o=o||{}; PL.cur=w; perr(''); $('#fixbox').hidden=true; showPlayer(true); $('#nowp').hidden=true; $('#bPlay').innerHTML=ICON_PLAY+'Groti';
  const blob=await Loc.get(w.id); if(PL.cur!==w) return;
  if(blob){
    try{ if(PL.player&&PL.player.pauseVideo) PL.player.pauseVideo(); }catch(e){}
    PL.local=true; PL.pendingRandom=false; setCover(true); $('#cover p').textContent=o.cover?'Pavadinimas paslėptas':'Groja jūsų garso failas';
    LP.load(blob,!!o.random); return;
  }
  LP.pauseVideo(); PL.local=false; setCover(!!o.cover); $('#cover p').textContent='Pavadinimas paslėptas';
  try{ await ensurePlayer(); if(PL.cur!==w) return; PL.pendingRandom=!!o.random&&!w.fs&&!startOf(w); PL.player.loadVideoById({videoId:vidOf(w),startSeconds:startOf(w)}); }catch(e){}
}
function stopPlayer(){ try{ if(PL.player&&PL.player.pauseVideo) PL.player.pauseVideo(); }catch(e){} LP.pauseVideo(); }
function nowPlaying(w){ const n=$('#nowp'); n.hidden=false; n.innerHTML='Groja: <strong>'+esc(w.c)+' – '+esc(w.ti)+'</strong> · '+(Loc.has.has(w.id)?'jūsų failas':'<a href="'+ytUrl(vidOf(w))+'" target="_blank" rel="noopener">Atidaryti „YouTube“</a>'); }
(function bindPlayer(){
  $('#fixtoggle').addEventListener('click',()=>{ if(PL.cur) openFix(PL.cur,''); });
  $('#bPlay').innerHTML=ICON_PLAY+'Groti';
  $('#bPlay').addEventListener('click',()=>{ const P=AP(); if(P) PL.state===1?P.pauseVideo():P.playVideo(); });
  $('#bBack').addEventListener('click',()=>{ const P=AP(); if(P) P.seekTo(Math.max(0,P.getCurrentTime()-10),true); });
  $('#bFwd').addEventListener('click',()=>{ const P=AP(); if(P) P.seekTo(P.getCurrentTime()+10,true); });
  const sk=$('#seek'); sk.addEventListener('input',()=>{PL.seeking=true;});
  sk.addEventListener('change',()=>{ const P=AP(); if(P){const d=P.getDuration(); P.seekTo(d*sk.value/1000,true);} PL.seeking=false; });
})();

/* ---------- testas ---------- */
const LS_={phase:'setup',queue:[],i:0,results:[],msg:''};
function lpool(){
  return WORKS.filter(w=>LOPT.topics.includes(w.t)&&(LOPT.kind==='all'||w.kind===LOPT.kind||(LOPT.kind==='miss'&&LSTAT[w.id]&&LSTAT[w.id].lastOk===false)));
}
function lseg(name,items,cur){
  return '<div class="seg" data-seg="'+name+'">'+items.map(([v,l])=>'<button type="button" class="chip" data-v="'+v+'" aria-pressed="'+(String(cur)===String(v))+'">'+l+'</button>').join('')+'</div>';
}
const Listen={
  area:'music', keepScroll:false, el:null,
  render(el,sub,arg){
    this.el=el;
    el.innerHTML='<div class="row" style="justify-content:space-between"><div><h2>Klausymas</h2><p class="sub">Atpažinkite stilių, kompozitorių ir kūrinį iš garso.</p></div>'+subtabs('klausymas',[['','Testas'],['sarasas','Kūrinių sąrašas']],sub==='sarasas'?'sarasas':'')+'</div><div id="lbody"></div>';
    this.body=$('#lbody',el);
    if(location.protocol==='file:'){ $('#fileBanner').hidden=false; }
    if(sub==='sarasas'){ stopPlayer(); showPlayer(false); this.list(arg); }
    else { if(LS_.phase==='ask'||LS_.phase==='shown'){showPlayer(true);} else showPlayer(false); this.test(); }
  },
  leave(){ stopPlayer(); showPlayer(false); },
  test(){
    if(LS_.phase==='setup') return this.setup();
    if(LS_.phase==='done') return this.summary();
    this.question();
  },
  setup(){
    const B=this.body; const kc={k:0,s:0}; WORKS.forEach(w=>kc[w.kind]++);
    const missN=WORKS.filter(w=>LSTAT[w.id]&&LSTAT[w.id].lastOk===false).length;
    B.innerHTML='<section class="card"><h3>Pradėti testą</h3>'+
    '<p class="sub">Klausote įrašo be pavadinimo ir spėjate. Žinotinam kūriniui reikia kompozitoriaus, pavadinimo ir stiliaus, stiliui skirtam kūriniui reikia tik stiliaus.</p>'+
    '<div class="grp"><span class="lbl">Ką spėti</span>'+lseg('mode',[['exam','Kaip egzamine'],['style','Visada tik stilių']],LOPT.mode)+'</div>'+
    '<div class="grp"><span class="lbl">Kurie kūriniai</span>'+lseg('kind',[['all','Visi ('+WORKS.length+')'],['k','Žinotini ('+kc.k+')'],['s','Stiliaus įvardinimui ('+kc.s+')'],['miss','Mano klaidos ('+missN+')']],LOPT.kind)+'</div>'+
    '<div class="grp"><span class="lbl">Temos</span><div class="topics">'+TOPICS.map((t,i)=>'<button type="button" class="chip" data-t="'+i+'" aria-pressed="'+LOPT.topics.includes(i)+'"><span>'+esc(t.n)+'</span><small>'+WORKS.filter(w=>w.t===i).length+'</small></button>').join('')+'</div>'+
    '<div class="row"><button class="linkbtn" id="tAll" type="button">Pažymėti visas</button><button class="linkbtn" id="tNone" type="button">Nuimti visas</button></div></div>'+
    '<div class="grp"><span class="lbl">Klausimų skaičius</span>'+lseg('count',[[10,'10'],[20,'20'],[40,'40'],[999,'Visi']],LOPT.count)+'</div>'+
    '<div class="grp"><span class="lbl">Nuo kur groti</span>'+lseg('start',[['begin','Nuo pradžios'],['rand','Atsitiktinė vieta']],LOPT.start)+'<span class="muted" style="font-size:13px">Atsitiktinė vieta praleidžia kūrinius, kurių egzamine skamba tik pradžia (Zaratustra, Undinė, Mahleris, Pjero).</span></div>'+
    '<div class="grp"><span class="lbl">Stiliaus atsakymas</span>'+lseg('typeStyle',[['0','Pasirinkti iš sąrašo'],['1','Rašyti pačiam']],LOPT.typeStyle?1:0)+'</div>'+
    '<div class="row" style="margin-top:20px"><button class="btn" id="go" type="button">Pradėti</button><span class="muted" id="cnt"></span></div>'+(LS_.msg?'<p class="perr">'+esc(LS_.msg)+'</p>':'')+'</section>';
    const upd=()=>{const n=lpool().length;$('#cnt').textContent='Atitinka '+n+' kūrinių';$('#go').disabled=!n;}; upd();
    $$('[data-seg]',B).forEach(g=>g.addEventListener('click',e=>{
      const b=e.target.closest('button'); if(!b) return; const k=g.dataset.seg,v=b.dataset.v;
      if(k==='count') LOPT.count=+v; else if(k==='typeStyle') LOPT.typeStyle=v==='1'; else LOPT[k]=v; saveL(); this.setup();
    }));
    $$('[data-t]',B).forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.t,x=LOPT.topics.indexOf(i); if(x>=0)LOPT.topics.splice(x,1);else LOPT.topics.push(i); b.setAttribute('aria-pressed',LOPT.topics.includes(i)); saveL(); upd();}));
    $('#tAll').onclick=()=>{LOPT.topics=TOPICS.map((_,i)=>i);saveL();this.setup();};
    $('#tNone').onclick=()=>{LOPT.topics=[];saveL();this.setup();};
    $('#go').onclick=()=>this.start();
  },
  start(){
    const p=shuffle(lpool()); if(!p.length){LS_.msg='Pagal šiuos nustatymus kūrinių nėra.';return this.setup();}
    LS_.msg=''; LS_.queue=p.slice(0,Math.min(LOPT.count,p.length)).map(w=>({w,pick:null,parts:null})); LS_.i=0; LS_.results=[]; this.load();
  },
  load(){ const q=LS_.queue[LS_.i]; LS_.phase='ask'; this.question(); playWork(q.w,{cover:true,random:LOPT.start==='rand'}); },
  skipBroken(){ LS_.queue.splice(LS_.i,1); if(LS_.i>=LS_.queue.length) return this.finish(); this.load(); },
  partsFor(w){return (LOPT.mode==='exam'&&w.kind==='k')?['style','composer','title']:['style'];},
  question(){
    const B=this.body, q=LS_.queue[LS_.i], w=q.w, parts=this.partsFor(w), shown=LS_.phase==='shown', total=LS_.queue.length;
    showPlayer(true); setCover(!shown);
    let h='<section class="card"><div class="qhead"><span>Klausimas <strong>'+(LS_.i+1)+'</strong> / '+total+'</span><span>'+(parts.length>1?'Žinotinas kūrinys: kompozitorius, pavadinimas, stilius':'Tik stilius')+'</span><div class="bar"><i style="width:'+((LS_.i+(shown?1:0))/total*100)+'%"></i></div></div>';
    if(!shown){
      h+='<div class="grp"><span class="lbl">Stilius</span>';
      if(LOPT.typeStyle) h+='<input type="text" id="styleText" autocomplete="off" placeholder="pvz. Impresionizmas">';
      else h+='<div class="styles">'+TOPICS.map((t,i)=>'<button type="button" class="chip" data-s="'+i+'" aria-pressed="'+(q.pick===i)+'">'+esc(t.n)+'</button>').join('')+'</div>';
      h+='</div>';
      if(parts.length>1) h+='<div class="fields"><div class="fld"><label class="lbl" for="fc">Kompozitorius</label><input type="text" id="fc" autocomplete="off"></div><div class="fld"><label class="lbl" for="ft">Kūrinio pavadinimas</label><input type="text" id="ft" autocomplete="off"></div></div>';
      h+='<div class="row" style="margin-top:18px"><button class="btn" id="chk" type="button">Patikrinti</button><button class="btn alt" id="dk" type="button">Nežinau</button><button class="btn alt" id="rep" type="button">Groti iš pradžių</button></div>';
    } else {
      h+=this.feedback(q)+'<div class="row" style="margin-top:14px"><button class="btn" id="nx" type="button">'+(LS_.i+1<total?'Toliau':'Rezultatai')+'</button><button class="btn alt" id="end" type="button">Baigti testą</button></div>';
    }
    B.innerHTML=h+'</section>';
    if(!shown){
      $$('[data-s]',B).forEach(b=>b.addEventListener('click',()=>{q.pick=+b.dataset.s;$$('[data-s]',B).forEach(x=>x.setAttribute('aria-pressed',+x.dataset.s===q.pick));}));
      $('#chk').onclick=()=>this.check(false); $('#dk').onclick=()=>this.check(true);
      $('#rep').onclick=()=>{ const P=AP(); if(P){PL.pendingRandom=false;P.seekTo(0,true);P.playVideo();} };
      ['fc','ft','styleText'].forEach(id=>{const e=document.getElementById(id); if(e) e.addEventListener('keydown',ev=>{if(ev.key==='Enter')this.check(false);});});
    } else {
      $('#nx').onclick=()=>this.next(); $('#end').onclick=()=>this.finish();
      $$('[data-flip]',B).forEach(b=>b.addEventListener('click',()=>{const p=q.parts[b.dataset.flip];p.ok=!p.ok;this.record(q);this.question();}));
    }
  },
  check(gu){
    const q=LS_.queue[LS_.i], w=q.w, parts=this.partsFor(w); q.parts={};
    const given=LOPT.typeStyle?(($('#styleText')||{}).value||''):(q.pick==null?'':TOPICS[q.pick].n);
    const sOk=!gu&&(LOPT.typeStyle?matches(given,TOPICS[w.t].al):q.pick===w.t);
    q.parts.style={given:gu?'':given,ok:sOk};
    if(parts.includes('composer')){
      const gc=gu?'':($('#fc').value||''), gt=gu?'':($('#ft').value||'');
      q.parts.composer={given:gc,ok:matches(gc,w.ca)}; q.parts.title={given:gt,ok:matches(gt,w.ta)};
    }
    LS_.phase='shown'; nowPlaying(w);
    const st=LSTAT[w.id]=LSTAT[w.id]||{n:0,lastOk:true}; st.n++; this.record(q); this.question();
  },
  record(q){ LSTAT[q.w.id].lastOk=Object.values(q.parts).every(p=>p.ok); saveL(); },
  feedback(q){
    const w=q.w, names={style:'Stilius',composer:'Kompozitorius',title:'Pavadinimas'};
    const correct={style:TOPICS[w.t].n+(w.sub?' ('+w.sub+')':''),composer:w.c,title:w.ti};
    let h='<div class="fb">';
    Object.keys(q.parts).forEach(k=>{const p=q.parts[k];
      h+='<div class="fbrow '+(p.ok?'ok':'no')+'"><div class="k">'+names[k]+'</div><div class="v"><strong>'+esc(correct[k])+'</strong><em>Jūsų atsakymas: '+(p.given?esc(p.given):'nieko')+'</em></div><div><span class="mark">'+(p.ok?'Teisingai':'Neteisingai')+'</span><br><button class="linkbtn" type="button" data-flip="'+k+'">Pakeisti vertinimą</button></div></div>';});
    if(!('composer' in q.parts)) h+='<div class="fbrow"><div class="k">Kūrinys</div><div class="v"><strong>'+esc(w.c)+' – '+esc(w.ti)+'</strong></div><div></div></div>';
    if(w.note) h+='<div class="hint">Egzamine: '+esc(w.note)+'.</div>';
    h+='<div class="hint"><strong>Kaip atpažinti:</strong> '+esc(TOPICS[w.t].h)+'</div></div>'; return h;
  },
  next(){ LS_.results.push({w:LS_.queue[LS_.i].w,parts:LS_.queue[LS_.i].parts}); if(LS_.i+1<LS_.queue.length){LS_.i++;this.load();} else this.finish(true); },
  finish(done){
    if(done!==true&&LS_.phase==='shown') LS_.results.push({w:LS_.queue[LS_.i].w,parts:LS_.queue[LS_.i].parts});
    LS_.phase='done'; stopPlayer(); showPlayer(false); this.summary();
  },
  summary(){
    const R=LS_.results; let pts=0,max=0; const byT={};
    R.forEach(r=>{const b=byT[r.w.t]=byT[r.w.t]||{p:0,m:0}; Object.values(r.parts).forEach(p=>{max++;b.m++;if(p.ok){pts++;b.p++;}});});
    const wrong=R.filter(r=>Object.values(r.parts).some(p=>!p.ok)); const pct=max?Math.round(pts/max*100):0;
    let h='<section class="card"><h3>Rezultatai</h3>';
    if(!R.length) h+='<p class="sub">Atsakytų klausimų nėra.</p>';
    else{
      h+='<div class="row" style="margin-top:10px;gap:20px;align-items:flex-end"><div class="score">'+pct+'%</div><div class="sub">'+pts+' iš '+max+' dalių teisingai, '+R.length+' kūrinių</div></div>';
      h+='<div class="grp"><span class="lbl">Pagal temas</span><div class="scroll"><table><thead><tr><th>Tema</th><th>Taškai</th><th></th></tr></thead><tbody>'+Object.keys(byT).sort((a,b)=>a-b).map(t=>{const b=byT[t];return '<tr><td>'+esc(TOPICS[t].n)+'</td><td>'+b.p+' / '+b.m+'</td><td><div class="mini"><i style="width:'+(b.p/b.m*100)+'%"></i></div></td></tr>';}).join('')+'</tbody></table></div></div>';
      if(wrong.length) h+='<div class="grp"><span class="lbl">Ką kartoti</span><div class="scroll"><table><thead><tr><th>Kūrinys</th><th>Stilius</th><th>Klaidos</th></tr></thead><tbody>'+wrong.map(r=>'<tr><td><a href="'+ytUrl(vidOf(r.w))+'" target="_blank" rel="noopener">'+esc(r.w.c)+' – '+esc(r.w.ti)+'</a></td><td>'+esc(TOPICS[r.w.t].n)+'</td><td>'+Object.keys(r.parts).filter(k=>!r.parts[k].ok).map(k=>({style:'stilius',composer:'kompozitorius',title:'pavadinimas'})[k]).join(', ')+'</td></tr>').join('')+'</tbody></table></div></div>';
      else h+='<p class="sub">Klaidų nebuvo.</p>';
      Store.bump('listen',pct>=70);
    }
    h+='<div class="row" style="margin-top:18px">'+(wrong.length?'<button class="btn" id="redo" type="button">Kartoti klaidas</button>':'')+'<button class="btn alt" id="again" type="button">Naujas testas</button></div></section>';
    this.body.innerHTML=h;
    if($('#redo')) $('#redo').onclick=()=>{LS_.queue=shuffle(wrong.map(r=>({w:r.w,pick:null,parts:null})));LS_.i=0;LS_.results=[];this.load();};
    $('#again').onclick=()=>{LS_.phase='setup';LS_.msg='';this.setup();};
  },
  list(arg){
    const only=(arg!==undefined&&arg!==''&&!isNaN(+arg))?+arg:null;
    let h='<p class="sub" style="margin-bottom:12px">Čia pavadinimai matomi. Spauskite „Klausyti“, kad išgirstumėte kūrinį.</p>';
    if(only!==null) h+='<div class="row" style="margin-bottom:12px"><span class="tag acc">Tema: '+esc(TOPICS[only]?TOPICS[only].n:'')+'</span><a href="#/klausymas/sarasas">rodyti visas</a></div>';
    TOPICS.forEach((t,i)=>{
      if(only!==null&&only!==i) return; const ws=WORKS.filter(w=>w.t===i); if(!ws.length) return;
      h+='<section class="card" id="top'+i+'" style="margin-bottom:12px"><h3>'+esc(t.n)+'</h3><p class="muted" style="margin:4px 0 8px;font-size:14px">'+esc(t.h)+'</p>'+
        ws.map(w=>'<div class="work"><div class="t"><strong>'+esc(w.c)+'</strong> – '+esc(w.ti)+' <span class="tag '+(w.kind==='k'?'acc':'')+'">'+(w.kind==='k'?'žinotinas':'stiliui')+'</span>'+(w.sub?' <span class="tag">'+esc(w.sub)+'</span>':'')+(Loc.has.has(w.id)?' <span class="tag acc">jūsų failas</span>':'')+(w.note?'<div class="muted" style="font-size:13px">'+esc(w.note)+'</div>':'')+'</div><button class="ibtn" type="button" data-id="'+w.id+'">'+ICON_PLAY+'Klausyti</button><button class="linkbtn" type="button" data-fix="'+w.id+'" title="Pakeisti įrašą">'+(Store.get('ytbad',{})[w.id]?'⚠ ':'')+'Pakeisti įrašą</button></div>').join('')+'</section>';
    });
    this.body.innerHTML=h;
    $$('[data-fix]',this.body).forEach(b=>b.addEventListener('click',()=>{ const w=WORKS.find(x=>x.id===b.dataset.fix); playWork(w,{cover:false}); nowPlaying(w); openFix(w,''); }));
    $$('[data-id]',this.body).forEach(b=>b.addEventListener('click',()=>{const w=WORKS.find(x=>x.id===b.dataset.id); playWork(w,{cover:false}); nowPlaying(w);}));
  }
};
Views.klausymas=Listen;
