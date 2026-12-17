/* ===================== BRANDUOLYS: pagalbinės, saugykla, maršrutai ===================== */
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/ø/g,'o').replace(/[^a-z0-9]+/g,' ').trim();}
function lev(a,b){
  if(a===b) return 0; const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
  let prev=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const cur=[i]; for(let j=1;j<=n;j++){cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));} prev=cur;}
  return prev[n];
}
function wordMatch(w,tokens){
  const tol = w.length>=9?2:w.length>=5?1:0;
  const stem = w.length>=5 ? w.slice(0,Math.max(4,w.length>=9?w.length-4:w.length-2)) : null;
  return tokens.some(t=> t===w || (w.length>=3 && (lev(t,w)<=tol || (stem && t.startsWith(stem)))));
}
function matches(answer, aliases){
  const toks = norm(answer).split(' ').filter(Boolean);
  if(!toks.length || !aliases) return false;
  return aliases.split('|').some(a=>{const ws=norm(a).split(' ').filter(Boolean); return ws.length && ws.every(w=>wordMatch(w,toks));});
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const fmt = s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const ytUrl = id=>'https://www.youtube.com/watch?v='+id;
const pick = a=>a[Math.floor(Math.random()*a.length)];

/* ---------- saugykla (localStorage, saugiai) ---------- */
const Store={
  key:'sesijos_konsole_v1', d:{},
  load(){try{const r=localStorage.getItem(this.key); if(r) this.d=JSON.parse(r)||{};}catch(e){}},
  save(){try{localStorage.setItem(this.key,JSON.stringify(this.d));}catch(e){}},
  get(k,def){ if(k==='dates') return Object.assign({music:'2027-01-05',logic:'2027-01-07',el:'2027-01-18'},this.d.dates||{}); return (k in this.d)?this.d[k]:def;},
  set(k,v){this.d[k]=v;this.save();},
  bump(key,ok){const s=this.get('qstats',{}); const x=s[key]||(s[key]={n:0,ok:0}); x.n++; if(ok) x.ok++; this.set('qstats',s);}
};
Store.load();
function applyTheme(t){ if(t==='dark'||t==='light') document.documentElement.setAttribute('data-theme',t); else document.documentElement.removeAttribute('data-theme'); }
applyTheme(Store.get('theme','auto'));

/* ---------- maršrutai ---------- */
const Views={}; let curView=null;
function subtabs(base,items,cur){
  return '<div class="subtabs scroll">'+items.map(([k,l])=>'<a href="#/'+base+(k?'/'+k:'')+'"'+((cur||'')===k?' aria-current="page"':'')+'>'+l+'</a>').join('')+'</div>';
}
function navigate(){
  const parts=(location.hash||'#/').replace(/^#\/?/,'').split('/').filter(Boolean).map(decodeURIComponent);
  const name=Views[parts[0]]?parts[0]:'home';
  const view=Views[name];
  if(curView&&curView.leave){try{curView.leave();}catch(e){}}
  curView=view;
  document.body.dataset.area=view.area||'home';
  $$('#nav a').forEach(a=>{ if(a.dataset.v===(name==='egzaminas'?'muzika':name)) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  const el=$('#view'); el.innerHTML='';
  view.render(el,parts[1],parts[2]);
  if(!view.keepScroll) window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);

/* ---------- bendras testų variklis ---------- */
function quizRun(el,gen,statKey,title){
  let q=null, answered=false; const S={n:0,ok:0,streak:0};
  function next(){ q=gen(); answered=false; render(); }
  function render(){
    el.innerHTML='<div class="row" style="justify-content:space-between"><span class="lbl">'+esc(title||'')+'</span><span class="muted mono">'+S.ok+'/'+S.n+' · serija '+S.streak+'</span></div>'+
      q.prompt+'<div class="'+(q.cls||'')+'">'+q.options.map((o,i)=>'<button class="opt" data-i="'+i+'">'+(o.html||esc(o.t))+'</button>').join('')+'</div><div id="qfb"></div>';
    $$('.opt',el).forEach(b=>b.onclick=()=>choose(+b.dataset.i));
    if(q.after) q.after(el,q);
  }
  function choose(i){
    if(answered) return; answered=true; const o=q.options[i]; S.n++; if(o.ok){S.ok++;S.streak++;}else S.streak=0;
    Store.bump(statKey,o.ok);
    $$('.opt',el).forEach((b,j)=>{b.disabled=true; if(q.options[j].ok) b.classList.add('ok'); else if(j===i) b.classList.add('no');});
    $('#qfb',el).innerHTML='<div class="verdict '+(o.ok?'ok':'no')+'">'+(o.ok?'Teisingai!':'Neteisingai.')+'</div><div class="hint" style="margin-top:8px">'+q.explain+'</div><div class="row" style="margin-top:12px"><button class="btn" id="qnext" type="button">Kitas klausimas</button></div>';
    $('#qnext',el).onclick=next; $('#qnext',el).focus({preventScroll:true});
  }
  next();
}
function copyText(t){ try{ navigator.clipboard.writeText(t); }catch(e){} }
