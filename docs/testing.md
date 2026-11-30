## Testarea componentei frontend

### Mediul de testare

- Sistem de operare: Windows 11
- Browser: Google Chrome
- Mediu de dezvoltare: Visual Studio Code
- Server local: Python HTTP Server
- Adresa aplicației: http://localhost:5500

### Obiectivul testării

Testarea urmărește verificarea funcționalităților
interfeței, a validării datelor, a actualizării
dinamice a informațiilor și a păstrării datelor
în modul demonstrativ.

### Scenarii de testare

| ID | Scenariu | Date de probă | Rezultat așteptat | Rezultat |
|---|---|---|---|---|
| T01 | Accesarea aplicației | localhost:5500 | Interfața este afișată corect | Reușit |
| T02 | Adăugarea unei sarcini | Denumire, responsabil, termen | Sarcina este adăugată | Reușit |
| T03 | Consultarea sarcinilor | Sarcină adăugată | Sarcina apare în listă | Reușit |
| T04 | Modificarea statusului | Sarcină în așteptare | Sarcina devine finalizată | Reușit |
| T05 | Actualizarea statisticilor | Finalizarea unei sarcini | Statisticile și progresul sunt actualizate | Reușit |
| T06 | Filtrarea și căutarea | Status sau text de căutare | Sunt afișate sarcinile corespunzătoare | Reușit |
| T07 | Reîncărcarea paginii | Refresh | Datele sunt păstrate | Reușit |
| T08 | Validarea denumirii | Denumire cu mai puțin de 3 caractere | Este afișat un mesaj de eroare | Reușit |

### Rezultatele testării

Au fost executate 8 scenarii de testare pentru
componenta frontend, toate fiind finalizate
cu succes.

Interfața permite adăugarea, consultarea și
modificarea statusului sarcinilor, precum și
filtrarea și căutarea acestora.

Statisticile și progresul echipei sunt actualizate
dinamic în funcție de operațiile efectuate.

Validarea formularului împiedică introducerea
denumirilor invalide.

### Erori identificate și rezolvate

În timpul configurării inițiale a serverului local
a fost întâlnită eroarea HTTP 404, determinată de
amplasarea incorectă a directorului public.

Problema a fost rezolvată prin reorganizarea
fișierelor în structura corespunzătoare a proiectului.

### Limitările testării

Scenariile prezentate verifică funcționalitățile
componentei frontend în modul demonstrativ,
utilizând localStorage.

Rezultatele nu reprezintă testarea integrată
a serverului backend și a bazei de date SQLite.