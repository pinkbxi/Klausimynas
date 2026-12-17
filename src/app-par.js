/* ===================== PARAMETRINIS EQ: ATITIKIMO TRENIRUOKLIS ===================== */
/* Pagal dėstytojo „Technical Ear Trainer“ idėją: užduoties EQ (dažnis, stiprinimas, Q) reikia atkartoti
   arba panaikinti trimis slankikliais. Garsas: rožinis triukšmas arba savo .wav failas. Viskas naršyklėje. */
const PAR_TYPES={
  match:['Atitikimas','Išgirstą EQ atkartokite slankikliais. Galite laisvai lyginti.'],
  matchmem:['Atitikimas iš atminties','Kai pirmą kartą paklausote „Jūsų atsakymo“, užduoties EQ nebegalima girdėti.'],
  flat:['Grąžinimas į plokščią','Užduoties EQ įjungtas visą laiką. Slankikliais jį panaikinkite (slopinimas / stiprinimas priešingas), kad skambėtų kaip „Bypass“.'],
  abs:['Absoliutus atpažinimas','„Jūsų atsakymo“ girdėti negalima: nustatykite slankiklius tik pagal tai, ką girdite iš „Užduoties“.'],
  flatmem:['Grąžinimas į plokščią iš atminties','Kaip „Grąžinimas į plokščią“, bet po pirmo „Jūsų atsakymo“ klausymo užduoties garso nebegalima girdėti.']
};
const PAR_GAINS={p12:['Tik +12 dB',[12]],m12:['Tik −12 dB',[-12]],pm12:['±12 dB',[12,-12]],pm9:['±9 dB',[9,-9]],pm6:['±6 dB',[6,-6]],pm3:['±3 dB',[3,-3]],mix:['Mišrus (3–12 dB)',[3,-3,6,-6,9,-9,12,-12]]};
const PAR_QS=[0.5,0.7,1,1.4,2,2.8,4,5.6,8,11];
const PAR_TIME=[0,10,15,20,30,45,60];
const PAR_DEF={type:'match',res:'oct',bands:1,gain:'p12',q:'2',from:63,to:16000,src:'pink',mono:false,vol:70,time:0};
const parQs=q=>String(q).replace('.',',');

