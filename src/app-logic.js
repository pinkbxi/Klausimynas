/* ===================== LOGIKA: sąsaja ===================== */
function looseMatch(pat,f){
  if(pat.t==='var'&&/^[p-s]$/.test(pat.n)) return true;
  if(pat.t!==f.t) return false;
  if(pat.t==='var') return pat.n===f.n;
  if(pat.t==='not') return looseMatch(pat.a,f.a);
  return looseMatch(pat.l,f.l)&&looseMatch(pat.r,f.r);
}
function premBlock(prem,conc){
  return '<div class="qbox" style="font-size:17px">'+prem.map(p=>esc(Lg.str(p))).join('<br>')+'<br><span class="muted">∴</span> '+esc(Lg.str(conc))+'</div>';
}
const RULE_LABEL={}; RULE_INFO.inf.concat(RULE_INFO.eqv).forEach(r=>RULE_LABEL[r.k]=r.k+' – '+r.n);
function schemeOf(k){ const r=RULE_INFO.inf.concat(RULE_INFO.eqv).find(x=>x.k===k); return r?r.s.join(' ; '):''; }

const TRAIN={
  main:{label:'Pagrindinis operatorius',gen(){
    const g=Lg.genMainOp(); const names=['not','and','or','imp','eqv'];
    return {prompt:'<p>Koks yra šios formulės pagrindinis operatorius?</p><div class="qbox">'+esc(Lg.str(g.f))+'</div>',
      options:names.map(n=>({t:Lg.NAMES[n],ok:n===g.ans})),
      explain:'Pagrindinis operatorius: <b>'+Lg.NAMES[g.ans]+'</b>. Tai operatorius, kuris apima visą formulę (už visų skliaustų; jei tokių keli, tas, kuris nėra tildė).'};}},
  subst:{label:'Substitucijos atvejis',gen(){
    const want=Math.random()<.5; const g=Lg.genSubst(want); const is=!!g.b;
    let ex;
    if(is){ ex='Taip. Pakeitimai: '+Object.keys(g.b).map(k=>'<b>'+k+'</b> = '+esc(Lg.str(g.b[k]))).join(', ')+'.'; }
    else if(looseMatch(g.fp,g.cand)) ex='Ne. Struktūra tinka, bet tas pats kintamasis pakeistas skirtingais teiginiais, o taip daryti negalima.';
    else ex='Ne. Formulės struktūra (operatoriai ir jų vieta) nesutampa su forma.';
    return {prompt:'<p>Ar ši formulė yra formos <b class="mono">'+esc(g.form)+'</b> substitucijos atvejis?</p><div class="qbox">'+esc(Lg.str(g.cand))+'</div>',
      options:[{t:'Taip, atvejis',ok:is},{t:'Ne, nėra atvejis',ok:!is}],explain:ex+' (Skirtingus kintamuosius galima pakeisti vienodais teiginiais, bet to paties kintamojo negalima pakeisti skirtingais.)'};}},
  inf:{label:'Išvedimo taisyklė',gen(){
    const g=Lg.genInf(); const keys=Object.keys(Lg.INF); const okSet=keys.filter(k=>Lg.checkInf(k,g.prem,g.conc));
    return {prompt:'<p>Kuri išvedimo taisyklė leidžia gauti išvadą iš prielaidų?</p>'+premBlock(g.prem,g.conc),
      options:keys.map(k=>({t:RULE_LABEL[k],ok:okSet.includes(k)})),
      explain:'Tai <b>'+okSet.map(k=>RULE_LABEL[k]).join(' / ')+'</b>. Schema: <span class="mono">'+esc(schemeOf(okSet[0]))+'</span>'};}},
  apply:{label:'Ar taisyklė pritaikyta teisingai?',gen(){
    const g=Lg.genApply();
    return {prompt:'<p>Ar išvada pagrįsta taisykle <b>'+RULE_LABEL[g.rule]+'</b>?</p>'+premBlock(g.prem,g.conc),
      options:[{t:'Taip, pagrįsta',ok:g.valid},{t:'Ne, netinkamas taikymas',ok:!g.valid}],
      explain:(g.valid?'Taip, atitinka schemą ':'Ne, išvada neatitinka schemos ')+'<span class="mono">'+esc(schemeOf(g.rule))+'</span>'+(g.valid?'.':'. Taisyklės taikomos tik visai eilutei ir tik tokia forma, kokia pateikta schemoje.')};}},
  eqv:{label:'Ekvivalencijos taisyklė',gen(){
    const g=Lg.genEqv(); const keys=Object.keys(Lg.EQV);
    return {prompt:'<p>Kuri ekvivalencijos taisyklė paverčia pirmąją formulę antrąja?</p><div class="qbox">'+esc(Lg.str(g.src))+'<br><span class="muted">≡</span> '+esc(Lg.str(g.tgt))+'</div>',
      options:keys.map(k=>({t:RULE_LABEL[k],ok:g.rules.includes(k)})),
      explain:'Tai <b>'+g.rules.map(k=>RULE_LABEL[k]).join(' / ')+'</b>. Schema: <span class="mono">'+esc(schemeOf(g.rules[0]))+'</span>. Ekvivalencijos taisyklės taikomos ir visai eilutei, ir jos daliai.'};}},
  pib:{label:'Pakankama ir būtina sąlyga',gen(){
    const t=pick(PIB_TEMPLATES); const opts=shuffle(PIB_OPTS);
    return {prompt:'<p>Kaip formalizuoti šį teiginį?</p><div class="qbox">'+esc(t.s)+'</div>',
      options:opts.map(o=>({t:o,ok:o===t.a})),explain:'Teisingas atsakymas: <b class="mono">'+esc(t.a)+'</b>. '+esc(t.x)+' Mnemonika PIB: Pakankama → Būtina.'};}}
};
const TRAIN_KEYS=Object.keys(TRAIN);

