# Evidența cheltuielilor casei

Aplicație web simplă pentru înregistrarea cheltuielilor casnice în patru categorii: **casă**, **copil**, **mașină** și **altele**.

## Funcționalități

- adăugarea cheltuielilor cu descriere, sumă, categorie și dată;
- raportarea totalului general și a totalului pe fiecare categorie;
- lista cheltuielilor cu data, descrierea, tipul și suma;
- salvarea datelor în `localStorage`, direct în browser.

## Rulare locală

Cerințe: Node.js 20 sau o versiune mai nouă. Nu sunt necesare dependențe externe.

```bash
npm start
```

Deschide [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Teste

```bash
npm test
```

## Structură

- `index.html` și `styles.css`: interfața aplicației;
- `src/expenses.js`: validarea cheltuielilor și calculul raportului;
- `src/app.js`: interacțiunea cu formularul, raportul și stocarea locală;
- `server.js`: server local pentru fișierele statice;
- `tests/expenses.test.js`: testele logicii aplicației.
