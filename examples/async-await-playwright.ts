import { chromium } from "playwright";

// Uso básico de async/await con Playwright:
// - async convierte la función en una que retorna una promesa
// - await espera el resultado de operaciones asíncronas (abrir browser, navegar, etc.)
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("https://example.com");
  console.log("Título de la página:", await page.title());
  await browser.close();
})();
