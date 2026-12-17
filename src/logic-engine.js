/* ===================== LOGIKA: analizatorius, taisyklės, generatoriai ===================== */
const Lg = (()=>{
  const isBin = f=>f.t==='and'||f.t==='or'||f.t==='imp'||f.t==='eqv';
  const SYM={and:' · ',or:' ∨ ',imp:' → ',eqv:' ≡ '};
  const NAMES={not:'Neigimas',and:'Konjunkcija',or:'Disjunkcija',imp:'Implikacija',eqv:'Ekvivalencija'};

  /* ---------- analizė ---------- */
  function tokenize(s){
    const t=[]; let i=0;
    while(i<s.length){
      const c=s[i];
      if(/\s/.test(c)){i++;continue;}
      if('([{'.includes(c)){t.push({k:'('});i++;continue;}
      if(')]}'.includes(c)){t.push({k:')'});i++;continue;}
      if(s.startsWith('<->',i)||s.startsWith('<=>',i)){t.push({k:'eqv'});i+=3;continue;}
      if(s.startsWith('->',i)||s.startsWith('=>',i)){t.push({k:'imp'});i+=2;continue;}
      if('≡↔='.includes(c)){t.push({k:'eqv'});i++;continue;}
      if('→⊃>'.includes(c)){t.push({k:'imp'});i++;continue;}
      if('∼~!¬-'.includes(c)){t.push({k:'not'});i++;continue;}
      if('·•∙*&^∧.'.includes(c)){t.push({k:'and'});i++;continue;}
      if('∨|+'.includes(c)||c==='v'){t.push({k:'or'});i++;continue;}
      if(/[A-Za-z]/.test(c)){t.push({k:'var',n:c});i++;continue;}
      throw new Error('Netinkamas simbolis „'+c+'“');
    }
    return t;
  }
  function parse(str){
    const toks=tokenize(str); let p=0;
    const peek=()=>toks[p];
    function eqv(){let l=imp(); while(peek()&&peek().k==='eqv'){p++;l={t:'eqv',l,r:imp()};} return l;}
    function imp(){const l=or(); if(peek()&&peek().k==='imp'){p++;return {t:'imp',l,r:imp()};} return l;}
    function or(){let l=and(); while(peek()&&peek().k==='or'){p++;l={t:'or',l,r:and()};} return l;}
    function and(){let l=un(); while(peek()&&peek().k==='and'){p++;l={t:'and',l,r:un()};} return l;}
    function un(){
      const x=peek(); if(!x) throw new Error('Netikėta išraiškos pabaiga');
      if(x.k==='not'){p++;return {t:'not',a:un()};}
      if(x.k==='var'){p++;return {t:'var',n:x.n};}
      if(x.k==='('){p++;const e=eqv(); if(!peek()||peek().k!==')') throw new Error('Trūksta uždaromojo skliausto'); p++; return e;}
      throw new Error('Netikėtas simbolis (tikėtasi teiginio)');
    }
    if(!toks.length) throw new Error('Tuščia išraiška');
    const e=eqv(); if(p<toks.length) throw new Error('Netikėtas simbolis išraiškos pabaigoje'); return e;
  }
  const BR=[['(',')'],['[',']'],['{','}']];
  function dep(f){ if(f.t==='var')return 0; if(f.t==='not') return dep2(f.a); return Math.max(dep2(f.l),dep2(f.r)); }
  function dep2(x){ return isBin(x)? dep(x)+1 : dep(x); }
  function s(f){ if(f.t==='var')return f.n; if(f.t==='not')return '∼'+w(f.a); return w(f.l)+SYM[f.t]+w(f.r); }
  function w(x){ if(isBin(x)){const b=BR[dep(x)%3];return b[0]+s(x)+b[1];} return s(x); }
  const str=f=>s(f);
  const equal=(a,b)=>{ if(a.t!==b.t) return false; if(a.t==='var') return a.n===b.n; if(a.t==='not') return equal(a.a,b.a); return equal(a.l,b.l)&&equal(a.r,b.r); };
  function vars(f,set=new Set()){ if(f.t==='var')set.add(f.n); else if(f.t==='not')vars(f.a,set); else {vars(f.l,set);vars(f.r,set);} return set; }
  function evalF(f,env){
    switch(f.t){
      case 'var': return !!env[f.n];
      case 'not': return !evalF(f.a,env);
      case 'and': return evalF(f.l,env)&&evalF(f.r,env);
      case 'or': return evalF(f.l,env)||evalF(f.r,env);
      case 'imp': return !evalF(f.l,env)||evalF(f.r,env);
      case 'eqv': return evalF(f.l,env)===evalF(f.r,env);
    }
  }
  function sortVars(set){return [...set].sort((a,b)=>a.localeCompare(b));}
  function rows(vs){ const n=vs.length, out=[]; for(let i=0;i<(1<<n);i++){ const env={}; vs.forEach((v,j)=>env[v]=!((i>>(n-1-j))&1)); out.push(env);} return out; }
  /* argumento pagrįstumas */
  function validity(prems,conc){
    const vs=new Set(); prems.concat([conc]).forEach(f=>vars(f,vs)); const V=sortVars(vs);
    for(const env of rows(V)){ if(prems.every(p=>evalF(p,env)) && !evalF(conc,env)) return {valid:false,counter:env,vars:V}; }
    return {valid:true,vars:V};
  }

  /* ---------- šablonų sutapdinimas ---------- */
  const isPV=n=>/^[p-s]$/.test(n);
  function match(pat,f,b){
    if(pat.t==='var'&&isPV(pat.n)){ if(b[pat.n]) return equal(b[pat.n],f)?b:null; return Object.assign({},b,{[pat.n]:f}); }
    if(pat.t!==f.t) return null;
    if(pat.t==='var') return pat.n===f.n?b:null;
    if(pat.t==='not') return match(pat.a,f.a,b);
    const b2=match(pat.l,f.l,b); if(!b2) return null; return match(pat.r,f.r,b2);
  }
  function inst(pat,b){
    if(pat.t==='var'){ if(isPV(pat.n)) return b[pat.n]||null; return pat; }
    if(pat.t==='not'){const a=inst(pat.a,b); return a&&{t:'not',a};}
    const l=inst(pat.l,b), r=inst(pat.r,b); return l&&r&&{t:pat.t,l,r};
  }
  const P=x=>parse(x);

  /* ---------- 9 išvedimo taisyklių ---------- */
  const INF={
    MP:{name:'Modus ponens',v:[{p:['p→q','p'],c:'q'}]},
    MT:{name:'Modus tollens',v:[{p:['p→q','∼q'],c:'∼p'}]},
    HS:{name:'Hipotetinis silogizmas',v:[{p:['p→q','q→r'],c:'p→r'}]},
    DS:{name:'Disjunktyvusis silogizmas',v:[{p:['p∨q','∼p'],c:'q'},{p:['p∨q','∼q'],c:'p'}]},
    CD:{name:'Konstruktyvioji dilema',v:[{p:['(p→r)·(q→s)','p∨q'],c:'r∨s'}]},
    Simp:{name:'Simplifikacija',v:[{p:['p·q'],c:'p'},{p:['p·q'],c:'q'}]},
    Conj:{name:'Konjunkcija',v:[{p:['p','q'],c:'p·q'}]},
    Add:{name:'Adicija',v:[{p:['p'],c:'p∨q'},{p:['p'],c:'q∨p'}]},
    Abs:{name:'Absorbcija',v:[{p:['p→q'],c:'p→(p·q)'}]}
  };
  Object.values(INF).forEach(r=>r.v.forEach(v=>{v.pp=v.p.map(P);v.cp=P(v.c);}));
  function perms(a){ if(a.length<=1) return [a]; const o=[]; a.forEach((x,i)=>perms(a.slice(0,i).concat(a.slice(i+1))).forEach(p=>o.push([x].concat(p)))); return o; }
  function checkInf(rule,prem,conc){
    const R=INF[rule]; if(!R) return false;
    for(const v of R.v){
      if(v.pp.length!==prem.length) continue;
      for(const pm of perms(prem)){
        let b={}; let ok=true;
        for(let i=0;i<pm.length&&ok;i++){ b=match(v.pp[i],pm[i],b); if(!b) ok=false; }
        if(ok && match(v.cp,conc,b)) return true;
      }
    }
    return false;
  }

  /* ---------- ekvivalencijos taisyklės ---------- */
  const EQV={
    DeM:{name:'De Morgano taisyklė',v:[['∼(p·q)','∼p∨∼q'],['∼(p∨q)','∼p·∼q']]},
    Com:{name:'Komutacija',v:[['p∨q','q∨p'],['p·q','q·p']]},
    Ass:{name:'Asociacija',v:[['p∨(q∨r)','(p∨q)∨r'],['p·(q·r)','(p·q)·r']]},
    Dist:{name:'Distribucija',v:[['p·(q∨r)','(p·q)∨(p·r)'],['p∨(q·r)','(p∨q)·(p∨r)']]},
    DN:{name:'Dvigubas neigimas',v:[['p','∼∼p']]},
    Dup:{name:'Duplikacija',v:[['p·p','p'],['p∨p','p']]},
    MI:{name:'Materiali implikacija',v:[['p→q','∼p∨q']]},
    Cont:{name:'Kontrapozicija',v:[['p→q','∼q→∼p']]},
    ME:{name:'Materiali ekvivalencija',v:[['p≡q','(p→q)·(q→p)'],['p≡q','(p·q)∨(∼p·∼q)']]},
    Exp:{name:'Eksportacija',v:[['(p·q)→r','p→(q→r)']]}
  };
  Object.values(EQV).forEach(r=>r.pp=r.v.map(([a,b])=>[P(a),P(b)]));
  function* rewrites(f,wrap){
    wrap=wrap||(x=>x);
    for(const [name,R] of Object.entries(EQV)) for(const [L,Rr] of R.pp) for(const [a,b] of [[L,Rr],[Rr,L]]){
      const m=match(a,f,{}); if(m){ const o=inst(b,m); if(o) yield {rule:name,res:wrap(o),from:a,to:b}; }
    }
    if(f.t==='not') yield* rewrites(f.a,x=>wrap({t:'not',a:x}));
    else if(isBin(f)){ yield* rewrites(f.l,x=>wrap({t:f.t,l:x,r:f.r})); yield* rewrites(f.r,x=>wrap({t:f.t,l:f.l,r:x})); }
  }
  function equivRules(src,tgt){ const s=new Set(); for(const r of rewrites(src)) if(equal(r.res,tgt)) s.add(r.rule); return [...s]; }
  function checkEqv(rule,src,tgt){ for(const r of rewrites(src)) if(r.rule===rule && equal(r.res,tgt)) return true; return false; }

  /* ---------- įrodymo tikrintuvas ---------- */
  const RULE_ALIAS={contr:'Cont',contrapozicija:'Cont'};
  const ALLR=[...Object.keys(INF),...Object.keys(EQV),'Contr'];
  function parseProof(text){
    const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean);
    const out=[]; let conclusion=null;
    const jr=new RegExp('\\s+('+ALLR.join('|')+')\\b[\\s\\d,;\\-–]*?(?:\\s*(?:QED|q\\.e\\.d\\.?))?\\s*$','i');
    for(const raw of lines){
      const m=raw.match(/^(\d+)\s*[.)]\s*(.*)$/); if(!m) throw new Error('Eilutė turi prasidėti numeriu, pvz. „3. A · B   Simp 2“: '+raw);
      let n=+m[1], body=m[2], just=null, c=null;
      const ci=body.search(/\/\s*∴|\/\s*:\.|∴/);
      if(ci>=0){ c=body.slice(ci).replace(/^[\s\/]*(∴|:\.)\s*/,'').trim(); body=body.slice(0,ci).trim(); }
      const j=body.match(jr);
      if(j){ const rule=(RULE_ALIAY(j[1])); const nums=(j[0].match(/\d+/g)||[]).map(Number); just={rule,nums}; body=body.slice(0,j.index).trim(); }
      if(c) conclusion=c;
      out.push({n,body,just});
    }
    return {lines:out,conclusion};
  }
  function RULE_ALIAY(x){ const k=Object.keys(INF).concat(Object.keys(EQV)).find(r=>r.toLowerCase()===x.toLowerCase()); return k||RULE_ALIAS[x.toLowerCase()]||x; }
  function checkProof(text){
    const P0=parseProof(text); const res=[]; const known={}; let ok=true;
    let last=null;
    for(const L of P0.lines){
      let f=null,err=null;
      try{ f=parse(L.body); }catch(e){ err='Formulės klaida: '+e.message; }
      let row={n:L.n,text:L.body,just:L.just,ok:true,msg:''};
      if(err){ row.ok=false; row.msg=err; }
      else if(known[L.n]){ row.ok=false; row.msg='Numeris jau panaudotas'; }
      else if(!L.just){ row.msg='Prielaida'; }
      else{
        const {rule,nums}=L.just;
        if(nums.some(x=>!known[x]||x>=L.n)){ row.ok=false; row.msg='Cituojama eilutė neegzistuoja arba yra vėlesnė'; }
        else if(INF[rule]){
          const need=INF[rule].v[0].pp.length;
          if(nums.length!==need){ row.ok=false; row.msg=INF[rule].name+' reikalauja '+need+' cituojamų eilučių'; }
          else if(checkInf(rule,nums.map(x=>known[x]),f)) row.msg=INF[rule].name+' (teisingai)';
          else { row.ok=false; row.msg='Eilutė neišplaukia pagal '+rule+' iš cituojamų eilučių'; }
        } else if(EQV[rule]){
          if(nums.length!==1){ row.ok=false; row.msg='Ekvivalencijos taisyklei reikia vienos eilutės'; }
          else if(checkEqv(rule,known[nums[0]],f)) row.msg=EQV[rule].name+' (teisingai)';
          else { row.ok=false; row.msg='Nepavyko gauti pagal '+rule+' iš '+nums[0]+' eilutės'; }
        } else { row.ok=false; row.msg='Nežinoma taisyklė '+rule; }
      }
      if(f&&!err) known[L.n]=f;
      if(!row.ok) ok=false;
      res.push(row); last=f;
    }
    let concl=null, concMsg='';
    if(P0.conclusion){ try{ concl=parse(P0.conclusion); }catch(e){ concMsg='Išvados formulės klaida: '+e.message; ok=false; } }
    if(concl && last){
      const hasDerived=P0.lines.some(l=>l.just);
      if(!equal(last,concl)){ ok=false; concMsg='Paskutinė eilutė nėra nurodyta išvada ('+str(concl)+')'; }
      else if(!hasDerived){ concMsg='Išvada yra pati prielaida'; }
      else concMsg=ok?'Išvada gauta: QED':'';
    } else if(!P0.conclusion && !concMsg) concMsg='Neįrašyta išvada (pridėkite /∴ išvada prie paskutinės prielaidos)';
    return {rows:res,ok:ok&&!!concl,conclusion:P0.conclusion,concMsg};
  }

  /* ---------- generatoriai ---------- */
  const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
  const V=n=>({t:'var',n}); const N=a=>a.t==='not'?a:{t:'not',a};
  const B=(t,l,r)=>({t,l,r});
  function randFormula(vs,d){
    if(d<=0||Math.random()<0.22){ const v=V(pick(vs)); return Math.random()<0.2?N(v):v; }
    if(Math.random()<0.15) return N(randFormula(vs,d-1));
    const op=pick(['and','or','imp','imp','eqv','and','or']);
    return B(op,randFormula(vs,d-1),randFormula(vs,d-1));
  }
  function randSub(avoid){ // atomas, neigtas atomas arba paprastas junginys
    const letters='ABCDEFG'.split('').filter(x=>!(avoid||[]).includes(x));
    const r=Math.random();
    const a=()=>V(pick(letters));
    if(r<0.55) return a();
    if(r<0.75) return N(a());
    return B(pick(['and','or','imp']),a(),Math.random()<.3?N(a()):a());
  }
  function distinctSubs(pvs){
    const used=[]; const m={};
    pvs.forEach(pv=>{ let f; let guard=0; do{ f=randSub(); guard++; }while(guard<12 && used.some(u=>equal(u,f))); used.push(f); m[pv]=f; });
    return m;
  }
  function genMainOp(){
    let f; do{ f=randFormula('ABCDEF'.split(''),3); }while(dep(f)>2 || (f.t==='var') || (f.t==='not'&&f.a.t==='var') || str(f).length>38);
    return {f,ans:f.t};
  }
  const SUB_FORMS=['p → ∼q','∼p ∨ q','∼(p · q)','(p ∨ q) → r','p → ∼(q · r)','(p → q) · (q → r)','p → p','(p · q) → p','(p ∨ q) → q','∼p → (q ∨ r)','p ≡ ∼q','(p → q) ∨ r'];
  function mutate(f,vs){
    const c=JSON.parse(JSON.stringify(f));
    const ns=[]; (function walk(x,par,key){ ns.push({x,par,key}); if(x.t==='not')walk(x.a,x,'a'); else if(isBin(x)){walk(x.l,x,'l');walk(x.r,x,'r');} })(c,null,null);
    const t=pick(ns); const kind=rnd(3);
    if(kind===0&&isBin(t.x)){ t.x.t=pick(['and','or','imp','eqv'].filter(o=>o!==t.x.t)); }
    else if(kind===1&&t.x.t==='var'){ t.x.n=pick(vs.filter(v=>v!==t.x.n)); }
    else { const rep={t:'not',a:JSON.parse(JSON.stringify(t.x))}; if(t.par) t.par[t.key]=rep; else return rep; }
    return c;
  }
  function genSubst(wantInst){
    for(let g=0;g<60;g++){
      const form=pick(SUB_FORMS); const fp=parse(form);
      const pvs=[...vars(fp)]; const m=distinctSubs(pvs);
      if(Math.random()<.2&&pvs.length>1){ m[pvs[1]]=m[pvs[0]]; }
      let cand=inst(fp,m);
      if(!wantInst) cand=mutate(cand,'ABCDEF'.split(''));
      if(str(cand).length>40) continue;
      const mm=match(fp,cand,{});
      if(!!mm===wantInst) return {form,fp,cand,b:mm};
    }
    const fp=parse('p → ∼q'); return {form:'p → ∼q',fp,cand:parse('A → ∼B'),b:match(fp,parse('A → ∼B'),{})};
  }
  function genInf(){
    const rule=pick(Object.keys(INF)); const R=INF[rule]; const v=pick(R.v);
    const pvs=[...new Set(v.p.concat([v.c]).join('').match(/[p-s]/g))];
    const m=distinctSubs(pvs);
    const prem=v.pp.map(x=>inst(x,m)), conc=inst(v.cp,m);
    return {rule,prem,conc};
  }
  const FALL={
    MP:[['p→q','q','p'],['p→q','∼p','∼q']],
    MT:[['p→q','∼p','∼q'],['p→q','q','p']],
    HS:[['p→q','p→r','q→r'],['p→q','q→r','r→p']],
    DS:[['p∨q','p','∼q'],['p∨q','q','∼p']],
    CD:[['(p→r)·(q→s)','r∨s','p∨q']],
    Simp:[['p∨q','','p']],
    Conj:[],
    Add:[['p','','p·q']],
    Abs:[['p→q','','q→(q·p)']]
  };
  function genApply(){
    const good=Math.random()<.5;
    if(good){ const g=genInf(); return {rule:g.rule,prem:g.prem,conc:g.conc,valid:true}; }
    const rules=Object.keys(FALL).filter(k=>FALL[k].length); const rule=pick(rules); const fb=pick(FALL[rule]);
    const pats=[fb[0],fb[1]].filter(Boolean).map(P), cp=P(fb[2]);
    const pvs=[...new Set((fb[0]+fb[1]+fb[2]).match(/[p-s]/g))]; const m=distinctSubs(pvs);
    const prem=pats.map(x=>inst(x,m)), conc=inst(cp,m);
    return {rule,prem,conc,valid:checkInf(rule,prem,conc)};
  }
  function genEqv(){
    for(let g=0;g<40;g++){
      const rule=pick(Object.keys(EQV)); const R=EQV[rule]; const pr=pick(R.pp); const dir=Math.random()<.5;
      const [a,b]=dir?pr:[pr[1],pr[0]];
      const pvs=[...vars(a)].filter(isPV);
      const m=distinctSubs(pvs);
      const src=inst(a,m), tgt=inst(b,m);
      const ctx=rnd(5); const X=V(pick('GH'.split('')));
      const wrapF=[x=>x,x=>x,x=>B('or',x,X),x=>B('imp',X,x),x=>({t:'not',a:x})][ctx];
      const S=wrapF(src), T=wrapF(tgt);
      const rules=equivRules(S,T);
      if(rules.length && !equal(S,T) && str(S).length<42 && str(T).length<42) return {rule,src:S,tgt:T,rules};
    }
    const S=parse('∼(A · B)'),T=parse('∼A ∨ ∼B'); return {rule:'DeM',src:S,tgt:T,rules:equivRules(S,T)};
  }
  return {parse,str,equal,vars,sortVars,rows,evalF,validity,match,inst,INF,EQV,checkInf,checkEqv,equivRules,rewrites,checkProof,genMainOp,genSubst,genInf,genApply,genEqv,NAMES,isBin,rnd,pick,P};
})();

