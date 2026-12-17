/* ===================== AUSIES LAVINIMAS ===================== */
/* Garsas sintezuojamas naršyklėje (Web Audio), todėl veikia be interneto ir be YouTube. */
const Aud={
  ctx:null, live:[], tm:0,
  init(){
    if(!this.ctx){
      const C=window.AudioContext||window.webkitAudioContext; if(!C) return null;
      this.ctx=new C(); this.master=this.ctx.createGain(); this.master.gain.value=.55;
      const comp=this.ctx.createDynamicsCompressor(); this.master.connect(comp); comp.connect(this.ctx.destination);
    }
    if(this.ctx.state==='suspended') this.ctx.resume();
    return this.ctx;
  },
  stop(){
    clearTimeout(this.tm);
    const c=this.ctx; if(!c) return;
    this.live.forEach(n=>{ try{ n.g.gain.cancelScheduledValues(c.currentTime); n.g.gain.setTargetAtTime(0,c.currentTime,.03); n.o.forEach(o=>o.stop(c.currentTime+.25)); }catch(e){} });
    this.live=[];
  },
  tone(m,t,d,v){
    const c=this.ctx, f=440*Math.pow(2,(m-69)/12), g=c.createGain();
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.02); g.gain.exponentialRampToValueAtTime(.0008,t+d);
    g.connect(this.master);
    const o=[[ 'triangle',1,1 ],[ 'sine',2,.28 ],[ 'sine',3,.1 ]].map(([ty,mul,amp])=>{
      const os=c.createOscillator(), og=c.createGain(); os.type=ty; os.frequency.value=f*mul; og.gain.value=amp;
      os.connect(og); og.connect(g); os.start(t); os.stop(t+d+.05); return os;
    });
    this.live.push({g,o});
  },
  /* events: [{m:[midi...], at:sekundės, d:trukmė}] */
  play(events,onStart,onEnd){
    const c=this.init(); if(!c) return 0;
    this.stop(); if(typeof Eq!=='undefined') Eq.stop(true);
    const t0=c.currentTime+.06; let end=0;
    events.forEach(e=>{ const v=.42/Math.sqrt(e.m.length); e.m.forEach(m=>this.tone(m,t0+e.at,e.d,v)); end=Math.max(end,e.at+e.d); });
    if(onStart) onStart();
    this.tm=setTimeout(()=>{ if(onEnd) onEnd(); },(end+.1)*1000);
    return end;
  }
};

const EAR_IV=[
  [1,'Mažoji sekunda','„Ryklio“ (Jaws) tema'],
  [2,'Didžioji sekunda','„Happy Birthday“ pirmi du garsai'],
  [3,'Mažoji tercija','„Greensleeves“ pradžia'],
  [4,'Didžioji tercija','„When the Saints Go Marching In“ pradžia'],
  [5,'Grynoji kvarta','„Here Comes the Bride“ pradžia'],
  [6,'Tritonas','„The Simpsons“ pradžia; skamba nestabiliai, viduramžiais vadintas „velnio intervalu“'],
  [7,'Grynoji kvinta','„Žvaigždutė“ (Twinkle, Twinkle) pradžia'],
  [8,'Mažoji seksta','„The Entertainer“ (Joplin) pradžia'],
  [9,'Didžioji seksta','„My Bonnie Lies Over the Ocean“ pradžia'],
  [10,'Mažoji septima','„Somewhere“ (West Side Story) pradžia'],
  [11,'Didžioji septima','„Take On Me“ priedainis; labai įtempta, trokšta skiriamosios tonikos'],
  [12,'Grynoji oktava','„Somewhere Over the Rainbow“ pradžia']
];
const EAR_IV_SETS={easy:[3,4,5,7,12],mid:[2,3,4,5,7,8,9,12],all:[1,2,3,4,5,6,7,8,9,10,11,12]};

const EAR_CH=[
  ['maj','Mažorinis trigarsis',[0,4,7],'didžioji tercija + mažoji tercija; šviesus, stabilus'],
  ['min','Minorinis trigarsis',[0,3,7],'mažoji tercija + didžioji tercija; tamsesnis, švelnus'],
  ['dim','Sumažintas trigarsis',[0,3,6],'dvi mažosios tercijos; įtempta, nestabilu'],
  ['aug','Padidintas trigarsis',[0,4,8],'dvi didžiosios tercijos; „plaukiojantis“, be aiškios tonikos (mėgo impresionistai)'],
  ['dom7','Dominantseptakordas',[0,4,7,10],'mažorinis trigarsis + mažoji septima; trokšta išsispręsti į toniką'],
  ['maj7','Didysis septakordas',[0,4,7,11],'mažorinis trigarsis + didžioji septima; minkštas, „džiazinis“'],
  ['min7','Minorinis septakordas',[0,3,7,10],'minorinis trigarsis + mažoji septima'],
  ['hdim','Pusiau sumažintas septakordas',[0,3,6,10],'sumažintas trigarsis + mažoji septima; vadinamasis „Tristano“ tipo skambesys'],
  ['sus4','Sus4 (kvartos užlaikymas)',[0,5,7],'tercija pakeista kvarta; atviras, neapibrėžtas']
];
const EAR_CH_SETS={easy:['maj','min','dim','aug'],mid:['maj','min','dim','aug','dom7','maj7','min7'],all:EAR_CH.map(x=>x[0])};

