#!/usr/bin/env node
/**
 * Pruebas E2E contra la API real de Laravel.
 *
 * 1. Prepara una base SQLite exclusiva de E2E (backend/database/e2e.sqlite),
 *    con migraciones y contenido inicial. Nunca toca la base de desarrollo.
 * 2. Levanta Laravel en :8100 con llaves de prueba y colas síncronas, de modo
 *    que guardar contenido dispara el webhook de revalidación de inmediato.
 * 3. Compila Next.js contra esa API (el build falla si la API no responde).
 * 4. Ejecuta Playwright (que inicia `next start` en :3300).
 *
 * Uso: npm run test:e2e [-- argumentos de Playwright]
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = resolve(frontendDir, "..", "backend");
const database = join(backendDir, "database", "e2e.sqlite");

const API_PORT = 8100;
const WEB_PORT = Number(process.env.E2E_PORT ?? 3300);

/** Valores ficticios, solo para pruebas locales. */
const e2eEnv = {
  serviceKey: "e2e-service-key-not-a-secret",
  revalidateSecret: "e2e-revalidate-secret-not-a-secret",
};

const backendOverrides = {
  APP_ENV: "local",
  APP_DEBUG: "false",
  DB_CONNECTION: "sqlite",
  DB_DATABASE: database,
  DB_URL: "",
  CACHE_STORE: "array",
  SESSION_DRIVER: "array",
  QUEUE_CONNECTION: "sync",
  MAIL_MAILER: "array",
  LEAD_NOTIFICATIONS_ENABLED: "false",
  FRONTEND_SERVICE_KEY: e2eEnv.serviceKey,
  FRONTEND_REVALIDATE_URL: `http://localhost:${WEB_PORT}/api/revalidate`,
  FRONTEND_REVALIDATE_SECRET: e2eEnv.revalidateSecret,
  CORS_ALLOWED_ORIGINS: `http://localhost:${WEB_PORT}`,
};

const backendEnv = { ...process.env, ...backendOverrides };

const frontendEnv = {
  ...process.env,
  API_URL: `http://127.0.0.1:${API_PORT}`,
  API_SERVICE_KEY: e2eEnv.serviceKey,
  REVALIDATE_SECRET: e2eEnv.revalidateSecret,
  E2E_PORT: String(WEB_PORT),
  E2E_BACKEND_DIR: backendDir,
  // Las pruebas que modifican contenido ejecutan PHP con el mismo entorno del backend.
  E2E_BACKEND_ENV: JSON.stringify(backendOverrides),
};

function run(command, args, options) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32", ...options });
  if (result.status !== 0) {
    throw new Error(`Falló: ${command} ${args.join(" ")}`);
  }
}

async function waitFor(url, timeoutMs = 30_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Aún no responde.
    }
    await new Promise((done) => setTimeout(done, 300));
  }
  throw new Error(`No respondió a tiempo: ${url}`);
}

let backend;

try {
  console.log("\n▶ Preparando base de datos E2E…");
  if (existsSync(database)) rmSync(database);
  writeFileSync(database, "");
  run("php", ["artisan", "migrate", "--seed", "--force", "--no-interaction"], { cwd: backendDir, env: backendEnv });

  console.log(`\n▶ Iniciando Laravel en :${API_PORT}…`);
  // Servidor embebido de PHP con el enrutador de Laravel (igual que `artisan serve`,
  // pero respetando las variables de entorno de este proceso).
  backend = spawn(
    "php",
    ["-S", `127.0.0.1:${API_PORT}`, join(backendDir, "vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php")],
    { cwd: join(backendDir, "public"), env: backendEnv, stdio: "ignore" },
  );
  await waitFor(`http://127.0.0.1:${API_PORT}/up`);

  console.log("\n▶ Compilando Next.js contra la API…");
  run("npx", ["next", "build"], { cwd: frontendDir, env: frontendEnv });

  console.log("\n▶ Ejecutando Playwright…");
  run("npx", ["playwright", "test", ...process.argv.slice(2)], { cwd: frontendDir, env: frontendEnv });
} catch (error) {
  console.error(`\n✖ ${error.message}`);
  process.exitCode = 1;
} finally {
  backend?.kill();
}
