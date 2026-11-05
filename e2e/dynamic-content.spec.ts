import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Contenido dinámico de punta a punta: un cambio guardado en Laravel dispara
 * el webhook firmado y Next.js deja de servir la versión en caché.
 *
 * Corre en su propio proyecto de Playwright, después del resto, porque
 * modifica datos compartidos.
 */

const backendDir = process.env.E2E_BACKEND_DIR ?? "";
const backendEnv = JSON.parse(process.env.E2E_BACKEND_ENV ?? "{}") as Record<string, string>;
const revalidateSecret = backendEnv.FRONTEND_REVALIDATE_SECRET ?? "";

function backend(action: "create" | "update" | "unpublish", slug: string, tagline?: string) {
  execFileSync("php", [join(__dirname, "support", "content.php"), backendDir, action, slug, ...(tagline ? [tagline] : [])], {
    env: { ...process.env, ...backendEnv },
    stdio: "pipe",
  });
}

function sign(body: string, timestamp = Math.floor(Date.now() / 1000)) {
  return {
    "content-type": "application/json",
    "x-revalidate-timestamp": String(timestamp),
    "x-revalidate-signature": `sha256=${createHmac("sha256", revalidateSecret).update(`${timestamp}.${body}`).digest("hex")}`,
  };
}

test.describe.configure({ mode: "serial" });

test.describe("webhook de revalidación", () => {
  const body = JSON.stringify({ tags: ["products"] });

  test("rechaza peticiones sin firma o con firma inválida", async ({ request }) => {
    expect((await request.post("/api/revalidate", { data: body })).status()).toBe(401);
    expect(
      (await request.post("/api/revalidate", { data: body, headers: { ...sign(body), "x-revalidate-signature": "sha256=00" } })).status(),
    ).toBe(401);
  });

  test("rechaza firmas vencidas", async ({ request }) => {
    const old = Math.floor(Date.now() / 1000) - 3600;
    expect((await request.post("/api/revalidate", { data: body, headers: sign(body, old) })).status()).toBe(401);
  });

  test("rechaza etiquetas desconocidas", async ({ request }) => {
    const bad = JSON.stringify({ tags: ["leads"] });
    expect((await request.post("/api/revalidate", { data: bad, headers: sign(bad) })).status()).toBe(400);
  });

  test("acepta una petición firmada", async ({ request }) => {
    const response = await request.post("/api/revalidate", { data: body, headers: sign(body) });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ revalidated: true, tags: ["products"] });
  });
});

test.describe("publicación desde Laravel", () => {
  const slug = `producto-e2e-${Date.now()}`;

  test("un producto creado aparece en el catálogo y su página", async ({ page }) => {
    backend("create", slug, "Frase inicial E2E.");

    await page.goto("/productos");
    await expect(page.getByRole("link", { name: new RegExp(`Producto E2E ${slug}`) }).first()).toBeVisible();

    await page.goto(`/productos/${slug}`);
    await expect(page.getByText("Frase inicial E2E.").first()).toBeVisible();
  });

  test("una edición se refleja sin volver a compilar", async ({ page }) => {
    await page.goto(`/productos/${slug}`);
    await expect(page.getByText("Frase inicial E2E.").first()).toBeVisible();

    backend("update", slug, "Frase actualizada desde el panel.");

    await page.goto(`/productos/${slug}`);
    await expect(page.getByText("Frase actualizada desde el panel.").first()).toBeVisible();
  });

  test("al despublicarlo deja de mostrarse", async ({ page }) => {
    backend("unpublish", slug);

    const response = await page.goto(`/productos/${slug}`);
    expect(response?.status()).toBe(404);

    await page.goto("/productos");
    await expect(page.getByRole("link", { name: new RegExp(`Producto E2E ${slug}`) })).toHaveCount(0);
  });
});
