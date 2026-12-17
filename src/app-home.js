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
    const elN=Object.keys(qs).filter(k=>k.startsWith('el_')).reduce((a,k)=>({n:a.n+qs[k].n,ok:a.ok+qs[k].ok}),{n:0,ok:0}), elDone=Object.keys(Store.get('elDone',{})).length, earN=Object.keys(qs).filter(k=>k.startsWith('ear_')).reduce((a,k)=>({n:a.n+qs[k].n,ok:a.ok+qs[k].ok}),{n:0,ok:0}), logicN=Object.keys(qs).filter(k=>k.startsWith('logic_')).reduce((a,k)=>({n:a.n+qs[k].n,ok:a.ok+qs[k].ok}),{n:0,ok:0});
    const dates=Store.get('dates',{});
    const left=k=>{ if(!dates[k]) return null; return Math.ceil((new Date(dates[k]+'T00:00:00')-new Date())/864e5); };
    const cd=(k,l)=>{const d=left(k); return '<div class="card"><div class="lbl">'+l+'</div>'+(d===null?'<div class="muted" style="margin-top:8px">Data nenustatyta. <a href="#/egzaminas">Nustatyti</a></div>':'<div class="count" style="margin-top:8px">'+(d>0?d:d===0?'Šiandien':'–')+'<span class="muted" style="font:500 15px var(--f-body)"> '+(d>0?'d. liko':d===0?'':'praėjo')+'</span></div>')+'</div>';};
    el.innerHTML='<section class="hero"><canvas id="gl" aria-hidden="true"></canvas><span class="lbl">Modus Ponens</span><h1 style="margin:8px 0 10px"><span class="m">Muzika</span> ir <span class="l">logika</span>,<br>viena vieta.</h1><p style="max-width:540px">Klausymo testas, ausies lavinimas, 20 muzikos istorijos klausimų, elektrofizika, egzamino simuliatorius, logikos taisyklės, treniruoklis ir įrodymų tikrintuvas.</p>'+
      '<div class="term"><div><span class="p">$</span> modus --ponens</div><div class="d">A → B, A ∴ B · '+WORKS.length+' kūriniai · '+MQA.length+' klausimai · 19 taisyklių</div><div class="o">paruošta</div></div></section>'+
      '<div class="grid g3">'+cd('music','Iki muzikos atsiskaitymo')+cd('logic','Iki logikos egzamino')+cd('el','Iki elektrofizikos (muzikos technologijų įvadas)')+'</div><section class="card" style="margin-top:14px"><div class="lbl">Pažanga</div><div class="prog">'+
        '<div>Muzikos klausimai išmokti<b>'+learned+' / 20</b></div>'+
        '<div>Klausymas<b>'+pct('listen')+'</b></div>'+
        '<div>Ausis<b>'+(earN.n?Math.round(earN.ok/earN.n*100)+'% ('+earN.n+')':'dar nebandyta')+'</b></div>'+
        '<div>Logika<b>'+(logicN.n?Math.round(logicN.ok/logicN.n*100)+'% ('+logicN.n+')':'dar nebandyta')+'</b></div>'+
        '<div>Elektrofizikos treniruoklis<b>'+(elN.n?Math.round(elN.ok/elN.n*100)+'% ('+elN.n+')':'dar nebandyta')+'</b></div>'+
        '<div>Elektrofizikos uždaviniai<b>'+elDone+' / '+EL_PROBS.length+'</b></div></div></section>'+
      '<div class="grid g2"><a class="navcard m" href="#/klausymas"><h3>Klausymas <span class="tag music">muzika</span></h3><p class="muted" style="margin:0">Spėkite stilių, kompozitorių ir kūrinį iš garso. 14 temų, '+WORKS.length+' kūriniai.</p></a>'+
      '<a class="navcard m" href="#/muzika"><h3>Muzikos istorija <span class="tag music">muzika</span></h3><p class="muted" style="margin:0">20 klausimų su atsakymų planais, sąvokomis ir pavyzdžiais.</p></a>'+
      '<a class="navcard ea" href="#/ausis"><h3>Ausies lavinimas <span class="tag ear">ausis</span></h3><p class="muted" style="margin:0">Intervalai, akordai, gamos, XX a. skambesiai ir EQ dažnių atpažinimas su rožiniu triukšmu.</p></a>'+
      '<a class="navcard el" href="#/elektra"><h3>Elektrofizika <span class="tag el">fizika</span></h3><p class="muted" style="margin:0">Teorija, formulės, 228 uždaviniai su žymėjimu, treniruoklis ir skaičiuotuvas.</p></a>'+
      '<a class="navcard l" href="#/logika"><h3>Logika <span class="tag logic">logika</span></h3><p class="muted" style="margin:0">Santraukos, 9 + 10 taisyklių, treniruoklis, teisingumo lentelės, įrodymų tikrintuvas.</p></a>'+
      '<a class="navcard e" href="#/egzaminas"><h3>Muzikos egzaminas <span class="tag">tik muzikos istorijai</span></h3><p class="muted" style="margin:0">Muzikos istorijos egzamino tvarka, rubrika, simuliatorius su laikmačiu, literatūra, visų egzaminų datos.</p></a></div>'+
      '<div class="row"><a class="btn" style="text-decoration:none" href="#/muzika/'+(1+Math.floor(Math.random()*20))+'">Atsitiktinis muzikos klausimas</a><a class="btn alt" style="text-decoration:none" href="#/logika/treniruoklis">Greita logikos užduotis</a></div>';
    cancelAnimationFrame(glyphRAF); glyphs($('#gl',el));
  },
  leave(){ cancelAnimationFrame(glyphRAF); }
};
Views.home=Home;

/* ===================== PALEIDIMAS ===================== */
(function boot(){
  $('#themeBtn').onclick=()=>{ const o=['auto','dark','light']; const c=Store.get('theme','auto'); const n=o[(o.indexOf(c)+1)%3]; Store.set('theme',n); applyTheme(n); $('#themeBtn').title='Tema: '+n; };
  const setZoom=z=>{ document.documentElement.style.setProperty('--zoom',z); $('#zoomBtn').title='Teksto dydis: '+Math.round(z*100)+' %'; };
  setZoom(Store.get('zoom',1));
  $('#zoomBtn').onclick=()=>{ const o=[1,1.15,1.3]; const c=Store.get('zoom',1); const n=o[(o.indexOf(c)+1)%o.length]; Store.set('zoom',n); setZoom(n); };
  if(location.protocol==='file:') $('#fileBanner').hidden=false;
  navigate();
})();
