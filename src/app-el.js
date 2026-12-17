/* ===================== ELEKTROFIZIKA ===================== */
const Elx=(()=>{
  const K=8.99e9, E0=8.854e-12, MU0=4*Math.PI*1e-7;
  const PRE=[[1e12,'T'],[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'μ'],[1e-9,'n'],[1e-12,'p'],[1e-15,'f']];
  const dec=s=>String(s).replace('.',',');
  function sig(x,n){ n=n||3; if(x===0) return '0'; const s=Number(x.toPrecision(n)), a=Math.abs(s);
    if(a<1e-3||a>=1e6){ const [m,e]=s.toExponential(n-1).split('e'); return dec(String(Number(m)))+'·10<sup>'+String(Number(e)).replace('-','−')+'</sup>'; }
    return dec(String(s)); }
  /* skaičius su SI priešdėliu */
  function si(x,u){
    if(!isFinite(x)) return '∞ '+u; if(x===0) return '0 '+u; if(u==='%'||u==='dB'||u==='°') return sig(x)+' '+u;
    const a=Math.abs(x); let p=PRE.find(q=>a>=q[0]*0.9999)||PRE[PRE.length-1];
    if(a>=1e15||a<1e-15) return dec(x.toExponential(2).replace('e+','·10^').replace('e-','·10^−'))+' '+u;
    return sig(x/p[0])+' '+p[1]+u;
  }
  const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pk=a=>a[Math.floor(Math.random()*a.length)];
  const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const pk3=()=>pk([[3,4],[6,8],[5,12],[30,40]]), Elx_pk=pk;
  const MAT=[['varis',0.0175],['aliuminis',0.028],['geležis',0.10],['nikelinas',0.40],['volframas',0.055]];
  const DIEL=[['oras',1],['parafinas',2],['popierius',3.5],['žėrutis',7]];

  /* variantų sudarymas: teisingas + iki 3 klaidingų, skirtingų pagal atspausdintą tekstą */
  function build(prompt,right,wrongs,unit,explain,fmt){
    fmt=fmt||(x=>si(x,unit));
    const seen=new Set([fmt(right)]), opts=[{html:fmt(right),ok:true}];
    const cand=wrongs.concat([right*10,right/10,right*2,right/2,right*100,right/100,right*4,right/4]);
    for(const w of cand){ if(opts.length>=4) break; if(!isFinite(w)||w<=0&&right>0) continue; const t=fmt(w); if(seen.has(t)) continue; seen.add(t); opts.push({html:t,ok:false}); }
    return {prompt:'<p class="qtext">'+prompt+'</p>',options:shuf(opts),explain:explain,cls:'optgrid'};
  }

  /* ---------- generatoriai ---------- */
  const G={
   coulomb(){ const q1=ri(1,9)*pk([1e-9,1e-6]), q2=ri(1,9)*pk([1e-9,1e-6]), rc=ri(2,20), r=rc/100, F=K*q1*q2/(r*r);
     return build('Du taškiniai krūviai '+si(q1,'C')+' ir '+si(q2,'C')+' yra vakuume '+rc+' cm atstumu. Kokia jų sąveikos jėga?',F,[K*q1*q2/r,F/1e4,F*4],'N',
       '<b>F = k·q<sub>1</sub>q<sub>2</sub>/r²</b> = 8,99·10<sup>9</sup>·'+sig(q1)+'·'+sig(q2)+' / ('+sig(r)+')² = '+si(F,'N')+'. Atstumą būtina keisti į metrus ir kelti kvadratu.');},
   fieldE(){ const q=ri(1,9)*pk([1e-9,1e-8,1e-6]), rc=ri(2,50), r=rc/100, E=K*q/(r*r);
     return build('Kokio stiprio elektrinį lauką kuria taškinis '+si(q,'C')+' krūvis vakuume '+rc+' cm atstumu?',E,[K*q/r,E/1e4,E*r],'V/m',
       '<b>E = k·q/r²</b> = 8,99·10<sup>9</sup>·'+sig(q)+' / ('+sig(r)+')² = '+si(E,'V/m')+'.');},
   forceE(){ const q=ri(1,9)*pk([1e-9,1e-6,1e-3]), E=ri(1,9)*pk([1,10,100,1000]), F=q*E;
     return build('Kokia jėga veikia '+si(q,'C')+' krūvį elektriniame lauke, kurio stipris '+si(E,'V/m')+'?',F,[q/E,E/q,F*1000],'N','<b>F = q·E</b> = '+sig(q)+'·'+sig(E)+' = '+si(F,'N')+'.');},
   work(){ const q=ri(1,9)*pk([1e-6,1e-3]), U=ri(2,50)*pk([1,10,100]), A=q*U, v=ri(0,1);
     if(v) return build('Krūvis '+si(q,'C')+' perkeliamas tarp taškų, kurių potencialų skirtumas '+si(U,'V')+'. Kokį darbą atlieka laukas?',A,[q/U,U/q,A*1000],'J','<b>A = q·U</b> = '+sig(q)+'·'+sig(U)+' = '+si(A,'J')+'.');
     return build('Perkeliant '+si(q,'C')+' krūvį lauko jėgos atliko '+si(A,'J')+' darbą. Koks potencialų skirtumas tarp taškų?',U,[A*q,q/A,U*1000],'V','<b>U = A/q</b> = '+sig(A)+' / '+sig(q)+' = '+si(U,'V')+'.');},
   capQU(){ const C=ri(1,9)*pk([1e-9,1e-6,1e-3]), U=ri(2,50)*pk([1,10]), q=C*U, v=ri(0,2);
     if(v===0) return build('Kondensatoriaus plokštėje sukaupta '+si(q,'C')+', įtampa '+si(U,'V')+'. Kokia talpa?',C,[q*U,U/q,C*1000],'F','<b>C = q/U</b> = '+sig(q)+' / '+sig(U)+' = '+si(C,'F')+'.');
     if(v===1) return build(si(C,'F')+' talpos kondensatorius įkrautas iki '+si(U,'V')+'. Koks krūvis sukauptas?',q,[C/U,U/C,q*1000],'C','<b>q = C·U</b> = '+sig(C)+'·'+sig(U)+' = '+si(q,'C')+'.');
     return build(si(C,'F')+' talpos kondensatoriuje sukaupta '+si(q,'C')+'. Kokia įtampa?',U,[C*q,C/q,U*1000],'V','<b>U = q/C</b> = '+sig(q)+' / '+sig(C)+' = '+si(U,'V')+'.');},
   plateC(){ const [mn,eps]=pk(DIEL), Scm=ri(10,400), dmm=pk([0.1,0.2,0.5,1,2,5]), S=Scm*1e-4, d=dmm*1e-3, C=E0*eps*S/d;
     return build('Plokščiojo kondensatoriaus plokščių plotas '+Scm+' cm², atstumas tarp jų '+dec(dmm)+' mm, dielektrikas: '+mn+' (ε = '+dec(eps)+'). Kokia talpa?',C,[E0*S/d,C/1e3,C*1e4,E0*eps*d/S],'F',
       '<b>C = ε<sub>0</sub>ε·S/d</b> = 8,85·10<sup>−12</sup>·'+dec(eps)+'·'+sig(S)+' / '+sig(d)+' = '+si(C,'F')+'. Plotą keiskite į m² (1 cm² = 10<sup>−4</sup> m²), atstumą į m.');},
   capNet(){ const n=ri(2,3), c=[];for(let i=0;i<n;i++)c.push(pk([1,2,3,4,5,6,10,12,20]));const ser=Math.random()<.5;
     const Cs=1/c.reduce((a,x)=>a+1/x,0), Cp=c.reduce((a,x)=>a+x,0), C=(ser?Cs:Cp)*1e-6, other=(ser?Cp:Cs)*1e-6;
     return build('Kondensatoriai '+c.map(x=>x+' μF').join(', ')+' sujungti '+(ser?'nuosekliai':'lygiagrečiai')+'. Kokia bendra talpa?',C,[other,C*n,C/n],'F',
       ser?'Nuosekliai: <b>1/C = Σ 1/C<sub>i</sub></b> = '+c.map(x=>'1/'+x).join(' + ')+' ⇒ C = '+si(C,'F')+'.':'Lygiagrečiai: <b>C = ΣC<sub>i</sub></b> = '+c.join(' + ')+' = '+si(C,'F')+'.');},
   capEnergy(){ const C=ri(1,9)*pk([1e-6,1e-5,1e-3]), U=ri(2,40)*pk([1,5,10]), W=C*U*U/2;
     return build(si(C,'F')+' kondensatorius įkrautas iki '+si(U,'V')+'. Kokia jame sukaupta energija?',W,[C*U*U,C*U/2,C*U*U/4],'J','<b>W = C·U²/2</b> = '+sig(C)+'·'+sig(U)+'² / 2 = '+si(W,'J')+'.');},
   current(){ const q=ri(1,9)*pk([1e-3,1,10]), t=ri(2,20)*pk([1,60]), I=q/t, v=ri(0,1);
     if(v) return build('Per laidininko skerspjūvį per '+si(t,'s')+' pratekėjo '+si(q,'C')+' krūvis. Koks srovės stipris?',I,[q*t,t/q,I*1000],'A','<b>I = q/t</b> = '+sig(q)+' / '+sig(t)+' = '+si(I,'A')+'.');
     return build('Laidininku '+si(I,'A')+' srovė teka '+si(t,'s')+'. Kokį krūvį ji perneša?',q,[I/t,t/I,q*1000],'C','<b>q = I·t</b> = '+sig(I)+'·'+sig(t)+' = '+si(q,'C')+'.');},
   ohm(){ const R=ri(1,99)*pk([1,10,100,1000]), I=ri(1,99)/pk([10,100,1000]), U=I*R, v=ri(0,2);
     if(v===0) return build('Per '+si(R,'Ω')+' rezistorių teka '+si(I,'A')+' srovė. Kokia įtampa ant jo?',U,[I/R,R/I,U*1000],'V','<b>U = I·R</b> = '+sig(I)+'·'+sig(R)+' = '+si(U,'V')+'.');
     if(v===1) return build('Ant '+si(R,'Ω')+' rezistoriaus yra '+si(U,'V')+' įtampa. Kokia srovė teka?',I,[U*R,R/U,I*1000],'A','<b>I = U/R</b> = '+sig(U)+' / '+sig(R)+' = '+si(I,'A')+'.');
     return build('Ant rezistoriaus '+si(U,'V')+', juo teka '+si(I,'A')+'. Kokia varža?',R,[U*I,I/U,R*1000],'Ω','<b>R = U/I</b> = '+sig(U)+' / '+sig(I)+' = '+si(R,'Ω')+'.');},
   wire(){ const [mn,rho]=pk(MAT), l=pk([10,50,100,200,500,1000]), dm=pk([0.5,1,1.5,2]), S=Math.PI*dm*dm/4, R=rho*l/S;
     return build(l+' m ilgio '+mn+' laidas, skersmuo '+dec(dm)+' mm (ρ = '+dec(rho)+' Ω·mm²/m). Kokia jo varža?',R,[rho*l/dm,rho*l/(dm*dm),rho*l/(Math.PI*dm*dm)],'Ω',
       'S = πd²/4 = '+sig(S)+' mm². <b>R = ρ·l/S</b> = '+dec(rho)+'·'+l+' / '+sig(S)+' = '+si(R,'Ω')+'.');},
   temp(){ const R0=pk([10,20,50,100]), t=pk([40,60,80,100,120,150]), a=3.8e-3, R=R0*(1+a*(t-20));
     return build('Variniu laido varža 20 °C temperatūroje yra '+R0+' Ω. Kokia jo varža '+t+' °C? (α = 3,8·10<sup>−3</sup> K<sup>−1</sup>)',R,[R0*(1+a*t),R0*a*(t-20),R0*(1-a*(t-20))],'Ω',
       '<b>R = R<sub>0</sub>(1 + α·Δt)</b> = '+R0+'·(1 + 0,0038·'+(t-20)+') = '+si(R,'Ω')+'. Δt = '+t+' − 20 = '+(t-20)+' K.');},
   resNet(){ const v=ri(0,3), r=[pk([10,20,30,40,60,100]),pk([10,20,30,50,60,100]),pk([10,20,40,60,100,120])];
     let R,txt,ex; const p=(a,b)=>a*b/(a+b);
     if(v===0){R=r[0]+r[1]+r[2];txt=r.join(' Ω, ')+' Ω nuosekliai';ex='R = '+r.join(' + ')+' = '+si(R,'Ω');}
     else if(v===1){R=1/(1/r[0]+1/r[1]+1/r[2]);txt=r.join(' Ω, ')+' Ω lygiagrečiai';ex='1/R = '+r.map(x=>'1/'+x).join(' + ')+' ⇒ R = '+si(R,'Ω');}
     else if(v===2){R=p(r[0],r[1]);txt=r[0]+' Ω ir '+r[1]+' Ω lygiagrečiai';ex='R = R<sub>1</sub>R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>) = '+r[0]+'·'+r[1]+' / '+(r[0]+r[1])+' = '+si(R,'Ω');}
     else {R=r[0]+p(r[1],r[2]);txt=r[0]+' Ω nuosekliai su lygiagrečia pora '+r[1]+' Ω ir '+r[2]+' Ω';ex='R = '+r[0]+' + '+r[1]+'·'+r[2]+'/('+r[1]+'+'+r[2]+') = '+si(R,'Ω');}
     return build('Rezistoriai '+txt+'. Kokia bendra varža?',R,[r[0]+r[1]+r[2],1/(1/r[0]+1/r[1]+1/r[2]),r[0]+r[1]],'Ω','<b>'+ex+'</b>.');},
   power(){ const U=pk([5,12,24,110,230]), I=pk([0.1,0.5,1,2,5,10]), R=pk([10,22,47,100,220]), v=ri(0,3);
     if(v===0) return build('Prietaisas prijungtas prie '+si(U,'V')+' ir ima '+si(I,'A')+' srovę. Kokia galia?',U*I,[U/I,I/U,U*I*U],'W','<b>P = U·I</b> = '+U+'·'+dec(I)+' = '+si(U*I,'W')+'.');
     if(v===1) return build('Per '+si(R,'Ω')+' rezistorių teka '+si(I,'A')+' srovė. Kokia jame išsiskirianti galia?',I*I*R,[I*R,I*R*2,I*I*R*I],'W','<b>P = I²·R</b> = '+dec(I)+'²·'+R+' = '+si(I*I*R,'W')+'.');
     if(v===2) return build('Ant '+si(R,'Ω')+' rezistoriaus yra '+si(U,'V')+' įtampa. Kokia galia?',U*U/R,[U/R,U*R,U*U*R],'W','<b>P = U²/R</b> = '+U+'² / '+R+' = '+si(U*U/R,'W')+'.');
     const P=pk([60,100,1500,2000]), h=pk([2,3,5,10,24]), kwh=P*h/1000;
     return build(P+' W prietaisas veikia '+h+' h. Kiek energijos suvartoja?',kwh,[P*h,kwh/1000,P/h/1000],'kWh','<b>A = P·t</b> = '+P+' W · '+h+' h = '+(P*h)+' Wh = '+dec(kwh)+' kWh.',x=>sig(x)+' kWh');},
   emf(){ const e=pk([6,9,12,24]), r=pk([0.5,1,1.5,2]), v=ri(0,2);
     if(v<2){ const R=pk([2,4,5,10,22]), I=e/(R+r), U=e-I*r;
       if(v===0) return build('Šaltinio EVJ '+e+' V, vidinė varža '+dec(r)+' Ω, išorinė varža '+R+' Ω. Kokia srovė teka grandine?',I,[e/R,e/r,e*(R+r)],'A','<b>I = ε/(R + r)</b> = '+e+' / ('+R+' + '+dec(r)+') = '+si(I,'A')+'.');
       return build('Šaltinio EVJ '+e+' V, vidinė varža '+dec(r)+' Ω. Prijungus '+R+' Ω apkrovą, kokia gnybtų įtampa?',U,[e,e*r/(R+r),e-r],'V','I = ε/(R+r) = '+sig(I)+' A. <b>U = ε − I·r</b> = '+e+' − '+sig(I)+'·'+dec(r)+' = '+si(U,'V')+'. (Tas pats: U = I·R.)'); }
     const I1=pk([1,2,3,4]), I2=pk([0.5,1]); if(I2>=I1) return G.emf();
     const R1=e/I1-r, R2=e/I2-r; if(R1<=0||R2<=0) return G.emf();
     return build('Kai išorinė varža '+dec(R1)+' Ω, srovė '+I1+' A, o kai '+dec(R2)+' Ω, srovė '+dec(I2)+' A. Kokia šaltinio vidinė varža?',r,[R1/I1,e/I1,(R2-R1)],'Ω','ε = I<sub>1</sub>(R<sub>1</sub>+r) = I<sub>2</sub>(R<sub>2</sub>+r) ⇒ <b>r = (I<sub>2</sub>R<sub>2</sub> − I<sub>1</sub>R<sub>1</sub>)/(I<sub>1</sub> − I<sub>2</sub>)</b> = ('+dec(I2*R2)+' − '+dec(I1*R1)+')/'+dec(I1-I2)+' = '+si(r,'Ω')+'.');},
   effic(){ const r=pk([0.5,1,2,5]), R=pk([2,4,8,10,20]), eta=R/(R+r)*100;
     return build('Šaltinio vidinė varža '+dec(r)+' Ω, apkrovos varža '+R+' Ω. Koks šaltinio naudingumo koeficientas?',eta,[r/(R+r)*100,R/r*10,eta/2],'%','<b>η = R/(R + r)</b> = '+R+' / ('+R+' + '+dec(r)+') = '+sig(eta)+' %.',x=>sig(x)+' %');},
   divider(){ const U=pk([5,9,12,24]), R1=pk([1,2,4.7,10]), R2=pk([1,2.2,4.7,10]), Uo=U*R2/(R1+R2);
     return build('Įtampos dalytuvas: '+U+' V šaltinis, R<sub>1</sub> = '+dec(R1)+' kΩ (viršuje), R<sub>2</sub> = '+dec(R2)+' kΩ (apačioje). Kokia įtampa ant R<sub>2</sub>?',Uo,[U*R1/(R1+R2),U*R2/R1,U/2],'V','<b>U<sub>2</sub> = U·R<sub>2</sub>/(R<sub>1</sub>+R<sub>2</sub>)</b> = '+U+'·'+dec(R2)+' / '+dec(R1+R2)+' = '+si(Uo,'V')+'.');},
   electro(){ const k=0.33e-6, I=pk([0.5,1,2,5]), tm=pk([5,10,20,30,60]), m=k*I*tm*60;
     return build('Elektrolizės metu vario sulfato tirpale '+dec(I)+' A srovė teka '+tm+' min. Kiek vario išsiskiria? (k = 0,33 mg/C)',m,[k*I*tm,m*1000,m/60],'kg','<b>m = k·I·t</b> = 0,33 mg/C · '+dec(I)+' A · '+(tm*60)+' s = '+sig(m*1e6)+' mg = '+sig(m*1e3)+' g.',x=>sig(x*1e3)+' g'); },
   wireF(){ const B=ri(1,9)*pk([10,100])*1e-3, I=ri(1,20), lc=ri(5,50), l=lc/100, a=pk([90,30]), F=B*I*l*Math.sin(a*Math.PI/180);
     return build('Laidas su '+I+' A srove, '+lc+' cm ilgio, magnetiniame lauke B = '+si(B,'T')+' kampu '+a+'° į lauko linijas. Kokia jėga veikia laidą?',F,(a===90?[B*I*l*0.5,B*I*lc]:[B*I*l,B*I*l*Math.cos(Math.PI/6),B*I*lc]),'N','<b>F = B·I·l·sin α</b> = '+sig(B)+'·'+I+'·'+sig(l)+'·sin '+a+'° = '+si(F,'N')+'.');},
   induct(){ const B=ri(1,9)*pk([10,100])*1e-3, lc=ri(5,50), l=lc/100, v=ri(1,20), e=B*l*v;
     return build('Laidininkas '+lc+' cm ilgio juda '+v+' m/s greičiu statmenai '+si(B,'T')+' magnetiniam laukui. Kokia indukuota EVJ?',e,[B*l/v,B*lc*v,B*v/l],'V','<b>ε = B·l·v</b> = '+sig(B)+'·'+sig(l)+'·'+v+' = '+si(e,'V')+'.');},
   solenoid(){ const N=pk([100,200,500,1000]), lc=pk([10,20,50]), I=pk([0.5,1,2,5]), B=MU0*N/(lc/100)*I;
     return build('Solenoidas turi '+N+' vijų ir '+lc+' cm ilgio, juo teka '+dec(I)+' A. Kokia magnetinė indukcija viduje (ore)?',B,[MU0*N*lc/100*I,MU0*N*I,B*1000],'T','<b>B = μ<sub>0</sub>·n·I</b>, n = N/l = '+N+' / '+(lc/100)+' = '+sig(N/(lc/100))+' 1/m ⇒ B = '+si(B,'T')+'.');},
   ac(){ const v=ri(0,3);
     if(v===0){ const Um=pk([10,100,170,311,325]), Ue=Um/Math.SQRT2; return build('Kintamosios srovės maksimali įtampa '+Um+' V. Kokia efektinė įtampa?',Ue,[Um*Math.SQRT2,Um/2,Um],'V','<b>U<sub>ef</sub> = U<sub>max</sub>/√2</b> = '+Um+' / 1,414 = '+si(Ue,'V')+'.'); }
     if(v===1){ const Ue=pk([12,24,110,230]), Um=Ue*Math.SQRT2; return build('Efektinė kintamosios įtampos vertė '+Ue+' V. Kokia amplitudė (maksimali vertė)?',Um,[Ue/Math.SQRT2,Ue*2,Ue],'V','<b>U<sub>max</sub> = U<sub>ef</sub>·√2</b> = '+Ue+' · 1,414 = '+si(Um,'V')+'.'); }
     if(v===2){ const f=pk([50,60,440,1000,20000]), T=1/f; return build('Signalo dažnis '+si(f,'Hz')+'. Koks periodas?',T,[f,T*1000,T*2*Math.PI],'s','<b>T = 1/f</b> = 1 / '+f+' = '+si(T,'s')+'.'); }
     const f=pk([88e6,100e6,433e6,1e9]), lam=3e8/f; return build('Radijo bangos dažnis '+si(f,'Hz')+'. Koks bangos ilgis vakuume? (c = 3·10<sup>8</sup> m/s)',lam,[f/3e8,lam*1000,3e8*f],'m','<b>λ = c/f</b> = 3·10<sup>8</sup> / '+sig(f)+' = '+si(lam,'m')+'.'); },
   react(){ const f=pk([50,100,440,1000,5000,20000]), cap=Math.random()<.5;
     if(cap){ const C=pk([10e-9,100e-9,1e-6,10e-6,100e-6]), X=1/(2*Math.PI*f*C); return build('Kondensatorius '+si(C,'F')+' prijungtas prie '+si(f,'Hz')+' kintamosios srovės. Kokia jo talpinė varža?',X,[1/(f*C),2*Math.PI*f*C,X*2*Math.PI],'Ω','<b>X<sub>C</sub> = 1/(2πfC)</b> = 1 / (2π·'+sig(f)+'·'+sig(C)+') = '+si(X,'Ω')+'.'); }
     const L=pk([1e-3,10e-3,100e-3,1]), X=2*Math.PI*f*L; return build('Ritė '+si(L,'H')+' prijungta prie '+si(f,'Hz')+' kintamosios srovės. Kokia jos induktyvioji varža?',X,[f*L,1/(2*Math.PI*f*L),X/(2*Math.PI)],'Ω','<b>X<sub>L</sub> = 2πfL</b> = 2π·'+sig(f)+'·'+sig(L)+' = '+si(X,'Ω')+'.'); },
   rlc(){ const t=pk3(), R=t[0]*Elx_pk([1,10,100]), d=t[1]*(R/t[0]), base=d*0.5, up=Math.random()<.5, XL=up?base+d:base, XC=up?base:base+d, Z=Math.sqrt(R*R+(XL-XC)*(XL-XC));
     return build('Nuosekliame RLC grandinės dalyje R = '+si(R,'Ω')+', X<sub>L</sub> = '+si(XL,'Ω')+', X<sub>C</sub> = '+si(XC,'Ω')+'. Kokia pilnutinė varža Z?',Z,[R+XL+XC,Math.sqrt(R*R+(XL+XC)*(XL+XC)),R+Math.abs(XL-XC)],'Ω','<b>Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²)</b> = √('+sig(R)+'² + ('+sig(XL-XC)+')²) = '+si(Z,'Ω')+'.'); },
   trafo(){ const Up=pk([12,110,230]), Np=pk([100,200,500,1000]), Ns=pk([10,20,50,100,300,2000]), Us=Up*Ns/Np;
     return build('Transformatoriaus pirminė apvija turi '+Np+' vijų, antrinė '+Ns+' vijų. Prie pirminės prijungta '+Up+' V. Kokia įtampa antrinėje?',Us,[Up*Np/Ns,Up+Ns-Np,Up*(Ns-Np)/Np],'V','<b>U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub></b> ⇒ U<sub>s</sub> = '+Up+'·'+Ns+'/'+Np+' = '+si(Us,'V')+(Us>Up?' (aukštinantis).':' (žeminantis).'));},
   rc(){ const R=pk([1e3,4.7e3,10e3,22e3,100e3]), C=pk([1e-9,10e-9,100e-9,1e-6]), f=1/(2*Math.PI*R*C);
     return build('RC filtrą sudaro '+si(R,'Ω')+' rezistorius ir '+si(C,'F')+' kondensatorius. Koks ribinis dažnis (−3 dB)?',f,[1/(R*C),2*Math.PI/(R*C),f/1000],'Hz','<b>f<sub>c</sub> = 1/(2πRC)</b> = 1 / (2π·'+sig(R)+'·'+sig(C)+') = '+si(f,'Hz')+'.');},
   reson(){ const L=pk([1e-3,10e-3,100e-3]), C=pk([10e-9,100e-9,1e-6,10e-6]), f=1/(2*Math.PI*Math.sqrt(L*C));
     return build('Nuoseklaus LC kontūro L = '+si(L,'H')+', C = '+si(C,'F')+'. Koks rezonansinis dažnis?',f,[1/(2*Math.PI*L*C),1/Math.sqrt(L*C),f*2*Math.PI],'Hz','<b>f<sub>0</sub> = 1/(2π√(LC))</b> = 1 / (2π·√('+sig(L)+'·'+sig(C)+')) = '+si(f,'Hz')+'.');},
   decibel(){ const r=pk([2,4,10,100,0.5,0.1,1000]), dB=20*Math.log10(r);
     return build('Stiprintuvo išėjimo įtampa '+dec(r)+' karto '+(r>1?'didesnė':'mažesnė')+' už įėjimo. Koks stiprinimas decibelais?',dB,[10*Math.log10(r),20*Math.log(r),r*20],'dB','<b>G = 20·lg(U<sub>out</sub>/U<sub>in</sub>)</b> = 20·lg('+dec(r)+') = '+sig(dB)+' dB. (Galiai būtų 10·lg.)',x=>sig(x)+' dB'); }
  };
  const GROUPS={
    mix:['Mišrus',Object.keys(G)],
    estat:['Elektrostatika',['coulomb','fieldE','forceE','work']],
    cap:['Kondensatoriai',['capQU','plateC','capNet','capEnergy']],
    dc:['Nuolatinė srovė',['current','ohm','wire','temp','resNet','power','emf','effic','divider','electro']],
    mag:['Magnetizmas',['wireF','induct','solenoid']],
    ac:['Kintamoji srovė ir garsas',['ac','react','rlc','trafo','rc','reson','decibel']],
    conc:['Sąvokos',null]
  };
  function conceptGen(){
    const c=pk(EL_CONCEPTS), idx=shuf(c[2].map((o,i)=>i));
    return {prompt:'<p class="qtext">'+c[1]+'</p><p class="muted" style="font-size:13px;margin:0">Tema: '+(EL_CONC_TOPICS[c[0]]||'')+'</p>',options:idx.map(i=>({html:c[2][i],ok:i===c[3]})),explain:c[4]};
  }
  return {G,GROUPS,conceptGen,si,sig,dec,pk,ri,shuf,K,E0,MU0};
})();

