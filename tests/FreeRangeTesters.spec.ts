import { test, expect } from "@playwright/test";

test("Validar título de la página Free Range Testers", async ({ page }) => {
  await test.step("Estando yo en la web principal www.freerangetesters.com", async () => {
    await page.goto("https://www.freerangetesters.com");
    await expect(page).toHaveTitle("Free Range Testers");
  });
});

test.describe("Navegación en www.freerangetesters.com", () => {
  // Secciones del header actualizadas al sitio de hoy
  // (en el curso original aparecían Udemy y Blog -> /login)
  const secciones = [
    { nombre: "Cursos", url: "/cursos", tituloEsperado: "Cursos" },
    { nombre: "Recursos", url: "/recursos", tituloEsperado: "Recursos" },
    { nombre: "Eventos", url: "/eventos-en-vivo", tituloEsperado: "Eventos" },
    { nombre: "Blog", url: "/blog", tituloEsperado: "Free Range Testers" },
    // Agrega más secciones si es necesario
  ];

  for (const seccion of secciones) {
    test(`Validar redirección a la sección "${seccion.nombre}"`, async ({
      page,
    }) => {
      await test.step(
        "Estando yo en la web principal www.freerangetesters.com",
        async () => {
          await page.goto("https://www.freerangetesters.com");
          await expect(page).toHaveTitle("Free Range Testers");
        },
      );

      await test.step(`Cuando hago click en "${seccion.nombre}"`, async () => {
        await page
          .locator("#page_header")
          .getByRole("link", { name: seccion.nombre, exact: true })
          .click();
        await page.waitForURL(`**${seccion.url}`);
      });

      await test.step(
        `Soy redirigido a la sección de título "${seccion.tituloEsperado}"`,
        async () => {
          await expect(page).toHaveTitle(seccion.tituloEsperado);
        },
      );
    });
  }
});
