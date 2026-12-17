/* ===================== PRADŽIA ===================== */
let glyphRAF=null;
function glyphs(cv){
  const ctx=cv.getContext('2d'); const G=['♩','♪','♯','♭','∼','·','∨','→','≡','∴','♫','¬'];
  let W,H,items=[];
  const size=()=>{const r=cv.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);W=cv.width=r.width*d;H=cv.height=r.height*d;ctx.setTransform(1,0,0,1,0,0);};
  size();
  const css=getComputedStyle(document.body);
  for(let i=0;i<26;i++) items.push({x:Math.random()*W,y:Math.random()*H,g:G[i%G.length],s:(14+Math.random()*26)*(devicePixelRatio>1?2:1),v:.1+Math.random()*.35,m:i%12<6});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=()=>{
    ctx.clearRect(0,0,W,H);
    const music=getComputedStyle(document.body).getPropertyValue('--music').trim()||'#b45f06', logic=getComputedStyle(document.body).getPropertyValue('--logic').trim()||'#0a7898';
    items.forEach(it=>{ ctx.font=it.s+'px "Space Grotesk",serif'; ctx.fillStyle=(it.g.match(/[♩♪♯♭♫]/)?music:logic); ctx.globalAlpha=.35; ctx.fillText(it.g,it.x,it.y); if(!reduce){it.y-=it.v; if(it.y<-40){it.y=H+40;it.x=Math.random()*W;}} });
    glyphRAF=requestAnimationFrame(draw);
  };
  draw();
}
const Home={
  area:'home',
  render(el){
    const learned=Object.values(Store.get('learned',{})).filter(Boolean).length, qs=Store.get('qstats',{});
    const pct=k=>{const s=qs[k]; return s&&s.n?Math.round(s.ok/s.n*100)+'% ('+s.n+')':'dar nebandyta';};
    const logicN=Object.keys(qs).filter(k=>k.startsWith('logic_')).reduce((a,k)=>({n:a.n+qs[k].n,ok:a.ok+qs[k].ok}),{n:0,ok:0});
    const dates=Store.get('dates',{});
    const left=k=>{ if(!dates[k]) return null; return Math.ceil((new Date(dates[k]+'T00:00:00')-new Date())/864e5); };
    const cd=(k,l)=>{const d=left(k); return '<div class="card"><div class="lbl">'+l+'</div>'+(d===null?'<div class="muted" style="margin-top:8px">Data nenustatyta. <a href="#/egzaminas">Nustatyti</a></div>':'<div class="count" style="margin-top:8px">'+(d>0?d:d===0?'Šiandien':'–')+'<span class="muted" style="font:500 15px var(--f-body)"> '+(d>0?'d. liko':d===0?'':'praėjo')+'</span></div>')+'</div>';};
    el.innerHTML='<section class="hero"><canvas id="gl" aria-hidden="true"></canvas><span class="lbl">Sesijos konsolė</span><h1 style="margin:8px 0 10px"><span class="m">Muzika</span> ir <span class="l">logika</span>,<br>viena vieta.</h1><p style="max-width:520px">Klausymo testas, 20 muzikos istorijos klausimų, egzamino simuliatorius, logikos taisyklės, treniruoklis ir įrodymų tikrintuvas.</p>'+
      '<div class="term"><div><span class="p">$</span> study --music --logic</div><div class="d">'+WORKS.length+' kūriniai · '+MQA.length+' klausimai · 19 taisyklių</div><div class="o">paruošta</div><div class="d">Paspauskite <span class="p">`</span> arba <span class="p">Ctrl+K</span> konsolei</div></div></section>'+
      '<div class="grid g3">'+cd('music','Iki muzikos atsiskaitymo')+cd('logic','Iki logikos egzamino')+'<div class="card"><div class="lbl">Pažanga</div><div style="margin-top:8px;font-size:14px;line-height:1.8">Klausimai išmokti: <b>'+learned+' / 20</b><br>Klausymas: <b>'+pct('listen')+'</b><br>Logika: <b>'+(logicN.n?Math.round(logicN.ok/logicN.n*100)+'% ('+logicN.n+')':'dar nebandyta')+'</b></div></div></div>'+
      '<div class="grid g2"><a class="navcard m" href="#/klausymas"><h3>Klausymas <span class="tag music">muzika</span></h3><p class="muted" style="margin:0">Spėkite stilių, kompozitorių ir kūrinį iš garso. 14 temų, '+WORKS.length+' kūriniai.</p></a>'+
      '<a class="navcard m" href="#/muzika"><h3>Muzikos istorija <span class="tag music">muzika</span></h3><p class="muted" style="margin:0">20 klausimų su atsakymų planais, sąvokomis ir pavyzdžiais.</p></a>'+
      '<a class="navcard l" href="#/logika"><h3>Logika <span class="tag logic">logika</span></h3><p class="muted" style="margin:0">Santraukos, 9 + 10 taisyklių, treniruoklis, teisingumo lentelės, įrodymų tikrintuvas.</p></a>'+
      '<a class="navcard e" href="#/egzaminas"><h3>Egzaminas <span class="tag">tvarka</span></h3><p class="muted" style="margin:0">Tvarka, rubrika, simuliatorius su laikmačiu, literatūra, datos.</p></a></div>'+
      '<div class="row"><a class="btn" style="text-decoration:none" href="#/muzika/'+(1+Math.floor(Math.random()*20))+'">Atsitiktinis muzikos klausimas</a><a class="btn alt" style="text-decoration:none" href="#/logika/treniruoklis">Greita logikos užduotis</a></div>';
    cancelAnimationFrame(glyphRAF); glyphs($('#gl',el));
  },
  leave(){ cancelAnimationFrame(glyphRAF); }
};
Views.home=Home;