/* ---------- skaičiuotuvas ---------- */
const EL_CALC=(()=>{
  const k=8.99e9,e0=8.854e-12,mu=4*Math.PI*1e-7;
  const v=(key,label,unit,pre)=>({key,label,unit,pre:pre||''});
  return [
   ['Elektrostatika','Kulono jėga',[v('q1','q₁','C','n'),v('q2','q₂','C','n'),v('r','r','m','')],['F','N'],x=>k*x.q1*x.q2/(x.r*x.r),'F = k·q₁q₂/r²'],
   ['Elektrostatika','Taškinio krūvio lauko stipris',[v('q','q','C','n'),v('r','r','m','')],['E','V/m'],x=>k*x.q/(x.r*x.r),'E = k·q/r²'],
   ['Elektrostatika','Lauko stipris iš jėgos',[v('F','F','N','m'),v('q','q','C','μ')],['E','V/m'],x=>x.F/x.q,'E = F/q'],
   ['Elektrostatika','Darbas lauke',[v('q','q','C','μ'),v('U','U','V','')],['A','J'],x=>x.q*x.U,'A = q·U'],
   ['Kondensatoriai','Talpa iš krūvio ir įtampos',[v('q','q','C','μ'),v('U','U','V','')],['C','F'],x=>x.q/x.U,'C = q/U'],
   ['Kondensatoriai','Plokščias kondensatorius',[v('eps','ε (dielektrinė skvarba)','',''),v('S','S','m²',''),v('d','d','m','m')],['C','F'],x=>e0*x.eps*x.S/x.d,'C = ε₀ε·S/d'],
   ['Kondensatoriai','Nuosekli jungtis (2)',[v('C1','C₁','F','μ'),v('C2','C₂','F','μ')],['C','F'],x=>1/(1/x.C1+1/x.C2),'1/C = 1/C₁ + 1/C₂'],
   ['Kondensatoriai','Lygiagreti jungtis (2)',[v('C1','C₁','F','μ'),v('C2','C₂','F','μ')],['C','F'],x=>x.C1+x.C2,'C = C₁ + C₂'],
   ['Kondensatoriai','Sukaupta energija',[v('C','C','F','μ'),v('U','U','V','')],['W','J'],x=>x.C*x.U*x.U/2,'W = C·U²/2'],
   ['Nuolatinė srovė','Srovės stipris',[v('q','q','C',''),v('t','t','s','')],['I','A'],x=>x.q/x.t,'I = q/t'],
   ['Nuolatinė srovė','Įtampa iš srovės ir varžos',[v('I','I','A',''),v('R','R','Ω','')],['U','V'],x=>x.I*x.R,'U = I·R'],
   ['Nuolatinė srovė','Srovė iš įtampos ir varžos',[v('U','U','V',''),v('R','R','Ω','')],['I','A'],x=>x.U/x.R,'I = U/R'],
   ['Nuolatinė srovė','Varža iš įtampos ir srovės',[v('U','U','V',''),v('I','I','A','')],['R','Ω'],x=>x.U/x.I,'R = U/I'],
   ['Nuolatinė srovė','Laido varža',[v('rho','ρ','Ω·mm²/m',''),v('l','l','m',''),v('S','S','mm²','')],['R','Ω'],x=>x.rho*x.l/x.S,'R = ρ·l/S'],
   ['Nuolatinė srovė','Varža esant temperatūrai',[v('R0','R₀','Ω',''),v('a','α','1/K',''),v('dt','Δt','K','')],['R','Ω'],x=>x.R0*(1+x.a*x.dt),'R = R₀(1 + α·Δt)'],
   ['Nuolatinė srovė','Nuosekli jungtis (2 rezistoriai)',[v('R1','R₁','Ω',''),v('R2','R₂','Ω','')],['R','Ω'],x=>x.R1+x.R2,'R = R₁ + R₂'],
   ['Nuolatinė srovė','Lygiagreti jungtis (2 rezistoriai)',[v('R1','R₁','Ω',''),v('R2','R₂','Ω','')],['R','Ω'],x=>x.R1*x.R2/(x.R1+x.R2),'R = R₁R₂/(R₁+R₂)'],
   ['Nuolatinė srovė','Galia iš U ir I',[v('U','U','V',''),v('I','I','A','')],['P','W'],x=>x.U*x.I,'P = U·I'],
   ['Nuolatinė srovė','Galia iš I ir R',[v('I','I','A',''),v('R','R','Ω','')],['P','W'],x=>x.I*x.I*x.R,'P = I²R'],
   ['Nuolatinė srovė','Galia iš U ir R',[v('U','U','V',''),v('R','R','Ω','')],['P','W'],x=>x.U*x.U/x.R,'P = U²/R'],
   ['Nuolatinė srovė','Energija (Wh)',[v('P','P','W',''),v('t','t','h','')],['A','Wh'],x=>x.P*x.t,'A = P·t (1 kWh = 1000 Wh)'],
   ['Nuolatinė srovė','Uždara grandinė: srovė',[v('e','ε','V',''),v('R','R','Ω',''),v('r','r','Ω','')],['I','A'],x=>x.e/(x.R+x.r),'I = ε/(R + r)'],
   ['Nuolatinė srovė','Šaltinio gnybtų įtampa',[v('e','ε','V',''),v('I','I','A',''),v('r','r','Ω','')],['U','V'],x=>x.e-x.I*x.r,'U = ε − I·r'],
   ['Nuolatinė srovė','Šaltinio naudingumas',[v('R','R','Ω',''),v('r','r','Ω','')],['η','%'],x=>100*x.R/(x.R+x.r),'η = R/(R + r)'],
   ['Nuolatinė srovė','Elektrolizė (masė)',[v('k','k','kg/C','μ'),v('I','I','A',''),v('t','t','s','')],['m','kg'],x=>x.k*x.I*x.t,'m = k·I·t'],
   ['Magnetizmas','Jėga laidui su srove',[v('B','B','T','m'),v('I','I','A',''),v('l','l','m',''),v('a','α','°','')],['F','N'],x=>x.B*x.I*x.l*Math.sin(x.a*Math.PI/180),'F = B·I·l·sin α'],
   ['Magnetizmas','Lorenco jėga',[v('q','q','C','n'),v('v','v','m/s',''),v('B','B','T','m')],['F','N'],x=>x.q*x.v*x.B,'F = q·v·B (statmenai laukui)'],
   ['Magnetizmas','Indukcija judančiame laide',[v('B','B','T','m'),v('l','l','m',''),v('v','v','m/s','')],['ε','V'],x=>x.B*x.l*x.v,'ε = B·l·v'],
   ['Magnetizmas','Solenoido laukas',[v('N','N (vijų)','',''),v('l','l','m',''),v('I','I','A','')],['B','T'],x=>mu*x.N/x.l*x.I,'B = μ₀·(N/l)·I'],
   ['Kintamoji srovė','Efektinė įtampa',[v('Um','U max','V','')],['U ef','V'],x=>x.Um/Math.SQRT2,'U<sub>ef</sub> = U<sub>max</sub>/√2'],
   ['Kintamoji srovė','Bangos ilgis',[v('f','f','Hz','k'),v('c','greitis','m/s','')],['λ','m'],x=>x.c/x.f,'λ = v/f (radijo bangoms v = 3·10⁸ m/s)'],
   ['Kintamoji srovė','Talpinė varža',[v('f','f','Hz',''),v('C','C','F','μ')],['X_C','Ω'],x=>1/(2*Math.PI*x.f*x.C),'X_C = 1/(2πfC)'],
   ['Kintamoji srovė','Induktyvioji varža',[v('f','f','Hz',''),v('L','L','H','m')],['X_L','Ω'],x=>2*Math.PI*x.f*x.L,'X_L = 2πfL'],
   ['Kintamoji srovė','Nuoseklaus RLC varža',[v('R','R','Ω',''),v('XL','X_L','Ω',''),v('XC','X_C','Ω','')],['Z','Ω'],x=>Math.sqrt(x.R*x.R+(x.XL-x.XC)**2),'Z = √(R² + (X_L − X_C)²)'],
   ['Kintamoji srovė','Transformatorius: antrinė įtampa',[v('Up','U_p','V',''),v('Np','N_p','',''),v('Ns','N_s','','')],['U_s','V'],x=>x.Up*x.Ns/x.Np,'U_s = U_p·N_s/N_p'],
   ['Kintamoji srovė','Rezonansinis dažnis',[v('L','L','H','m'),v('C','C','F','μ')],['f₀','Hz'],x=>1/(2*Math.PI*Math.sqrt(x.L*x.C)),'f₀ = 1/(2π√(LC))'],
   ['Garso technika','RC filtro ribinis dažnis',[v('R','R','Ω','k'),v('C','C','F','n')],['f_c','Hz'],x=>1/(2*Math.PI*x.R*x.C),'f_c = 1/(2πRC)'],
   ['Garso technika','Stiprinimas (įtampos), dB',[v('r','U_out / U_in','','')],['G','dB'],x=>20*Math.log10(x.r),'G = 20·lg(U_out/U_in)']
  ];
})();
const EL_PRE_OPTS=[['T',1e12],['G',1e9],['M',1e6],['k',1e3],['',1],['m',1e-3],['μ',1e-6],['n',1e-9],['p',1e-12]];

