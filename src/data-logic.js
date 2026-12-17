/* ===================== LOGIKA: santraukos pagal skaidres ===================== */
const LOGIC_NOTES = [
{id:'t6',title:'6 tema. Teiginių logika',sub:'Paprasti ir sudėtiniai teiginiai, operatoriai',
 secs:[
 {h:'Kategorinė ir teiginių logika',p:[
  'Kategorinė logika nagrinėja ryšius tarp klasių (terminų): Visi S yra P (A), Nė vienas S nėra P (E), Kai kurie S yra P (I), Kai kurie S nėra P (O). Ryšiai: I ≡ ∼E, A ≡ ∼O, E ≡ ∼I, O ≡ ∼A.',
  'Teiginių logika nagrinėja ryšius tarp teiginių, ne terminų. Teiginiai yra teisingi arba klaidingi; elementarus neanalizuojamas vienetas – paprastasis teiginys (propozicija), žymimas didžiąja raide.']},
 {h:'Paprastieji ir sudėtiniai teiginiai',p:[
  'Paprastasis teiginys – kurio nesudaro joks kitas teiginys. Sudėtinis – sudarytas bent iš vieno paprastojo teiginio ir operatoriaus.',
  'Paprastieji teiginiai neturi neigimo. Teiginys su neigimu yra sudėtinis (R: „tulpės yra juodos“; „tulpės nėra juodos“ = ∼R). Raidines reikšmes priskiriame teigiamiems teiginiams.']},
 {h:'Operatoriai',table:[
  ['∼','Neigimas','ne; netiesa, kad; klaidinga, kad'],
  ['·','Konjunkcija','ir; taip pat; be to; o; bet; nors'],
  ['∨','Disjunkcija','arba; nebent'],
  ['→','Implikacija','jei..., tai...; tik jei; su sąlyga, kad; reiškia, kad; iš to seka, kad'],
  ['≡','Ekvivalencija','jei ir tik jei; tuo ir tik tuo atveju, kai']],
  p:['Operatoriai neturi būti natūralios kalbos sinonimai; jais siekiama išversti mintį jos nepakeičiant.']},
 {h:'Pagrindinis operatorius',p:[
  '1) Jei skliaustų nėra: pagrindinis operatorius yra vienintelis operatorius, o jei jų keli, tas, kuris nėra tildė.',
  '2) Jei skliaustai yra: pagrindinis operatorius yra tas, kuris už visų skliaustų; jei tokių keli, tas, kuris nėra tildė.',
  'Pavyzdžiai: H · (J ∨ K) – konjunkcija; (∼A · D) ∨ ∼F – disjunkcija; ∼(A · ∼D) → (B ≡ F) – implikacija; ∼(A · B) – neigimas.']},
 {h:'Konjunkcija ir disjunkcija',p:[
  '„Žiemą šalta, o vasarą karšta“, „bet“, „nors“ – visa tai Š · K. „Žiema ir vasara yra trumpos“ = Ž · V (reiškia „Žiema trumpa ir vasara trumpa“).',
  'Disjunkcija logikoje – silpnoji (arba viena, arba kita, arba abi). Griežtoji (arba, bet ne abi) rašoma atskirai. Išvada „L ∨ S, L, tad ∼S“ nepagrįsta, nes ji pagrįsta prielaida, kad disjunkcija griežtoji.',
  '„Nebent“ = ∨ arba „jei ne“: „Į kiną eisim, nebent stipriai lis“ = ∼L → K arba K ∨ L.']},
 {h:'Implikacija: pakankama ir būtina sąlyga (PIB)',p:[
  'Antecedentas (jei dalis) – pakankama sąlyga; konsekventas (tai dalis) – būtina sąlyga. Mnemonika PIB: Pakankama Ir Būtina → P → B.',
  '„Jei Tobis yra šuo, tai Tobis yra gyvūnas“: pakanka būti šunimi, kad būtum gyvūnu; būtina būti gyvūnu, kad būtum šunimi.',
  'Verčiant: „A tik jei B“ = A → B; „A, jei B“ = B → A; „Be A, B neįvyks“ = B → A; „A yra būtina B sąlyga“ = B → A.',
  '„Laimėsi loterijoje tik jei nusipirksi bilietą“ yra L → B, o ne B → L. Ekvivalentu ∼B → ∼L.']},
 {h:'Ekvivalencija',p:[
  '„Tik jei“ rodo tik būtiną sąlygą, o „jei ir tik jei“ – ir būtiną, ir pakankamą: J ≡ O logiškai ekvivalentu (J → O) · (O → J).']}
 ]},
{id:'t7',title:'7 tema. Formalizavimas',sub:'Natūralios kalbos išraiškų vertimas į teiginių logiką',
 secs:[
 {h:'Dviprasmybės',p:[
  'Kai sudėtinis teiginys turi daugiau nei du paprastuosius, dažnos dviprasmybės. Skliaustų vietą rodo kableliai, kabliataškiai, brūkšniai ir žodžiai „arba“, „abu“, „ir“.',
  'Pvz., „Jei bus geras oras, atostogų važiuosiu į Latviją arba Estiją“: O → (L ∨ E). Vienas predikatas su dviem subjektais: „Tomas ir Saulė turėtų pasitempti, kitaip jų komanda nelaimės“ turi atsargiai skaidyti.',
  'Sąlyginiai: „Jei P, tai jei Q, tai R“ = P → (Q → R), kitaip nei (P → Q) → R.']},
 {h:'Neigimas ir De Morgano taisyklė',p:[
  'Tildė veikia tik tai, kas eina iš karto po jos: ∼A · B ≠ ∼(A · B).',
  'De Morgano: ∼(A · B) ≡ ∼A ∨ ∼B; ∼(A ∨ B) ≡ ∼A · ∼B.']},
 {h:'Implikacijos ir ekvivalencijos neigimas',p:[
  'Implikacija ekvivalenti paneigtai antecedento ir paneigto konsekvento konjunkcijai: (A → D) ≡ ∼(A · ∼D). „Jei šiandien ketvirtadienis, tai rytoj penktadienis“ ≡ „netiesa, kad šiandien ketvirtadienis ir rytoj ne penktadienis“.',
  'Implikacijos neigimas: ∼(A → D) ≡ A · ∼D. „Netiesa, kad jei atvyksi, tai džiaugsimės“ = „atvyksi ir nesidžiaugsime“.',
  'Ekvivalencijos neigimas (standartinė taisyklė): ∼(A ≡ D) ≡ (A · ∼D) ∨ (∼A · D).']}
 ]},
{id:'t9',title:'9 tema. Forma ir substitucijos atvejis',sub:'Formos, kintamieji, konstantos',
 secs:[
 {h:'Forma ir atvejis',p:[
  'Forma – bendra teiginio ar samprotavimo schema be apibrėžtos prasmės ir teisingumo reikšmės (propoziciniai kintamieji p, q, r…). Substitucijos atvejis – konkretus teiginys ar samprotavimas su prasme ir teisingumo reikšme (propozicinės konstantos A, B, N…).',
  'Penkios formos operatoriams: ∼p, p · q, p ∨ q, p → q, p ≡ q.']},
 {h:'Pakeitimo taisyklės',p:[
  'Vieną formą turi begalė atvejų: [(p ∨ q) → r] gali būti [(A ∨ B) → ∼C] arba [(A · C) ∨ (C → ∼D)] → ∼[A ∨ (B · ∼C)].',
  'GALIMA skirtingus kintamuosius pakeisti vienodais teiginiais: (A ∨ A) yra (p ∨ q) atvejis.',
  'NEGALIMA to paties kintamojo pakeisti skirtingais teiginiais: [(A ∨ B) → C] nėra [(p ∨ q) → q] atvejis; jo atvejai galėtų būti [(A ∨ B) → B] arba [(A ∨ C) → C].',
  'Pakeitimas turi duoti taisyklingą formulę: [(A → B) ∨ C] nėra (p → q) atvejis, nes „B) ∨ C“ nėra formulė.']}
 ]},
{id:'t14',title:'14 tema. Išvedimo ir ekvivalencijos taisyklės',sub:'Natūralioji dedukcija (ND)',
 secs:[
 {h:'Natūralioji dedukcija',p:[
  'ND – įrodinėjimo sistema, kur samprotavimo taisyklėmis įrodoma, kad išvada seka iš prielaidų. Argumento pagrįstumas nustatomas naudojant 9 samprotavimo formas, kurios pačios yra pagrįstos.',
  'Pagrįstumo neturintis žingsnis neleidžiamas. Samprotavimo forma išreiškiama konstantomis, o teiginiai formalizuojami kintamaisiais.']},
 {h:'Svarbiausios taikymo taisyklės',p:[
  'VISOS IŠVEDIMO TAISYKLĖS TAIKOMOS TIK VISAI ĮRODYMO EILUTEI.',
  'EKVIVALENCIJOS TAISYKLĖS TAIKOMOS IR VISAI EILUTEI, IR TIK EILUTĖS DALIAI.',
  'Nepagrįsti taikymai: (A → B) → C, A ∴ B (netinkamas MP); A → (B → C), ∼C ∴ ∼B (netinkamas MT); (A ∨ B) → C, ∼A ∴ B (netinkamas DS); (A → C) ∨ D, C → E ∴ A → E (netinkamas HS); [(A → D) · (C → B)] → E, A ∨ C ∴ D ∨ B (netinkamas CD).']},
 {h:'Tiesioginio išvedimo (FD) reikalavimai',p:[
  'Pradedama nuo prielaidų, dedukuojama tarpinių eilučių seka, baigiama išvada. Kiekvienas „ėjimas“ užrašomas, kiekvienos eilutės pateisinimas nurodo, iš kokių eilučių ji gauta.',
  'Formalizuojant būtina nurodyti konstantų reikšmes. Pvz., „Jis apsinuodijo tik jei valgė cepelinus“ = A → V (ne V → A ir ne A ≡ V).']}
 ]},
{id:'t15',title:'15 tema. Įrodymas FD metodu',sub:'Kaip ieškoti įrodymo',
 secs:[
 {h:'Dešimt patarimų',p:[
  '1. Žiūrėkite į išvadą, ieškokite jos prielaidose, žiūrėkite, kaip jos susijusios, ir spręskite, kaip jas išlaisvinti.',
  '2. Jei išvada paprastas teiginys X, klauskite: kas duota apie X? Jei sudėtinis – kokia taisyklė leidžia prie jo prieiti?',
  '3. Spręskite, ko trūksta, ir ar tai galima gauti iš turimos informacijos.',
  '4. Ieškokite žinomų pagrįstų formų. Atsikratykite nereikalingų kintamųjų (Simp, Dist ir Simp, HS).',
  '5. Neužmirškite Add: jei išvadoje yra išraiška, kurios nebuvo prielaidose, ji galėjo atsirasti tik taikant Add.',
  '6. Nesupainiokite neigimo srities.',
  '7. Eilutės daliai taikomos tik ekvivalencijos taisyklės, jokiu būdu ne išvedimo.',
  '8–10. Nėra vienintelio formalaus būdo; galvokite apie išvados struktūrą ir tada spręskite, kaip ją įrodyti.']},
 {h:'Pavyzdys: A → B, A · C ∴ B',p:[
  'B yra (1) prielaidos konsekvente. Konsekventą išveda MP, jei turime antecedentą A. A yra (2) konjunkcijos narys, jį išveda Simp.',
  '3. A   Simp 2 · 4. B   MP 1, 3']}
 ]}
];

