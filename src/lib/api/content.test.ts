import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { industries } from "@/data/industries";
import { products } from "@/data/products";
import { services } from "@/data/services";
import { solutions } from "@/data/solutions";

vi.mock("server-only", () => ({}));

const { ApiError } = await import("./client");
const { fetchProduct, fetchProducts, fetchSolution, toProduct } = await import("./content");

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const apiProduct = {
  slug: "inventarios",
  name: "Gestión de inventarios",
  category: { slug: "operaciones", name: "Operaciones", type: "product", description: null },
  tagline: "Existencias claras.",
  description: "Controla entradas y salidas.",
  audience: "Comercios.",
  status: "in_development",
  status_label: "En desarrollo",
  icon: "boxes",
  is_featured: true,
  features: ["Multialmacén"],
  problems: ["Existencias que no coinciden."],
  modules: [{ title: "Movimientos", description: "Entradas y salidas." }],
  seo: null,
  updated_at: "2026-11-05T00:00:00+00:00",
};

describe("cliente de contenido", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("API_URL", "http://api.test");
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("convierte un producto de la API al tipo del frontend", () => {
    expect(toProduct(apiProduct as never)).toEqual({
      slug: "inventarios",
      name: "Gestión de inventarios",
      category: "Operaciones",
      tagline: "Existencias claras.",
      description: "Controla entradas y salidas.",
      features: ["Multialmacén"],
      status: "in_development",
      icon: "boxes",
      featured: true,
      audience: "Comercios.",
      problems: ["Existencias que no coinciden."],
      modules: [{ title: "Movimientos", description: "Entradas y salidas." }],
    });
  });

  it("recorre todas las páginas de un listado", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: [apiProduct], meta: { current_page: 1, last_page: 2, per_page: 50, total: 2 } }))
      .mockResolvedValueOnce(
        jsonResponse(200, { success: true, data: [{ ...apiProduct, slug: "crm" }], meta: { current_page: 2, last_page: 2, per_page: 50, total: 2 } }),
      );

    const result = await fetchProducts();

    expect(result.map((product) => product.slug)).toEqual(["inventarios", "crm"]);
    expect(String(fetchMock.mock.calls[1][0])).toBe("http://api.test/api/v1/products?per_page=50&page=2");
  });

  it("devuelve null cuando el detalle no existe", async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { success: false, message: "Recurso no encontrado.", errors: {} }));

    expect(await fetchProduct("no-existe")).toBeNull();
  });

  it("falla de forma explícita si la API no responde (no publica páginas vacías)", async () => {
    fetchMock.mockResolvedValue(jsonResponse(500, { success: false, message: "No fue posible procesar la solicitud.", errors: {} }));
    await expect(fetchProducts()).rejects.toBeInstanceOf(ApiError);

    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(fetchProducts()).rejects.toThrow("No fue posible conectar con la API");
  });

  it("falla si API_URL no está configurada", async () => {
    vi.stubEnv("API_URL", "");
    await expect(fetchProducts()).rejects.toThrow("API_URL no está configurada.");
  });

  it("convierte las relaciones de una solución en slugs", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: {
          slug: "automatizacion",
          name: "Automatización",
          headline: null,
          summary: "Resumen",
          icon: "workflow",
          signals: [],
          approach: [],
          outcomes: [],
          related_services: [{ slug: "desarrollo-software", name: "Desarrollo" }],
          related_products: [],
        },
      }),
    );

    const solution = await fetchSolution("automatizacion");
    expect(solution?.relatedServices).toEqual(["desarrollo-software"]);
    expect(solution?.headline).toBe("");
  });
});

/**
 * Mientras las páginas sigan leyendo `src/data`, el contenido sembrado en
 * Laravel debe ser idéntico para que no existan dos versiones (riesgo R4).
 */
describe("contrato con los seeders de Laravel", () => {
  const seed = (name: string) =>
    JSON.parse(
      readFileSync(fileURLToPath(new URL(`../../../../backend/database/seeders/data/${name}.json`, import.meta.url)), "utf8"),
    );

  it.each([
    ["products", products],
    ["services", services],
    ["solutions", solutions],
    ["industries", industries],
  ])("%s coincide con src/data", (name, data) => {
    expect(seed(name)).toEqual(JSON.parse(JSON.stringify(data)));
  });
});
