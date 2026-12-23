
# Arhitectura aplicației TogetherPlan

## Arhitectură generală

TogetherPlan utilizează o arhitectură client-server,
organizată în trei componente principale:

- Frontend – interfața utilizatorului.
- Backend – logica aplicației și API-ul REST.
- Bază de date – persistența informațiilor.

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

- `index.html` definește ecranele și formularele aplicației.
- `style.css` asigură designul responsive.
- `app.js` gestionează autentificarea, navigarea,
  dashboard-ul, sarcinile, grupurile, cumpărăturile,
  calendarul, cheltuielile și comunicarea cu backend-ul.
- `management.js` gestionează formularul de editare
  a sarcinilor, administrarea grupurilor, importul CSV
  și integrarea autentificării bazate pe sesiune.

Interfața utilizează elemente HTML semantice, etichete
asociate câmpurilor, indicatori de focalizare și mesaje
de succes sau eroare.

## Backend

Backend-ul utilizează Node.js și Express.
Acesta servește fișierele frontend și expune endpoint-uri REST.

Responsabilitățile componentei sunt:

- Autentificarea utilizatorilor.
- Procesarea cererilor HTTP.
- Validarea datelor.
- Gestionarea operațiilor asupra bazei de date.
- Returnarea rezultatelor în format JSON.
- Controlul accesului la resurse și administrarea grupurilor.

## Baza de date

SQLite este utilizat pentru stocarea persistentă a datelor.

Entitățile principale sunt utilizatorii, grupurile,
membrii grupurilor, sarcinile, listele de cumpărături,
produsele și cheltuielile.

Calendarul utilizează termenele-limită asociate sarcinilor,
fără a necesita un tabel separat.

## Comunicarea dintre componente

Frontend-ul utilizează Fetch API pentru transmiterea
cererilor HTTP către backend.

Backend-ul prelucrează cererea și execută operațiile
corespunzătoare asupra bazei de date.

Răspunsurile primite sunt utilizate pentru actualizarea
dinamică a interfeței, fără reîncărcarea întregii pagini.

## Flux complet de utilizare

1. Utilizatorul se autentifică.
2. Selectează un grup.
3. Completează formularul pentru o sarcină.
4. Frontend-ul transmite o cerere POST către /api/tasks.
5. Backend-ul validează și salvează sarcina în SQLite.
6. Frontend-ul solicită lista actualizată a sarcinilor.
7. Sarcina apare în listă și în calendar.
8. Statisticile dashboard-ului sunt actualizate.

## Administrare și CSV

Interfața diferențiază administratorul grupului
de membrii obișnuiți, pe baza creatorului grupului.

Administratorul are acces la opțiunile de gestionare
a membrilor, redenumire, ștergere și import/export CSV.

Exportul CSV este realizat în frontend.
Importul transmite conținutul fișierului către backend.

## Securitate și integrare

Datele sunt afișate utilizând textContent pentru
reducerea riscului de injectare a codului HTML.

Formularele utilizează validări HTML și JavaScript.

Backend-ul utilizează hashing pentru parole și
interogări SQL parametrizate.

Controlul accesului în frontend nu înlocuiește
verificarea permisiunilor pe server.

Contractul pentru completarea sesiunilor, administrării,
editării sarcinilor și importului CSV este descris în
[frontend-api-contract.md](frontend-api-contract.md).