const KEYPAD=['∼','·','∨','→','≡','(',')','[',']'];
function ttHtml(input){
  const raw=input.trim(); if(!raw) throw new Error('Įveskite formulę');
  let prem=[],conc=null;
  const m=raw.split(/\s*(?:\/\s*∴|∴|\|-|⊢)\s*/);
  if(m.length>1){ prem=m[0].split(/[;,]/).map(x=>x.trim()).filter(Boolean).map(Lg.parse); conc=Lg.parse(m[1]); }
  else prem=raw.split(/[;]/).map(x=>x.trim()).filter(Boolean).map(Lg.parse);
  const forms=conc?prem.concat([conc]):prem;
  const vs=new Set(); forms.forEach(f=>Lg.vars(f,vs)); const V=Lg.sortVars(vs);
  if(V.length>6) throw new Error('Per daug kintamųjų (daugiausia 6)');
  // stulpeliai: kintamieji, tarpiniai poformuliai, formulės
  const cols=[]; const seen=new Set();
  function addSub(f){ if(f.t==='var') return; if(f.t==='not') addSub(f.a); else {addSub(f.l);addSub(f.r);} const k=Lg.str(f); if(!seen.has(k)){seen.add(k);cols.push({f,k});} }
  const mainKeys=forms.map(f=>Lg.str(f));
  forms.forEach(f=>addSub(f));
  const R=Lg.rows(V); const T=b=>b?'T':'F';
  let h='<div class="scroll"><table class="tt"><thead><tr>'+V.map(v=>'<th>'+v+'</th>').join('')+cols.map(c=>'<th>'+esc(c.k)+'</th>').join('')+'</tr></thead><tbody>';
  R.forEach(env=>{
    const allP=conc?prem.every(p=>Lg.evalF(p,env)):false; const bad=conc&&allP&&!Lg.evalF(conc,env);
    h+='<tr'+(bad?' style="outline:2px solid var(--bad)"':'')+'>'+V.map(v=>'<td class="'+(env[v]?'t':'f')+'">'+T(env[v])+'</td>').join('')+cols.map(c=>{const val=Lg.evalF(c.f,env); return '<td class="'+(val?'t':'f')+(mainKeys.includes(c.k)?' out':'')+'">'+T(val)+'</td>';}).join('')+'</tr>';
  });
  h+='</tbody></table></div>';
  let verdict='';
  if(conc){ const v=Lg.validity(prem,conc); verdict=v.valid?'<div class="verdict ok">Argumentas pagrįstas: nėra eilutės, kurioje visos prielaidos teisingos, o išvada klaidinga.</div>':'<div class="verdict no">Argumentas nepagrįstas. Priešpavyzdis: '+v.vars.map(x=>x+' = '+(v.counter[x]?'T':'F')).join(', ')+' (raudonai apvesta eilutė).</div>'; }
  else if(forms.length===1){ const vals=R.map(e=>Lg.evalF(forms[0],e)); const k=vals.every(Boolean)?'Tautologija (visada teisinga)':vals.every(x=>!x)?'Prieštara (visada klaidinga)':'Kontingentinė (kartais teisinga, kartais klaidinga)'; verdict='<div class="verdict ok" style="background:var(--surface2);color:var(--ink)">'+k+'</div>'; }
  else if(forms.length===2){ const eq=R.every(e=>Lg.evalF(forms[0],e)===Lg.evalF(forms[1],e)); verdict='<div class="verdict '+(eq?'ok':'no')+'">'+(eq?'Formulės logiškai ekvivalentiškos.':'Formulės nėra ekvivalentiškos.')+'</div>'; }
  return h+verdict;
}

