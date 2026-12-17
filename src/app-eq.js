/* ===================== EKVALAIZERIO (EQ) AUSIES LAVINIMAS ===================== */
/* Rožinis triukšmas + parametrinis EQ (Web Audio peaking filtrai). Tai techninės klausos treniruotė garso inžinerijai. */
const EQ_OCT=[31.5,63,125,250,500,1000,2000,4000,8000,16000];
const EQ_HALF=[31.5,45,63,90,125,180,250,355,500,710,1000,1400,2000,2800,4000,5600,8000,11200,16000];
const EQ_THIRD=[25,31.5,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000];
const EQ_RES={oct:['1 oktava',EQ_OCT],half:['1/2 oktavos',EQ_HALF],third:['1/3 oktavos',EQ_THIRD]};
const EQ_GAINS={'12':['±12 dB',[12,-12]],'9':['±9 dB',[9,-9]],'6':['±6 dB',[6,-6]],'3':['±3 dB',[3,-3]],'mix':['Mišrus (3–12 dB)',[3,-3,6,-6,9,-9,12,-12]],'boost':['Tik stiprinimas (+9 dB)',[9]],'cut':['Tik slopinimas (−9 dB)',[-9]]};
const EQ_TYPES={id:'Dažnio atpažinimas',match:'Atitikimas (įsiminimas)',gain:'Stiprinimas / slopinimas ir dB'};
const EQ_DEF={type:'id',res:'oct',bands:1,gain:'12',q:2,from:63,to:16000};
const eqHz=f=>(f>=1000?String(f/1000).replace('.',','):String(f).replace('.',','))+(f>=1000?' kHz':' Hz');
const eqDb=g=>(g>0?'+':g<0?'−':'')+Math.abs(g)+' dB';

/* dažnių charakteristikos (žinynui ir paaiškinimams) */
const EQ_CHAR=[
  [31.5,'Sub‑bosas: juntamas kūnu, dundesys, aplinkos triukšmas, „scena“ po bosine gitara'],
  [63,'Bosas: bosinio būgno ir bosinės gitaros „svoris“, 60–100 Hz pagrindas'],
  [125,'Pilnumas / šiluma: jei per daug, „dundantis“ garsas'],
  [250,'Drumstumas (mud): per daug, garsas „užkimštas“, per mažai, plonas'],
  [500,'Dėžiškumas / „kartonas“: 400–600 Hz dažnai slopinamas'],
  [1000,'Nosiškumas ir „telefono“ skambesys, 1 kHz vidurys'],
  [2000,'Artumas / aiškumas: kalbos suprantamumas, ties 2–4 kHz ausis jautriausia'],
  [4000,'Pristatymas (presence): vokalo „priekis“, per daug skamba aštriai'],
  [8000,'Ryškumas / šnypštimas: sibiliantai (s, š), lėkštės'],
  [16000,'Oras (air): „blizgesys“, atvirumas virš 12 kHz']
];

const Eq={
  buf:null, src:null, filters:[], lvl:null, running:false,
  noise(ctx){
    if(this.buf) return this.buf;
    const n=Math.floor(ctx.sampleRate*10), b=ctx.createBuffer(2,n,ctx.sampleRate);
    for(let ch=0;ch<2;ch++){
      const d=b.getChannelData(ch); let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
      for(let i=0;i<n;i++){
        const w=Math.random()*2-1;
        b0=.99886*b0+w*.0555179; b1=.99332*b1+w*.0750759; b2=.969*b2+w*.153852; b3=.8665*b3+w*.3104856; b4=.55*b4+w*.5329522; b5=-.7616*b5-w*.016898;
        d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926;
      }
      const f=Math.floor(ctx.sampleRate*.02); for(let i=0;i<f;i++){ const k=i/f; d[i]*=k; d[n-1-i]*=k; }
    }
    return this.buf=b;
  },
  start(){
    const c=Aud.init(); if(!c) return false;
    Aud.stop(); this.stop(true);
    this.src=c.createBufferSource(); this.src.buffer=this.noise(c); this.src.loop=true;
    this.lvl=c.createGain(); this.lvl.gain.value=0; this.lvl.gain.setTargetAtTime(.38,c.currentTime,.03);
    this.filters=[0,1,2].map(()=>{ const f=c.createBiquadFilter(); f.type='peaking'; f.frequency.value=1000; f.Q.value=2; f.gain.value=0; return f; });
    let node=this.src; this.filters.forEach(f=>{ node.connect(f); node=f; }); node.connect(this.lvl); this.lvl.connect(Aud.master);
    this.src.start(); this.running=true; return true;
  },
  stop(quick){
    const c=Aud.ctx; if(!this.src||!c){ this.running=false; return; }
    const s=this.src, l=this.lvl; this.src=null; this.running=false;
    try{ l.gain.cancelScheduledValues(c.currentTime); l.gain.setTargetAtTime(0,c.currentTime,quick?.01:.04); s.stop(c.currentTime+(quick?.08:.25)); }catch(e){}
  },
  set(bands,q){
    if(!this.running) return; const t=Aud.ctx.currentTime;
    this.filters.forEach((F,i)=>{ const b=bands&&bands[i];
      if(b){ F.frequency.setTargetAtTime(b.f,t,.012); F.Q.setTargetAtTime(q,t,.012); F.gain.setTargetAtTime(b.g,t,.012); }
      else F.gain.setTargetAtTime(0,t,.012); });
  }
};

