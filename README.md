# El nostre Calendari d'Advent 2026

Una aplicació web estàtica amb 24 sorpreses literàries, una per a cada dia de l'1 al 24 de desembre de 2026. Es pot obrir des de mòbil, tauleta o ordinador. Les dates es calculen sempre amb l'hora d'Europa/Madrid.

## Executar-la a l'ordinador

No cal instal·lar res. Obre `index.html` amb un navegador modern. Per fer una prova més semblant a la publicació, des de la carpeta del projecte pots executar `python3 -m http.server 8000` i visitar `http://localhost:8000`.

## Configurar les 24 sorpreses

Edita `assets/js/rewards.js`. Cada bloc correspon a un dia:

- `day`: número del dia (de l'1 al 24).
- `type`: `digital` o `physical`.
- `title` i `message`: textos que es mostraran en obrir la sorpresa.
- `hint`: pista, només per als regals físics.
- `url`: adreça del regal digital.

Per a un regal digital, enganxa una URL real que comenci per `https://` (o `http://`). L'aplicació genera localment un codi QR escanejable i mostra el botó **Obre enllaç**. Si deixes `url: ''`, es veurà el missatge «Aquesta sorpresa s’està preparant», sense QR ni enllaç. Els textos s'insereixen com a text, no com a codi HTML.

Els QR es generen íntegrament al navegador amb [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator), inclòs a `assets/js/qrcode-generator.js` sota llicència MIT. No s'envia cap URL a cap servei extern. Si la generació falla, l'enllaç continua disponible i la interfície mostra un avís en català.

## Publicar a GitHub Pages

1. Puja aquests fitxers al repositori `tripleV-1/calendari-advent-2026`.
2. A GitHub, entra a **Settings** > **Pages**.
3. A **Build and deployment**, selecciona **Deploy from a branch**.
4. Selecciona la branca que conté el projecte (normalment `main`) i la carpeta `/(root)`; desa els canvis.
5. GitHub mostrarà l'adreça pública, habitualment `https://tripleV-1.github.io/calendari-advent-2026/`.

Les rutes són relatives, de manera que funcionen en aquesta adreça de projecte. Per actualitzar el calendari després de publicar-lo, modifica `assets/js/rewards.js`, puja el canvi al repositori i espera que GitHub Pages torni a publicar-lo.

## Comprovar que funciona

La prova automàtica de la lògica de dates es pot executar amb `node tests/date-logic.test.mjs`. Comprova els límits de l'1, 10 i 25 de desembre i un canvi de dia segons Europa/Madrid. Al navegador, verifica que un dia futur mostra l'avís, que un dia obert queda marcat amb una estrella després de recarregar i que Escape tanca la finestra.

El bloqueig per dates és una experiència visual: com que el lloc és públic i estàtic, les dades de les recompenses són visibles al JavaScript i no són un mecanisme de confidencialitat.
