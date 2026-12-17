/* ===================== MUZIKOS ISTORIJA: 20 KLAUSIMŲ ===================== */
function musTabs(cur){return '<div class="subtabs scroll" style="margin-bottom:14px"><a href="#/muzika"'+(cur==='q'?' aria-current="page"':'')+'>20 klausimų</a><a href="#/egzaminas"'+(cur==='e'?' aria-current="page"':'')+'>Egzaminas: tvarka, rubrika, simuliatorius</a></div>';}
const Music={
  area:'music',
  render(el,arg){
    const learned=Store.get('learned',{}); const open=arg&&!isNaN(+arg)?+arg:null;
    const groups=[...new Set(MQA.map(q=>q.g))];
    const cnt=Object.keys(learned).filter(k=>learned[k]).length;
    el.innerHTML=musTabs('q')+'<div class="row" style="justify-content:space-between;align-items:flex-end"><div><h2>Muzikos istorija: 20 klausimų</h2><p class="sub">Atsakymų planai pagal egzamino rubriką: esmė, sąvokos, pavyzdžiai, palyginimas.</p></div><div style="min-width:200px"><div class="muted mono" style="font-size:13px" id="prog">Išmokta '+cnt+' / 20</div><div class="bar" style="margin-top:6px"><i id="progb" style="width:'+cnt/20*100+'%"></i></div></div></div>'+
    '<div class="note card" style="padding:12px 14px;font-size:14px"><strong>Pastaba.</strong> Tai mokymosi planai, sudaryti pagal klausimų sąrašą ir XX a. muzikos istoriją (šaltiniai: Nakas, Griffiths, Taruskin, Ross, Hanning ir Burkholder). Datas ir faktus palyginkite su paskaitų užrašais ir savo literatūra.</div>'+
    '<div class="row"><input type="text" id="qs" placeholder="Ieškoti: kompozitorius, sąvoka, kūrinys..." style="max-width:380px"><div class="seg" id="qf"><button class="chip" type="button" data-f="all" aria-pressed="true">Visi</button><button class="chip" type="button" data-f="todo" aria-pressed="false">Neišmokti</button><button class="chip" type="button" data-f="done" aria-pressed="false">Išmokti</button></div></div>'+
    '<div class="qgrid" id="ql"></div>';
    let flt='all', term='';
    const draw=()=>{
      const L=Store.get('learned',{});
      const list=MQA.filter(q=>{
        if(flt==='todo'&&L[q.n]) return false; if(flt==='done'&&!L[q.n]) return false;
        if(term){const hay=norm([q.q,q.g,q.essence,q.pts.join(' '),q.terms.join(' '),q.ex.map(e=>e.join(' ')).join(' ')].join(' ')); return norm(term).split(' ').every(w=>hay.includes(w));}
        return true;});
      $('#ql',el).innerHTML=list.length?list.map(q=>this.row(q,L[q.n],open===q.n)).join(''):'<p class="muted">Nieko nerasta.</p>';
      $$('[data-learn]',el).forEach(b=>b.onclick=()=>{const L2=Store.get('learned',{}); L2[b.dataset.learn]=!L2[b.dataset.learn]; Store.set('learned',L2); const c=Object.keys(L2).filter(k=>L2[k]).length; $('#prog',el).textContent='Išmokta '+c+' / 20'; $('#progb',el).style.width=c/20*100+'%'; draw();});
      if(open!==null){const t=$('#q'+open,el); if(t){t.open=true; setTimeout(()=>t.scrollIntoView({block:'start'}),50);}}
    };
    draw();
    $('#qs',el).addEventListener('input',e=>{term=e.target.value;this._keep=true;draw();});
    $$('#qf button',el).forEach(b=>b.onclick=()=>{flt=b.dataset.f;$$('#qf button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));draw();});
  },
  row(q,done,open){
    return '<details class="qrow'+(done?' done':'')+'" id="q'+q.n+'"'+(open?' open':'')+'><summary><span class="n">'+q.n+'</span><span class="t">'+esc(q.q)+'</span><span class="x"><span class="tag">'+esc(q.g)+'</span>'+(done?'<span class="tag acc">išmokta</span>':'')+'</span></summary><div class="in">'+
    '<div class="ess"><strong>Esmė.</strong> '+esc(q.essence)+'</div>'+
    '<h4>Atsakymo planas</h4><ul>'+q.pts.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ul>'+
    '<h4>Sąvokos</h4><div class="chips" style="margin:6px 0 12px">'+q.terms.map(t=>'<span class="tag acc">'+esc(t)+'</span>').join('')+'</div>'+
    '<h4>Pavyzdžiai (kompozitorius, kūrinys)</h4><ul class="exl">'+q.ex.map(e=>'<li><strong>'+esc(e[0])+'</strong> – '+esc(e[1])+(e[2]?' <span class="muted">('+esc(e[2])+')</span>':'')+'</li>').join('')+'</ul>'+
    '<h4>Palyginimas</h4><p>'+esc(q.cmp)+'</p>'+
    '<div class="row" style="margin-top:10px"><button class="btn sm" data-learn="'+q.n+'" type="button">'+(done?'Atžymėti':'Pažymėti kaip išmokta')+'</button>'+(q.topic>=0?'<a class="btn sm alt" style="text-decoration:none" href="#/klausymas/sarasas/'+q.topic+'">Klausyti temos kūrinių</a>':'')+'<a class="btn sm alt" style="text-decoration:none" href="#/egzaminas/'+q.n+'">Treniruotis atsakyti</a></div></div></details>';
  }
};
Views.muzika=Music;

/* ===================== EGZAMINAS ===================== */
const RUBRIC=[
 {k:'Temos supratimas',max:2,step:1,desc:['0 – tema nesuprasta arba klaidinga','1 – tema suprasta, bet paaiškinimas paviršutiniškas','2 – aiškiai paaiškinta pagrindinė esmė']},
 {k:'Muzikos sąvokos',max:1,step:1,desc:['0 – sąvokų nėra arba neteisingos','1 – teisingai vartojamos sąvokos']},
 {k:'Pavyzdžiai (kompozitoriai / kūriniai)',max:1,step:1,desc:['0 – pavyzdžių nėra','1 – paminėtas bent 1 tinkamas pavyzdys']},
 {k:'Analizė / palyginimas / kontekstas',max:0.5,step:0.5,desc:['0 – tik faktų išvardijimas','0,5 – įvardytas skirtumas, panašumas ar platesnis kontekstas']},
 {k:'Aiškumas ir struktūra',max:0.5,step:0.5,desc:['0 – chaotiškas, sunkiai suprantamas','0,5 – aiškus, nuoseklus']}
];
const Exam={
  area:'music', sim:null,
  render(el,arg){
    const dates=Store.get('dates',{});
    el.innerHTML=musTabs('e')+'<div><h2>Muzikos istorijos egzaminas</h2><p class="sub">Tvarka, vertinimo kriterijai ir simuliatorius galioja tik <strong>XX a. muzikos istorijos</strong> egzaminui. Logikos ir elektrofizikos (muzikos technologijų įvado) atsiskaitymams jų netaikykite.</p></div>'+
    '<div class="grid g2"><section class="card"><h3>Muzikos istorijos egzamino tvarka</h3><ul style="margin:10px 0 0;padding-left:20px"><li>Studentas išsitraukia <strong>2 klausimus</strong> iš bendro 20 klausimų sąrašo.</li><li>Atsako žodžiu.</li><li>Rekomenduojama <strong>5–7 min.</strong> vienam klausimui.</li><li>Maksimalus įvertinimas: <strong>10 balų</strong> (1 klausimas = iki 5 balų).</li></ul></section>'+
    '<section class="card"><h3>Visų egzaminų datos</h3><p class="sub">Pagal tvarkaraštį: muzikos istorija 2027-01-05, 13:30–15:00, aud. 106. Logikos pagrindai 2027-01-07, 11:00–12:30 arba 13:30–15:00, aud. 016. Muzikos technologijų įvadas (elektrofizika) 2027-01-18, 15:00–16:30, aud. 209. Datas galite pakeisti.</p><div class="grid g2" style="margin-top:10px"><div class="fld"><label class="lbl" for="dm">Muzikos istorija</label><input type="date" id="dm" value="'+esc(dates.music||'')+'"></div><div class="fld"><label class="lbl" for="de">Elektrofizika (muzikos technologijų įvadas)</label><input type="date" id="de" value="'+esc(dates.el||'')+'"></div><div class="fld"><label class="lbl" for="dl">Logika</label><input type="date" id="dl" value="'+esc(dates.logic||'')+'"></div></div><div class="muted" id="dleft" style="margin-top:8px;font-size:14px"></div></section></div>'+
    '<section class="card"><h3>Muzikos istorijos vertinimo rubrika (1 klausimas = 5 balai)</h3><div class="scroll" style="margin-top:8px"><table><thead><tr><th>Kategorija</th><th>Balai</th><th>Lygiai</th></tr></thead><tbody>'+RUBRIC.map(r=>'<tr><td>'+esc(r.k)+'</td><td class="mono">'+String(r.max).replace('.',',')+'</td><td>'+r.desc.map(esc).join('<br>')+'</td></tr>').join('')+'</tbody></table></div><p class="muted" style="margin-top:10px;font-size:14px">Kiekvienas klausimas vertinamas pagal tas pačias 5 kategorijas: 2 + 1 + 1 + 0,5 + 0,5 = 5.</p></section>'+
    '<section class="card" id="simcard"></section>'+
    '<section class="card"><h3>Literatūros šaltiniai</h3><ol style="margin:10px 0 0;padding-left:22px">'+MUSIC_LIT.map(l=>'<li style="margin-bottom:6px">'+esc(l)+'</li>').join('')+'</ol></section>'+
    '<section class="card"><h3>Kiti egzaminai</h3><p class="muted" style="margin:6px 0 0">Logikos ir elektrofizikos atsiskaitymams ši tvarka ir rubrika netaikoma, jiems skirta treniruotė: <a href="#/logika/treniruoklis">Logika</a>, <a href="#/elektra/treniruoklis">Muzikos tech (elektrofizika ir EQ)</a>.</p></section>';
    const upd=()=>{ const d=Store.get('dates',{}); const t=(k,l)=>{ if(!d[k]) return l+': data nenustatyta'; const days=Math.ceil((new Date(d[k]+'T00:00:00')-new Date())/864e5); return l+': '+(days>0?('liko '+days+' d.'):days===0?'šiandien':'praėjo'); }; $('#dleft',el).innerHTML=t('music','Muzika')+'<br>'+t('logic','Logika')+(d.el?'<br>'+t('el','Elektrofizika'):''); };
    $('#dm',el).onchange=e=>{const d=Store.get('dates',{});d.music=e.target.value;Store.set('dates',d);upd();};
    $('#de',el).onchange=e=>{const d=Store.get('dates',{});d.el=e.target.value;Store.set('dates',d);upd();};
    $('#dl',el).onchange=e=>{const d=Store.get('dates',{});d.logic=e.target.value;Store.set('dates',d);upd();};
    upd();
    this.el=el; const pre=arg&&!isNaN(+arg)?+arg:null; this.simStart(pre);
    if(pre!==null) setTimeout(()=>$('#simcard',el).scrollIntoView({block:'start'}),60);
  },
  leave(){ clearInterval(this.tm); },
  simStart(pre){
    const ids=pre?[pre]:shuffle(MQA.map(q=>q.n)).slice(0,2);
    this.sim={ids,i:0,sec:0,run:false,score:{},plan:false,pre:!!pre}; this.drawSim();
  },
  drawSim(){
    const S=this.sim, c=$('#simcard',this.el); const q=MQA.find(x=>x.n===S.ids[S.i]);
    const sc=S.score[q.n]||{}; const sum=RUBRIC.reduce((a,r,j)=>a+(+sc[j]||0),0);
    const tot=S.ids.reduce((a,id)=>a+RUBRIC.reduce((b,r,j)=>b+(+((S.score[id]||{})[j])||0),0),0);
    const warn=S.sec>=420?' warn':'';
    c.innerHTML='<div class="row" style="justify-content:space-between"><h3>Muzikos istorijos egzamino simuliatorius</h3><div class="row"><button class="btn sm alt" id="nw" type="button">Traukti 2 naujus klausimus</button></div></div>'+
    '<div class="row" style="margin:12px 0 4px">'+S.ids.map((id,j)=>'<button type="button" class="chip" data-qi="'+j+'" aria-pressed="'+(j===S.i)+'">Klausimas '+(j+1)+'</button>').join('')+'<span class="muted mono" style="font-size:13px">Iš viso: '+String(tot).replace('.',',')+(S.ids.length>1?' / 10':' / 5')+'</span></div>'+
    '<div class="qbox" style="font:600 18px/1.45 var(--f-body)"><span class="tag acc">'+q.n+'</span> '+esc(q.q)+'</div>'+
    '<div class="row"><div class="timer'+warn+'" id="tm">'+fmt(S.sec)+'</div><button class="btn sm" id="tgo" type="button">'+(S.run?'Pauzė':'Pradėti atsakymą')+'</button><button class="btn sm alt" id="trs" type="button">Nunulinti</button><span class="muted" style="font-size:13px">Tikslas: 5–7 min.</span></div>'+
    '<div class="row" style="margin-top:12px"><button class="btn sm alt" id="pl" type="button">'+(S.plan?'Slėpti atsakymo planą':'Rodyti atsakymo planą')+'</button></div>'+
    (S.plan?'<div style="margin-top:10px">'+Music.row(q,false,true).replace('<details','<details open')+'</div>':'')+
    '<h4 style="margin-top:18px">Įsivertinimas pagal rubriką: <span class="mono">'+String(sum).replace('.',',')+' / 5</span></h4><div id="rub">'+RUBRIC.map((r,j)=>{
      const opts=[]; for(let v=0;v<=r.max+1e-9;v+=r.step) opts.push(v);
      return '<div class="rub"><span>'+esc(r.k)+' <span class="muted mono" style="font-size:12px">(iki '+String(r.max).replace('.',',')+')</span></span><select data-j="'+j+'" aria-label="'+esc(r.k)+'">'+opts.map(v=>'<option value="'+v+'"'+((+sc[j]||0)===v?' selected':'')+'>'+String(v).replace('.',',')+'</option>').join('')+'</select></div>';}).join('')+'</div>'+
    '<p class="muted" style="font-size:13px;margin-top:10px">Atsakydami garsiai paminėkite: esmę, 2–3 sąvokas, bent vieną kompozitorių ar kūrinį, palyginimą ir aiškią struktūrą (įvadas → bruožai → pavyzdžiai → palyginimas → išvada).</p>';
    $('#nw',c).onclick=()=>{clearInterval(this.tm);this.simStart(null);};
    $$('[data-qi]',c).forEach(b=>b.onclick=()=>{clearInterval(this.tm);S.run=false;S.i=+b.dataset.qi;S.sec=0;this.drawSim();});
    $('#tgo',c).onclick=()=>{S.run=!S.run;clearInterval(this.tm);if(S.run)this.tm=setInterval(()=>{S.sec++;const t=$('#tm',c);if(t){t.textContent=fmt(S.sec);t.classList.toggle('warn',S.sec>=420);}else clearInterval(this.tm);},1000);$('#tgo',c).textContent=S.run?'Pauzė':'Pradėti atsakymą';};
    $('#trs',c).onclick=()=>{clearInterval(this.tm);S.run=false;S.sec=0;this.drawSim();};
    $('#pl',c).onclick=()=>{S.plan=!S.plan;this.drawSim();};
    $$('#rub select',c).forEach(s=>s.onchange=()=>{(S.score[q.n]=S.score[q.n]||{})[s.dataset.j]=+s.value;this.drawSim();});
    $$('[data-learn]',c).forEach(b=>b.onclick=()=>{const L=Store.get('learned',{});L[b.dataset.learn]=!L[b.dataset.learn];Store.set('learned',L);this.drawSim();});
  }
};
Views.egzaminas=Exam;