/* dažnio atsako kreivė */
function eqCurve(cv,sets,q){
  const dpr=Math.min(devicePixelRatio||1,2), W=cv.clientWidth||600, H=cv.clientHeight||150;
  cv.width=W*dpr; cv.height=H*dpr; const x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0); x.clearRect(0,0,W,H);
  const st=getComputedStyle(document.body), col=n=>st.getPropertyValue(n).trim();
  const lo=20,hi=20000, px=f=>Math.log(f/lo)/Math.log(hi/lo)*W, py=d=>H/2-d/15*(H/2-8);
  x.font='10px '+(col('--f-mono')||'monospace'); x.fillStyle=col('--muted'); x.strokeStyle=col('--line'); x.lineWidth=1;
  [31.5,63,125,250,500,1000,2000,4000,8000,16000].forEach(f=>{ x.beginPath(); x.moveTo(px(f),0); x.lineTo(px(f),H); x.stroke(); x.fillText(f>=1000?(f/1000)+'k':f,px(f)+3,H-4); });
  [-12,-6,0,6,12].forEach(d=>{ x.beginPath(); x.strokeStyle=d===0?col('--muted'):col('--line'); x.moveTo(0,py(d)); x.lineTo(W,py(d)); x.stroke(); x.fillText((d>0?'+':'')+d,3,py(d)-2); });
  const c=Aud.init(); if(!c) return;
  const N=160, fr=new Float32Array(N); for(let i=0;i<N;i++) fr[i]=lo*Math.pow(hi/lo,i/(N-1));
  sets.forEach(s=>{
    const sum=new Float32Array(N);
    s.bands.forEach(b=>{ const f=c.createBiquadFilter(); f.type='peaking'; f.frequency.value=b.f; f.Q.value=b.q||q; f.gain.value=b.g; const m=new Float32Array(N),p=new Float32Array(N); f.getFrequencyResponse(fr,m,p); for(let i=0;i<N;i++) sum[i]+=20*Math.log10(m[i]); });
    x.beginPath(); x.lineWidth=2.4; x.strokeStyle=col(s.color); x.setLineDash(s.dash?[6,4]:[]);
    for(let i=0;i<N;i++){ const X=px(fr[i]),Y=py(Math.max(-15,Math.min(15,sum[i]))); i?x.lineTo(X,Y):x.moveTo(X,Y); }
    x.stroke(); x.setLineDash([]);
  });
}

