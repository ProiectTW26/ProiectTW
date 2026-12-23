# Arhitectura aplicației TogetherPlan

## Arhitectură generală

TogetherPlan utilizează o arhitectură client-server, organizată în trei componente principale:

- Frontend – interfața utilizatorului.
- Backend – logica aplicației și API-ul REST.
- Bază de date – stocarea persistentă a informațiilor.

## Diagrama arhitecturii

```mermaid
flowchart TD
    A["Frontend - HTML, CSS, JavaScript"]
    B["Backend - Node.js, Express"]
    C[("SQLite")]

    A <-->|HTTP și JSON| B
    B <-->|SQL| C
```

## Frontend

Componenta frontend este organizată în directorul `public`.

- `index.html` definește structura paginilor și formularele aplicației.
- `style.css` gestionează aspectul vizual și designul responsive.
- `app.js` gestionează autentificarea, navigarea, dashboard-ul, sarcinile, grupurile, cumpărăturile, calendarul, cheltuielile și comunicarea cu backend-ul.

Interfața permite actualizarea dinamică a informațiilor, validarea datelor introduse și afișarea mesajelor de succes sau de eroare.

## Backend

Backend-ul utilizează Node.js și Express. Acesta servește fișierele frontend și expune endpoint-uri REST.

Responsabilitățile componentei sunt:

- Autentificarea și înregistrarea utilizatorilor.
- Procesarea cererilor HTTP.
- Validarea datelor primite.
- Gestionarea operațiilor asupra bazei de date.
- Returnarea rezultatelor în format JSON.

Componenta backend este organizată în următoarele fișiere:

- `server.js` – configurarea serverului și implementarea endpoint-urilor.
- `db.js` – gestionarea conexiunii și a operațiilor asupra bazei de date.
- `init-db.js` – inițializarea bazei de date cu date de test.

## Baza de date

SQLite este utilizat pentru stocarea persistentă a datelor, prin intermediul bibliotecii sql.js.

Entitățile principale sunt:

- Utilizatori.
- Grupuri.
- Membrii grupurilor.
- Sarcini.
- Liste de cumpărături.
- Produse.
- Cheltuieli.

Calendarul utilizează termenele-limită asociate sarcinilor, fără a necesita un tabel separat.

## Comunicarea dintre componente

Frontend-ul utilizează Fetch API pentru transmiterea cererilor HTTP către backend.

Backend-ul prelucrează cererile și execută operațiile corespunzătoare asupra bazei de date.

Rezultatele sunt returnate în format JSON și utilizate pentru actualizarea dinamică a interfeței, fără reîncărcarea întregii pagini.

## Flux complet de utilizare

1. Utilizatorul se autentifică în aplicație.
2. Selectează un grup.
3. Completează formularul pentru adăugarea unei sarcini.
4. Frontend-ul transmite o cerere POST către `/api/tasks`.
5. Backend-ul validează și salvează sarcina în SQLite.
6. Frontend-ul solicită lista actualizată a sarcinilor.
7. Sarcina apare în listă și în calendar.
8. Statisticile dashboard-ului sunt actualizate.

## Exportul datelor

Aplicația permite exportarea sarcinilor grupului în format CSV.

Fișierul este generat în frontend și poate fi descărcat de utilizator.

## Securitate și validare

Parolele utilizatorilor sunt stocate sub formă de hash, utilizând biblioteca bcryptjs.

Backend-ul utilizează interogări SQL parametrizate, iar formularele sunt prevăzute cu mecanisme de validare.

Datele sunt afișate dinamic utilizând textContent pentru reducerea riscului de injectare a codului HTML.

Controlul complet al accesului la resurse și gestionarea sesiunilor pe server reprezintă direcții de dezvoltare ulterioară.