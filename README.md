# Consulta de comprobantes SRI — GitHub Pages + Cloudflare Worker

Arquitectura:

- **GitHub Pages** sirve la página estática (`index.html`).
- **Cloudflare Worker** (`worker.js`) actúa como proxy: recibe el SOAP del
  navegador, lo reenvía al SRI y devuelve la respuesta con cabeceras CORS.

GitHub Pages no ejecuta código de servidor, por eso el proxy va en el Worker.

---

## Paso 1 — Desplegar el Cloudflare Worker (proxy)

1. Entra a <https://dash.cloudflare.com> (crea una cuenta gratis si no tienes).
2. Menú **Workers & Pages → Create → Create Worker**.
3. Ponle un nombre (ej. `sri-proxy`) y pulsa **Deploy** para crear el inicial.
4. **Edit code**, borra todo y pega el contenido de [`worker.js`](worker.js).
5. **Deploy**.
6. Copia la URL pública que te muestra, por ejemplo:
   ```
   https://sri-proxy.tu-cuenta.workers.dev
   ```

Prueba rápida (debe responder "Proxy SRI activo..."):
```
https://sri-proxy.tu-cuenta.workers.dev
```

---

## Paso 2 — Configurar la URL del Worker en la página

Abre [`index.html`](index.html) y edita **una sola línea** (cerca del inicio
del `<script>`), agregando `/?url=` al final de tu URL:

```js
const PROXY_URL = "https://sri-proxy.tu-cuenta.workers.dev/?url=";
```

---

## Paso 3 — Publicar en GitHub Pages

Desde esta carpeta (`sri-pages`):

```powershell
git init
git add .
git commit -m "Consulta SRI - GitHub Pages"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/consulta-sri.git
git push -u origin main
```

(Antes crea el repositorio vacío `consulta-sri` en GitHub.)

Luego en GitHub:

1. Repo → **Settings → Pages**.
2. En **Source** elige **Deploy from a branch**.
3. Branch: **main**, carpeta **/ (root)** → **Save**.
4. Espera ~1 min. Tu página quedará en:
   ```
   https://TU-USUARIO.github.io/consulta-sri/
   ```

---

## Uso

Abre la URL de Pages, elige ambiente (Producción/Pruebas) y consulta por
clave de acceso o por datos del comprobante. La página ya apunta al Worker.

## Seguridad

El Worker solo reenvía a los dominios oficiales `cel.sri.gob.ec` y
`celcer.sri.gob.ec` (lista blanca). Cualquier otro destino devuelve 403.

## Archivos

| Archivo | Función |
|---|---|
| `index.html` | Página de consulta (estática, para GitHub Pages) |
| `worker.js`  | Proxy CORS para Cloudflare Workers |
| `.nojekyll`  | Evita el procesamiento Jekyll de GitHub Pages |
