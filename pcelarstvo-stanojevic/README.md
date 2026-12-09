# Pčelarstvo Stanojević – sajt

Statični sajt (HTML/CSS/JS), srpski na `site/`, engleski na `site/en/`.

- **Proizvodi i cene:** `site/assets/products.js` – izmeni cenu (`price`), sačuvaj, objavi.
- **Tekstovi stranica:** `build.py` – posle izmene pokreni `python3 build.py`.
- **Porudžbine:** formular na `korpa.html` šalje preko FormSubmit (formsubmit.co) na adresu `email` iz `products.js`.
  Prva porudžbina šalje mejl za aktivaciju na tu adresu – kliknuti „Activate“.
- **Hosting:** Cloudflare Pages (ili Netlify), folder `site`, bez build koraka. `_redirects` radi na oba.
- Lokalni pregled: `cd site && python3 -m http.server` pa otvori http://localhost:8000
