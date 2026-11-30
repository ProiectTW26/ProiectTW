
# TogetherPlan

## Descrierea proiectului

TogetherPlan este o aplicație web destinată organizării activităților cotidiene în grup. Aplicația permite utilizatorilor să gestioneze sarcini, liste de cumpărături, evenimente și cheltuieli comune într-un singur loc.

## Problema abordată

Organizarea activităților între colegi, studenți sau membrii unei familii poate fi dificilă atunci când informațiile sunt împărțite între mesaje, agende și aplicații diferite. Pot apărea sarcini uitate, neînțelegeri privind responsabilitățile și dificultăți în urmărirea cheltuielilor.

## Scop și obiective

Scopul proiectului este dezvoltarea unei aplicații web care simplifică organizarea și colaborarea în grup.

Obiective:
- Centralizarea sarcinilor și activităților într-o singură aplicație.
- Distribuirea responsabilităților între membrii unui grup.
- Organizarea listelor comune de cumpărături.
- Vizualizarea termenelor-limită într-un calendar.
- Urmărirea cheltuielilor comune.

## Utilizatori vizați

- Studenți care locuiesc sau lucrează împreună.
- Colegi de apartament.
- Familii și grupuri mici.

## Echipa și responsabilitățile

- **Zaha Edward Bogdan** – dezvoltarea backend-ului și implementarea logicii aplicației.
- **Câdu Daria Maria** – proiectarea și gestionarea bazei de date.
- **Arinton Raluca-Ioana** – dezvoltarea frontend-ului și realizarea interfeței utilizatorului.

## Funcționalități propuse

1. Înregistrare și autentificare utilizatori.
2. Creare, modificare, atribuire și finalizare sarcini.
3. Creare și gestionare liste colaborative de cumpărături.
4. Vizualizarea activităților și termenelor-limită într-un calendar.
5. Înregistrarea și consultarea cheltuielilor comune.

Prioritate principală: autentificare, sarcini și liste colaborative. Calendarul și bugetul sunt funcționalități secundare.

## Funcționalități frontend implementate

- Dashboard pentru monitorizarea activităților grupului.
- Adăugarea și consultarea sarcinilor.
- Atribuirea sarcinilor membrilor echipei.
- Stabilirea termenelor-limită.
- Finalizarea și redeschiderea sarcinilor.
- Filtrarea sarcinilor în funcție de status.
- Căutarea sarcinilor după denumire sau responsabil.
- Afișarea statisticilor privind sarcinile.
- Calcularea și afișarea progresului echipei.
- Validarea datelor introduse în formular.
- Afișarea mesajelor de succes și de eroare.
- Interfață responsive, adaptată diferitelor dimensiuni ale ecranului.
- Modul demonstrativ cu păstrarea locală a datelor.

## Tehnologii

### Frontend

- HTML5 – structura paginilor web.
- CSS3 – aspectul vizual și organizarea interfeței.
- JavaScript – interactivitatea și logica interfeței.
- Fetch API – comunicarea cu backend-ul.
- LocalStorage – stocarea datelor în modul demonstrativ.

### Backend și persistență

- Node.js – mediul de execuție pentru server.
- Express – dezvoltarea API-ului REST.
- SQLite – stocarea persistentă a datelor.

### Versionare

- Git și GitHub – gestionarea codului-sursă și colaborarea între membrii echipei.

## Structura componentei frontend

    public/
        index.html
        style.css
        app.js

Fișierul index.html definește structura interfeței, style.css gestionează aspectul vizual, iar app.js conține logica interfeței, validarea datelor și comunicarea cu API-ul.

## Comunicarea cu API-ul

| Metodă HTTP | Endpoint | Descriere |
|---|---|---|
| GET | /api/tasks?groupId=1 | Consultarea sarcinilor grupului |
| POST | /api/tasks | Adăugarea unei sarcini |
| PATCH | /api/tasks/:id | Modificarea statusului unei sarcini |

Comunicarea utilizează cereri HTTP și date în format JSON.

## Instalarea și rularea frontend-ului

Pentru rularea independentă a componentei frontend este necesară instalarea Python 3.

Din directorul principal al proiectului se execută următoarea comandă:

    python -m http.server 5500 --directory public

Aplicația este disponibilă în browser la adresa:

http://localhost:5500

Modul demonstrativ este controlat prin constanta DEMO_MODE din fișierul public/app.js.

- true – rularea independentă a interfeței, utilizând localStorage.
- false – comunicarea cu API-ul prin serverul backend.

## Testarea aplicației

Componenta frontend a fost verificată prin executarea a opt scenarii de testare în modul demonstrativ. Toate scenariile au fost finalizate cu succes.

Testele acoperă adăugarea și consultarea sarcinilor, modificarea statusului, actualizarea statisticilor, filtrarea, căutarea, validarea datelor și păstrarea informațiilor după reîncărcarea paginii.

## Documentație

- [Cerințe funcționale și nefuncționale](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Wireframe-uri și navigare](docs/wireframes/)
- [Arhitectura aplicației](docs/architecture.md)
- [Modelul de date și endpoint-uri](docs/data-model.md)
- [Planul de implementare](docs/implementation-plan.md)
- [Scenarii și rezultate de testare](docs/testing.md)

## Stadiul proiectului

Etapa 3 – Implementarea prototipului funcțional.

Componenta frontend este implementată și testată în modul demonstrativ.
