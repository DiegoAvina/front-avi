import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3300);
const baseURL = `http://localhost:${PORT}`;

/**
 * Pruebas E2E contra el build de producción y la API real de Laravel.
 * Ejecutar con `npm run test:e2e` (scripts/e2e.mjs prepara la base E2E,
 * levanta Laravel y compila antes de llamar a Playwright).
 * En local usa el Chrome instalado (channel "chrome") para no descargar navegadores.
 */
const chrome = { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" };
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Limitado: las pruebas de recorrido navegan las 24 rutas y saturan el equipo con demasiados navegadores.
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chrome",
      testIgnore: /dynamic-content\.spec\.ts/,
      use: chrome,
    },
    {
      // Modifica contenido compartido: corre al final y en serie.
      name: "dynamic-content",
      testMatch: /dynamic-content\.spec\.ts/,
      dependencies: ["chrome"],
      use: chrome,
    },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
