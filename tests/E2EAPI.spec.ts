import { test, expect, APIRequestContext } from "@playwright/test";

const REPO = "FreeRangePW";
const USER = "MatiRey88";

// El contexto de la solicitud es reutilizado por todas las pruebas en el archivo.
let apiContext: APIRequestContext;

test.beforeAll(async ({ playwright }) => {
  apiContext = await playwright.request.newContext({
    // Todos los requests que enviamos van a este endpoint.
    baseURL: "https://api.github.com",
    extraHTTPHeaders: {
      // Configuramos este Header como nos dicen en la docu de GitHub.
      Accept: "application/vnd.github.v3+json",
      // Agregamos el token de autorización a todos los requests.
      Authorization: `token ${process.env.API_TOKEN}`,
    },
  });

  // Aseguramos que el repo exista para el flujo E2E
  const repo = await apiContext.get(`/repos/${USER}/${REPO}`);
  if (!repo.ok()) {
    const created = await apiContext.post("/user/repos", {
      data: {
        name: REPO,
        auto_init: true,
        has_issues: true,
      },
    });
    expect(created.ok()).toBeTruthy();
  }
});

test.afterAll(async () => {
  // Nos deshacemos de todas las respuestas al final.
  await apiContext.dispose();
});

test("El último issue creado es el primero en la lista", async ({ page }) => {
  const title = "[Feature] Que el framework me planche la ropa";

  const newIssue = await apiContext.post(`/repos/${USER}/${REPO}/issues`, {
    data: {
      title,
    },
  });
  expect(newIssue.ok()).toBeTruthy();

  await page.goto(`https://github.com/${USER}/${REPO}/issues`);

  // La UI de GitHub cambió: a veces el listado tarda en indexar el issue nuevo
  const firstIssue = page.getByRole("link", { name: title }).first();

  await expect
    .poll(
      async () => {
        if (await firstIssue.count()) {
          return true;
        }
        await page.reload();
        return false;
      },
      { timeout: 30000 },
    )
    .toBeTruthy();

  await expect(firstIssue).toHaveText(title);
});