const Logic={
  area:'logic',
  render(el,sub){
    sub=sub||'santrauka';
    el.innerHTML='<div class="row" style="justify-content:space-between"><div><h2>Logika</h2><p class="sub">Teiginių logika, išvedimo ir ekvivalencijos taisyklės, tiesioginis išvedimas.</p></div>'+subtabs('logika',[['santrauka','Santrauka'],['taisykles','Taisyklės'],['treniruoklis','Treniruoklis'],['lentele','Teisingumo lentelė'],['irodymai','Įrodymų tikrintuvas']],sub)+'</div><div id="lb"></div>';
    const B=$('#lb',el); (this[sub]||this.santrauka).call(this,B);
  },
  santrauka(B){
    B.innerHTML='<div class="note card" style="padding:12px 14px;font-size:14px;margin-bottom:12px">Santrauka sudaryta iš jūsų įkeltų skaidrių (6, 7, 9, 14 ir 15 temos).</div>'+LOGIC_NOTES.map((t,i)=>'<details'+(i===0?' open':'')+'><summary><span>'+esc(t.title)+' <span class="muted" style="font-weight:400;font-size:14px">· '+esc(t.sub)+'</span></span></summary><div class="in">'+t.secs.map(s=>'<h4 style="margin-top:14px">'+esc(s.h)+'</h4>'+(s.table?'<div class="scroll"><table style="margin:8px 0"><thead><tr><th>Simbolis</th><th>Pavadinimas</th><th>Kalba</th></tr></thead><tbody>'+s.table.map(r=>'<tr><td class="mono" style="font-size:18px">'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</tbody></table></div>':'')+(s.p||[]).map(p=>'<p style="margin-top:6px">'+esc(p)+'</p>').join('')).join('')+'</div></details>').join('');
  },
  taisykles(B){
    const card=r=>'<div class="rcard"><div class="k">'+r.k+' <span class="muted" style="font-family:var(--f-body);font-weight:500">· '+esc(r.n)+'</span></div><div class="s">'+r.s.map((x,i,a)=>'<div'+(x.startsWith('∴')?' class="concl"':'')+'>'+esc(x)+'</div>').join('')+'</div></div>';
    B.innerHTML='<h3>9 išvedimo taisyklės</h3><p class="sub" style="margin-bottom:10px">Taikomos tik visai įrodymo eilutei.</p><div class="grid g3">'+RULE_INFO.inf.map(card).join('')+'</div>'+
    '<h3 style="margin-top:24px">Ekvivalencijos taisyklės</h3><p class="sub" style="margin-bottom:10px">Taikomos visai eilutei ir eilutės daliai. Skaidrėje minima 11 taisyklių, o lentelėje išvardyti 10 pavadinimų (Dup, ME ir kitos turi po dvi formas).</p><div class="grid g3">'+RULE_INFO.eqv.map(card).join('')+'</div>';
  },
  treniruoklis(B){
    let mode=Store.get('trainMode','mix');
    B.innerHTML='<section class="card"><div class="seg" id="tm"></div><div id="tq" style="margin-top:16px"></div></section>';
    const start=()=>{
      $('#tm',B).innerHTML=[['mix','Mišrus']].concat(TRAIN_KEYS.map(k=>[k,TRAIN[k].label])).map(([k,l])=>'<button class="chip" type="button" data-m="'+k+'" aria-pressed="'+(mode===k)+'">'+esc(l)+'</button>').join('');
      $$('#tm button',B).forEach(b=>b.onclick=()=>{mode=b.dataset.m;Store.set('trainMode',mode);start();});
      const gen=()=>{const k=mode==='mix'?pick(TRAIN_KEYS):mode; const q=TRAIN[k].gen(); q.prompt='<div class="muted mono" style="font-size:12px;margin-bottom:6px">'+esc(TRAIN[k].label)+'</div>'+q.prompt; return q;};
      quizRun($('#tq',B),gen,'logic_'+mode,'Logikos treniruoklis');
    };
    start();
  },
  lentele(B){
    B.innerHTML='<section class="card"><h3>Teisingumo lentelių generatorius</h3><p class="sub">Įveskite formulę (skliaustai ( ), [ ], { }). Kelias formules atskirkite „;“, argumentą rašykite su „∴“: <span class="mono">A → B ; A ∴ B</span>. Klaviatūroje galima rašyti ir <span class="mono">~ . v -&gt; &lt;-&gt;</span>.</p>'+
    '<div class="fld" style="margin-top:12px"><label class="lbl" for="ttin">Formulė</label><input type="text" id="ttin" autocomplete="off" spellcheck="false" value="∼(A · B) ≡ (∼A ∨ ∼B)"></div>'+
    '<div class="kbd" style="margin-top:10px">'+KEYPAD.concat(['∴',';']).map(k=>'<button type="button" data-k="'+k+'">'+k+'</button>').join('')+'</div>'+
    '<div class="row" style="margin-top:10px"><button class="btn" id="ttgo" type="button">Sudaryti lentelę</button><span class="muted" style="font-size:13px">Pavyzdžiai:</span>'+['A → B ; ∼B ∴ ∼A','(A → B) ≡ (∼A ∨ B)','A ∨ B ; A ∴ ∼B','A → (B → C) ≡ (A · B) → C'].map(x=>'<button class="chip" type="button" data-ex="'+esc(x)+'">'+esc(x)+'</button>').join('')+'</div><div id="ttout" style="margin-top:16px"></div></section>';
    const inp=$('#ttin',B), go=()=>{ try{ $('#ttout',B).innerHTML=ttHtml(inp.value); }catch(e){ $('#ttout',B).innerHTML='<div class="verdict no">'+esc(e.message)+'</div>'; } };
    $$('[data-k]',B).forEach(b=>b.onclick=()=>{const s=inp.selectionStart||inp.value.length,e=inp.selectionEnd||s; inp.value=inp.value.slice(0,s)+b.dataset.k+inp.value.slice(e); inp.focus(); inp.setSelectionRange(s+1,s+1);});
    $$('[data-ex]',B).forEach(b=>b.onclick=()=>{inp.value=b.dataset.ex;go();});
    $('#ttgo',B).onclick=go; inp.addEventListener('keydown',e=>{if(e.key==='Enter')go();}); go();
  },
  irodymai(B){
    B.innerHTML='<section class="card"><h3>Įrodymų tikrintuvas (FD)</h3><p class="sub">Įrašykite įrodymą: kiekviena eilutė su numeriu, išvedamosios eilutės gale taisyklė ir cituojamos eilutės. Paskutinę prielaidą pažymėkite <span class="mono">/∴ išvada</span>. Tikrintuvas patikrins kiekvieną žingsnį.</p>'+
    '<div class="row" style="margin:10px 0">'+LOGIC_EXAMPLES.map((e,i)=>'<button class="chip" type="button" data-e="'+i+'">'+esc(e.n)+'</button>').join('')+'</div>'+
    '<textarea id="pfin" rows="9" spellcheck="false"></textarea>'+
    '<div class="kbd" style="margin-top:10px">'+KEYPAD.concat(['∴']).map(k=>'<button type="button" data-k="'+k+'">'+k+'</button>').join('')+'</div>'+
    '<p class="muted" style="font-size:13px;margin-top:10px">Taisyklės: '+Object.keys(Lg.INF).concat(Object.keys(Lg.EQV)).join(', ')+'. Cituojant kelias eilutes atskirkite kableliais: <span class="mono">MP 1, 3</span>.</p>'+
    '<div class="row" style="margin-top:6px"><button class="btn" id="pfgo" type="button">Tikrinti</button></div><div id="pfout"></div></section>';
    const ta=$('#pfin',B); ta.value=LOGIC_EXAMPLES[1].t;
    const go=()=>{
      const o=$('#pfout',B);
      try{
        const r=Lg.checkProof(ta.value);
        o.innerHTML='<div class="pf">'+r.rows.map(x=>'<div class="pfrow '+(x.just?(x.ok?'ok':'no'):(x.ok?'':'no'))+'"><span>'+x.n+'.</span><span>'+esc(x.text)+'</span><span class="m">'+(x.just?esc(x.just.rule+' '+x.just.nums.join(', '))+' · ':'')+esc(x.msg)+'</span></div>').join('')+'</div>'+
        '<div class="verdict '+(r.ok?'ok':'no')+'">'+(r.ok?'Įrodymas teisingas'+(r.conclusion?': '+esc(r.concMsg):''):'Įrodymas neteisingas'+(r.concMsg?'. '+esc(r.concMsg):'. Pataisykite raudonai pažymėtas eilutes.'))+'</div>';
      }catch(e){ o.innerHTML='<div class="verdict no">'+esc(e.message)+'</div>'; }
    };
    $$('[data-e]',B).forEach(b=>b.onclick=()=>{ta.value=LOGIC_EXAMPLES[+b.dataset.e].t;go();});
    $$('[data-k]',B).forEach(b=>b.onclick=()=>{const s=ta.selectionStart,e=ta.selectionEnd; ta.value=ta.value.slice(0,s)+b.dataset.k+ta.value.slice(e); ta.focus(); ta.setSelectionRange(s+1,s+1);});
    $('#pfgo',B).onclick=go; go();
  }
};
Views.logika=Logic;
