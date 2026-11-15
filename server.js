/**
 * Archivo de arranque para hostings con Phusion Passenger (cPanel "Setup Node.js App"
 * y similares), que ejecutan un archivo .js en lugar de `npm run start`.
 * Requiere haber corrido `npm run build` antes (carpeta .next).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Passenger carga este archivo como CommonJS. */
const { createServer } = require("node:http");
const next = require("next");

const port = Number(process.env.PORT) || 3000;
const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(port, () => {
      console.log(`> Next.js listo en el puerto ${port}`);
    });
  })
  .catch((error) => {
    console.error("No se pudo iniciar Next.js:", error);
    process.exit(1);
  });
