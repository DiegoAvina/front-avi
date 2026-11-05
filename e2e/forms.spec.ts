import { expect, test, type Page } from "@playwright/test";

/** Espera el tiempo mínimo anti-bots antes de enviar (MIN_FILL_TIME_MS = 3 s). */
async function waitMinFillTime(page: Page) {
  await page.waitForTimeout(3200);
}

test.describe("formulario de contacto", () => {
  test("no se envía vacío y muestra errores accesibles en español", async ({ page }) => {
    await page.goto("/contacto");
    await page.getByRole("button", { name: "Enviar mensaje" }).click();

    const name = page.getByLabel(/Nombre completo/);
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toBeFocused();

    const describedBy = await name.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    await expect(page.locator(`[id="${describedBy}"]`)).toHaveText("Ingresa tu nombre.");

    await expect(page.getByText("Ingresa tu correo electrónico.")).toBeVisible();
    await expect(page.getByText("Selecciona un tema.")).toBeVisible();
    await expect(page.getByText("Debes aceptar el aviso de privacidad para continuar.")).toBeVisible();

    await expect(page.getByRole("status")).toHaveCount(0);
  });

  test("valida el formato del correo y del teléfono", async ({ page }) => {
    await page.goto("/contacto");
    await page.getByLabel(/Correo electrónico/).fill("correo@invalido");
    await page.getByLabel(/Teléfono/).fill("123");
    await page.getByLabel(/Teléfono/).blur();
    await expect(page.getByText("Ingresa un correo electrónico válido.")).toBeVisible();
    await expect(page.getByText("Ingresa un teléfono de 10 dígitos.")).toBeVisible();
  });

  test("con datos válidos NO simula éxito: informa que el envío no está habilitado", async ({ page }) => {
    await page.goto("/contacto");
    await page.getByLabel(/Nombre completo/).fill("Ana López");
    await page.getByLabel(/Correo electrónico/).fill("ana@empresa.mx");
    await page.getByLabel(/Teléfono/).fill("55 1234 5678");
    await page.getByLabel(/sobre qué quieres hablar/i).selectOption("proyecto");
    await page.getByLabel(/^Mensaje/).fill("Queremos automatizar el proceso de compras de la empresa.");
    await page.getByRole("checkbox", { name: /aviso de privacidad/ }).check();
    await waitMinFillTime(page);
    await page.getByRole("button", { name: "Enviar mensaje" }).click();

    const status = page.getByRole("status");
    await expect(status).toContainText("El envío en línea aún no está habilitado");
    await expect(status).toContainText("no se ha enviado");
    await expect(page.getByText("Recibimos tu solicitud")).toHaveCount(0);
    // Los datos permanecen en el formulario.
    await expect(page.getByLabel(/Nombre completo/)).toHaveValue("Ana López");
  });

  test("el honeypot no es visible ni enfocable", async ({ page }) => {
    await page.goto("/contacto");
    const honeypot = page.locator('input[name="website"]');
    await expect(honeypot).toHaveAttribute("tabindex", "-1");
    const box = await honeypot.boundingBox();
    expect((box?.x ?? 0) < 0).toBe(true);
  });
});

test.describe("solicitud de demostración", () => {
  test("preselecciona el producto desde la URL", async ({ page }) => {
    await page.goto("/solicitar-demo?producto=crm");
    await expect(page.getByLabel(/Producto de interés/)).toHaveValue("crm");
  });

  test("ignora un producto inexistente en la URL", async ({ page }) => {
    await page.goto("/solicitar-demo?producto=no-existe");
    await expect(page.getByLabel(/Producto de interés/)).toHaveValue("");
  });

  test("la ficha de producto enlaza al formulario con el producto preseleccionado", async ({ page }) => {
    await page.goto("/productos/inventarios");
    await page.getByRole("link", { name: "Unirme al acceso anticipado" }).first().click();
    await expect(page).toHaveURL(/\/solicitar-demo\?producto=inventarios$/);
    await expect(page.getByLabel(/Producto de interés/)).toHaveValue("inventarios");
  });
});

test.describe("solicitud de cotización", () => {
  test("preselecciona el servicio desde la página del servicio", async ({ page }) => {
    await page.goto("/servicios/ciberseguridad");
    await page.getByRole("link", { name: "Solicitar cotización" }).first().click();
    await expect(page).toHaveURL(/servicio=ciberseguridad/);
    await expect(page.getByLabel(/Servicio de interés/)).toHaveValue("ciberseguridad");
  });

  test("exige empresa, presupuesto y tiempos", async ({ page }) => {
    await page.goto("/solicitar-cotizacion");
    await page.getByRole("button", { name: "Solicitar cotización" }).click();
    await expect(page.getByText("Ingresa el nombre de tu empresa.")).toBeVisible();
    await expect(page.getByText("Selecciona un rango de presupuesto.")).toBeVisible();
    await expect(page.getByText("Selecciona cuándo te gustaría comenzar.")).toBeVisible();
  });
});

test("el formulario de diagnóstico valida sus campos", async ({ page }) => {
  await page.goto("/agendar-diagnostico");
  await page.getByRole("button", { name: "Solicitar diagnóstico" }).click();
  await expect(page.getByText("Selecciona el tema del diagnóstico.")).toBeVisible();
  await expect(page.getByText("Selecciona cómo prefieres reunirte.")).toBeVisible();
});

test("el menú móvil abre, navega y se cierra", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByText("Servicios IT").click();
  await dialog.getByRole("link", { name: "Ciberseguridad" }).click();
  await expect(page).toHaveURL(/\/servicios\/ciberseguridad$/);
  await expect(dialog).toBeHidden();
});
