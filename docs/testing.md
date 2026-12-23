
# Testarea aplicației TogetherPlan

## Mediul de testare

- Sistem de operare: Windows 11.
- Browser: Google Chrome.
- Mediu de dezvoltare: Visual Studio Code.
- Server: Node.js și Express.
- Bază de date: SQLite.
- Adresa aplicației: http://localhost:3000.
- Data testării frontend: 23 decembrie 2026.

## Scenarii de testare

| ID | Scenariu | Rezultat așteptat | Rezultat |
|---|---|---|---|
| T01 | Înregistrarea unui utilizator | Contul este creat | Reușit |
| T02 | Autentificarea | Dashboard-ul este afișat | Reușit |
| T03 | Adăugarea unei sarcini | Sarcina apare în listă | Reușit |
| T04 | Finalizarea unei sarcini | Statusul este actualizat | Reușit |
| T05 | Actualizarea dashboard-ului | Statisticile se modifică | Reușit |
| T06 | Consultarea calendarului | Sarcina apare la data asociată | Reușit |
| T07 | Adăugarea unui produs | Produsul apare în listă | Reușit |
| T08 | Editarea unui produs | Datele sunt actualizate | Reușit |
| T09 | Marcarea produsului cumpărat | Statusul se modifică | Reușit |
| T10 | Ștergerea unui produs | Produsul dispare din listă | Reușit |
| T11 | Adăugarea unei cheltuieli | Totalul este actualizat | Reușit |
| T12 | Exportul CSV | Fișierul este descărcat | Reușit |
| T13 | Deschiderea formularului de editare a sarcinii | Câmpurile sunt completate automat | Reușit |
| T14 | Anularea editării | Formularul revine la modul de adăugare | Reușit |
| T15 | Accesarea grupului ca administrator | Opțiunile de administrare sunt afișate | Reușit |
| T16 | Accesarea grupului ca membru obișnuit | Opțiunile de administrare sunt ascunse | Reușit la nivel de interfață |
| T17 | Deconectarea | Este afișat formularul de autentificare | Reușit la nivel de interfață |

## Date de probă

Testarea utilizează grupul demonstrativ Apartament 12,
cu utilizatori, sarcini, produse și cheltuieli de probă.

Pentru verificarea diferențelor dintre roluri au fost
utilizate conturile demonstrative ale administratorului
și ale unui membru obișnuit.

## Tratarea erorilor

Interfața verifică existența câmpurilor obligatorii,
lungimea denumirilor și tipul datelor introduse.

În cazul unui răspuns HTTP de eroare, mesajul este
afișat utilizatorului.

Fișierele selectate pentru import trebuie să aibă
extensia CSV și să respecte limita de dimensiune.

## Teste rămase pentru integrarea finală

- Salvarea modificărilor complete ale unei sarcini.
- Ștergerea sarcinilor și verificarea persistenței.
- Redenumirea și ștergerea grupurilor.
- Eliminarea membrilor.
- Importul CSV și validarea fișierelor invalide.
- Restaurarea sesiunii după reîncărcarea paginii.
- Verificarea permisiunilor la nivelul API-ului.
- Verificarea accesului neautorizat la grupuri străine.
- Retestarea căutării, filtrării și afișării responsive.

## Limitări cunoscute

Operațiile prezentate ca teste rămase necesită
finalizarea sau verificarea endpoint-urilor backend.

Ascunderea controalelor de administrare a fost verificată
în frontend, dar nu demonstrează securizarea API-ului.

Testele trebuie completate după integrarea
versiunii finale a backend-ului.
