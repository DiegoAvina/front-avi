import { expect, test } from "@playwright/test";
import { publicRoutes, requiredBriefRoutes } from "./routes";

test("el sitio incluye todas las subpáginas del brief", () => {
  for (const route of requiredBriefRoutes) expect(publicRoutes).toContain(route);
});

for (const route of publicRoutes) {
  test(`${route} responde 200 con metadata y un único h1`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main#contenido")).toBeVisible();

    const title = await page.title();
    expect(title.length).toBeGreaterThan(10);

    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(description?.length ?? 0).toBeGreaterThan(40);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonical ?? "", "http://x").pathname).toBe(route);

    await expect(page.locator("html")).toHaveAttribute("lang", "es-MX");
  });
}

test("una ruta inexistente devuelve 404 con la página propia", async ({ page }) => {
  const response = await page.goto("/esta-pagina-no-existe");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esta página." })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(1);
});

test("un slug de producto inexistente devuelve 404", async ({ page }) => {
  const response = await page.goto("/productos/producto-inexistente");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esta página." })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(1);
});

test("ningún enlace interno lleva a una página inexistente", async ({ page, request }) => {
  test.setTimeout(120_000);
  const discovered = new Set<string>();
  for (const route of publicRoutes) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    const hrefs = await page.locator("a[href^='/']").evaluateAll((anchors) =>
      anchors.map((anchor) => (anchor as HTMLAnchorElement).getAttribute("href") ?? ""),
    );
    hrefs.forEach((href) => discovered.add(href.split("#")[0]));
  }

  const broken: string[] = [];
  for (const href of discovered) {
    const response = await request.get(href);
    if (response.status() !== 200) broken.push(`${href} → ${response.status()}`);
  }
  expect(broken).toEqual([]);
});

test("los productos se comunican como en desarrollo", async ({ page }) => {
  await page.goto("/productos");
  const cards = page.locator("article").filter({ has: page.getByRole("heading", { level: 3 }) });
  await expect(cards).toHaveCount(8);
  for (const card of await cards.all()) await expect(card.getByText("En desarrollo")).toBeVisible();
  await expect(page.getByText("Disponible", { exact: true })).toHaveCount(0);
});

for (const width of [360, 768, 1440]) {
  test(`sin scroll horizontal a ${width}px en todas las páginas`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    const overflowing: string[] = [];
    for (const route of publicRoutes) {
      await page.goto(route);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      if (scrollWidth > clientWidth) overflowing.push(`${route} (${scrollWidth}px)`);
    }
    expect(overflowing).toEqual([]);
  });
}
