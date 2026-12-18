# Modus Ponens

Pavadinimas: muzikoje *modusas* yra gama, logikoje *modus ponens* yra išvedimo taisyklė (A → B, A ∴ B). Vieta mokytis sesijai: **muzikos istorija** ir **teiginių logika**. Viena statinė svetainė (`index.html`), be serverio ir be diegimo. Duomenys (išmokti klausimai, rezultatai, datos) saugomi tik naršyklės `localStorage`.

## Kas viduje

| Skiltis | Ką daro |
|---|---|
| **Pradžia** | Laiko skaičiuokliai iki atsiskaitymų, pažangos suvestinė |
| **Klausymas** | 14 temų, 68 kūriniai (YouTube). Žinotiniems reikia atspėti stilių, pavadinimą ir kompozitorių, stiliaus atpažinimo kūriniams – tik stilių. Pavadinimas paslėptas, atsakymų tikrinimas toleruoja rašybos klaidas |
| **Muzikos istorija** | 20 klausimų su atsakymų planais, sąvokomis, pavyzdžiais, paieška, „išmokta“ žymėjimu |
| **Muzikos istorija: egzaminas** (antra tos pačios skilties kortelė) | Tik muzikos istorijai: tvarka ir vertinimo rubrika, simuliatorius (atsitiktiniai klausimai, laikmatis, savęs vertinimas iš 10), literatūra, datos |
| **Muzikos technologijų įvadas** (elektrofizika + parametrinis EQ) | **Parametrinis EQ** (pagal dėstytojo „Technical Ear Trainer“): 5 tipai (atitikimas, iš atminties, grąžinimas į plokščią, absoliutus atpažinimas), slankikliai dažniui / stiprinimui / Q, savas .wav, mono, laiko limitas, balai. Elektrofizika: Teorija pagal kurso skaidres (elektrostatika, kondensatoriai, nuolatinė ir kintamoji srovė, magnetizmas, puslaidininkiai, garso technikos taikymai), formulių lapas, visi 228 uždaviniai iš dėstytojo sąrašų su žymėjimu „išspręsta“, treniruoklis su atsitiktiniais skaičiavimo uždaviniais (28 tipai, su sprendimu ir dažnomis klaidomis) bei sąvokų klausimais, skaičiuotuvas (38 formulės su SI priešdėliais) |
| **Teiginių logika** | Temų santraukos (6, 7, 9, 14, 15), 9 išvedimo ir 10 ekvivalencijos taisyklių, treniruoklis (6 režimai), teisingumo lentelės, įrodymų tikrintuvas |

### Logikos įvestis

Teisingumo lentelėse, treniruoklyje ir įrodymų tikrintuve galima rašyti `~ ! ¬`, `· . & ∧`, `v | ∨`, `> ->  →`, `= <-> ≡` ir skliaustus `( ) [ ] { }`.

## Paleidimas

Publikuota per GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

Vietoje:

```bash
python3 -m http.server 8000
# tada http://localhost:8000
```

Teksto dydį galima keisti mygtuku „Aa“ viršuje (100 / 115 / 130 %).

Atidarius failą tiesiogiai (`file://`) arba iš programėlių peržiūros YouTube grotuvas neveiks, nes YouTube užblokuoja įterpimą.

## Kūrimas iš šaltinių

`index.html` sugeneruotas iš `src/`:

```bash
python3 build.py     # rašo į dist/index.html
```

`src/` turinys: `data-music.js` (temos, kūriniai, 20 klausimų), `data-logic.js` (santraukos, pavyzdžiai), `app-ear.js` ir `app-eq.js` (ausies lavinimas, EQ treniruoklis), `data-el*.js` ir `app-el.js` (elektrofizika; uždavinių sąrašas sugeneruotas iš PDF), `logic-engine.js` (analizatorius, taisyklės, įrodymų tikrintuvas), `app-*.js` (rodiniai), `style.css`, `index.template.html`.

## Pastabos

- Jei „YouTube“ įrašas neveikia (pašalintas ar uždrausta įterpti) arba rodo reklamą, grotuvo apačioje spauskite „Pakeisti įrašą“ ir įklijuokite kitą nuorodą. Pakeitimas saugomas naršyklėje. Reklamų pašalinti neįmanoma, jas rodo „YouTube“.
- Muzikos atsakymų planai yra mokymosi pagalbinė medžiaga, sudaryta ne iš paskaitų užrašų. Palyginkite su paskaitomis ir literatūra (Griffiths, Taruskin, Ross, Burkholder).
- „Kantata apie Staliną“ kompozitorius šaltinyje nenurodytas.


**Savo garso failai.** Prie kiekvieno kūrinio per „Pakeisti įrašą“ galima pasirinkti savo garso failą (.mp3, .wav, .m4a). Jis saugomas tik tavo naršyklėje (IndexedDB) ir niekur neįkeliamas. Pakeitus naršyklę ar išvalius duomenis, failus reikia pasirinkti iš naujo.