const LOGIC_EXAMPLES = [
 {n:'A → B, A · C ∴ B',t:'1. A → B\n2. A · C   /∴ B\n3. A   Simp 2\n4. B   MP 1, 3'},
 {n:'∼(D ∨ E), F → D ∴ ∼F',t:'1. ∼(D ∨ E)\n2. F → D   /∴ ∼F\n3. ∼D · ∼E   DeM 1\n4. ∼D   Simp 3\n5. ∼F   MT 2, 4'},
 {n:'Jonas ir Covid-19 (14 tema)',t:'1. J · S\n2. [(J · S) · (I ∨ P)] → (A ∨ C)\n3. A → V\n4. ∼V\n5. ∼I · P   /∴ C\n6. P   Simp 5\n7. I ∨ P   Add 6\n8. (J · S) · (I ∨ P)   Conj 1, 7\n9. A ∨ C   MP 2, 8\n10. ∼A   MT 3, 4\n11. C   DS 9, 10'},
 {n:'Savarankiškas: A → B, B → C, A ∴ C',t:'1. A → B\n2. B → C\n3. A   /∴ C\n4. A → C   HS 1, 2\n5. C   MP 4, 3'},
 {n:'Su ekvivalencija: A → B ∴ ∼A ∨ B',t:'1. A → B   /∴ ∼A ∨ B\n2. ∼A ∨ B   MI 1'}
];

