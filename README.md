# Sesijos konsolė

Vieta mokytis sesijai: **muzikos istorija** ir **teiginių logika**. Viena statinė svetainė (`index.html`), be serverio ir be diegimo. Duomenys (išmokti klausimai, rezultatai, datos) saugomi tik naršyklės `localStorage`.

## Kas viduje

| Skiltis | Ką daro |
|---|---|
| **Pradžia** | Laiko skaičiuokliai iki atsiskaitymų, pažangos suvestinė |
| **Klausymas** | 14 temų, 68 kūriniai (YouTube). Žinotiniems reikia atspėti stilių, pavadinimą ir kompozitorių, stiliaus atpažinimo kūriniams – tik stilių. Pavadinimas paslėptas, atsakymų tikrinimas toleruoja rašybos klaidas |
| **Muzikos istorija** | 20 klausimų su atsakymų planais, sąvokomis, pavyzdžiais, paieška, „išmokta“ žymėjimu |
| **Egzaminas** | Tvarka ir vertinimo rubrika, simuliatorius (atsitiktiniai klausimai, laikmatis, savęs vertinimas iš 10), literatūra, datos |
| **Logika** | Temų santraukos (6, 7, 9, 14, 15), 9 išvedimo ir 10 ekvivalencijos taisyklių, treniruoklis (6 režimai), teisingumo lentelės, įrodymų tikrintuvas |
| **Konsolė** | Terminalo stiliaus komandų langas, atidaromas klavišu `` ` `` arba `Ctrl+K`. Reikia slaptažodžio |

### Konsolės komandos

`help`, `go`, `q`, `rule`, `tt`, `proof`, `search`, `stats`, `date`, `theme`, `reset confirm`, `clear`, `logout`, `about`

Pavyzdžiai:

```
tt A > B ; A ∴ B
rule MP
proof 1. A>B | 2. A.C /∴ B | 3. A Simp 2 | 4. B MP 1, 3
go logika
```

Logikos įvestyje galima rašyti `~ ! ¬`, `· . & ∧`, `v | ∨`, `> ->  →`, `= <-> ≡` ir skliaustus `( ) [ ] { }`.

## Paleidimas

Publikuota per GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).

Vietoje:

```bash
python3 -m http.server 8000
# tada http://localhost:8000
```

Atidarius failą tiesiogiai (`file://`) arba iš programėlių peržiūros YouTube grotuvas neveiks, nes YouTube užblokuoja įterpimą.

## Kūrimas iš šaltinių

`index.html` sugeneruotas iš `src/`:

```bash
python3 build.py     # rašo į dist/index.html
```

`src/` turinys: `data-music.js` (temos, kūriniai, 20 klausimų), `data-logic.js` (santraukos, pavyzdžiai), `logic-engine.js` (analizatorius, taisyklės, įrodymų tikrintuvas), `app-*.js` (rodiniai), `style.css`, `index.template.html`.

## Pastabos

- Muzikos atsakymų planai yra mokymosi pagalbinė medžiaga, sudaryta ne iš paskaitų užrašų. Palyginkite su paskaitomis ir literatūra (Griffiths, Taruskin, Ross, Burkholder).
- Konsolės slaptažodis tikrinamas naršyklėje (PBKDF2 maiša kode). Tai užraktas nuo atsitiktinių lankytojų, o ne tikra apsauga: visas kodas viešas.
- „Kantata apie Staliną“ kompozitorius šaltinyje nenurodytas.