const EarEq={
  render(box,O,save){
    const E=Object.assign({},EQ_DEF,O.eq||{}); O.eq=E;
    let listen='eq', Q=null, mine=[], revealed=false, picked=[];
    const gridOf=()=>{ let g=EQ_RES[E.res][1].filter(f=>f>=E.from&&f<=E.to); if(g.length<3){ g=EQ_RES[E.res][1].slice(); } return g; };
    const sel=(label,key,opts,num)=>'<label class="fld"><span class="lbl">'+label+'</span><select data-k="'+key+'">'+opts.map(([v,l])=>'<option value="'+v+'"'+(String(E[key])===String(v)?' selected':'')+'>'+l+'</option>').join('')+'</select></label>';
    box.innerHTML='<div class="eqset">'+
      sel('Užduoties tipas','type',Object.entries(EQ_TYPES))+
      sel('Dažnių skiriamoji geba','res',Object.entries(EQ_RES).map(([k,v])=>[k,v[0]]))+
      sel('Juostų skaičius','bands',[1,2,3].map(n=>[n,n===1?'Viena juosta':n+' juostos']))+
      sel('Stiprinimo kombinacija','gain',Object.entries(EQ_GAINS).map(([k,v])=>[k,v[0]]))+
      sel('Q','q',[0.7,1,2,4,8].map(v=>[v,String(v).replace('.',',')]))+
      sel('Dažnių diapazonas nuo','from',EQ_OCT.map(f=>[f,eqHz(f)]))+
      sel('iki','to',EQ_OCT.map(f=>[f,eqHz(f)]))+
      '</div><p class="muted" style="font-size:13px;margin:10px 0 0">Prieš pradėdami sureguliuokite garsą iki saugaus lygio. Ausinės duoda tikslesnius rezultatus nei kolonėlės.</p><div id="eqq" style="margin-top:14px"></div>';
    $$('select[data-k]',box).forEach(s=>s.onchange=()=>{
      const k=s.dataset.k; E[k]=(k==='res'||k==='gain'||k==='type')?s.value:+s.value;
      if(E.from>=E.to){ const t=E.from; E.from=E.to; E.to=t; if(E.from===E.to){ E.from=63; E.to=16000; } $$('select[data-k=from]',box)[0].value=E.from; $$('select[data-k=to]',box)[0].value=E.to; }
      save(); newQ();
    });
    const out=$('#eqq',box);
    const nb=()=>E.type==='gain'?1:E.bands;
    const state={n:0,ok:0,streak:0};
    const pickRand=a=>a[Math.floor(Math.random()*a.length)];
    function newQ(){
      const g=gridOf(), n=nb(), fs=[]; const pool=g.slice();
      while(fs.length<n&&pool.length){ const f=pool.splice(Math.floor(Math.random()*pool.length),1)[0]; fs.push(f); }
      fs.sort((a,b)=>a-b);
      Q={bands:fs.map(f=>({f,g:pickRand(EQ_GAINS[E.gain][1])})),grid:g};
      revealed=false; picked=[]; mine=Q.bands.map(()=>Math.floor(g.length/2)); listen=E.type==='match'?'eq':'eq';
      draw(); apply();
    }
    const mineBands=()=>Q.bands.map((b,i)=>({f:Q.grid[mine[i]],g:b.g}));
    function apply(){
      if(!Eq.running) return;
      if(listen==='orig') Eq.set([],E.q); else if(listen==='mine') Eq.set(mineBands(),E.q); else Eq.set(Q.bands,E.q);
    }
    function head(){
      const tgt=E.type==='match'?[['eq','Tikslas'],['mine','Mano'],['orig','Originalas']]:[['orig','Originalas'],['eq','Su EQ']];
      return '<div class="row" style="justify-content:space-between"><span class="lbl">'+EQ_TYPES[E.type]+'</span><span class="muted mono">'+state.ok+'/'+state.n+' · serija '+state.streak+'</span></div>'+
        '<div class="earcard eqcard'+(Eq.running?' playing':'')+'" id="earcard"><button class="playbtn" id="eqplay" type="button" aria-label="'+(Eq.running?'Sustabdyti':'Groti')+'">'+(Eq.running?'■':'▶')+'</button><div class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>'+
        '<div><div class="lbl">Rožinis triukšmas</div><div class="seg" style="margin-top:6px" id="lsn">'+tgt.map(([k,l])=>'<button class="chip" type="button" data-l="'+k+'" aria-pressed="'+(listen===k)+'">'+l+'</button>').join('')+'</div></div></div>';
    }
    function draw(){
      let h=head();
      const g=Q.grid;
      if(E.type==='id'){
        h+='<p class="muted" style="margin:12px 0 6px">Pasirinkite '+(nb()===1?'dažnį':nb()+' dažnius')+', kuriuos paryškino arba prislopino EQ. Perjunkite Originalą ir Su EQ.</p><div class="eqgrid">'+
          g.map(f=>{ let c='fq'; if(revealed){ const isT=Q.bands.some(b=>b.f===f), isP=picked.includes(f); if(isT) c+=' ok'; else if(isP) c+=' no'; } else if(picked.includes(f)) c+=' on';
            return '<button type="button" class="'+c+'" data-f="'+f+'"'+(revealed?' disabled':'')+'>'+eqHz(f)+'</button>'; }).join('')+'</div>'+
          (revealed?'':'<div class="row" style="margin-top:12px"><button class="btn" id="eqchk" type="button"'+(picked.length===nb()?'':' disabled')+'>Tikrinti</button><span class="muted" style="font-size:13px">Pasirinkta '+picked.length+' / '+nb()+'</span></div>');
      } else if(E.type==='match'){
        h+='<p class="muted" style="margin:12px 0 6px">Paklausykite „Tikslas“, tada „Mano“ ir pastumdykite slankiklį, kol skambesys sutaps. Gali padėti klausymasis pakaitomis.</p>'+
          Q.bands.map((b,i)=>'<div class="msl"><span class="lbl">Juosta '+(i+1)+' · '+eqDb(b.g)+'</span><input type="range" min="0" max="'+(g.length-1)+'" value="'+mine[i]+'" data-i="'+i+'" aria-label="Juostos '+(i+1)+' dažnis"'+(revealed?' disabled':'')+'><b class="mono" id="mv'+i+'">'+eqHz(g[mine[i]])+'</b></div>').join('')+
          (revealed?'':'<div class="row" style="margin-top:12px"><button class="btn" id="eqchk" type="button">Tikrinti</button></div>');
      } else {
        const gs=EQ_GAINS[E.gain][1].slice().sort((a,b)=>b-a);
        h+='<p class="muted" style="margin:12px 0 6px">Dažnis: <b class="mono">'+eqHz(Q.bands[0].f)+'</b>. Ar jis paryškintas, ar prislopintas, ir kiek dB?</p><div class="optgrid">'+
          gs.map(v=>{ let c='opt'; if(revealed){ if(v===Q.bands[0].g) c+=' ok'; else if(picked[0]===v) c+=' no'; } return '<button type="button" class="'+c+'" data-g="'+v+'"'+(revealed?' disabled':'')+'>'+(v>0?'Stiprinimas ':'Slopinimas ')+eqDb(v)+'</button>'; }).join('')+'</div>';
      }
      h+='<div id="eqfb"></div>';
      out.innerHTML=h; bind();
      if(revealed) showFb();
    }
    function bind(){
      $('#eqplay',out).onclick=()=>{ if(Eq.running){ Eq.stop(); } else { if(!Eq.start()) return; apply(); } draw(); };
      $$('#lsn .chip',out).forEach(b=>b.onclick=()=>{ listen=b.dataset.l; $$('#lsn .chip',out).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); if(!Eq.running){ if(Eq.start()){ apply(); draw(); } } else apply(); });
      $$('.eqgrid .fq',out).forEach(b=>b.onclick=()=>{ if(revealed) return; const f=+b.dataset.f; const i=picked.indexOf(f); if(i>=0) picked.splice(i,1); else { if(picked.length>=nb()) picked.shift(); picked.push(f); } draw(); });
      $$('.msl input',out).forEach(r=>r.oninput=()=>{ mine[+r.dataset.i]=+r.value; $('#mv'+r.dataset.i,out).textContent=eqHz(Q.grid[+r.value]); if(listen==='mine') apply(); });
      $$('[data-g]',out).forEach(b=>b.onclick=()=>{ picked=[+b.dataset.g]; finish(picked[0]===Q.bands[0].g); });
      const chk=$('#eqchk',out); if(chk) chk.onclick=()=>{
        if(E.type==='id') finish(Q.bands.every(b=>picked.includes(b.f))&&picked.length===Q.bands.length);
        else { const tol=E.res==='oct'?0:1; finish(Q.bands.every((b,i)=>Math.abs(Q.grid.indexOf(b.f)-mine[i])<=tol)); }
      };
    }
    function finish(ok){
      revealed=true; state.n++; if(ok){state.ok++;state.streak++;} else state.streak=0; Store.bump('ear_eq_'+E.type,ok); state.last=ok; draw();
    }
    function showFb(){
      const ok=state.last, fb=$('#eqfb',out);
      const desc=Q.bands.map(b=>'<b>'+eqHz(b.f)+'</b> ('+eqDb(b.g)+')').join(', ');
      let extra='';
      if(E.type==='match'){ const g=Q.grid; extra=' Jūsų pasirinkimas: '+mine.map(i=>'<b>'+eqHz(g[i])+'</b>').join(', ')+'.'; }
      const ch=Q.bands.map(b=>EQ_CHAR.reduce((a,c)=>Math.abs(Math.log(c[0]/b.f))<Math.abs(Math.log(a[0]/b.f))?c:a)[1]).filter((v,i,a)=>a.indexOf(v)===i);
      fb.innerHTML='<div class="verdict '+(ok?'ok':'no')+'">'+(ok?'Teisingai!':'Neteisingai.')+'</div><div class="hint" style="margin-top:8px">Teisingas atsakymas: '+desc+', Q = '+String(E.q).replace('.',',')+'.'+extra+'<br><span class="muted">Apie šį dažnių rajoną: '+ch.join(' · ')+'</span></div>'+
        '<canvas class="eqcv" id="eqcv" aria-label="EQ kreivė"></canvas><div class="muted" style="font-size:12px">'+(E.type==='match'?'Ištisinė linija: tikslas. Punktyrinė: jūsų pasirinkimas.':'EQ kreivė.')+'</div>'+
        '<div class="row" style="margin-top:12px"><button class="btn" id="eqnext" type="button">Kitas</button></div>';
      const sets=[{bands:Q.bands,color:'--acc'}]; if(E.type==='match') sets.push({bands:mineBands(),color:'--muted',dash:true});
      eqCurve($('#eqcv',out),sets,E.q);
      $('#eqnext',out).onclick=newQ; $('#eqnext',out).focus({preventScroll:true});
    }
    newQ();
  },
  demo(f,cb){
    if(!Eq.start()) return; Eq.set([],2);
    clearTimeout(this.t1); clearTimeout(this.t2);
    this.t1=setTimeout(()=>Eq.set([{f,g:9}],2),1100);
    this.t2=setTimeout(()=>{ Eq.stop(); if(cb) cb(); },3200);
  }
};
