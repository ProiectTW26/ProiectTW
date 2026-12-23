
# TogetherPlan

## Descrierea proiectului

TogetherPlan este o aplicație web destinată organizării activităților cotidiene în grup. Aceasta centralizează sarcinile, listele de cumpărături, termenele-limită și cheltuielile comune.

## Echipa și responsabilitățile

- Zaha Edward Bogdan – backend și API REST.
- Câdu Daria Maria – proiectarea și gestionarea bazei de date.
- Arinton Raluca-Ioana – frontend și interfața utilizatorului.

## Funcționalități

- Înregistrarea și autentificarea utilizatorilor.
- Crearea grupurilor și adăugarea membrilor.
- Gestionarea și atribuirea sarcinilor.
- Căutarea și filtrarea sarcinilor.
- Dashboard cu statistici și progresul echipei.
- Liste comune de cumpărături.
- Calendar cu termenele-limită ale sarcinilor.
- Înregistrarea și consultarea cheltuielilor comune.
- Calcularea totalului cheltuielilor.
- Interfață de administrare a grupurilor.
- Exportul sarcinilor în format CSV.
- Interfață pentru import CSV.

Interfețele pentru editarea completă a sarcinilor,
redenumirea și ștergerea grupurilor, eliminarea membrilor
și importul CSV sunt implementate în frontend.
Integrarea lor finală necesită completarea API-ului.

## Tehnologii utilizate

| Componentă | Tehnologii |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express |
| Bază de date | SQLite, sql.js |
| Autentificare | bcryptjs |
| Comunicare | REST API, Fetch API, JSON |
| Versionare | Git, GitHub |

## Structura proiectului

- `public/index.html` – structura interfeței.
- `public/style.css` – design și adaptare responsive.
- `public/app.js` – logica frontend și comunicarea cu API-ul.
- `public/management.js` – editarea sarcinilor, administrarea, importul CSV și integrarea sesiunii.
- `backend/server.js` – API REST și server web.
- `backend/db.js` – accesul la baza de date.
- `backend/init-db.js` – inițializarea datelor de probă.
- `db/schema.sql` – schema bazei de date.
- `docs/` – documentația proiectului.

## Instalare și rulare

Cerințe: Node.js 18 sau o versiune ulterioară și npm.

1. Clonarea repository-ului:

   git clone https://github.com/ProiectTW26/ProiectTW.git

2. Accesarea proiectului:

   cd ProiectTW

3. Instalarea dependențelor:

   npm install

4. Pentru o instalare nouă cu date demonstrative:

   npm run init-db

   Atenție: această comandă reinițializează baza de date locală.

5. Pornirea aplicației:

   npm start

Aplicația este disponibilă la http://localhost:3000.

Pe Windows PowerShell, dacă executarea npm.ps1 este blocată,
se pot utiliza comenzile npm.cmd install și npm.cmd start.

## Securitate

Aplicația utilizează hashing pentru parole, interogări SQL
parametrizate, validarea formularelor și afișarea datelor
prin textContent în frontend.

Verificarea obligatorie a sesiunilor și a permisiunilor
pe server trebuie finalizată înainte de predarea proiectului.

## Documentație

- [Arhitectura aplicației](docs/architecture.md)
- [Modelul de date](docs/data-model.md)
- [Testarea aplicației](docs/testing.md)
- [Contractul de integrare API](docs/frontend-api-contract.md)
- [Cerințele aplicației](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Planul de implementare](docs/implementation-plan.md)
- [Wireframe-uri](docs/wireframes/)