const EarPar={
  ctx:null, g:null, src:null, srcKind:'', fileBuf:null, running:false, tm:0, keyH:null,
  graph(){
    const c=Aud.init(); if(!c) return null;
    if(this.g&&this.g.ctx===c) return this.g;
    const mk=()=>{ const f=c.createBiquadFilter(); f.type='peaking'; f.frequency.value=1000; f.Q.value=1; f.gain.value=0; return f; };
    const g={ctx:c,mono:c.createGain(),qf:[mk(),mk(),mk()],rf:[mk(),mk(),mk()],out:c.createGain()};
    g.mono.channelCount=2; g.mono.channelCountMode='max';
    let n=g.mono; [...g.qf,...g.rf].forEach(f=>{ n.connect(f); n=f; }); n.connect(g.out); g.out.connect(Aud.master);
    g.out.gain.value=0; return this.g=g;
  },
  setMono(on){ const g=this.g; if(!g) return; g.mono.channelCount=on?1:2; g.mono.channelCountMode=on?'explicit':'max'; g.mono.channelInterpretation='speakers'; },
  setVol(v,mute){ const g=this.g; if(!g) return; g.out.gain.setTargetAtTime(mute?0:Math.pow(v/100,2)*.9,g.ctx.currentTime,.03); },
  start(kind,vol,mute,mono){
    const g=this.graph(); if(!g) return false;
    this.stopSrc(true);
    const c=g.ctx; const s=c.createBufferSource();
    s.buffer=(kind==='file'&&this.fileBuf)?this.fileBuf:Eq.noise(c); s.loop=true; s.connect(g.mono); s.start();
    this.src=s; this.srcKind=kind; this.running=true; this.setMono(mono); this.setVol(vol,mute); return true;
  },
  stopSrc(quick){ const s=this.src; this.src=null; this.running=false; if(!s) return; try{ s.stop(this.g.ctx.currentTime+(quick?.02:.05)); }catch(e){} },
  stop(){ this.stopSrc(true); if(this.g) this.g.out.gain.setTargetAtTime(0,this.g.ctx.currentTime,.01); clearInterval(this.tm); if(this.keyH){ document.removeEventListener('keydown',this.keyH); this.keyH=null; } },
  setFilters(arr,bands){ /* arr: 3 filtrai, bands: [{f,g,q}] */
    const t=this.g.ctx.currentTime;
    arr.forEach((F,i)=>{ const b=bands&&bands[i]; if(b){ F.frequency.setTargetAtTime(b.f,t,.01); F.Q.setTargetAtTime(b.q,t,.01); F.gain.setTargetAtTime(b.g,t,.01); } else F.gain.setTargetAtTime(0,t,.01); });
  },
  render(box,O,save){
    const E=Object.assign({},PAR_DEF,O.par||{}); O.par=E;
    const st={n:0,sum:0,qn:1,Q:null,U:[],sel:'q',checked:false,usedResp:false,left:0,score:null,mute:false};
    const sel=(label,key,opts)=>'<label class="fld"><span class="lbl">'+label+'</span><select data-k="'+key+'">'+opts.map(([v,l])=>'<option value="'+v+'"'+(String(E[key])===String(v)?' selected':'')+'>'+l+'</option>').join('')+'</select></label>';
    box.innerHTML='<div class="eqset">'+
      sel('Užduoties tipas','type',Object.entries(PAR_TYPES).map(([k,v])=>[k,v[0]]))+
      sel('Dažnių skiriamoji geba','res',Object.entries(EQ_RES).map(([k,v])=>[k,v[0]]))+
      sel('Juostų skaičius','bands',[1,2,3].map(n=>[n,n===1?'Viena juosta':n+' juostos']))+
      sel('Stiprinimo kombinacija','gain',Object.entries(PAR_GAINS).map(([k,v])=>[k,v[0]]))+
      sel('Q','q',[['rnd','Nežinomas (atsitiktinis)'],...[0.7,1,2,4,8].map(v=>[String(v),parQs(v)])])+
      sel('Dažnių diapazonas nuo','from',EQ_OCT.map(f=>[f,eqHz(f)]))+
      sel('iki','to',EQ_OCT.map(f=>[f,eqHz(f)]))+
      '</div><p class="muted" id="ptdesc" style="font-size:14px;margin:10px 0 0"></p>'+
      '<div class="parwrap" style="margin-top:14px">'+
        '<section class="card parcol"><h3>Garso šaltinis</h3>'+
          '<div class="seg" id="psrc"><button class="chip" type="button" data-s="pink">Rožinis triukšmas</button><button class="chip" type="button" data-s="file">Savo failas</button></div>'+
          '<label class="btn sm alt" style="text-decoration:none;display:inline-block;margin-top:8px;cursor:pointer" id="pfl">Pasirinkti .wav / garso failą<input type="file" id="pfile" accept="audio/*,.wav" hidden></label><div class="muted" id="pfn" style="font-size:12px;margin-top:4px">Failas lieka tik jūsų naršyklėje.</div>'+
          '<div class="row" style="margin-top:12px"><button class="chip" type="button" id="pmono" aria-pressed="false">Mono</button><button class="chip" type="button" id="pmute" aria-pressed="false">Nutildyti</button></div>'+
          '<label class="fld" style="margin-top:12px"><span class="lbl">Garsas</span><input type="range" id="pvol" min="0" max="100" value="'+E.vol+'"></label>'+
          '<button class="btn" id="pplay" type="button" style="margin-top:12px">Groti</button>'+
          '<label class="fld" style="margin-top:14px"><span class="lbl">Laiko limitas: <b id="ptl"></b></span><input type="range" id="ptime" min="0" max="'+(PAR_TIME.length-1)+'" value="'+PAR_TIME.indexOf(E.time)+'"></label>'+
        '</section>'+
        '<section class="card parmid"><h3>Jūsų atsakymas</h3><canvas class="eqcv" id="pcv" aria-label="EQ kreivė"></canvas><div class="muted" style="font-size:12px" id="pleg"></div>'+
          '<div id="psl" class="parsl"></div>'+
          '<h4 style="margin:14px 0 6px">Ką girdėti</h4><div class="seg" id="psel"><button class="chip" type="button" data-m="b">1 Bypass</button><button class="chip" type="button" data-m="q">2 Užduotis</button><button class="chip" type="button" data-m="r">3 Jūsų atsakymas</button></div>'+
        '</section>'+
        '<section class="card parcol"><h3>Rezultatas</h3>'+
          '<div class="prog" style="grid-template-columns:1fr;margin-top:6px"><div>Klausimas<b id="pqn"></b></div><div>Šio klausimo balas<b id="psc">–</b></div><div>Vidutinis balas<b id="pav">0 %</b></div></div>'+
          '<div class="row" style="margin-top:10px"><button class="btn" id="pchk" type="button">Tikrinti atsakymą</button><button class="btn sm alt" id="prst" type="button">Nunulinti</button></div>'+
          '<div id="pfb"></div>'+
          '<h4 style="margin:14px 0 6px">Teisingas atsakymas</h4><div class="parans" id="pans"></div>'+
          '<details style="margin-top:12px"><summary>Klaviatūros nuorodos</summary><p class="muted" style="font-size:13px;margin:6px 0 0">1 / 2 / 3: Bypass / Užduotis / Jūsų atsakymas. Tarpas: groti / stabdyti. Enter: tikrinti, po to kitas klausimas.</p></details>'+
        '</section></div>';
    EarPar.st=st; const $b=s=>$(s,box);
    const grid=()=>{ let g=EQ_RES[E.res][1].filter(f=>f>=E.from&&f<=E.to); return g.length>=3?g:EQ_RES[E.res][1].slice(); };
    const fixedQ=()=>E.q!=='rnd';
    const nb=()=>+E.bands;
    const flatT=()=>E.type==='flat'||E.type==='flatmem';
    const memT=()=>E.type==='matchmem'||E.type==='flatmem';
    const noResp=()=>E.type==='abs';
    const rnd=a=>a[Math.floor(Math.random()*a.length)];
    const expected=()=>st.Q.bands.map(b=>({f:b.f,g:flatT()?-b.g:b.g,q:b.q}));
    const userBands=()=>{ const G=st.G; return st.U.map(u=>({f:G[u.fi],g:u.g,q:PAR_QS[u.qi]})).sort((a,b)=>a.f-b.f); };

    function newQ(){
      clearInterval(st.timer); st.G=grid();
      const pool=st.G.slice(), fs=[]; while(fs.length<nb()&&pool.length) fs.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      fs.sort((a,b)=>a-b);
      const qv=()=>fixedQ()?+E.q:rnd(PAR_QS.filter(v=>v>=.7&&v<=8));
      st.Q={bands:fs.map(f=>({f,g:rnd(PAR_GAINS[E.gain][1]),q:qv()}))};
      const qi0=fixedQ()?PAR_QS.indexOf(+E.q):4;
      st.U=fs.map((f,i)=>({fi:Math.floor(st.G.length/2),g:0,qi:qi0}));
      st.checked=false; st.usedResp=false; st.score=null; st.sel=noResp()?'q':'q';
      $b('#pfb').innerHTML=''; $b('#psc').textContent='–'; $b('#pans').innerHTML=ansHtml(false);
      slidersHtml(); applyAudio(); draw();
      if(E.time){ st.left=E.time; tick(); st.timer=setInterval(()=>{ st.left--; if(st.left<=0){ clearInterval(st.timer); if(!st.checked) check(); } tick(); },1000); } else { st.left=0; tick(); }
      $b('#pchk').textContent='Tikrinti atsakymą';
    }
    function tick(){ $b('#ptl').textContent=E.time?(st.left+' s'):'∞'; $b('#pqn').textContent=String(st.qn); }
    function slidersHtml(){
      const G=st.G; const lock=fixedQ();
      $b('#psl').innerHTML=st.U.map((u,i)=>'<div class="parband"><div class="lbl" style="margin-bottom:6px">'+(st.U.length>1?'Juosta '+(i+1):'Parametrai')+'</div><div class="parsls">'+
        '<label class="parv"><span>Dažnis</span><input type="range" class="vs" data-b="'+i+'" data-p="f" min="0" max="'+(G.length-1)+'" value="'+u.fi+'" aria-label="Dažnis"><output>'+eqHz(G[u.fi])+'</output></label>'+
        '<label class="parv"><span>Stiprinimas</span><input type="range" class="vs" data-b="'+i+'" data-p="g" min="-15" max="15" step="1" value="'+u.g+'" aria-label="Stiprinimas"><output>'+eqDb(u.g)+'</output></label>'+
        '<label class="parv"><span>Q</span><input type="range" class="vs" data-b="'+i+'" data-p="q" min="0" max="'+(PAR_QS.length-1)+'" value="'+u.qi+'"'+(lock?' disabled':'')+' aria-label="Q"><output>'+parQs(PAR_QS[u.qi])+(lock?' (duota)':'')+'</output></label>'+
        '</div></div>').join('');
      $$('input.vs',box).forEach(inp=>inp.oninput=()=>{
        if(st.checked) return; const u=st.U[+inp.dataset.b], p=inp.dataset.p, v=+inp.value;
        if(p==='f') u.fi=v; else if(p==='g') u.g=v; else u.qi=v;
        const o=inp.parentNode.querySelector('output'); o.textContent=p==='f'?eqHz(G[v]):p==='g'?eqDb(v):parQs(PAR_QS[v])+(lock?' (duota)':'');
        applyAudio(); draw();
      });
      if(st.checked) $$('input.vs',box).forEach(i=>i.disabled=true);
    }
    function ansHtml(show){
      const rows=show?expected():null;
      const cell=(l,v)=>'<div><span class="muted" style="font-size:12px">'+l+'</span><b>'+v+'</b></div>';
      if(!rows) return cell('Dažnis','--')+cell('Stiprinimas','--')+cell('Q',fixedQ()?parQs(E.q):'--');
      return rows.map(b=>cell('Dažnis',eqHz(b.f))+cell('Stiprinimas',eqDb(b.g))+cell('Q',parQs(b.q))).join('');
    }
    function modeBtns(){
      $$('#psel .chip',box).forEach(b=>{ const m=b.dataset.m; b.setAttribute('aria-pressed',st.sel===m);
        b.disabled=(m==='r'&&noResp()&&!st.checked)||(m==='q'&&memT()&&st.usedResp&&!st.checked); });
    }
    function applyAudio(){
      if(!EarPar.g) return;
      const q=st.Q.bands, u=userBands();
      let qb=null, rb=null;
      if(st.sel==='q') qb=q;
      else if(st.sel==='r'){ if(flatT()){ qb=q; rb=u; } else rb=u; }
      EarPar.setFilters(EarPar.g.qf,qb); EarPar.setFilters(EarPar.g.rf,rb);
      modeBtns();
    }
    function draw(){
      const sets=[]; const u=userBands();
      if(flatT()){ if(st.checked) sets.push({bands:q0(),color:'--acc'}); sets.push({bands:u,color:'--muted',dash:true}); }
      else { if(st.checked) sets.push({bands:q0(),color:'--acc'}); sets.push({bands:u,color:'--muted',dash:!st.checked}); }
      eqCurve($b('#pcv'),sets,1);
      $b('#pleg').textContent=st.checked?(flatT()?'Ištisinė: užduoties EQ. Punktyrinė: jūsų atsakymas (turi būti jos veidrodis).':'Ištisinė: užduotis. Pilka: jūsų atsakymas.'):'Pilka kreivė rodo jūsų slankiklių nustatymus.';
    }
    const q0=()=>st.Q.bands;
    function check(){
      if(st.checked) return; st.checked=true; clearInterval(st.timer);
      const ex=expected().sort((a,b)=>a.f-b.f), u=userBands(); const parts=[];
      ex.forEach((e,i)=>{ const x=u[i]||{f:1000,g:0,q:1};
        parts.push(Math.max(0,1-Math.abs(Math.log2(x.f/e.f))));
        parts.push(Math.max(0,1-Math.abs(x.g-e.g)/6));
        if(!fixedQ()) parts.push(Math.max(0,1-Math.abs(Math.log2(x.q/e.q))/2)); });
      const sc=Math.round(parts.reduce((a,b)=>a+b,0)/parts.length*100); st.score=sc;
      st.n++; st.sum+=sc; Store.bump('ear_par',sc>=80);
      $b('#psc').textContent=sc+' %'; $b('#pav').textContent=Math.round(st.sum/st.n)+' %';
      $b('#pans').innerHTML=ansHtml(true);
      const det=ex.map((e,i)=>{ const x=u[i]||{f:1000,g:0,q:1};
        return '<div class="muted" style="font-size:13px;margin-top:4px">'+(ex.length>1?'Juosta '+(i+1)+': ':'')+'dažnis '+eqHz(x.f)+' (turi būti '+eqHz(e.f)+'), stiprinimas '+eqDb(x.g)+' (turi būti '+eqDb(e.g)+')'+(fixedQ()?'':', Q '+parQs(x.q)+' (turi būti '+parQs(e.q)+')')+'</div>'; }).join('');
      $b('#pfb').innerHTML='<div class="verdict '+(sc>=80?'ok':'no')+'">'+(sc>=80?'Gerai: ':'Dar kartą: ')+sc+' %</div>'+det;
      $$('input.vs',box).forEach(i=>i.disabled=true);
      $b('#pchk').textContent='Kitas klausimas'; modeBtns(); draw();
    }
    $b('#pchk').onclick=()=>{ if(st.checked){ st.qn++; newQ(); } else check(); };
    $b('#prst').onclick=()=>{ st.n=0; st.sum=0; st.qn=1; $b('#pav').textContent='0 %'; newQ(); };
    $$('#psel .chip',box).forEach(b=>b.onclick=()=>setSel(b.dataset.m));
    function setSel(m){ if(m==='r'&&noResp()&&!st.checked) return; if(m==='q'&&memT()&&st.usedResp&&!st.checked) return; if(m==='r'&&memT()) st.usedResp=true; st.sel=m; applyAudio(); }
    function play(){
      if(EarPar.running){ EarPar.stopSrc(); $b('#pplay').textContent='Groti'; return; }
      if(E.src==='file'&&!EarPar.fileBuf){ $b('#pfn').textContent='Pirmiausia pasirinkite garso failą.'; return; }
      if(EarPar.start(E.src,E.vol,st.mute,E.mono)){ applyAudio(); $b('#pplay').textContent='Stabdyti'; }
    }
    $b('#pplay').onclick=play;
    $$('#psrc .chip',box).forEach(b=>{ b.setAttribute('aria-pressed',E.src===b.dataset.s); b.onclick=()=>{ E.src=b.dataset.s; save(); $$('#psrc .chip',box).forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===E.src)); if(EarPar.running){ if(E.src==='file'&&!EarPar.fileBuf){ EarPar.stopSrc(); $b('#pplay').textContent='Groti'; } else { EarPar.start(E.src,E.vol,st.mute,E.mono); applyAudio(); } } }; });
    $b('#pfile').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; const c=Aud.init(); if(!c) return;
      try{ const ab=await f.arrayBuffer(); EarPar.fileBuf=await c.decodeAudioData(ab); $b('#pfn').textContent='Įkeltas: '+f.name; E.src='file'; save(); $$('#psrc .chip',box).forEach(x=>x.setAttribute('aria-pressed',x.dataset.s==='file')); if(EarPar.running){ EarPar.start('file',E.vol,st.mute,E.mono); applyAudio(); } }
      catch(err){ $b('#pfn').textContent='Nepavyko perskaityti failo. Bandykite .wav.'; } };
    $b('#pmono').setAttribute('aria-pressed',E.mono); $b('#pmono').onclick=()=>{ E.mono=!E.mono; save(); $b('#pmono').setAttribute('aria-pressed',E.mono); EarPar.setMono(E.mono); };
    $b('#pmute').onclick=()=>{ st.mute=!st.mute; $b('#pmute').setAttribute('aria-pressed',st.mute); EarPar.setVol(E.vol,st.mute); };
    $b('#pvol').oninput=e=>{ E.vol=+e.target.value; save(); EarPar.setVol(E.vol,st.mute); };
    const tl=()=>{ $b('#ptl').textContent=E.time?(st.left||E.time)+' s':'∞'; };
    $b('#ptime').oninput=e=>{ E.time=PAR_TIME[+e.target.value]; save(); st.left=E.time; tl(); };
    $b('#ptime').onchange=()=>newQ();
    const desc=()=>{ $b('#ptdesc').textContent=PAR_TYPES[E.type][1]; };
    $$('select[data-k]',box).forEach(s=>s.onchange=()=>{
      const k=s.dataset.k; E[k]=['type','res','gain','q'].includes(k)?s.value:+s.value;
      if(E.from>=E.to){ const t=E.from; E.from=E.to; E.to=t; if(E.from===E.to){ E.from=63; E.to=16000; } $('select[data-k=from]',box).value=E.from; $('select[data-k=to]',box).value=E.to; }
      save(); desc(); newQ();
    });
    EarPar.keyH=e=>{ if(/INPUT|SELECT|TEXTAREA/.test((e.target.tagName||''))&&e.key!=='Enter') return;
      if(e.key==='1') setSel('b'); else if(e.key==='2') setSel('q'); else if(e.key==='3') setSel('r');
      else if(e.key===' '){ e.preventDefault(); play(); } else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){ $b('#pchk').click(); } };
    document.addEventListener('keydown',EarPar.keyH);
    desc(); newQ(); tl();
  }
};
