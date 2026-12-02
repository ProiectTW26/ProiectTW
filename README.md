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

## Funcționalități implementate (prototip)

### Frontend
- Dashboard pentru monitorizarea activităților grupului.
- Adăugarea și consultarea sarcinilor.
- Atribuirea sarcinilor membrilor echipei.
- Stabilirea termenelor-limită.
- Finalizarea și redeschiderea sarcinilor.
- Filtrarea sarcinilor în funcție de status.
- Căutarea sarcinilor după denumire sau responsabil.
- Afișarea statisticilor și a progresului echipei.
- Validarea datelor introduse în formular.
- Interfață responsive.

### Backend și persistență
- API REST (Express) pentru sarcini, grupuri, liste de cumpărături, cheltuieli și autentificare.
- Validarea datelor de intrare și răspunsuri de eroare consistente (JSON `{ "message": "..." }`).
- Bază de date SQLite (prin **sql.js** – SQLite compilat în WebAssembly, fără dependențe native).
- Fișier persistent: `db/togetherplan.db`.
- Date de probă (grup „Apartament 12”, 4 utilizatori, sarcini, listă de cumpărături, cheltuieli).
- Flux end-to-end: formular → `POST /api/tasks` → SQLite → `GET /api/tasks` → interfață.

## Tehnologii

| Strat        | Tehnologie                          |
|--------------|-------------------------------------|
| Frontend     | HTML5, CSS3, JavaScript (Fetch API) |
| Backend      | Node.js, Express                    |
| Persistență  | SQLite (sql.js)                     |
| Auth (prototip) | bcryptjs (hash parole)           |
| Versionare   | Git / GitHub                        |

## Structura proiectului

```
TogetherPlan/
├── package.json
├── README.md
├── backend/
│   ├── server.js      # API REST + servire statică
│   ├── db.js          # wrapper sql.js + salvare pe disc
│   └── init-db.js     # creare schema + date de probă
├── db/
│   ├── schema.sql     # definiția tabelelor
│   └── togetherplan.db  # generat la init-db / la prima rulare
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js         # DEMO_MODE = false → API real
└── docs/
    ├── architecture.md
    ├── data-model.md
    ├── testing.md
    ├── requirements.md
    ├── use-cases.md
    ├── implementation-plan.md
    └── wireframes/
```

## Instalare și rulare

### Cerințe
- Node.js ≥ 18
- npm

### Pași

```bash
# 1. Instalare dependențe
npm install

# 2. Inițializare bază de date (schema + date de probă)
npm run init-db

# 3. Pornire server (API + frontend)
npm start
```

Aplicația este disponibilă la: **http://localhost:3000**

API health: http://localhost:3000/api/health

### Conturi de test (după `npm run init-db`)

| Email              | Parolă    |
|--------------------|-----------|
| alex@example.com   | parola123 |
| maria@example.com  | parola123 |
| ion@example.com    | parola123 |
| elena@example.com  | parola123 |

Grup de probă: **Apartament 12** (id = 1), folosit de frontend (`GROUP_ID = 1`).

### Modul demonstrativ (fără backend)

În `public/app.js` setează `DEMO_MODE = true` și servește doar frontend-ul:

```bash
python -m http.server 5500 --directory public
```

## Endpoint-uri principale (folosite de frontend)

| Metodă | Endpoint                    | Descriere                          |
|--------|-----------------------------|------------------------------------|
| GET    | /api/tasks?groupId=1        | Lista sarcinilor grupului          |
| POST   | /api/tasks                  | Creare sarcină                     |
| PATCH  | /api/tasks/:id              | Actualizare status (`pending`/`done`) |

Alte endpoint-uri disponibile: autentificare, grupuri, liste de cumpărături, cheltuieli, calendar. Detalii în [docs/data-model.md](docs/data-model.md).

## Documentație

- [Cerințe](docs/requirements.md)
- [Scenarii de utilizare](docs/use-cases.md)
- [Wireframe-uri](docs/wireframes/)
- [Arhitectură](docs/architecture.md)
- [Model de date și API](docs/data-model.md)
- [Plan de implementare](docs/implementation-plan.md)
- [Testare](docs/testing.md)

## Stadiul proiectului

Etapa 3 – Prototip funcțional cu flux end-to-end (frontend ↔ backend ↔ SQLite) pentru gestionarea sarcinilor.