const RULE_INFO = {
 inf:[
  {k:'MP',n:'Modus ponens',s:['p → q','p','∴ q']},
  {k:'MT',n:'Modus tollens',s:['p → q','∼q','∴ ∼p']},
  {k:'HS',n:'Hipotetinis silogizmas',s:['p → q','q → r','∴ p → r']},
  {k:'DS',n:'Disjunktyvusis silogizmas',s:['p ∨ q','∼p','∴ q']},
  {k:'CD',n:'Konstruktyvioji dilema',s:['(p → r) · (q → s)','p ∨ q','∴ r ∨ s']},
  {k:'Simp',n:'Simplifikacija',s:['p · q','∴ p']},
  {k:'Conj',n:'Konjunkcija',s:['p','q','∴ p · q']},
  {k:'Add',n:'Adicija',s:['p','∴ p ∨ q']},
  {k:'Abs',n:'Absorbcija',s:['p → q','∴ p → (p · q)']}],
 eqv:[
  {k:'DeM',n:'De Morgano taisyklė',s:['∼(p · q) ≡ (∼p ∨ ∼q)','∼(p ∨ q) ≡ (∼p · ∼q)']},
  {k:'Com',n:'Komutacija',s:['(p ∨ q) ≡ (q ∨ p)','(p · q) ≡ (q · p)']},
  {k:'Ass',n:'Asociacija',s:['(p ∨ (q ∨ r)) ≡ ((p ∨ q) ∨ r)','(p · (q · r)) ≡ ((p · q) · r)']},
  {k:'Dist',n:'Distribucija',s:['(p · (q ∨ r)) ≡ ((p · q) ∨ (p · r))','(p ∨ (q · r)) ≡ ((p ∨ q) · (p ∨ r))']},
  {k:'DN',n:'Dvigubas neigimas',s:['p ≡ ∼∼p']},
  {k:'Dup',n:'Duplikacija',s:['p · p ≡ p','p ∨ p ≡ p']},
  {k:'MI',n:'Materiali implikacija',s:['(p → q) ≡ (∼p ∨ q)']},
  {k:'Cont',n:'Kontrapozicija',s:['(p → q) ≡ (∼q → ∼p)']},
  {k:'ME',n:'Materiali ekvivalencija',s:['(p ≡ q) ≡ ((p → q) · (q → p))','(p ≡ q) ≡ ((p · q) ∨ (∼p · ∼q))']},
  {k:'Exp',n:'Eksportacija',s:['((p · q) → r) ≡ (p → (q → r))']}]
};