/* ---------- Pakankamos ir būtinos sąlygos (PIB) ---------- */
const PIB_TEMPLATES=[
 {s:'Jei A, tai B.',a:'A → B',x:'Antecedentas A – pakankama sąlyga.'},
 {s:'A tik jei B.',a:'A → B',x:'„Tik jei“ rodo būtiną sąlygą: B yra būtina A sąlyga.'},
 {s:'A, jei B.',a:'B → A',x:'„A, jei B“ = „jei B, tai A“.'},
 {s:'Tik jei A, B.',a:'B → A',x:'Po „tik jei“ eina būtina sąlyga: A būtina B sąlyga.'},
 {s:'A yra pakankama B sąlyga.',a:'A → B',x:'Pakankama sąlyga eina antecedente (P → B).'},
 {s:'A yra būtina B sąlyga.',a:'B → A',x:'Būtina sąlyga eina konsekvente (P → B).'},
 {s:'Be A, B neįvyks.',a:'B → A',x:'Jei nėra A, nėra ir B; t. y. B → A.'},
 {s:'Tam, kad įvyktų A, reikia B.',a:'A → B',x:'B būtina A sąlyga.'},
 {s:'B yra būtina A sąlyga.',a:'A → B',x:'Būtina sąlyga eina konsekvente.'},
 {s:'A yra būtina tam, kad įvyktų B.',a:'B → A',x:'A būtina, todėl A yra konsekvente.'},
 {s:'Be B, nebus A.',a:'A → B',x:'Jei nėra B, nėra ir A; t. y. A → B.'},
 {s:'A jei ir tik jei B.',a:'A ≡ B',x:'Pakankama ir būtina sąlyga: ekvivalencija.'},
 {s:'A, nebent B.',a:'∼B → A',x:'„Nebent“ = „jei ne“: jei ne B, tai A (taip pat B ∨ A).'}
];
const PIB_OPTS=['A → B','B → A','A ≡ B','∼B → A'];
