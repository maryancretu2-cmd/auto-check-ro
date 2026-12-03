# AUTO CHECK RO — Verificare VIN Gratuită

Site web profesional în limba română pentru verificarea vehiculelor după seria de șasiu (VIN), folosind exclusiv servicii gratuite:
- **NHTSA vPIC API** (`https://vpic.nhtsa.dot.gov/api/`) — decodare specificații tehnice, marcă, model, an fabricație, motorizare, combustibil, sisteme de siguranță.
- **NHTSA Recalls API** (`https://api.nhtsa.gov/recalls/`) — campanii oficiale de rechemare în service.
- **Standard ISO 3779** — validare format 17 caractere, analiză structurală WMI / VDS / VIS și cifră de control.

## Structura proiectului
- `index.html` — Pagina principală cu formularul de verificare VIN
- `raport.html` — Pagina de raport complet + export PDF (`window.print()`)
- `cum-functioneaza.html` — Ghid despre structura VIN și verificări gratuite în România
- `despre.html` — Misiune și transparență
- `contact.html` — Formular de contact
- `termeni.html` — Termeni de utilizare și confidențialitate
- `css/style.css` — Design system (negru, galben, alb, responsive, print PDF)
- `js/vin-decoder.js` — Validare VIN, ISO 3779 și apeluri NHTSA API
- `js/app.js` — Interactivitate UI, istoric local (`localStorage`), FAQ
- `js/report.js` — Generare și randare raport VIN

## Publicare gratuită pe GitHub + Vercel
1. Creează un repository nou pe [github.com](https://github.com) și încarcă toate fișierele din acest folder.
2. Intră pe [vercel.com](https://vercel.com), autentifică-te cu contul de GitHub și apasă **Add New → Project**.
3. Selectează repository-ul și apasă **Deploy** (nu este necesar niciun build command, este site static HTML/CSS/JS).