/* ---------- rodinys ---------- */
const ElView={
  area:'el',
  leave(){ Eq.stop(true); EarPar.stop(); },
  render(el,sub,arg){
    const tabs=[['','Teorija'],['formules','Formulių lapas'],['uzdaviniai','Uždaviniai'],['treniruoklis','Treniruoklis'],['skaiciuotuvas','Skaičiuotuvas']];
    Eq.stop(true); EarPar.stop();
    const top='<div class="subtabs scroll" style="margin-bottom:14px"><a href="#/elektra"'+(sub!=='eq'&&sub!=='par'?' aria-current="page"':'')+'>Elektrofizika</a><a href="#/elektra/eq"'+(sub==='eq'?' aria-current="page"':'')+'>EQ atpažinimas</a><a href="#/elektra/par"'+(sub==='par'?' aria-current="page"':'')+'>Parametrinis EQ</a></div>';
    if(sub==='par'){
      const O=Object.assign({},Store.get('ear',{}));
      el.innerHTML='<div><h2>Muzikos technologijų įvadas: parametrinis EQ</h2><p class="sub">Užduoties EQ (dažnis, stiprinimas, Q) reikia atkartoti arba panaikinti trimis slankikliais. Pagal dėstytojo „Technical Ear Trainer“ idėją.</p></div>'+top+'<section class="card" id="parbox"></section>';
      EarPar.render($('#parbox',el),O,()=>Store.set('ear',O));
      return;
    }
    if(sub==='eq'){
      const O=Object.assign({ivdir:'mix',ivlvl:'easy',chlvl:'easy',chsty:'block',scl:'easy'},Store.get('ear',{}));
      el.innerHTML='<div><h2>Muzikos technologijų įvadas: EQ atpažinimas</h2><p class="sub">Muzikos technologijų įvado egzaminą sudaro elektrofizika ir EQ dažnių atpažinimas. Čia treniruojamas EQ: rožinis triukšmas, dažnis ir stiprinimas.</p></div>'+top+'<section class="card" id="eqbox"></section>';
      EarEq.render($('#eqbox',el),O,()=>Store.set('ear',O));
      return;
    }
    el.innerHTML='<div><h2>Muzikos technologijų įvadas: elektrofizika</h2><p class="sub">Muzikos technologijų įvado egzaminą sudaro elektrofizika ir EQ atpažinimas. Čia elektrofizika: teorija, formulės, uždaviniai, treniruoklis ir skaičiuotuvas.</p></div>'+top+subtabs('elektra',tabs,sub||'')+'<section id="elb"></section>';
    const B=$('#elb',el);
    if(sub==='formules') this.formulas(B);
    else if(sub==='uzdaviniai') this.problems(B,arg);
    else if(sub==='treniruoklis') this.trainer(B);
    else if(sub==='skaiciuotuvas') this.calc(B);
    else this.theory(B,arg);
  },
  theory(B,arg){
    B.innerHTML=EL_THEORY.map((s,i)=>'<details class="card flatd" id="th_'+s.id+'"'+(arg===s.id||(!arg&&i===0)?' open':'')+'><summary><span><strong>'+s.n+'</strong><span class="muted" style="font-weight:400;display:block;font-size:14px">'+s.sum+'</span></span></summary><div class="in">'+
      '<ul class="th">'+s.pts.map(p=>'<li>'+p+'</li>').join('')+'</ul>'+
      '<h4 style="margin:14px 0 8px">Formulės</h4><div class="scroll"><table class="ft"><tbody>'+s.f.map(r=>'<tr><td class="fn">'+r[0]+'</td><td class="ff">'+r[1]+'</td><td class="muted">'+r[2]+'</td></tr>').join('')+'</tbody></table></div>'+
      '<div class="row" style="margin-top:12px"><a class="btn alt sm" style="text-decoration:none" href="#/elektra/treniruoklis">Treniruotis</a></div></div></details>').join('');
  },
  formulas(B){
    B.innerHTML='<section class="card"><h3>Konstantos</h3><div class="scroll"><table class="ft"><tbody>'+EL_CONST.map(c=>'<tr><td class="fn">'+c[0]+' <span class="muted" style="font-weight:400">'+c[1]+'</span></td><td class="ff">'+c[2]+'</td><td class="muted">'+c[3]+'</td></tr>').join('')+'</tbody></table></div></section>'+
     '<section class="card" style="margin-top:14px"><h3>SI priešdėliai</h3><div class="row" style="gap:8px;margin-top:8px">'+[['T','10¹²'],['G','10⁹'],['M','10⁶'],['k','10³'],['m','10⁻³'],['μ','10⁻⁶'],['n','10⁻⁹'],['p','10⁻¹²']].map(p=>'<span class="pfx"><b>'+p[0]+'</b> '+p[1]+'</span>').join('')+'</div><p class="muted" style="margin:10px 0 0;font-size:14px">Dažniausia klaida: nepaversti cm² į m², mm į m, μF į F prieš skaičiuojant.</p></section>'+
     EL_THEORY.map(s=>'<section class="card" style="margin-top:14px"><h3>'+s.n+'</h3><div class="scroll"><table class="ft"><tbody>'+s.f.map(r=>'<tr><td class="fn">'+r[0]+'</td><td class="ff">'+r[1]+'</td><td class="muted">'+r[2]+'</td></tr>').join('')+'</tbody></table></div></section>').join('');
  },
  problems(B,arg){
    const done=()=>Store.get('elDone',{}); let topic=arg!==undefined&&arg!==''?+arg:0, q='', hide=false;
    const draw=()=>{
      const d=done(), words=norm(q).split(' ').filter(Boolean);
      const list=EL_PROBS.filter(p=>(!topic||p.t===topic)&&(!hide||!d[p.id])&&words.every(w=>norm(p.q+' '+p.id).includes(w)));
      const tot=EL_PROBS.length, n=EL_PROBS.filter(p=>d[p.id]).length;
      $('#pl',B).innerHTML=list.length?list.map(p=>'<div class="prob'+(d[p.id]?' done':'')+'"><label class="pchk"><input type="checkbox" data-id="'+p.id+'"'+(d[p.id]?' checked':'')+' aria-label="Išspręsta"><span class="pid">'+p.id+'</span></label><div class="pq">'+esc(p.q)+(p.fig?' <span class="tag">brėžinys originale</span>':'')+'</div></div>').join(''):'<p class="muted">Nieko nerasta.</p>';
      $('#pp',B).textContent='Išspręsta '+n+' / '+tot;$('#pb',B).style.width=(n/tot*100)+'%';
      $$('#pl input',B).forEach(c=>c.onchange=()=>{ const m=done(); if(c.checked) m[c.dataset.id]=1; else delete m[c.dataset.id]; Store.set('elDone',m); draw(); });
    };
    B.innerHTML='<section class="card"><div class="row" style="justify-content:space-between"><b id="pp"></b><span class="muted" style="font-size:14px">Visi 228 uždaviniai iš dėstytojo sąrašų. Pažymėk išspręstus.</span></div><div class="bar" style="margin:8px 0 14px"><i id="pb"></i></div>'+
      '<div class="seg" id="ptop"><button class="chip" type="button" data-t="0" aria-pressed="'+(!topic)+'">Visos temos</button>'+EL_TOPICS.map(t=>'<button class="chip" type="button" data-t="'+t[0]+'" aria-pressed="'+(topic===t[0])+'" title="'+esc(t[1])+'">'+t[0]+'</button>').join('')+'</div>'+
      '<p class="muted" id="ptn" style="font-size:14px;margin:8px 0"></p>'+
      '<div class="row" style="margin-bottom:10px"><input type="text" id="pq" placeholder="Ieškoti uždavinio (pvz. kondensatorius, 6-3)" style="flex:1 1 260px;min-width:0"><label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="ph"> Slėpti išspręstus</label><button class="btn alt sm" id="prand" type="button">Atsitiktinis neišspręstas</button></div><div id="pl"></div></section>';
    const names=()=>{ $('#ptn',B).textContent=topic?topic+'. '+(EL_TOPICS.find(t=>t[0]===topic)||[0,''])[1]:'Skaičiai žymi temas (pvz. 6 = nuoseklus ir lygiagretus kondensatorių jungimas). Užvesk pelę ant skaičiaus.'; };
    $$('#ptop .chip',B).forEach(b=>b.onclick=()=>{ topic=+b.dataset.t; $$('#ptop .chip',B).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); names(); draw(); });
    $('#pq',B).oninput=e=>{q=e.target.value;draw();}; $('#ph',B).onchange=e=>{hide=e.target.checked;draw();};
    $('#prand',B).onclick=()=>{ const d=done(), l=EL_PROBS.filter(p=>!d[p.id]&&!p.fig&&(!topic||p.t===topic)); if(!l.length) return; const p=Elx.pk(l); q=p.id; $('#pq',B).value=q; draw(); const f=$('#pl .prob',B); if(f) f.scrollIntoView({block:'center'}); };
    names(); draw();
  },
  trainer(B){
    let grp=Store.get('elGrp','mix');
    const head='<section class="card"><div class="seg" id="eg">'+Object.entries(Elx.GROUPS).map(([k,v])=>'<button class="chip" type="button" data-g="'+k+'" aria-pressed="'+(grp===k)+'">'+v[0]+'</button>').join('')+'</div><p class="muted" style="font-size:14px;margin:10px 0 0">Skaičiavimo uždaviniai kaip tavo sąrašuose, bet su atsitiktiniais skaičiais. Skaičiuokite popieriuje, tada rinkitės. Po atsakymo parodomas sprendimas ir dažnos klaidos.</p><div id="eq" style="margin-top:14px"></div></section>';
    B.innerHTML=head;
    const mount=()=>{
      let gen;
      if(grp==='conc') gen=Elx.conceptGen;
      else { const keys=Elx.GROUPS[grp][1]; gen=()=>Elx.G[Elx.pk(keys)](); }
      quizRun($('#eq',B),gen,'el_'+grp,Elx.GROUPS[grp][0]);
    };
    $$('#eg .chip',B).forEach(b=>b.onclick=()=>{ grp=b.dataset.g; Store.set('elGrp',grp); $$('#eg .chip',B).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); mount(); });
    mount();
  },
  calc(B){
    const groups=[...new Set(EL_CALC.map(c=>c[0]))];
    let idx=Store.get('elCalc',0); if(!(idx>=0&&idx<EL_CALC.length)) idx=0;
    B.innerHTML='<section class="card"><label class="fld"><span class="lbl">Formulė</span><select id="cs">'+groups.map(g=>'<optgroup label="'+g+'">'+EL_CALC.map((c,i)=>c[0]===g?'<option value="'+i+'"'+(i===idx?' selected':'')+'>'+c[1]+'</option>':'').join('')+'</optgroup>').join('')+'</select></label><div id="cf" style="margin-top:14px"></div></section>';
    const render=()=>{
      const c=EL_CALC[idx], vars=c[2];
      $('#cf',B).innerHTML='<p class="fx" style="margin:0 0 12px"><b>'+c[5]+'</b></p><div class="eqset">'+vars.map((v,i)=>'<div class="fld"><span class="lbl">'+v.label+(v.unit?' ('+v.unit+')':'')+'</span><div class="row" style="flex-wrap:nowrap;gap:6px"><input type="text" inputmode="decimal" class="cin" data-i="'+i+'" placeholder="0" autocomplete="off" style="min-width:0">'+(v.unit?'<select class="cpre" data-i="'+i+'" style="width:auto;flex:none">'+EL_PRE_OPTS.map(p=>'<option value="'+p[1]+'"'+(p[0]===v.pre?' selected':'')+'>'+(p[0]||'—')+'</option>').join('')+'</select>':'')+'</div></div>').join('')+'</div><div class="hint" id="cr" style="margin-top:14px;font-size:17px">Įveskite reikšmes.</div>';
      const calc=()=>{
        const x={}; let ok=true;
        vars.forEach((v,i)=>{ const t=$('.cin[data-i="'+i+'"]',B).value.trim().replace(',','.'); const n=parseFloat(t); const p=v.unit?+$('.cpre[data-i="'+i+'"]',B).value:1; if(!t||isNaN(n)) ok=false; x[v.key]=n*p; });
        const r=$('#cr',B); if(!ok){ r.innerHTML='Įveskite reikšmes.'; return; }
        const y=c[4](x); if(!isFinite(y)){ r.innerHTML='Rezultatas neapibrėžtas (dalyba iš nulio?).'; return; }
        r.innerHTML=c[3][0].replace('_','<sub>')+(c[3][0].includes('_')?'</sub>':'')+' = <b>'+Elx.si(y,c[3][1]==='%'?'%':c[3][1])+'</b> <span class="muted" style="font-size:14px">('+y.toExponential(3).replace('.',',')+' '+c[3][1]+')</span>';
      };
      $$('.cin,.cpre',B).forEach(i=>i.oninput=i.onchange=calc);
    };
    $('#cs',B).onchange=e=>{ idx=+e.target.value; Store.set('elCalc',idx); render(); };
    render();
  }
};
Views.elektra=ElView;
