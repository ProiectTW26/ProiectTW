# TogetherPlan

## Descrierea proiectului

TogetherPlan este o aplicație web destinată organizării activităților cotidiene în grup. Aplicația permite utilizatorilor să gestioneze sarcini, liste de cumpărături, termene-limită și cheltuieli comune într-un singur loc.

## Problema abordată

Organizarea activităților între colegi, studenți sau membrii unei familii poate fi dificilă atunci când informațiile sunt distribuite între mai multe aplicații. TogetherPlan facilitează comunicarea și organizarea responsabilităților comune.

## Obiective

- Centralizarea activităților grupului.
- Distribuirea responsabilităților între membri.
- Organizarea listelor comune de cumpărături.
- Vizualizarea termenelor-limită într-un calendar.
- Monitorizarea cheltuielilor comune.

## Echipa și responsabilitățile

- **Zaha Edward Bogdan** – dezvoltarea backend-ului și implementarea logicii aplicației.
- **Câdu Daria Maria** – proiectarea și gestionarea bazei de date.
- **Arinton Raluca-Ioana** – dezvoltarea frontend-ului și realizarea interfeței utilizatorului.

## Funcționalități

### Autentificare

- Crearea unui cont.
- Autentificarea utilizatorilor.
- Deconectarea din aplicație.

### Dashboard

- Afișarea statisticilor privind sarcinile.
- Vizualizarea progresului grupului.
- Afișarea membrilor grupului.

### Gestionarea grupurilor

- Crearea grupurilor.
- Selectarea grupului activ.
- Vizualizarea membrilor.
- Adăugarea membrilor prin adresa de email.

### Gestionarea sarcinilor

- Adăugarea și ștergerea sarcinilor.
- Atribuirea sarcinilor membrilor grupului.
- Stabilirea termenelor-limită.
- Finalizarea și redeschiderea sarcinilor.
- Căutarea și filtrarea sarcinilor.
- Exportarea sarcinilor în format CSV.

### Liste de cumpărături

- Crearea listelor comune de cumpărături.
- Adăugarea, modificarea și ștergerea produselor.
- Stabilirea cantităților.
- Marcarea produselor drept cumpărate.

### Calendar

- Vizualizarea sarcinilor în funcție de termenul-limită.
- Navigarea între lunile calendarului.

### Cheltuieli

- Înregistrarea cheltuielilor comune.
- Selectarea membrului care a efectuat plata.
- Consultarea cheltuielilor.
- Calcularea valorii totale a cheltuielilor.

## Tehnologii utilizate

| Componentă | Tehnologii |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express |
| Bază de date | SQLite, sql.js |
| Comunicare frontend-backend | REST API, Fetch API |
| Hashing parole | bcryptjs |
| Versionare | Git, GitHub |

## Arhitectura aplicației

Aplicația este organizată în trei componente principale:

- Frontend – interfața prin care utilizatorul interacționează cu aplicația.
- Backend – gestionează cererile HTTP, validarea datelor și logica aplicației.
- Baza de date – asigură stocarea persistentă a informațiilor.

Comunicarea dintre frontend și backend se realizează prin intermediul unui API REST.

## Structura proiectului

```
TogetherPlan/
├── backend/
│   ├── server.js
│   ├── db.js
│   └── init-db.js
├── db/
│   ├── schema.sql
│   └── togetherplan.db
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── docs/
├── package.json
└── README.md
```

## Instalare și rulare

### Cerințe

- Node.js 18 sau o versiune mai recentă
- npm

### Instalarea dependențelor

```bash
npm install
```

### Inițializarea bazei de date cu date de test

```bash
npm run init-db
```

Această comandă reinițializează baza de date și înlocuiește datele existente cu datele de test.

### Pornirea aplicației

```bash
npm start
```

Aplicația poate fi accesată la:

http://localhost:3000

## Conturi de test

| Email | Parolă |
|---|---|
| alex@example.com | parola123 |
| maria@example.com | parola123 |
| ion@example.com | parola123 |
| elena@example.com | parola123 |

Grupul demonstrativ este „Apartament 12”.

## Documentație

- [Cerințele aplicației](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Arhitectura aplicației](docs/architecture.md)
- [Modelul de date](docs/data-model.md)
- [Planul de implementare](docs/implementation-plan.md)
- [Testarea aplicației](docs/testing.md)

## Limitări și dezvoltări viitoare

- Implementarea unui mecanism complet de gestionare a sesiunilor și a autorizării pe server.
- Extinderea operațiilor de administrare a grupurilor și de editare a sarcinilor.
- Importarea sarcinilor din fișiere CSV.
- Extinderea testării integrate a aplicației.