const EAR_SC=[
  ['major','Mažorinė gama (joninė)',[0,2,4,5,7,9,11,12],'šviesi, įprasta tonalumo sistema'],
  ['minor','Natūralus minoras (eolinė)',[0,2,3,5,7,8,10,12],'mažoji tercija, seksta ir septima'],
  ['harm','Harmoninis minoras',[0,2,3,5,7,8,11,12],'kilusi didžioji septima; tarp 6 ir 7 laipsnių yra padidinta sekunda'],
  ['dor','Dorinis modusas',[0,2,3,5,7,9,10,12],'minoras su didžiąja seksta; džiazas, tautinė muzika'],
  ['phr','Frigų modusas',[0,1,3,5,7,8,10,12],'mažoji sekunda virš tonikos; „ispaniškas“ skambesys'],
  ['lyd','Lidų modusas',[0,2,4,6,7,9,11,12],'mažoras su padidinta kvarta; „sapnuojantis“ skambesys'],
  ['mix','Miksolidų modusas',[0,2,4,5,7,9,10,12],'mažoras su mažąja septima'],
  ['mel','Melodinis minoras (kylantis)',[0,2,3,5,7,9,11,12],'minoras su didžiąja seksta ir septima'],
  ['wt','Visatonė gama',[0,2,4,6,8,10,12],'vien sveiki tonai, 6 garsai, nėra tonikos pojūčio; Debussy, impresionistai'],
  ['oct','Oktatonika (pustonis–tonas)',[0,1,3,4,6,7,9,10,12],'8 garsai, kaitaliojasi pustonis ir tonas; Stravinskis, Rimskis-Korsakovas, Messiaenas (2-asis ribotos transpozicijos modusas)'],
  ['pent','Pentatonika',[0,2,4,7,9,12],'5 garsai be pustonių; Debussy, tautinė muzika'],
  ['chr','Chromatinė gama',[0,1,2,3,4,5,6,7,8,9,10,11,12],'visi 12 pustonių; Wagneris, vėliau dodekafonija']
];
const EAR_SC_SETS={easy:['major','minor','harm','wt','chr','pent'],mid:['major','minor','harm','dor','phr','lyd','mix','wt'],all:EAR_SC.map(x=>x[0])};

const EAR_XX=[
  ['maj','Mažorinis trigarsis (palyginimui)',[0,4,7],'tradicinis tonalus skambesys, nuo kurio XX a. kompozitoriai tolo'],
  ['quart','Kvartų akordas',[0,5,10,15],'kvartinė harmonija: Hindemithas, Skriabinas, Šenbergo Kamerinė simfonija Nr. 1; tercinė struktūra pakeista kvartine'],
  ['clust','Tonų klasteris',[0,1,2,3,4],'gretimų garsų „krūva“: Henry Cowellas, Ivesas, Pendereckis, Ligeti („Atmosphères“)'],
  ['tris','Tristano akordas',[0,6,10,15],'F–H–Dis–Gis, pirmas Wagnerio „Tristano ir Izoldos“ preliudijos akordas; chromatizmas ir tonalumo irimas'],
  ['petr','Petruškos akordas',[0,4,6,7,10,13],'C-dur + Fis-dur vienu metu: Stravinskio „Petruška“, politonalumas'],
  ['myst','Mistinis akordas',[0,6,10,16,21,26],'Skriabino „Prometėjas“; kvartinis, ne tercinis darinys'],
  ['wtc','Visatonis akordas',[0,2,4,6,8],'Debussy ir impresionistų „plaukiojantis“ skambesys']
];

/* garsų sekų kūrėjai */
const earRoot=()=>48+Math.floor(Math.random()*15);
const evInterval=(root,iv,dir)=>{
  if(dir==='harm') return [{m:[root,root+iv],at:0,d:2}];
  const a=dir==='down'?root+iv:root, b=dir==='down'?root:root+iv;
  return [{m:[a],at:0,d:1},{m:[b],at:.8,d:1.3}];
};
const evChord=(root,arr,sty)=> sty==='arp'
  ? arr.map((x,i)=>({m:[root+x],at:i*.42,d:2.1-i*.1})).concat([{m:arr.map(x=>root+x),at:arr.length*.42+.15,d:2}])
  : [{m:arr.map(x=>root+x),at:0,d:2.4}];