/* ===================== KONSOLĖ ===================== */
const Con={
  hist:[],hi:-1,
  HASH:'447a013c27ab6556f71a6a8e767b36eb90588b6581faf600812db65e77d735dc', SALT:'sesijos-konsole-v1',
  unlocked(){ try{return sessionStorage.getItem('con_ok')==='1';}catch(e){return false;} },
  async check(pw){
    if(!(window.crypto&&crypto.subtle)) throw new Error('Naršyklė nepalaiko saugaus patikrinimo (reikia https)');
    const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
    const b=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(this.SALT),iterations:150000,hash:'SHA-256'},k,256);
    return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')===this.HASH;
  },
  lockUI(){ const L=!this.unlocked(); this.inp.type=L?'password':'text'; this.inp.placeholder=L?'slaptažodis':'help'; this.inp.autocomplete=L?'current-password':'off'; },
  init(){
    this.box=$('#console'); this.out=$('#cout'); this.inp=$('#cinput');
    $('#fab').onclick=()=>this.toggle(); $('#cbtn').onclick=()=>this.toggle(); $('#cclose').onclick=()=>this.toggle(false);
    document.addEventListener('keydown',e=>{
      const typing=/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName);
      if((e.key==='`'&&!typing)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();this.toggle();}
      else if(e.key==='Escape'&&!this.box.hidden){this.toggle(false);}
    });
    this.inp.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!this.unlocked()){ const v=this.inp.value; this.inp.value=''; if(!v) return;
        this.check(v).then(ok=>{ if(ok){ try{sessionStorage.setItem('con_ok','1');}catch(_){} this.lockUI(); this.print('Prisijungta. Rašykite help.','o'); } else this.print('Neteisingas slaptažodis','e'); }).catch(err=>this.print(err.message,'e')); }
      else if(e.key==='Enter'){const v=this.inp.value.trim(); this.inp.value=''; if(v){this.hist.push(v);this.hi=this.hist.length;this.run(v);}}
      else if(e.key==='ArrowUp'){ if(this.hi>0){this.hi--;this.inp.value=this.hist[this.hi];} e.preventDefault(); }
      else if(e.key==='ArrowDown'){ if(this.hi<this.hist.length-1){this.hi++;this.inp.value=this.hist[this.hi];}else{this.hi=this.hist.length;this.inp.value='';} e.preventDefault(); }
      else if(e.key==='Tab'){ e.preventDefault(); const p=this.inp.value.trim(); if(!p.includes(' ')){const m=Object.keys(this.cmds).filter(c=>c.startsWith(p)); if(m.length===1) this.inp.value=m[0]+' '; else if(m.length>1) this.print(m.join('  '),'d');} }
    });
    this.lockUI();
    this.print(this.unlocked()?'Sesijos konsolė. Rašykite <b>help</b>, kad pamatytumėte komandas.':'Konsolė užrakinta. Įveskite slaptažodį ir spauskite Enter.','d',true);
  },
  toggle(v){ const show=v===undefined?this.box.hidden:v; this.box.hidden=!show; $('#fab').hidden=show; if(show) setTimeout(()=>this.inp.focus(),30); },
  print(t,cls,html){ const d=document.createElement('div'); if(cls) d.className=cls; if(html) d.innerHTML=t; else d.textContent=t; this.out.appendChild(d); this.out.scrollTop=this.out.scrollHeight; },
  run(line){
    this.print('› '+line,'c');
    const [cmd,...rest]=line.split(/\s+/); const arg=rest.join(' ');
    const f=this.cmds[cmd.toLowerCase()];
    if(!f) return this.print('Nežinoma komanda „'+cmd+'“. Rašykite help.','e');
    try{ f.run.call(this,arg); }catch(e){ this.print('Klaida: '+e.message,'e'); }
  },
  cmds:{
    help:{d:'komandų sąrašas',run(){ this.print(Object.keys(this.cmds).map(k=>k.padEnd(8)+' '+this.cmds[k].d+(this.cmds[k].u?'  ['+this.cmds[k].u+']':'')).join('\n')); }},
    go:{d:'pereiti į skiltį',u:'go klausymas|muzika|logika|egzaminas|home',run(a){ const m={klausymas:'klausymas',muzika:'muzika',logika:'logika',egzaminas:'egzaminas',home:'',pradzia:'',taisykles:'logika/taisykles',trenir:'logika/treniruoklis',lentele:'logika/lentele',irodymai:'logika/irodymai',sarasas:'klausymas/sarasas'}; const k=(a||'').toLowerCase(); if(!(k in m)) throw new Error('Nežinoma skiltis. Bandykite: '+Object.keys(m).join(', ')); location.hash='#/'+m[k]; this.print('→ '+(m[k]||'pradžia'),'o'); }},
    q:{d:'atidaryti muzikos klausimą',u:'q 1-20 | q random',run(a){ let n=a==='random'||!a?1+Math.floor(Math.random()*20):+a; if(!(n>=1&&n<=20)) throw new Error('Numeris 1–20'); location.hash='#/muzika/'+n; const q=MQA[n-1]; this.print(n+'. '+q.q,'o'); this.print(q.essence); }},
    rule:{d:'taisyklės schema',u:'rule MP | rule DeM',run(a){ const k=(a||'').toLowerCase(); const r=RULE_INFO.inf.concat(RULE_INFO.eqv).find(x=>x.k.toLowerCase()===k); if(!r) throw new Error('Taisyklės: '+RULE_INFO.inf.concat(RULE_INFO.eqv).map(x=>x.k).join(', ')); this.print(r.k+' – '+r.n+'\n'+r.s.join('\n'),'o'); }},
    tt:{d:'teisingumo lentelė',u:'tt A > B ; A ∴ B',run(a){ if(!a) throw new Error('Pvz.: tt ~(A.B) = (~A v ~B)'); const parts=a.split(/\s*(?:\/\s*∴|∴|\|-)\s*/); let prem=[],conc=null; if(parts.length>1){prem=parts[0].split(/[;,]/).filter(x=>x.trim()).map(Lg.parse);conc=Lg.parse(parts[1]);} else prem=a.split(';').filter(x=>x.trim()).map(Lg.parse); const forms=conc?prem.concat([conc]):prem; const vs=new Set(); forms.forEach(f=>Lg.vars(f,vs)); const V=Lg.sortVars(vs); if(V.length>5) throw new Error('Daugiausia 5 kintamieji'); const head=V.join(' ')+' │ '+forms.map(f=>Lg.str(f)).join(' │ '); const lines=[head,'─'.repeat(head.length)]; Lg.rows(V).forEach(env=>{lines.push(V.map(v=>env[v]?'T':'F').join(' ')+' │ '+forms.map(f=>{const s=Lg.str(f);return (Lg.evalF(f,env)?'T':'F').padEnd(s.length);}).join(' │ '));}); this.print(lines.join('\n')); if(conc){const v=Lg.validity(prem,conc); this.print(v.valid?'Argumentas pagrįstas':'Nepagrįstas, priešpavyzdis: '+v.vars.map(x=>x+'='+(v.counter[x]?'T':'F')).join(' '),v.valid?'o':'e');} else if(forms.length===1){const all=Lg.rows(V).map(e=>Lg.evalF(forms[0],e)); this.print(all.every(Boolean)?'Tautologija':all.every(x=>!x)?'Prieštara':'Kontingentinė','o');} }},
    proof:{d:'proof <eilutės atskirtos |> (įrodymo patikra)',u:'proof 1. A>B | 2. A.C /∴ B | 3. A Simp 2 | 4. B MP 1,3',run(a){ if(!a) throw new Error('Pvz.: proof 1. A>B | 2. A.C /∴ B | 3. A Simp 2 | 4. B MP 1, 3'); const r=Lg.checkProof(a.split('|').join('\n')); r.rows.forEach(x=>this.print((x.ok?'✓ ':'✗ ')+x.n+'. '+x.text+'  — '+x.msg,x.ok?'o':'e')); this.print(r.ok?'Įrodymas teisingas':'Įrodymas neteisingas'+(r.concMsg?': '+r.concMsg:''),r.ok?'o':'e'); }},
    search:{d:'ieškoti klausimuose ir kūriniuose',u:'search ligeti',run(a){ if(!a) throw new Error('Įveskite paieškos žodį'); const w=norm(a).split(' '); const qs=MQA.filter(q=>{const h=norm([q.q,q.essence,q.pts.join(' '),q.terms.join(' '),q.ex.map(e=>e.join(' ')).join(' ')].join(' '));return w.every(x=>h.includes(x));}); const ws=WORKS.filter(x=>{const h=norm(x.c+' '+x.ti+' '+TOPICS[x.t].n+' '+x.sub);return w.every(y=>h.includes(y));}); if(!qs.length&&!ws.length) return this.print('Nieko nerasta','d'); qs.forEach(q=>this.print('klausimas '+q.n+': '+q.q.slice(0,90),'o')); ws.slice(0,12).forEach(x=>this.print('kūrinys: '+x.c+' – '+x.ti+' ('+TOPICS[x.t].n+')')); }},
    stats:{d:'statistika',run(){ const s=Store.get('qstats',{}); const L=Object.values(Store.get('learned',{})).filter(Boolean).length; this.print('Išmokta klausimų: '+L+'/20'); const ks=Object.keys(s); if(!ks.length) return this.print('Testų statistikos dar nėra','d'); ks.forEach(k=>this.print(k.padEnd(14)+s[k].ok+'/'+s[k].n+' ('+Math.round(s[k].ok/s[k].n*100)+'%)')); }},
    date:{d:'nustatyti datą',u:'date music|logic 2027-01-15',run(a){ const m=a.match(/^(music|logic)\s+(\d{4}-\d{2}-\d{2})$/i); if(!m) throw new Error('Formatas: date music 2027-01-15'); const d=Store.get('dates',{}); d[m[1].toLowerCase()]=m[2]; Store.set('dates',d); this.print('Išsaugota. Liko '+Math.ceil((new Date(m[2]+'T00:00:00')-new Date())/864e5)+' d.','o'); }},
    theme:{d:'tema',u:'theme dark|light|auto',run(a){ if(!['dark','light','auto'].includes(a)) throw new Error('dark, light arba auto'); Store.set('theme',a); applyTheme(a); this.print('Tema: '+a,'o'); }},
    reset:{d:'ištrinti išsaugotą progresą',u:'reset confirm',run(a){ if(a!=='confirm') return this.print('Jei tikrai norite, rašykite: reset confirm','e'); Store.d={}; Store.save(); this.print('Duomenys ištrinti. Perkraukite puslapį.','o'); }},
    clear:{d:'išvalyti ekraną',run(){ this.out.innerHTML=''; }},
    logout:{d:'atsijungti nuo konsolės',run(){ try{sessionStorage.removeItem('con_ok');}catch(_){} this.out.innerHTML=''; this.lockUI(); this.print('Atsijungta. Konsolė užrakinta.','d'); }},
    about:{d:'apie svetainę',run(){ this.print('Sesijos konsolė: muzikos istorija ir logika. Duomenys saugomi tik jūsų naršyklėje.'); }}
  }
};

/* ===================== PALEIDIMAS ===================== */
(function boot(){
  $('#themeBtn').onclick=()=>{ const o=['auto','dark','light']; const c=Store.get('theme','auto'); const n=o[(o.indexOf(c)+1)%3]; Store.set('theme',n); applyTheme(n); $('#themeBtn').title='Tema: '+n; };
  if(location.protocol==='file:') $('#fileBanner').hidden=false;
  Con.init(); navigate();
})();
