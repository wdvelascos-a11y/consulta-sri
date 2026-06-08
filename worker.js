/**
 * Cloudflare Worker — Proxy CORS para los Web Services SOAP del SRI.
 *
 * Reenvía el cuerpo SOAP que envía la página (alojada en GitHub Pages) hacia
 * el SRI y devuelve la respuesta con las cabeceras CORS que el navegador exige.
 *
 * Despliegue rápido (sin instalar nada):
 *   1. Entra a https://dash.cloudflare.com  ->  Workers & Pages  ->  Create  ->  Worker
 *   2. Reemplaza el código por este archivo y pulsa "Deploy".
 *   3. Copia la URL que te da (ej. https://sri-proxy.tu-cuenta.workers.dev)
 *      y pégala en la página (ver index.html, constante PROXY_URL).
 */

const HOSTS_PERMITIDOS = ["cel.sri.gob.ec", "celcer.sri.gob.ec"];

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, SOAPAction",
};

export default {
  async fetch(request) {
    // Preflight CORS
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    // Health / ayuda
    if (request.method === "GET") {
      return new Response("Proxy SRI activo. Use POST /?url=<URL del WSDL del SRI>", {
        headers: { ...CORS, "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    if (request.method !== "POST") {
      return new Response("Use POST.", { status: 405, headers: CORS });
    }

    // Validar destino
    const target = new URL(request.url).searchParams.get("url");
    if (!target) {
      return new Response("Falta el parámetro ?url=", { status: 400, headers: CORS });
    }
    let destino;
    try {
      destino = new URL(target);
    } catch (e) {
      return new Response("URL inválida", { status: 400, headers: CORS });
    }
    if (!HOSTS_PERMITIDOS.includes(destino.hostname)) {
      return new Response("Host no permitido: " + destino.hostname, { status: 403, headers: CORS });
    }

    // Reenviar el SOAP al SRI
    const body = await request.text();
    try {
      const sriResp = await fetch(destino.toString(), {
        method: "POST",
        headers: {
          "Content-Type": "text/xml; charset=utf-8",
          "SOAPAction": request.headers.get("SOAPAction") || "",
        },
        body,
      });
      const xml = await sriResp.text();
      return new Response(xml, {
        status: sriResp.status,
        headers: { ...CORS, "Content-Type": "text/xml; charset=utf-8" },
      });
    } catch (err) {
      return new Response("Error al contactar al SRI: " + err.message, {
        status: 502,
        headers: CORS,
      });
    }
  },
};