const evScale=(root,arr)=>arr.map((x,i)=>({m:[root+x],at:i*.36,d:.7}));
const evBlock=(root,arr)=>[{m:arr.map(x=>root+x),at:0,d:2.8}];

const EAR_CARD='<div class="earcard" id="earcard"><button class="playbtn" id="eplay" type="button" aria-label="Groti dar kartą">▶</button><div class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div><div class="lbl">Klausykite</div><div class="muted" style="font-size:14px">Spauskite ▶, kad pakartotumėte</div></div></div>';
function earAfter(getEvents,auto){
  return el=>{
    const card=$('#earcard',el), btn=$('#eplay',el);
    const go=()=>{ Aud.play(getEvents(),()=>card.classList.add('playing'),()=>card.classList.remove('playing')); };
    btn.onclick=go;
    const act=navigator.userActivation?navigator.userActivation.hasBeenActive:true;
    if(auto!==false&&act) setTimeout(go,120);
  };
}
function earQuestion(items,correct,title,eventsFn,explainHtml){
  const opts=items.map(x=>({t:x[1],ok:x[0]===correct[0]}));
  return {prompt:EAR_CARD,options:opts,cls:'optgrid',explain:explainHtml,after:earAfter(eventsFn)};
}

const Ear={
  area:'ear',
  leave(){ Aud.stop(); Eq.stop(true); },
  render(el,sub){
    const O=Object.assign({ivdir:'mix',ivlvl:'easy',chlvl:'easy',chsty:'block',scl:'easy'},Store.get('ear',{}));
    const save=()=>Store.set('ear',O);
    const tabs=[['','Intervalai'],['akordai','Akordai'],['gamos','Gamos ir modusai'],['xx','XX a. skambesiai'],['zinynas','Žinynas']];
    if(sub==='eq'){ location.hash='#/elektra/eq'; return; }
    Eq.stop(true); const mode=['akordai','gamos','xx','eq','zinynas'].includes(sub)?sub:'int';
    el.innerHTML='<div><h2>Ausies lavinimas</h2><p class="sub">Techninis klausos lavinimas: intervalai, akordai, gamos, XX a. skambesiai. EQ dažnių atpažinimas perkeltas į skiltį „Muzikos tech“. Garsas sintezuojamas čia pat, interneto nereikia.</p></div>'+
      subtabs('ausis',tabs,sub||'')+'<section class="card" id="ear"></section>';
    const box=$('#ear',el);
    const chips=(label,key,items)=>'<div class="fld"><span class="lbl">'+label+'</span><div class="seg" style="margin-top:6px" data-key="'+key+'">'+items.map(([k,l])=>'<button class="chip" type="button" data-k="'+k+'" aria-pressed="'+(O[key]===k)+'">'+l+'</button>').join('')+'</div></div>';
    let mount=null;
    const bindChips=()=>$$('.seg[data-key]',box).forEach(s=>$$('.chip',s).forEach(b=>b.onclick=()=>{ Aud.init(); O[s.dataset.key]=b.dataset.k; save(); $$('.chip',s).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); mount(); }));
    const shell=(settings)=>{ box.innerHTML='<div class="grid g2" style="margin-bottom:14px">'+settings+'</div><div id="eq"></div>'; bindChips(); };
    const run=(gen,key,title)=>{ Aud.stop(); quizRun($('#eq',box),gen,key,title); };

    if(mode==='int'){
      shell(chips('Kryptis','ivdir',[['up','Kylantis'],['down','Krintantis'],['harm','Kartu'],['mix','Mišrus']])+chips('Sudėtingumas','ivlvl',[['easy','Lengvas (5)'],['mid','Vidutinis (8)'],['all','Visi 12']]));
      mount=()=>run(()=>{
        const set=EAR_IV.filter(x=>EAR_IV_SETS[O.ivlvl].includes(x[0]));
        const q=pick(set), root=earRoot();
        const dir=O.ivdir==='mix'?pick(['up','down','harm']):O.ivdir;
        const dn={up:'kylantis',down:'krintantis',harm:'kartu (harmoninis)'}[dir];
        const ex='<b>'+q[1]+'</b> ('+q[0]+' pustoniai, '+dn+'). Atminties kabliukas (kylantis): '+q[2]+'.';
        return earQuestion(set,q,'int',()=>evInterval(root,q[0],dir),ex);
      },'ear_int','Intervalai');
    } else if(mode==='akordai'){
      shell(chips('Sudėtingumas','chlvl',[['easy','Trigarsiai (4)'],['mid','+ septakordai (7)'],['all','Visi 9']])+chips('Skambesys','chsty',[['block','Akordas'],['arp','Arpedžio + akordas']]));
      mount=()=>run(()=>{
        const set=EAR_CH.filter(x=>EAR_CH_SETS[O.chlvl].includes(x[0]));
        const q=pick(set), root=earRoot();
        const ex='<b>'+q[1]+'</b>: '+q[3]+'. Struktūra nuo pagrindo (pustoniais): '+q[2].join('–')+'.';
        return earQuestion(set.map(x=>[x[0],x[1]]),[q[0]],'ch',()=>evChord(root,q[2],O.chsty),ex);
      },'ear_chord','Akordai');
    } else if(mode==='gamos'){
      shell(chips('Sudėtingumas','scl',[['easy','Pagrindinės (6)'],['mid','+ modusai (8)'],['all','Visos 12']]));
      mount=()=>run(()=>{
        const set=EAR_SC.filter(x=>EAR_SC_SETS[O.scl].includes(x[0]));
        const q=pick(set), root=earRoot();
        const ex='<b>'+q[1]+'</b>: '+q[3]+'. Žingsniai pustoniais: '+q[2].slice(1).map((x,i)=>x-q[2][i]).join('–')+'.';
        return earQuestion(set.map(x=>[x[0],x[1]]),[q[0]],'sc',()=>evScale(root,q[2]),ex);
      },'ear_scale','Gamos ir modusai');
    } else if(mode==='xx'){
      shell('<div class="fld"><span class="lbl">Skirta egzaminui</span><p class="muted" style="margin:6px 0 0;font-size:14px">Atpažinkite būdingus XX a. skambesius: kvartinę harmoniją, klasterį, Tristano, Petruškos ir mistinį akordus.</p></div>');
      mount=()=>run(()=>{
        const q=pick(EAR_XX), root=earRoot()-6;
        const ex='<b>'+q[1]+'</b>: '+q[3]+'.';
        return earQuestion(EAR_XX.map(x=>[x[0],x[1]]),[q[0]],'xx',()=>evBlock(root,q[2]),ex);
      },'ear_xx','XX a. skambesiai');
    }

    if(mode==='eq'){
      EarEq.render(box,O,save);
    } else if(mode==='zinynas'){
      const items=[]; const reg=ev=>items.push(ev)-1;
      const sect=(t,rows)=>'<h3 style="margin:18px 0 8px">'+t+'</h3><div class="earref">'+rows.join('')+'</div>';
      const row=(name,note,evs)=>'<div class="erow"><button class="ibtn" type="button" data-p="'+reg(evs)+'" aria-label="Groti: '+esc(name)+'">▶</button><div><b>'+esc(name)+'</b><div class="muted" style="font-size:13px">'+esc(note)+'</div></div></div>';
      const R=60;
      box.innerHTML='<p class="muted" style="margin:0">Paspauskite ▶ ir išgirsite pavyzdį. Pirmiausia klausykite, tada eikite į užduotis.</p>'+
        sect('Intervalai (kylantys)',EAR_IV.map(x=>row(x[1],x[2],evInterval(R,x[0],'up'))))+
        sect('Akordai',EAR_CH.map(x=>row(x[1],x[3],evChord(R,x[2],'block'))))+
        sect('Gamos ir modusai',EAR_SC.map(x=>row(x[1],x[3],evScale(R,x[2]))))+
        sect('XX a. skambesiai',EAR_XX.map(x=>row(x[1],x[3],evBlock(R-6,x[2]))))+
        '<h3 style="margin:18px 0 8px">EQ dažniai (rožinis triukšmas, +9 dB, Q 2)</h3><p class="muted" style="margin:0 0 8px;font-size:14px">Girdėsite 1 s originalo, tada paryškintą dažnių rajoną.</p><div class="earref">'+
        EQ_CHAR.map(c=>'<div class="erow"><button class="ibtn" type="button" data-eq="'+c[0]+'" aria-label="Groti EQ pavyzdį '+eqHz(c[0])+'">▶</button><div><b>'+eqHz(c[0])+'</b><div class="muted" style="font-size:13px">'+esc(c[1])+'</div></div></div>').join('')+'</div>';
      $$('[data-p]',box).forEach(b=>b.onclick=()=>Aud.play(items[+b.dataset.p]));
      $$('[data-eq]',box).forEach(b=>b.onclick=()=>EarEq.demo(+b.dataset.eq));
    } else mount();
  }
};
/* skiltis „Ausis“ panaikinta; kodas paliktas tik bendroms funkcijoms */
Views.ausis={area:'home',render(el){ location.replace('#/'); },leave(){}};
